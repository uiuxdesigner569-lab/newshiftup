/**
 * 3D Gallery Photography — an infinite, scroll-driven WebGL gallery.
 *
 * Images fly through a depth tunnel toward the camera on cloth-shader planes
 * that curve with scroll velocity and wave like a flag on hover. Planes fade
 * and blur in/out at both ends of the tunnel and wrap around forever.
 *
 * Browser-only (WebGL): render behind <ClientOnly> + React.lazy so the module
 * is never evaluated during SSR.
 */
import type React from "react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

export type ImageItem = string | { src: string; alt?: string };

interface FadeSettings {
  fadeIn: {
    start: number;
    end: number;
  };
  fadeOut: {
    start: number;
    end: number;
  };
}

interface BlurSettings {
  blurIn: {
    start: number;
    end: number;
  };
  blurOut: {
    start: number;
    end: number;
  };
  maxBlur: number;
}

export interface InfiniteGalleryProps {
  images: ImageItem[];
  speed?: number;
  zSpacing?: number;
  visibleCount?: number;
  falloff?: { near: number; far: number };
  fadeSettings?: FadeSettings;
  blurSettings?: BlurSettings;
  className?: string;
  style?: React.CSSProperties;
}

interface PlaneData {
  index: number;
  z: number;
  imageIndex: number;
  x: number;
  y: number;
}

const DEFAULT_DEPTH_RANGE = 50;
const MAX_HORIZONTAL_OFFSET = 8;
const MAX_VERTICAL_OFFSET = 8;

const createClothMaterial = () => {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      map: { value: null },
      opacity: { value: 1.0 },
      blurAmount: { value: 0.0 },
      scrollForce: { value: 0.0 },
      time: { value: 0.0 },
      isHovered: { value: 0.0 },
    },
    vertexShader: `
      uniform float scrollForce;
      uniform float time;
      uniform float isHovered;
      varying vec2 vUv;
      varying vec3 vNormal;

      void main() {
        vUv = uv;
        vNormal = normal;

        vec3 pos = position;

        // Create smooth curving based on scroll force
        float curveIntensity = scrollForce * 0.3;

        // Base curve across the plane based on distance from center
        float distanceFromCenter = length(pos.xy);
        float curve = distanceFromCenter * distanceFromCenter * curveIntensity;

        // Add gentle cloth-like ripples
        float ripple1 = sin(pos.x * 2.0 + scrollForce * 3.0) * 0.02;
        float ripple2 = sin(pos.y * 2.5 + scrollForce * 2.0) * 0.015;
        float clothEffect = (ripple1 + ripple2) * abs(curveIntensity) * 2.0;

        // Flag waving effect when hovered
        float flagWave = 0.0;
        if (isHovered > 0.5) {
          // Create flag-like wave from left to right
          float wavePhase = pos.x * 3.0 + time * 8.0;
          float waveAmplitude = sin(wavePhase) * 0.1;
          // Damping effect - stronger wave on the right side (free edge)
          float dampening = smoothstep(-0.5, 0.5, pos.x);
          flagWave = waveAmplitude * dampening;

          // Add secondary smaller waves for more realistic flag motion
          float secondaryWave = sin(pos.x * 5.0 + time * 12.0) * 0.03 * dampening;
          flagWave += secondaryWave;
        }

        // Apply Z displacement for curving effect (inverted) with cloth ripples and flag wave
        pos.z -= (curve + clothEffect + flagWave);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      uniform float opacity;
      uniform float blurAmount;
      uniform float scrollForce;
      varying vec2 vUv;
      varying vec3 vNormal;

      void main() {
        vec4 color = texture2D(map, vUv);

        // Simple blur approximation
        if (blurAmount > 0.0) {
          vec2 texelSize = 1.0 / vec2(textureSize(map, 0));
          vec4 blurred = vec4(0.0);
          float total = 0.0;

          for (float x = -2.0; x <= 2.0; x += 1.0) {
            for (float y = -2.0; y <= 2.0; y += 1.0) {
              vec2 offset = vec2(x, y) * texelSize * blurAmount;
              float weight = 1.0 / (1.0 + length(vec2(x, y)));
              blurred += texture2D(map, vUv + offset) * weight;
              total += weight;
            }
          }
          color = blurred / total;
        }

        // Add subtle lighting effect based on curving
        float curveHighlight = abs(scrollForce) * 0.05;
        color.rgb += vec3(curveHighlight * 0.1);

        gl_FragColor = vec4(color.rgb, color.a * opacity);
      }
    `,
  });
};

function ImagePlane({
  texture,
  position,
  scale,
  material,
}: {
  texture: THREE.Texture;
  position: [number, number, number];
  scale: [number, number, number];
  material: THREE.ShaderMaterial;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (material && texture) {
      material.uniforms.map.value = texture;
    }
  }, [material, texture]);

  useEffect(() => {
    if (material && material.uniforms) {
      material.uniforms.isHovered.value = isHovered ? 1.0 : 0.0;
    }
  }, [material, isHovered]);

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={scale}
      material={material}
      onPointerOver={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      {/* 32x32 segments give the vertex shader enough geometry to curve */}
      <planeGeometry args={[1, 1, 32, 32]} />
    </mesh>
  );
}

function GalleryScene({
  images,
  speed = 1,
  visibleCount = 8,
  fadeSettings = {
    fadeIn: { start: 0.05, end: 0.15 },
    fadeOut: { start: 0.85, end: 0.95 },
  },
  blurSettings = {
    blurIn: { start: 0.0, end: 0.1 },
    blurOut: { start: 0.9, end: 1.0 },
    maxBlur: 3.0,
  },
}: Omit<InfiniteGalleryProps, "className" | "style">) {
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [autoPlay] = useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );


  const normalizedImages = useMemo(
    () => images.map((img) => (typeof img === "string" ? { src: img, alt: "" } : img)),
    [images],
  );

  const textures = useTexture(normalizedImages.map((img) => img.src));

  // Create materials pool
  const materials = useMemo(
    () => Array.from({ length: visibleCount }, () => createClothMaterial()),
    [visibleCount],
  );

  const spatialPositions = useMemo(() => {
    const positions: { x: number; y: number }[] = [];
    const maxHorizontalOffset = MAX_HORIZONTAL_OFFSET;
    const maxVerticalOffset = MAX_VERTICAL_OFFSET;

    for (let i = 0; i < visibleCount; i++) {
      // Create varied distribution patterns for both axes
      const horizontalAngle = (i * 2.618) % (Math.PI * 2); // Golden angle for natural distribution
      const verticalAngle = (i * 1.618 + Math.PI / 3) % (Math.PI * 2); // Offset angle for vertical

      const horizontalRadius = (i % 3) * 1.2; // Vary the distance from center
      const verticalRadius = ((i + 1) % 4) * 0.8; // Different pattern for vertical

      const x = (Math.sin(horizontalAngle) * horizontalRadius * maxHorizontalOffset) / 3;
      const y = (Math.cos(verticalAngle) * verticalRadius * maxVerticalOffset) / 4;

      positions.push({ x, y });
    }

    return positions;
  }, [visibleCount]);

  const totalImages = normalizedImages.length;
  const depthRange = DEFAULT_DEPTH_RANGE;

  // Initialize plane data
  const planesData = useRef<PlaneData[]>(
    Array.from({ length: visibleCount }, (_, i) => ({
      index: i,
      z: visibleCount > 0 ? ((depthRange / visibleCount) * i) % depthRange : 0,
      imageIndex: totalImages > 0 ? i % totalImages : 0,
      x: spatialPositions[i]?.x ?? 0, // Use spatial positions for x
      y: spatialPositions[i]?.y ?? 0, // Use spatial positions for y
    })),
  );

  useEffect(() => {
    planesData.current = Array.from({ length: visibleCount }, (_, i) => ({
      index: i,
      z: visibleCount > 0 ? ((depthRange / Math.max(visibleCount, 1)) * i) % depthRange : 0,
      imageIndex: totalImages > 0 ? i % totalImages : 0,
      x: spatialPositions[i]?.x ?? 0,
      y: spatialPositions[i]?.y ?? 0,
    }));
  }, [depthRange, spatialPositions, totalImages, visibleCount]);

  // Sample textures in sRGB so colours match the source files.
  useEffect(() => {
    textures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    });
  }, [textures]);

  // Scroll wheel + arrow keys add a burst of speed on top of the constant drift.
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      setScrollVelocity((prev) => prev + event.deltaY * 0.05 * speed);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        setScrollVelocity((prev) => prev - 4 * speed);
      } else if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        setScrollVelocity((prev) => prev + 4 * speed);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [speed]);

  useFrame((state) => {
    // Constant automatic drift, always on; scroll bursts decay back toward it.
    if (autoPlay) {
      setScrollVelocity((prev) => prev + 0.02 * speed);
    }
    setScrollVelocity((prev) => prev * 0.95);


    // Update shader uniforms
    materials.forEach((material) => {
      if (material?.uniforms) {
        material.uniforms.time.value = state.clock.elapsedTime;
        material.uniforms.scrollForce.value = scrollVelocity;
      }
    });

    // Advance planes through the tunnel; wrap around at both ends.
    planesData.current.forEach((plane) => {
      plane.z += scrollVelocity * 0.5;
      if (plane.z > depthRange / 2) {
        plane.z -= depthRange;
        plane.imageIndex = (plane.imageIndex + visibleCount) % totalImages;
      } else if (plane.z < -depthRange / 2) {
        plane.z += depthRange;
        plane.imageIndex = (plane.imageIndex - visibleCount + totalImages * 10) % totalImages;
      }
    });
  });

  if (totalImages === 0) return null;

  return (
    <group>
      {planesData.current.map((plane, i) => {
        const material = materials[i];
        const texture = textures[plane.imageIndex % textures.length];
        if (!material || !texture) return null;

        // Normalized depth: 0 = far end of the tunnel, 1 = at the camera.
        const normalizedZ = (plane.z + depthRange / 2) / depthRange;

        // Fade in far away, fade out right before passing the camera.
        let opacity = 1;
        if (normalizedZ < fadeSettings.fadeIn.end) {
          opacity = THREE.MathUtils.mapLinear(
            normalizedZ,
            fadeSettings.fadeIn.start,
            fadeSettings.fadeIn.end,
            0,
            1,
          );
        } else if (normalizedZ > fadeSettings.fadeOut.start) {
          opacity = THREE.MathUtils.mapLinear(
            normalizedZ,
            fadeSettings.fadeOut.start,
            fadeSettings.fadeOut.end,
            1,
            0,
          );
        }
        material.uniforms.opacity.value = THREE.MathUtils.clamp(opacity, 0, 1);

        // Blur at both extremes of the tunnel.
        let blur = 0;
        if (normalizedZ < blurSettings.blurIn.end) {
          blur = THREE.MathUtils.mapLinear(
            normalizedZ,
            blurSettings.blurIn.start,
            blurSettings.blurIn.end,
            blurSettings.maxBlur,
            0,
          );
        } else if (normalizedZ > blurSettings.blurOut.start) {
          blur = THREE.MathUtils.mapLinear(
            normalizedZ,
            blurSettings.blurOut.start,
            blurSettings.blurOut.end,
            0,
            blurSettings.maxBlur,
          );
        }
        material.uniforms.blurAmount.value = THREE.MathUtils.clamp(blur, 0, blurSettings.maxBlur);

        // Preserve each image's aspect ratio on the plane.
        const image = texture.image as { width: number; height: number } | undefined;
        const aspect = image?.width && image?.height ? image.width / image.height : 4 / 5;
        const baseHeight = 3.2;
        const scale: [number, number, number] = [baseHeight * aspect, baseHeight, 1];

        return (
          <ImagePlane
            key={plane.index}
            texture={texture}
            position={[plane.x, plane.y, plane.z]}
            scale={scale}
            material={material}
          />
        );
      })}
    </group>
  );
}

export default function InfiniteGallery({
  images,
  speed = 1,
  visibleCount = 8,
  fadeSettings = {
    fadeIn: { start: 0.05, end: 0.15 },
    fadeOut: { start: 0.85, end: 0.95 },
  },
  blurSettings = {
    blurIn: { start: 0.0, end: 0.1 },
    blurOut: { start: 0.9, end: 1.0 },
    maxBlur: 3.0,
  },
  className,
  style,
}: InfiniteGalleryProps) {
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  if (!webglSupported) {
    return (
      <div className={className} style={style}>
        <div className="flex h-full w-full items-center justify-center">
          <p className="text-sm text-neutral-500">WebGL is not supported on this device.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className} style={style}>
      <Canvas
        // Camera sits at the near end of the depth range so planes fade out
        // just before flying past the viewer.
        camera={{ position: [0, 0, DEFAULT_DEPTH_RANGE / 2], fov: 55, near: 0.1, far: 120 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <GalleryScene
            images={images}
            speed={speed}
            visibleCount={visibleCount}
            fadeSettings={fadeSettings}
            blurSettings={blurSettings}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
