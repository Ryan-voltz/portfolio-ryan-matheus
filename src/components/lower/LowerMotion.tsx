'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, motion, registerGsap, ScrollTrigger, strike, useGSAP, prefersReducedMotion } from '@/lib/motion';

/**
 * Motion for one lower sheet. Elements marked [data-rise] rise 12-24px into
 * place as their group enters (transform only, text is never hidden). Stamps
 * marked data-strike="pending" are struck once when they reach the viewport.
 * No pin, no scrub. Reduced motion: nothing moves, stamps already struck.
 */
export default function LowerMotion({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const el = root.current;
      if (!el) return;
      const stamps = gsap.utils.toArray<HTMLElement>('[data-strike]', el);

      if (prefersReducedMotion()) {
        stamps.forEach((s) => s.setAttribute('data-strike', 'struck'));
        gsap.set(stamps, { opacity: 1, scale: 1 });
        return;
      }

      const rows = gsap.utils.toArray<HTMLElement>('[data-rise]', el);
      if (rows.length) {
        // Start state set at mount, while the rows are still below the fold,
        // so an entering row only ever moves forward, never jumps back first.
        const below = rows.filter((r) => r.getBoundingClientRect().top > window.innerHeight * 0.9);
        gsap.set(below, { autoAlpha: 0, y: motion.rise * 1.5 });
        ScrollTrigger.batch(below, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: motion.enter,
              ease: motion.easeEnter,
              stagger: motion.enterStagger,
              clearProps: 'transform',
            }),
        });
      }
      stamps.forEach((s) => {
        ScrollTrigger.create({ trigger: s, start: 'top 85%', once: true, onEnter: () => strike(s) });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
