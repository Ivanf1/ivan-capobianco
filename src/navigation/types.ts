export type Navigation = {
  href: string;
  path: string;
  hash: string;
  kind: "initial" | "push" | "pop";
  scrollY: number;
  samePage: boolean;
};

export type MutableRef<T> = { current: T };

export function readLocation(): Navigation {
  const { pathname, search, hash } = window.location;
  return {
    href: pathname + search + hash,
    path: pathname.replace(/\/+$/, "") || "/",
    hash,
    kind: "initial",
    scrollY: window.scrollY,
    samePage: false,
  };
}
