import { useId, type JSX } from "react";
import type React from "react";
import { renderBrandIcon, type BrandIconName, type BrandIconVariant } from "./icons";

export type { BrandIconName, BrandIconVariant };

/** The site-wide icon style. Change it here to restyle every icon at once. */
export const BRAND_ICON_VARIANT: BrandIconVariant = "puffy";

type Props = {
  name: BrandIconName;
  /** Rendered size in px (square). Leave out to size it with className (e.g. "h-8 w-8"). */
  size?: number;
  variant?: BrandIconVariant;
  className?: string;
  title?: string;
};

/** A Shift Up icon: soft, lit and shaded so it reads as an object without being real 3D. */
/** A component with the same shape as a lucide icon, for data tables that store an icon component. */
export type BrandIconComponent = (props: { className?: string; style?: React.CSSProperties }) => JSX.Element;
export const brandIcon = (name: BrandIconName): BrandIconComponent =>
  function Icon({ className }) {
    return <BrandIcon name={name} className={className} />;
  };

export function BrandIcon({ name, size, variant = BRAND_ICON_VARIANT, className, title }: Props) {
  const uid = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ overflow: "visible" }}
      dangerouslySetInnerHTML={{ __html: renderBrandIcon(name, variant, uid) }}
    />
  );
}
