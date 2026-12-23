'use client';

import { useRef, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { gsap, motion, registerGsap, ScrollTrigger, strike, useGSAP, prefersReducedMotion } from '@/lib/motion';
import { departWithShot } from '@/lib/shotFlip';

/**
 * Motion for the three featured consignments.
 *
 * ≥1024px: the three sheets sit on one horizontal track. The window is pinned
 * and the track is scrubbed sideways; inside each sheet the screenshot drifts
 * against the track (parallax), the rows slide in as the sheet arrives and the
 * LIVE stamp is struck once it is mostly in view.
 * <1024px: a plain stack. Rows rise as they enter and the stamp strikes.
 * Opening a case (button or screenshot) flips the screenshot into the case page.
 * Reduced motion: nothing moves, every stamp is already struck.
 */
export default function CasesMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useGSAP(
    () => {
      registerGsap();
      const el = root.current;
      if (!el) return;
      const cases = gsap.utils.toArray<HTMLElement>('[data-case]', el);

      if (prefersReducedMotion()) {
        el.querySelectorAll('[data-strike]').forEach((s) => s.setAttribute('data-strike', 'struck'));
        gsap.set('[data-strike]', { opacity: 1, scale: 1 });
        return;
      }

      // Flip into the case page, from the button or from the screenshot.
      // Deliberately NOT contextSafe: the layer's tween must outlive this
      // component, or unmounting the home page would revert it mid-flight.
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-flip-link]');
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const img = a.closest('[data-case]')?.querySelector<HTMLImageElement>('[data-case-shot]');
        if (!img) return;
        e.preventDefault();
        e.stopPropagation();
        const href = new URL(a.href).pathname;
        router.prefetch(href);
        departWithShot(img, () => router.push(href));
      };
      el.addEventListener('click', onClick, true);

      const mm = gsap.matchMedia();

      mm.add(`(min-width: ${motion.pinMinWidth}px)`, () => {
        const barH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) * 16 || 76;
        const viewport = el.querySelector<HTMLElement>('[data-cases-viewport]')!;
        const track = el.querySelector<HTMLElement>('[data-cases-track]')!;
        // Deterministic: each sheet is exactly one viewport wide, so the track is
        // (n - 1) viewports long. Never measured, so a refresh taken mid route
        // change (language switch) cannot return a wrong width.
        const distance = () => (cases.length - 1) * viewport.clientWidth;

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: viewport,
            start: `top top+=${barH}`,
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        gsap.to(el.querySelector('[data-cases-progress]'), {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: viewport, start: `top top+=${barH}`, end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
        });

        cases.forEach((c, i) => {
          const stamp = c.querySelector('[data-strike]');
          const sheet = c.querySelector('[data-case-sheet]');
          const shot = c.querySelector('[data-case-drift]');
          const rows = c.querySelectorAll('[data-case-row]');

          // Parallax: the screenshot drifts against the track inside its frame.
          gsap.set(shot, { scale: 1.08 });
          gsap.fromTo(
            shot,
            { xPercent: i === 0 ? 0 : -3 },
            {
              xPercent: 3,
              ease: 'none',
              scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
            },
          );

          // The sheet is pulled out once and stays out; the stamp lands on it.
          gsap.set(sheet, { clipPath: 'inset(0 0 100% 0)', yPercent: 6 });
          const pull = gsap.timeline({ paused: true, onComplete: () => { if (stamp) strike(stamp, 0.05); } });
          pull.to(sheet, { clipPath: 'inset(0 0 0% 0)', yPercent: 0, duration: 0.9, ease: 'power3.inOut' });

          if (i === 0) {
            ScrollTrigger.create({ trigger: c, start: 'top 70%', once: true, onEnter: () => pull.play() });
            return;
          }

          gsap.set(rows, { autoAlpha: 0, x: 80 });
          ScrollTrigger.create({
            trigger: c,
            containerAnimation: slide,
            start: 'left 70%',
            once: true,
            onEnter: () => {
              gsap.to(rows, { autoAlpha: 1, x: 0, duration: 0.9, ease: motion.easeEnter, stagger: motion.enterStagger });
              pull.play();
            },
          });
        });
      });

      mm.add(`(max-width: ${motion.pinMinWidth - 1}px)`, () => {
        cases.forEach((c) => {
          const stamp = c.querySelector('[data-strike]');
          const rows = c.querySelectorAll('[data-case-row]');
          gsap.set(rows, { autoAlpha: 0, y: motion.rise * 1.5 });
          ScrollTrigger.create({
            trigger: c,
            start: 'top 82%',
            once: true,
            onEnter: () => gsap.to(rows, { autoAlpha: 1, y: 0, duration: motion.enter, ease: motion.easeEnter, stagger: motion.enterStagger }),
          });
          if (stamp) {
            ScrollTrigger.create({ trigger: stamp, start: 'top 85%', once: true, onEnter: () => strike(stamp) });
          }
        });
      });

      return () => {
        el.removeEventListener('click', onClick, true);
        mm.revert();
      };
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
