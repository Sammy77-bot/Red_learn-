import { useEffect, useRef } from "react";

type Options = {
  disabled?: boolean;
  rootMargin?: string;
  cooldownMs?: number;
  onLoadMore: () => void;
};

export function useInfiniteScroll({ disabled, rootMargin = "400px", cooldownMs = 800, onLoadMore }: Options) {
  const ref = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  const wasIntersectingRef = useRef(false);
  const lastFiredAtRef = useRef(0);

  useEffect(() => {
    if (disabled) return;
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries.some((e) => e.isIntersecting);
        const now = Date.now();

        if (isIntersecting && !wasIntersectingRef.current) {
          if (now - lastFiredAtRef.current >= cooldownMs) {
            lastFiredAtRef.current = now;
            onLoadMoreRef.current();
          }
        }

        wasIntersectingRef.current = isIntersecting;
      },
      { root: null, rootMargin },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [disabled, rootMargin]);

  return ref;
}
