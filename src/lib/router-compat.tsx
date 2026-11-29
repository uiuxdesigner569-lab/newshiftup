import { Children, cloneElement, forwardRef, isValidElement, type MouseEvent } from "react";
import {
  Link as RouterLink,
  useLocation as useRouterLocation,
  useParams as useRouterParams,
  useNavigate,
} from "@tanstack/react-router";
type LinkProps = Omit<React.ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  asChild?: boolean;
};

/** wouter-compatible <Link href> built on TanStack Router. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, asChild, children, ...rest },
  ref,
) {
  const navigate = useNavigate();

  if (asChild && isValidElement(children)) {
    const child = Children.only(children) as React.ReactElement<
      React.AnchorHTMLAttributes<HTMLAnchorElement>
    >;
    return cloneElement(child, {
      href,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        child.props.onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        navigate({ to: href });
      },
    });
  }
  if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a ref={ref} href={href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <RouterLink to={href} ref={ref as never} {...(rest as Record<string, unknown>)}>
      {children}
    </RouterLink>
  );
});

/** wouter-compatible useLocation(): [pathname, navigate]. */
export function useLocation(): [string, (to: string) => void] {
  const pathname = useRouterLocation({ select: (l) => l.pathname });
  const navigate = useNavigate();
  return [pathname, (to: string) => navigate({ to })];
}

export function useParams<T extends Record<string, string>>(): T {
  return (useRouterParams as unknown as (o: { strict: boolean }) => T)({ strict: false });
}
