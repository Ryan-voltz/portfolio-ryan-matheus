'use client';

import { useRef, type ReactNode } from 'react';
import { afterFonts, gsap, motion, registerGsap, riseAndScramble, ScrollSmoother, ScrollTrigger, strike, useGSAP, prefersReducedMotion, type SplitText } from '@/lib/motion';
import { arriveWithShot } from '@/lib/shotFlip';

/**
 * Motion for one case manifest. No pin, no scrub.
 * Name: masked line reveal once the fonts are in. Hero rows fade up.
 * The screenshot sheet is pulled in once by clip-path. Each [data-rise-group]
 * lifts its [data-rise] rows as it enters; their start state is set at mount
 * (while still below the fold) so nothing on screen ever jumps backwards.
 * Delivered stamps strike in numbered order.
 * Reduced motion: nothing moves, every stamp is already struck.
 */
export default function CaseMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      registerGsap();
      const el = root.current;
      if (!el) return;
      const stamps = el.querySelectorAll<HTMLElement>('[data-strike]');

      if (prefersReducedMotion()) {
        stamps.forEach((s) => s.setAttribute('data-strike', 'struck'));
        gsap.set(stamps, { opacity: 1, scale: 1 });
        gsap.set(el.querySelectorAll('[data-case-name], [data-hero-rise]'), { autoAlpha: 1 });
        return;
      }

      let split: SplitText | null = null;
      const name = el.querySelector<HTMLElement>('[data-case-name]');
      const sheet = el.querySelector<HTMLElement>('[data-case-sheet]');
      // Arriving from the home page with the screenshot in hand: it lands in
      // the sheet, so the sheet must not also be pulled in by clip-path.
      const flying = !!document.getElementById('mf-flip');
      if (sheet && flying) {
        gsap.set(sheet.querySelector('img'), { autoAlpha: 0 });
        // The route changed under a scrolled page: start this one at the top
        // before the landing spot is measured.
        window.scrollTo(0, 0);
        ScrollSmoother.get()?.scrollTo(0, false);
      }

      afterFonts(
        contextSafe!(() => {
          const tl = gsap.timeline({ defaults: { ease: motion.easeEnter } });
          if (name) split = riseAndScramble(name, tl, flying ? 0.35 : 0);
          tl.fromTo('[data-hero-rise]', { autoAlpha: 0, y: motion.rise * 1.6 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, flying ? 0.5 : 0.2);
          const liveStamp = el.querySelectorAll('.data-hero-stamp');
          if (liveStamp.length) strike(liveStamp, flying ? 1.2 : 0.9, tl);
          if (flying) {
            const img = sheet?.querySelector<HTMLElement>('img') ?? null;
            requestAnimationFrame(() => {
              window.scrollTo(0, 0);
              ScrollSmoother.get()?.scrollTo(0, false);
              arriveWithShot(img, () => { if (img) gsap.set(img, { autoAlpha: 1 }); });
            });
          }
        }),
      );

      if (sheet && !flying) {
        gsap.set(sheet, { clipPath: 'inset(0 0 100% 0)' });
        ScrollTrigger.create({
          trigger: sheet,
          start: 'top 88%',
          once: true,
          onEnter: () => gsap.to(sheet, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.inOut' }),
        });
      }

      gsap.utils.toArray<HTMLElement>('[data-rise-group]', el).forEach((g) => {
        const rows = g.querySelectorAll('[data-rise]');
        const groupStamps = g.querySelectorAll('.data-cp-stamp');
        if (rows.length) gsap.set(rows, { autoAlpha: 0, y: motion.rise * 1.5 });
        ScrollTrigger.create({
          trigger: g,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            const t = gsap.timeline({ defaults: { ease: motion.easeEnter } });
            if (rows.length) t.to(rows, { autoAlpha: 1, y: 0, duration: motion.enter, stagger: motion.enterStagger }, 0);
            if (groupStamps.length) strike(groupStamps, 0.35, t);
          },
        });
      });

      return () => split?.revert();
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
