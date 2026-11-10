'use client';

import { useRef, useState } from 'react';
import { afterFonts, gsap, motion, registerGsap, riseAndScramble, strike, useGSAP, prefersReducedMotion, type SplitText } from '@/lib/motion';
import Stamp from './Stamp';
import { ArrowRight, Copy, Check, WhatsApp } from '@/components/Icons';

type Checkpoint = { name: string; detail: string };

type Props = {
  kicker: string;
  consignee: string;
  name: string;
  headline: string;
  offer: string;
  dispatch: string;
  dispatchHref: string;
  openLine: string;
  hire: string;
  hireHref: string;
  email: string;
  copyEmail: string;
  copied: string;
  facts: string[];
  checkpointsLabel: string;
  checkpointsNote: string;
  stamp: string;
  stampBy: string;
  checkpoints: Checkpoint[];
  manifestCode: string;
};

const ROTATIONS = [-7, -4, -8, -3, -6];

/**
 * First viewport. The name is the consignee of the manifest; the right column
 * is the clearance route, and on arrival each checkpoint is stamped in its
 * numbered order. Every word is real HTML and readable before any motion.
 */
export default function HeroManifest(p: Props) {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    (_ctx, contextSafe) => {
      registerGsap();
      const el = root.current;
      if (!el) return;
      const stamps = el.querySelectorAll<HTMLElement>('[data-strike]');
      const name = el.querySelector<HTMLElement>('[data-hero-name]');
      const veiled = el.querySelectorAll('[data-hero-name], [data-hero-rise], [data-cp-row]');

      if (prefersReducedMotion()) {
        stamps.forEach((s) => s.setAttribute('data-strike', 'struck'));
        gsap.set(stamps, { opacity: 1, scale: 1 });
        gsap.set(veiled, { autoAlpha: 1 });
        return;
      }

      let split: SplitText | null = null;

      // Split only once the fonts are in: a split made on the fallback face
      // reflows when Archivo arrives, which is the jump that read as a stutter.
      afterFonts(
        contextSafe!(() => {
          if (!name) return;
          // DrawSVG measures the line from its attributes, so give it pixels.
          const route = el.querySelector<SVGLineElement>('[data-cp-route]');
          if (route?.ownerSVGElement) route.setAttribute('y2', String(route.ownerSVGElement.clientHeight));
          const tl = gsap.timeline({ defaults: { ease: motion.easeEnter } });
          split = riseAndScramble(name, tl, 0);
          tl.fromTo('[data-hero-rise]', { autoAlpha: 0, y: motion.rise * 1.6 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.25)
            .fromTo('[data-cp-row]', { autoAlpha: 0, x: 18 }, { autoAlpha: 1, x: 0, duration: 0.9, stagger: 0.07 }, 0.35)
            .from('[data-cp-rule]', { scaleX: 0, transformOrigin: '0 50%', duration: 1, stagger: 0.07, ease: 'power3.out' }, 0.35)
            .from('[data-cp-route]', { drawSVG: '0% 0%', duration: 1.4, ease: 'power2.inOut' }, 0.4);
          // Counters: the numbers in the facts count up to their real value.
          el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
            const end = Number(n.dataset.count);
            const o = { v: 0 };
            tl.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => { n.textContent = String(Math.round(o.v)); } }, 0.6);
          });
          strike(stamps, 0.95, tl);
        }),
      );

      return () => split?.revert();
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(p.email);
    } catch {
      /* clipboard blocked: the address stays visible in the contact section */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section ref={root} id="top" aria-labelledby="hero-name" className="relative overflow-hidden">
      <div className="sheet grid min-h-[calc(100svh-var(--bar-h))] gap-x-12 gap-y-14 pb-20 pt-8 md:pt-12 lg:grid-cols-12 lg:items-center lg:pb-20">
        {/* Consignee block */}
        <div data-speed="0.9" className="flex flex-col lg:col-span-7">
          <h1 id="hero-name">
            <span data-hero-name className="mf-display block text-[clamp(3.4rem,min(10.5vw,17svh),9rem)]">
              {p.name}
            </span>
            <span data-hero-rise className="mt-6 block max-w-[34ch] text-[clamp(1.1rem,1.6vw,1.45rem)] font-semibold leading-snug tracking-[-0.015em] text-[var(--ink)]">
              {p.headline}
            </span>
          </h1>

          <p data-hero-rise className="u-lead mt-6 max-w-[56ch]">
            {p.offer}{" "}
            <strong className="font-medium text-[var(--ink)]">{p.openLine}</strong>
          </p>

          <div data-hero-rise className="mt-9 flex flex-wrap items-center gap-3">
            <a href={p.dispatchHref} target="_blank" rel="noreferrer noopener" className="mf-dispatch">
              <WhatsApp size={18} />
              {p.dispatch}
              <ArrowRight size={16} />
            </a>
            <a href={p.hireHref} target="_blank" rel="noreferrer noopener" className="mf-ghost">
              {p.hire}
              <ArrowRight size={14} />
            </a>
            <button type="button" onClick={copy} className="mf-ghost" aria-live="polite">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? p.copied : p.copyEmail}</span>
              <span className="hidden text-[var(--ink-3)] xl:inline">{p.email}</span>
            </button>
          </div>

          <ul data-hero-rise className="mf-code mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--rule)] pt-5">
            {p.facts.map((f) => {
              const m = /^(\d+)(.*)$/.exec(f);
              return (
                <li key={f} className="text-[var(--ink-2)]">
                  {m ? (
                    <>
                      <span data-count={m[1]} className="u-num text-[var(--ink)]">{m[1]}</span>
                      {m[2]}
                    </>
                  ) : (
                    f
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Clearance route */}
        <div data-speed="1.06" className="lg:col-span-5">
          <div className="relative border border-[var(--rule-strong)] bg-[var(--sheet)]">
            {/* The route line joining the checkpoint numbers, drawn on arrival */}
            <svg aria-hidden className="pointer-events-none absolute bottom-[3.75rem] left-[0.6rem] top-[3.4rem] h-[calc(100%-7.15rem)] w-[2px] overflow-visible">
              <line data-cp-route x1="1" y1="0" x2="1" y2="100%" stroke="var(--stamp)" strokeWidth="1.5" />
            </svg>
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--rule-strong)] px-5 py-3">
              <h2 className="mf-code text-[var(--ink)]">{p.checkpointsLabel}</h2>
              <span className="mf-code">01-0{p.checkpoints.length}</span>
            </div>
            <ol>
              {p.checkpoints.map((cp, i) => (
                <li key={cp.name} data-cp-row className="relative grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 px-5 py-4">
                  <span className="mf-code text-[var(--ink-3)]">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block font-semibold tracking-[-0.01em] text-[var(--ink)]">{cp.name}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-[var(--ink-2)]">{cp.detail}</span>
                    <span className="sr-only">: {p.stamp}</span>
                  </span>
                  <Stamp label={p.stamp} sub={p.stampBy} rotate={ROTATIONS[i % ROTATIONS.length]} strike="pending" className="justify-self-end" />
                  <span data-cp-rule aria-hidden className="absolute inset-x-5 bottom-0 h-px bg-[var(--rule)]" />
                </li>
              ))}
            </ol>
            <p className="mf-code border-t border-[var(--rule-strong)] px-5 py-3 normal-case tracking-[0.04em]">{p.checkpointsNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
