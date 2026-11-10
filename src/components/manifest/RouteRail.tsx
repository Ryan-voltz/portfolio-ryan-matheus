'use client';

import { useRef } from 'react';
import { gsap, registerGsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/lib/motion';

type Station = { id: string; name: string };

/**
 * The dispatch route, down the left edge on desktop. The line is drawn
 * (DrawSVG) as the page is read; each section is a stop on it, placed where
 * that section starts in the scroll, and it is marked once passed. The name
 * of the current stop reads beside it. Decorative: the header carries the
 * same stations as real links. Touch-sized screens and reduced motion: off.
 */
export default function RouteRail({ stations }: { stations: Station[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        el.dataset.on = 'true';
        const svg = el.querySelector('svg')!;
        const line = el.querySelector<SVGLineElement>('[data-rail-draw]')!;
        const base = el.querySelector<SVGLineElement>('[data-rail-base]')!;
        const stops = gsap.utils.toArray<HTMLElement>('[data-rail-stop]', el);

        const size = () => {
          const h = String(svg.clientHeight);
          line.setAttribute('y2', h);
          base.setAttribute('y2', h);
        };
        size();

        gsap.fromTo(
          line,
          { drawSVG: '0% 0%' },
          { drawSVG: '0% 100%', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.4, invalidateOnRefresh: true } },
        );

        const mark = (stop: HTMLElement, self: ScrollTrigger) => {
          stop.classList.toggle('is-here', self.isActive);
          stop.classList.toggle('is-passed', self.scroll() >= self.start);
        };
        const triggers = stops.map((stop) => {
          const target = document.getElementById(stop.dataset.for!);
          if (!target) return null;
          return ScrollTrigger.create({
            trigger: target,
            start: 'top 55%',
            end: 'bottom 55%',
            // Derived from the scroll position every time, never latched, so a
            // route change under a scrolled page cannot leave stale marks.
            onUpdate: (self) => mark(stop, self),
            onRefresh: (self) => mark(stop, self),
            onToggle: (self) => mark(stop, self),
          });
        });

        // Place each stop where its section starts along the drawn line.
        const place = () => {
          size();
          const max = ScrollTrigger.maxScroll(window) || 1;
          const h = svg.clientHeight;
          stops.forEach((stop, i) => {
            const st = triggers[i];
            const f = st ? gsap.utils.clamp(0, 1, st.start / max) : 0;
            gsap.set(stop, { y: f * h });
          });
        };
        ScrollTrigger.addEventListener('refresh', place);
        place();
        return () => ScrollTrigger.removeEventListener('refresh', place);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="mf-rail">
      <svg className="mf-rail-svg">
        <line data-rail-base x1="1" y1="0" x2="1" y2="100%" />
        <line data-rail-draw x1="1" y1="0" x2="1" y2="100%" />
      </svg>
      {stations.map((s) => (
        <span key={s.id} data-rail-stop data-for={s.id} className="mf-rail-stop">
          <i />
          <b>{s.name}</b>
        </span>
      ))}
    </div>
  );
}
