'use client';

import { useEffect, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, registerGsap, ScrollSmoother, ScrollTrigger, whenIdle } from '@/lib/motion';

/**
 * Wraps the scrolling page in ScrollSmoother's wrapper/content pair. The
 * header, the docked bar and the scroll trace live OUTSIDE this wrapper:
 * fixed elements inside a transformed container would scroll away.
 *
 * In-page anchors (#work, #contact, the mobile index) are routed through the
 * smoother, because a native jump measures the transformed position.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    registerGsap();

    // Section wipes: each toned section enters with a diagonal wedge of its own
    // ground cut into the one above, which flattens as it rises. The wedge is a
    // ::before scaled by --wipe, so the scrub only ever moves a transform.
    // The stylesheet already starts them at 1, so they can be set up late.
    const wipes: gsap.core.Tween[] = [];
    const cancelWipes = prefersReducedMotion()
      ? undefined
      : whenIdle(() => {
          document.querySelectorAll<HTMLElement>('#smooth-content .mf-wipe').forEach((s) => {
            wipes.push(
              gsap.fromTo(
                s,
                { '--wipe': 1 },
                { '--wipe': 0, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 40%', scrub: true } },
              ),
            );
          });
        });

    // Children created their triggers before this parent effect ran; one
    // refresh after everything mounted settles every start/end and pin.
    ScrollTrigger.sort();
    const id = requestAnimationFrame(() => settle());
    // Measure again once the page has really settled: after a language switch
    // the first refresh can run before fonts and images are laid out.
    // A refresh costs a full layout, so skip it when the page height is the same.
    const page = document.getElementById('smooth-content');
    let measured = -1;
    const settle = () => {
      const h = page?.offsetHeight ?? 0;
      if (h === measured) return;
      ScrollTrigger.refresh();
      measured = page?.offsetHeight ?? 0;
    };
    const t1 = window.setTimeout(settle, 400);
    const t2 = window.setTimeout(settle, 1400);
    if ('fonts' in document) document.fonts.ready.then(settle);
    window.addEventListener('load', settle);

    const offset = () => {
      const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) * 16;
      return Number.isFinite(bar) ? bar : 76;
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      const smoother = ScrollSmoother.get();
      e.preventDefault();
      if (smoother) smoother.scrollTo(target, true, `top ${offset()}px`);
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset(), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      history.replaceState(null, '', url.hash);
    };
    document.addEventListener('click', onClick);

    // Arriving with a hash (e.g. /pt#work from a case page)
    if (window.location.hash) {
      const t = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      const s = ScrollSmoother.get();
      if (t && s) setTimeout(() => s.scrollTo(t, false, `top ${offset()}px`), 60);
    }

    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('load', settle);
      cancelWipes?.();
      wipes.forEach((w) => { w.scrollTrigger?.kill(); w.kill(); });
      document.removeEventListener('click', onClick);
      ScrollSmoother.get()?.kill();
    };
  }, []);

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content" className="pt-[var(--bar-h)]">
        {children}
      </div>
    </div>
  );
}
