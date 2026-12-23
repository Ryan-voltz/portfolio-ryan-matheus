'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { prefersReducedMotion } from '@/lib/motion';
import { Play } from '@/components/Icons';

/**
 * A silent loop that plays while it is on screen; the click opens the full
 * video with sound. The native player is mounted only then: building its
 * controls stalls the page for hundreds of ms on a slow CPU, and it used to
 * happen in the middle of the scroll.
 */
export default function ServiceVideo({ src, loop, poster, label, play }: { src: string; loop: string; poster: string; label: string; play: string }) {
  const preview = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const v = preview.current;
    if (!v || prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else if (!v.paused) v.pause(); },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [open]);

  if (open) {
    return (
      <video controls autoPlay playsInline poster={poster} aria-label={label} className="mf-video">
        <source src={src} type="video/mp4" />
      </video>
    );
  }
  return (
    <button type="button" onClick={() => setOpen(true)} aria-label={`${play}: ${label}`} data-cursor="view" data-cursor-label={play} className="mf-video group relative block overflow-hidden">
      <Image src={poster} alt="" fill sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover" />
      <video ref={preview} muted loop playsInline preload="none" aria-hidden tabIndex={-1} className="absolute inset-0 size-full object-cover">
        <source src={loop} type="video/mp4" />
      </video>
      <span className="mf-dispatch pointer-events-none absolute bottom-4 left-4">
        <Play size={14} /> {play}
      </span>
    </button>
  );
}
