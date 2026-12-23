'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, motion, registerGsap, ScrollTrigger, SplitText, strike, useGSAP, prefersReducedMotion, afterFonts, whenIdle } from '@/lib/motion';

/**
 * Motion for one lower sheet. Elements marked [data-rise] rise 12-24px into
 * place as their group enters (transform only, text is never hidden). Stamps
 * marked data-strike="pending" are struck once when they reach the viewport.
 * Section titles rise line by line out of a mask.
 * No pin, no scrub. Reduced motion: nothing moves, stamps already struck.
 */
export default function LowerMotion({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      registerGsap();
      const el = root.current;
      if (!el) return;
      const stamps = gsap.utils.toArray<HTMLElement>('[data-strike]', el);

      if (prefersReducedMotion()) {
        stamps.forEach((s) => s.setAttribute('data-strike', 'struck'));
        gsap.set(stamps, { opacity: 1, scale: 1 });
        return;
      }

      let alive = true;
      const splits: SplitText[] = [];
      const cancel = whenIdle(contextSafe!(() => {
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
      // Titles. autoSplit re-splits on a width change, so lines never go stale.
      const titles = gsap.utils.toArray<HTMLElement>('h2', el).filter((h) => h.getBoundingClientRect().top > window.innerHeight * 0.9);
      if (titles.length) {
        afterFonts(
          contextSafe!(() => {
            if (!alive) return;
            // A lead marked data-words lights up word by word with the scroll.
            el.querySelectorAll<HTMLElement>('[data-words]').forEach((w) => {
              const words = SplitText.create(w, { type: 'words' });
              splits.push(words);
              gsap.fromTo(words.words, { opacity: 0.2 }, {
                opacity: 1,
                stagger: 0.1,
                ease: 'none',
                scrollTrigger: { trigger: w, start: 'top 82%', end: 'bottom 52%', scrub: true },
              });
            });
            // One title per idle slice: measuring its lines costs a layout.
            titles.forEach((h) => whenIdle(contextSafe!(() => {
              if (!alive) return;
              splits.push(
                SplitText.create(h, {
                  type: 'lines',
                  mask: 'lines',
                  linesClass: 'mf-line',
                  autoSplit: true,
                  onSplit: (self) =>
                    gsap.from(self.lines, {
                      yPercent: 112,
                      duration: 1.1,
                      ease: motion.easeEnter,
                      stagger: 0.09,
                      // Plain text again once it has landed.
                      onComplete: () => self.revert(),
                      scrollTrigger: { trigger: h, start: 'top 88%', once: true },
                    }),
                }),
              );
            })));
          }),
        );
      }
      stamps.forEach((s) => {
        ScrollTrigger.create({ trigger: s, start: 'top 85%', once: true, onEnter: () => strike(s) });
      });
      }));
      return () => {
        alive = false;
        cancel();
        splits.forEach((s) => s.revert());
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
