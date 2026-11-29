/**
 * ClientOnly — renders children exclusively after hydration.
 *
 * Gates browser-only libraries (WebGL, canvas, window access) out of the SSR
 * pass: the server and the first client render output `fallback`, then the
 * children mount in an effect. Pair with React.lazy so the browser-only chunk
 * is never fetched or evaluated on the server.
 */
import { useEffect, useState, type ReactNode } from "react";

interface ClientOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function ClientOnly({ children, fallback = null }: ClientOnlyProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <>{mounted ? children : fallback}</>;
}
