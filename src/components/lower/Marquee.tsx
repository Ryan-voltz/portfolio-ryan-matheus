'use client';

import { useRef } from 'react';
import { gsap, registerGsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/lib/motion';

/**
 * A running belt of words. It drifts on its own, speeds up with the scroll
 * velocity and turns direction with it, then eases back to its idle pace.
 * Paused while off screen. Reduced motion: a plain wrapped list.
 */
export default function Marquee({ items }: { items: readonly string[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      el.dataset.running = 'true';
      const track = el.querySelector<HTMLElement>('[data-marquee-track]')!;

      const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 38, repeat: -1, paused: true });
      let dir = 1;
      const pace = { v: 1 };
      const settle = gsap.quickTo(pace, 'v', {
        duration: 0.9,
        ease: 'power3.out',
        onUpdate: () => { loop.timeScale(pace.v); },
      });

      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (Math.abs(v) > 40) dir = v > 0 ? 1 : -1;
          const boost = gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 350);
          settle(dir, dir * boost);
        },
      });
    },
    { scope: root },
  );

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((s) => (
        <li key={s} className="flex items-center whitespace-nowrap px-5 font-sans text-[clamp(1.6rem,1rem+2.6vw,3.25rem)] font-bold tracking-[-0.03em] text-[var(--ink)] md:px-8">
          {s}
          <span aria-hidden className="ml-10 inline-block size-2.5 rotate-45 border-2 border-[var(--stamp)] md:ml-16" />
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={root} className="mf-marquee overflow-hidden">
      <div data-marquee-track className="flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
