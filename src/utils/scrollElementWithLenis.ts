import type Lenis from "lenis";

/** Negative offset leaves room under sticky landing header */
const DEFAULT_HASH_OFFSET = -88;

export function scrollElementWithLenis(
  element: HTMLElement,
  lenis: Lenis | undefined | null,
  options?: { offset?: number },
) {
  const offset = options?.offset ?? DEFAULT_HASH_OFFSET;
  if (lenis) {
    lenis.scrollTo(element, { offset, lerp: lenis.options.lerp });
  } else {
    window.requestAnimationFrame(() => {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}
