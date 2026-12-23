'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

/** How long a frame rests in view before its film starts: a fast scroll past costs nothing. */
const REST = 350;

/**
 * One controller for every reel on the page: a single observer, and a cap on
 * how many films decode at once (one on phones, two on larger screens). The
 * most visible frames win. Nothing downloads before the page has loaded.
 */
const seen = new Map<HTMLVideoElement, number>();
let io: IntersectionObserver | null = null;
let timer = 0;

const play = () => {
  const small = window.matchMedia('(max-width: 1023px)').matches;
  const ranked = [...seen].filter(([, r]) => r >= 0.45).sort((a, b) => b[1] - a[1]).map(([v]) => v);
  const on = new Set(ranked.slice(0, small ? 1 : 2));
  seen.forEach((_, v) => {
    if (!on.has(v)) { if (!v.paused) v.pause(); return; }
    if (!v.src) v.src = `/reels/${small ? 'sm/' : ''}${v.dataset.slug}.mp4`;
    if (v.paused) v.play().catch(() => {});
  });
};
const schedule = () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(play, REST);
};
const queue = () => {
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
};

function watch(v: HTMLVideoElement) {
  io ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const film = e.target as HTMLVideoElement;
        if (!seen.has(film)) return;
        seen.set(film, e.intersectionRatio);
        if (e.intersectionRatio < 0.45 && !film.paused) film.pause();
      });
      queue();
    },
    { threshold: [0, 0.45, 0.7, 0.95] },
  );
  seen.set(v, 0);
  io.observe(v);
  return () => {
    io?.unobserve(v);
    seen.delete(v);
    v.pause();
    queue();
  };
}

/**
 * The real site, filmed while it scrolls (scripts/record-sites.mjs), laid over
 * its screenshot. Reduced motion and data saver keep the screenshot.
 */
export default function SiteReel({ slug, active = true }: { slug: string; active?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!v || !active || prefersReducedMotion() || net?.saveData) return;
    const show = () => v.setAttribute('data-on', '');
    v.addEventListener('playing', show);
    const stop = watch(v);
    return () => {
      stop();
      v.removeEventListener('playing', show);
    };
  }, [slug, active]);

  return <video ref={ref} data-slug={slug} muted loop playsInline preload="none" aria-hidden tabIndex={-1} className="mf-reel" />;
}
