'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';

/**
 * The interaction thesis as code. Every animation on the site reads its timing
 * from here; nothing invents its own duration or curve.
 *
 *   scroll   ScrollSmoother, smooth 1.1s on wheel/trackpad, native on touch,
 *            data-speed / data-lag parallax on a few chosen layers
 *   enter    600-900ms, expo.out, rows rise 12-24px, stagger 70ms
 *   name     masked line rise + scramble that settles on the real letters
 *   cases    ≥1024px: one horizontal track, pinned and scrubbed
 *   stamp    180ms power4.out, scale 1.15 → 1, then its outer ring is drawn
 *   wipe     each section enters with a diagonal edge that flattens on scroll
 *   cursor   ring + dot on fine pointers, actions are magnetic
 *   flip     home → case: the screenshot grows into the case page
 *   reduced  nothing moves, every stamp is already struck
 */
export const motion = {
  enter: 0.8,
  enterStagger: 0.07,
  rise: 14,
  stamp: 0.18,
  stampGap: 0.12,
  ring: 0.5,
  easeEnter: 'expo.out',
  easeStamp: 'power4.out',
  pinMinWidth: 1024,
  smooth: 1.1,
  scrambleChars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#',
} as const;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let registered = false;

/**
 * Registers the plugins and, on the first call while a smooth wrapper is in the
 * DOM, creates the ScrollSmoother. Every motion component calls this before it
 * creates a ScrollTrigger, so the smoother always exists first and every pin
 * is set up for the transformed scroller (pinType: transform).
 */
export function registerGsap() {
  if (typeof window === 'undefined') return;
  // A language switch re-renders <html> and drops the class the head script set;
  // every motion component calls this first, so it is put back before anything
  // is measured. (The class gates the entrance veil and the cases track layout.)
  document.documentElement.classList.add('js-motion');
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, ScrambleTextPlugin, DrawSVGPlugin, useGSAP);
    ScrollTrigger.config({ ignoreMobileResize: true });
    gsap.ticker.lagSmoothing(500, 33);
    registered = true;
  }
  // Touch-only screens scroll natively, so they skip the smoother altogether.
  if (!ScrollSmoother.get() && !prefersReducedMotion() && ScrollTrigger.isTouch !== 1) {
    const wrapper = document.getElementById('smooth-wrapper');
    const content = document.getElementById('smooth-content');
    if (wrapper && content) {
      ScrollSmoother.create({
        wrapper,
        content,
        smooth: motion.smooth,
        smoothTouch: false,
        effects: true,
        normalizeScroll: false,
      });
    }
  }
}

/**
 * Run `fn` once the display face is in, so split text never reflows
 * mid-animation. It does not wait for the mono face, which only sets labels.
 */
export function afterFonts(fn: () => void) {
  if (typeof document === 'undefined' || !('fonts' in document)) return fn();
  if (document.fonts.status === 'loaded') return fn();
  const face = getComputedStyle(document.documentElement).getPropertyValue('--font-archivo').split(',')[0];
  document.fonts.load(`800 40px ${face || 'sans-serif'}`).then(fn, fn);
}

/**
 * Set up below-the-fold motion in small pieces while the browser is idle,
 * one job per slice, in the order the sections mounted. Doing it all at once
 * froze the page during load on a phone. Returns the cancel function.
 */
const jobs: (() => void)[] = [];
let pumping = false;
const slice = (fn: () => void) =>
  typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 300 }) : setTimeout(fn, 30);
const pump = () => {
  jobs.shift()?.();
  if (jobs.length) slice(pump);
  else { pumping = false; ScrollTrigger.sort(); }
};
export function whenIdle(fn: () => void) {
  jobs.push(fn);
  if (!pumping) { pumping = true; slice(pump); }
  return () => { const i = jobs.indexOf(fn); if (i >= 0) jobs.splice(i, 1); };
}

/**
 * The display name: each line rises out of its mask while its letters scramble
 * and settle on the real word. Returns the split so the caller can revert it.
 */
export function riseAndScramble(name: HTMLElement, tl: gsap.core.Timeline, at = 0) {
  const split = SplitText.create(name, { type: 'lines', mask: 'lines', linesClass: 'pb-[0.06em] whitespace-nowrap' });
  tl.set(name, { autoAlpha: 1 }, at).from(split.lines, { yPercent: 105, duration: 1.15, stagger: 0.09 }, at);
  split.lines.forEach((line, i) => {
    const text = line.textContent ?? '';
    tl.to(
      line,
      {
        duration: 1.1,
        ease: 'none',
        scrambleText: { text, chars: motion.scrambleChars, revealDelay: 0.35, speed: 0.7 },
      },
      at + 0.05 + i * 0.09,
    );
  });
  return split;
}

/**
 * Draws the outer ring of a stamp with DrawSVG. The ring replaces the CSS
 * outline only while JS runs; without JS the outline is simply there.
 */
function ring(el: HTMLElement, delay: number) {
  if (el.querySelector(':scope > svg.mf-stamp-ring')) return;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (!w || !h) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'mf-stamp-ring');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', String(w + 8));
  svg.setAttribute('height', String(h + 8));
  const rect = document.createElementNS(ns, 'rect');
  rect.setAttribute('x', '1.5');
  rect.setAttribute('y', '1.5');
  rect.setAttribute('width', String(w + 5));
  rect.setAttribute('height', String(h + 5));
  svg.appendChild(rect);
  el.appendChild(svg);
  el.classList.add('is-ringed');
  gsap.fromTo(rect, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: motion.ring, ease: 'power2.inOut', delay });
}

/** Strike one or more stamps: scale 1.15 → 1 with a short settle, then the ring is drawn. */
export function strike(targets: gsap.TweenTarget, at = 0, tl?: gsap.core.Timeline) {
  const tween = {
    opacity: 1,
    scale: 1,
    duration: motion.stamp,
    ease: motion.easeStamp,
    stagger: motion.stampGap,
    onStart() {
      gsap.utils.toArray<HTMLElement>(targets as gsap.DOMTarget).forEach((el, i) => {
        el.setAttribute('data-strike', 'struck');
        ring(el, motion.stamp * 0.6 + i * motion.stampGap);
      });
    },
  };
  if (tl) return tl.to(targets, tween, at);
  return gsap.to(targets, { ...tween, delay: at });
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText, useGSAP };
