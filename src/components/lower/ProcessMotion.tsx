'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, registerGsap, strike, useGSAP, whenIdle } from '@/lib/motion';

/**
 * The route line is scrubbed (across on desktop, down on small screens). When
 * it reaches a checkpoint, the node fills and the stamp is struck, once.
 */
export default function ProcessMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    (_ctx, contextSafe) => {
      registerGsap();
      const el = root.current!;
      const steps = gsap.utils.toArray<HTMLElement>('[data-step]', el);
      const stamps = steps.map((s) => s.querySelector<HTMLElement>('[data-strike]')!);
      const clear = (i: number) => { steps[i].dataset.cleared = 'true'; };
      if (prefersReducedMotion()) {
        steps.forEach((_, i) => clear(i));
        stamps.forEach((s) => s.setAttribute('data-strike', 'struck'));
        gsap.set(stamps, { opacity: 1, scale: 1 });
        return;
      }
      const mm = gsap.matchMedia();
      const run = (axis: 'scaleX' | 'scaleY', start: string, end: string, at: (i: number) => number) => {
        const done = steps.map((s) => s.dataset.cleared === 'true');
        gsap.fromTo(
          el.querySelector('[data-route-draw]'),
          { scaleX: 1, scaleY: 1, [axis]: 0 },
          {
            [axis]: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start,
              end,
              scrub: 0.5,
              onUpdate: (self) => {
                steps.forEach((_, i) => {
                  if (done[i] || self.progress < at(i)) return;
                  done[i] = true;
                  clear(i);
                  strike(stamps[i], 0.1);
                });
              },
            },
          },
        );
      };
      const cancel = whenIdle(contextSafe!(() => {
        mm.add('(min-width: 1024px)', () => run('scaleX', 'top 78%', 'top 28%', (i) => 0.04 + i * 0.2));
        mm.add('(max-width: 1023px)', () => run('scaleY', 'top 70%', 'bottom 70%', (i) => 0.02 + i * 0.2));
      }));
      return () => { cancel(); mm.revert(); };
    },
    { scope: root },
  );
  return <div ref={root}>{children}</div>;
}
