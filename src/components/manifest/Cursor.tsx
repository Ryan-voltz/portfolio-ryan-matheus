'use client';

import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/motion';

const MAGNETIC = '.mf-dispatch, .mf-ghost, [data-magnetic]';
const INTERACTIVE = 'a, button, summary, [role="button"], label';

/**
 * A two-part cursor on fine pointers only: a dot that tracks the pointer
 * exactly and a ring that follows with a short lag (quickTo). The ring grows
 * over anything clickable and opens into a labelled disc over a case
 * screenshot ([data-cursor="view"]). Actions are magnetic: they lean toward
 * the pointer and spring back when it leaves. Touch and reduced motion: off.
 */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || prefersReducedMotion()) return;
    const r = ring.current!;
    const d = dot.current!;
    const root = document.documentElement;
    root.classList.add('has-cursor');

    gsap.set([r, d], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const rx = gsap.quickTo(r, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.45, ease: 'power3.out' });
    const dx = gsap.quickTo(d, 'x', { duration: 0.08, ease: 'power3.out' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.08, ease: 'power3.out' });

    let shown = false;
    let mode: 'idle' | 'hover' | 'view' = 'idle';
    let magnet: HTMLElement | null = null;
    let mx: ((v: number) => void) | null = null;
    let my: ((v: number) => void) | null = null;
    // The magnet's resting centre, measured on entry and after a scroll only.
    let cx = 0;
    let cy = 0;
    let atY = 0;

    const setMode = (next: typeof mode, text = '') => {
      if (next === mode) return;
      mode = next;
      r.dataset.mode = next;
      if (label.current) label.current.textContent = text;
      const size = next === 'view' ? 96 : next === 'hover' ? 52 : 30;
      gsap.to(r, { width: size, height: size, duration: 0.4, ease: 'power3.out' });
      gsap.to(d, { scale: next === 'idle' ? 1 : 0, duration: 0.25, ease: 'power2.out' });
    };

    const release = () => {
      if (!magnet) return;
      gsap.to(magnet, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      magnet = null;
      mx = my = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!shown) {
        shown = true;
        gsap.set([r, d], { x: e.clientX, y: e.clientY });
        gsap.to([r, d], { autoAlpha: 1, duration: 0.3 });
      }
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);

      const t = e.target as HTMLElement;
      const view = t.closest<HTMLElement>('[data-cursor="view"]');
      if (view) setMode('view', view.dataset.cursorLabel ?? '');
      else if (t.closest(INTERACTIVE)) setMode('hover');
      else setMode('idle');

      const m = t.closest<HTMLElement>(MAGNETIC);
      const fresh = m !== magnet;
      if (fresh) {
        release();
        if (m) {
          magnet = m;
          mx = gsap.quickTo(m, 'x', { duration: 0.35, ease: 'power3.out' });
          my = gsap.quickTo(m, 'y', { duration: 0.35, ease: 'power3.out' });
        }
      }
      if (magnet && mx && my) {
        if (fresh || atY !== window.scrollY) {
          const b = magnet.getBoundingClientRect();
          cx = b.left + b.width / 2 - (gsap.getProperty(magnet, 'x') as number);
          cy = b.top + b.height / 2 - (gsap.getProperty(magnet, 'y') as number);
          atY = window.scrollY;
        }
        mx((e.clientX - cx) * 0.3);
        my((e.clientY - cy) * 0.4);
      }
    };

    const onLeave = () => {
      shown = false;
      release();
      gsap.to([r, d], { autoAlpha: 0, duration: 0.2 });
    };
    const onDown = () => gsap.fromTo(r, { scale: 1 }, { scale: 0.85, duration: 0.12, yoyo: true, repeat: 1 });

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    window.addEventListener('pointerdown', onDown);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.removeEventListener('pointerdown', onDown);
      release();
      root.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ring} aria-hidden className="mf-cursor-ring">
        <span ref={label} />
      </div>
      <div ref={dot} aria-hidden className="mf-cursor-dot" />
    </>
  );
}
