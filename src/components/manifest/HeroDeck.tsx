'use client';

import { useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { gsap, motion, prefersReducedMotion, registerGsap, strike, useGSAP } from '@/lib/motion';
import { ArrowRight, Play } from '@/components/Icons';
import Stamp from './Stamp';
import SiteReel from '@/components/SiteReel';

export type DeckItem = { slug: string; name: string; type: string; domain: string; href: string; shot: string };

type Props = {
  items: DeckItem[];
  label: string;
  live: string;
  pause: string;
  play: string;
  next: string;
};

/** Long enough to watch the site move before the next one comes. */
const HOLD = 6;
const VISIBLE = 3;

/** Where a card rests for each depth. 0 is the front; past VISIBLE it is hidden. */
const slot = (depth: number) => {
  const d = Math.min(depth, VISIBLE);
  return { xPercent: d * 10.5, yPercent: d * -11, scale: 1 - d * 0.06, rotation: 0, autoAlpha: depth < VISIBLE ? 1 : 0 };
};
const slotStyle = (depth: number): CSSProperties => {
  const s = slot(depth);
  return { zIndex: 20 - depth, opacity: s.autoAlpha, visibility: s.autoAlpha ? 'visible' : 'hidden', transform: `translate(${s.xPercent}%, ${s.yPercent}%) scale(${s.scale})` };
};

/**
 * The live sites as a deck of dispatched sheets. The front sheet is stamped,
 * then thrown off to the left while the ones behind step forward. Only
 * transform and opacity move. It stops on hover, on focus, off screen, in a
 * hidden tab and on the pause button. Reduced motion: it never runs by itself,
 * and "next" swaps the sheet without movement.
 */
export default function HeroDeck({ items, label, live, pause, play, next }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);
  // Screenshots mount a few sheets ahead of the front one, not all at once.
  const [reach, setReach] = useState(VISIBLE + 2);
  const api = useRef<{ advance: () => void; hold: (why: string, on: boolean) => void } | null>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      registerGsap();
      const el = root.current!;
      const stage = el.querySelector<HTMLElement>('[data-deck-stage]')!;
      const cards = gsap.utils.toArray<HTMLElement>('[data-deck-card]', el);
      const reduced = prefersReducedMotion();
      const n = cards.length;
      let order = cards.map((_, i) => i);
      let busy = false;
      let running: gsap.core.Timeline | null = null;
      const holds = new Set<string>();

      const stampOf = (i: number) => cards[i].querySelector<HTMLElement>('[data-strike]');
      const place = (i: number, depth: number) => gsap.set(cards[i], { ...slot(depth), zIndex: 20 - depth });
      // Replaces the server's inline transform with GSAP's own numbers. A hidden
      // sheet is prepared only when it is about to come forward.
      const ready = new Set<number>();
      const prepare = (i: number, depth: number) => {
        if (ready.has(i)) return;
        ready.add(i);
        gsap.set(cards[i], { clearProps: 'transform' });
        place(i, depth);
      };
      cards.slice(0, reduced ? n : VISIBLE).forEach((_, i) => prepare(i, i));

      const timer = gsap.delayedCall(HOLD, () => advance()).pause();
      const sync = () => { if (holds.size || busy || reduced) timer.pause(); else timer.restart(true); };

      const advance = contextSafe!(() => {
        // A quick second click lands the running swap and starts the next one.
        if (busy) running?.progress(1);
        const out = order[0];
        order = [...order.slice(1), out];
        setFront(order[0]);
        setReach((r) => Math.max(r, order[0] + VISIBLE + 2));
        if (reduced) {
          order.forEach((i, d) => place(i, d));
          return;
        }
        busy = true;
        timer.pause();
        const tl = gsap.timeline({ onComplete: () => { busy = false; sync(); } });
        running = tl;
        tl.to(cards[out], { xPercent: -9, yPercent: 12, rotation: -5, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0)
          .add(() => {
            place(out, n - 1);
            const s = stampOf(out);
            if (s) { s.setAttribute('data-strike', 'pending'); gsap.set(s, { opacity: 0, scale: 1.15 }); }
          });
        order.slice(0, VISIBLE).forEach((i, d) => {
          prepare(i, VISIBLE);
          gsap.set(cards[i], { zIndex: 19 - d });
          tl.to(cards[i], { ...slot(d), duration: 0.85, ease: motion.easeEnter }, 0.22 + d * 0.05);
        });
        const s = stampOf(order[0]);
        if (s) strike(s, 0.75, tl);
      });

      api.current = {
        advance,
        hold: (why, on) => { if (on) holds.add(why); else holds.delete(why); sync(); },
      };

      if (reduced) {
        cards.forEach((_, i) => { const s = stampOf(i); if (s) { s.setAttribute('data-strike', 'struck'); gsap.set(s, { opacity: 1, scale: 1 }); } });
        return;
      }

      // Arrival: the sheets fan out from behind the first one.
      holds.add('intro');
      const intro = gsap.timeline({ delay: 0.55, onComplete: () => { holds.delete('intro'); sync(); } });
      cards.slice(0, VISIBLE).forEach((c, d) => {
        intro.fromTo(c, { xPercent: 0, yPercent: 10, scale: 0.9 }, { ...slot(d), duration: 1.2, ease: motion.easeEnter }, d * 0.09);
      });
      const first = stampOf(0);
      if (first) strike(first, 0.95, intro);

      // The stage leans a few pixels toward the pointer.
      const fine = window.matchMedia('(pointer: fine)').matches;
      const lx = gsap.quickTo(stage, 'x', { duration: 0.9, ease: 'power3.out' });
      const ly = gsap.quickTo(stage, 'y', { duration: 0.9, ease: 'power3.out' });
      const onMove = (e: PointerEvent) => {
        lx((e.clientX / window.innerWidth - 0.5) * 22);
        ly((e.clientY / window.innerHeight - 0.5) * 16);
      };
      const hero = el.closest('section');
      if (fine) hero?.addEventListener('pointermove', onMove, { passive: true });

      const io = new IntersectionObserver(([e]) => {
        api.current?.hold('offscreen', !e.isIntersecting);
        // Layers cost work on every scrolled frame, so keep them only in view.
        stage.toggleAttribute('data-live', e.isIntersecting);
      }, { threshold: 0.1 });
      io.observe(el);
      const onVis = () => api.current?.hold('tab', document.hidden);
      document.addEventListener('visibilitychange', onVis);

      return () => {
        io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        hero?.removeEventListener('pointermove', onMove);
        api.current = null;
      };
    },
    { scope: root },
  );

  const item = items[front];
  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === 'mouse' && api.current?.hold('hover', true)}
      onPointerLeave={() => api.current?.hold('hover', false)}
      onFocus={() => api.current?.hold('focus', true)}
      onBlur={() => api.current?.hold('focus', false)}
    >
      <div className="pt-[8%] pr-[9%]">
        <div data-deck-stage className="relative aspect-[16/10.9]">
          {items.map((it, i) => (
            <a
              key={it.slug}
              data-deck-card
              data-cursor="view"
              data-cursor-label={it.name}
              href={it.href}
              target="_blank"
              rel="noreferrer noopener"
              tabIndex={i === front ? 0 : -1}
              aria-hidden={i !== front}
              aria-label={`${it.name}, ${it.type}`}
              style={slotStyle(i)}
              className="mf-deck-card"
            >
              <span className="mf-code flex items-center justify-between gap-3 border-b border-[var(--rule-strong)] px-3 py-2 normal-case tracking-[0.04em]">
                <span className="truncate">{it.domain}</span>
              </span>
              <span className="relative block">
              {i < reach ? <Image
                src={it.shot}
                alt=""
                width={1600}
                height={1000}
                sizes="(min-width: 1024px) 40vw, 88vw"
                priority={i === 0}
                loading={i === 0 ? undefined : 'eager'}
                fetchPriority={i === 0 ? 'high' : 'low'}
                draggable={false}
                className="block h-auto w-full"
              /> : null}
              <SiteReel slug={it.slug} active={i === front} />
              </span>
              <Stamp label={live} rotate={i % 2 ? 5 : -7} strike="pending" className="absolute bottom-4 right-4 bg-[var(--sheet)]" />
            </a>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--rule)] pt-4">
        <p className="min-w-0">
          <span className="block truncate font-semibold text-[var(--ink)]">{item.name}</span>
          <span className="block truncate text-sm text-[var(--ink-2)]">{item.type}</span>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <span className="mf-code mr-2">{front + 1}/{items.length}</span>
          <button
            type="button"
            className="mf-deck-btn motion-reduce:hidden"
            aria-label={paused ? play : pause}
            onClick={() => { const v = !paused; setPaused(v); api.current?.hold('user', v); }}
          >
            {paused ? <Play size={14} /> : (
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 2h3v10H3zM8 2h3v10H8z" /></svg>
            )}
          </button>
          <button type="button" className="mf-deck-btn" aria-label={next} onClick={() => api.current?.advance()}>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
