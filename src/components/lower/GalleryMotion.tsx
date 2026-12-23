'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, registerGsap, ScrollTrigger, useGSAP, whenIdle } from '@/lib/motion';

/** Each frame opens once by clip-path; inside it the screenshot drifts with the scroll. */
export default function GalleryMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    (_ctx, contextSafe) => {
      registerGsap();
      if (prefersReducedMotion()) return;
      // Touch screens scroll natively: a drift moved by script would lag behind.
      const drift = window.matchMedia('(min-width: 1024px)').matches;
      return whenIdle(contextSafe!(() => {
      gsap.utils.toArray<HTMLElement>('[data-frame]', root.current).forEach((f) => {
        if (f.getBoundingClientRect().top < window.innerHeight) return;
        const img = f.querySelector('[data-frame-shot]');
        gsap.set(f, { clipPath: 'inset(100% 0 0% 0)' });
        ScrollTrigger.create({
          trigger: f,
          start: 'top 88%',
          once: true,
          onEnter: () => gsap.to(f, { clipPath: 'inset(0% 0 0% 0)', duration: 1.1, ease: 'expo.out', clearProps: 'clipPath' }),
        });
        if (drift) gsap.fromTo(
          img,
          { yPercent: -2, scale: 1.04 },
          { yPercent: 2, scale: 1.04, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
      }));
    },
    { scope: root },
  );
  return <div ref={root}>{children}</div>;
}
