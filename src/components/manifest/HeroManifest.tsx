'use client';

import { useRef, useState } from 'react';
import { afterFonts, gsap, motion, registerGsap, riseAndScramble, useGSAP, prefersReducedMotion, type SplitText } from '@/lib/motion';
import HeroDeck, { type DeckItem } from './HeroDeck';
import { ArrowRight, Copy, Check, WhatsApp } from '@/components/Icons';

type Props = {
  name: string;
  headline: string;
  offer: string;
  dispatch: string;
  dispatchHref: string;
  openLine: string;
  seeWork: string;
  email: string;
  copyEmail: string;
  copied: string;
  facts: string[];
  deck: { items: DeckItem[]; label: string; live: string; pause: string; play: string; next: string };
};

/**
 * First viewport. The name and the offer on the left, the live sites as a
 * running deck on the right. Every word is real HTML and readable before any
 * motion.
 */
export default function HeroManifest(p: Props) {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    (_ctx, contextSafe) => {
      registerGsap();
      const el = root.current;
      if (!el) return;
      const name = el.querySelector<HTMLElement>('[data-hero-name]');
      const veiled = el.querySelectorAll('[data-hero-name], [data-hero-rise]');

      if (prefersReducedMotion()) {
        gsap.set(veiled, { autoAlpha: 1 });
        return;
      }

      let split: SplitText | null = null;

      // Split only once the fonts are in: a split made on the fallback face
      // reflows when Archivo arrives, which is the jump that read as a stutter.
      afterFonts(
        contextSafe!(() => {
          if (!name) return;
          const tl = gsap.timeline({ defaults: { ease: motion.easeEnter } });
          split = riseAndScramble(name, tl, 0);
          tl.fromTo('[data-hero-rise]', { autoAlpha: 0, y: motion.rise * 1.6 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.25);
          // Counters: the numbers in the facts count up to their real value.
          el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
            const end = Number(n.dataset.count);
            const o = { v: 0 };
            tl.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => { n.textContent = String(Math.round(o.v)); } }, 0.6);
          });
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
        <div data-speed="0.9" className="flex flex-col lg:col-span-6">
          <h1 id="hero-name">
            <span data-hero-name className="mf-display block text-[clamp(3.4rem,min(10.5vw,17svh),9rem)]">
              {p.name}
            </span>
            <span data-hero-in className="mt-5 block text-[clamp(1.5rem,2.5vw,2.35rem)] font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
              {p.headline}
            </span>
          </h1>

          <p data-hero-in className="u-lead mt-6 max-w-[56ch]">
            {p.offer}{" "}
            <strong className="font-medium text-[var(--ink)]">{p.openLine}</strong>
          </p>

          <div data-hero-in className="mt-9 flex flex-wrap items-center gap-3">
            <a href={p.dispatchHref} target="_blank" rel="noreferrer noopener" className="mf-dispatch">
              <WhatsApp size={18} />
              {p.dispatch}
              <ArrowRight size={16} />
            </a>
            <a href="#work" className="mf-ghost">
              {p.seeWork}
              <ArrowRight size={14} />
            </a>
            <button type="button" onClick={copy} className="mf-ghost" aria-live="polite">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? p.copied : p.copyEmail}</span>
              <span className="hidden text-[var(--ink-3)] xl:inline">{p.email}</span>
            </button>
          </div>

          <ul data-hero-in className="mf-code mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--rule)] pt-5">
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

        {/* The work itself, in the first viewport */}
        <div data-hero-rise data-speed="1.04" className="lg:col-span-6">
          <HeroDeck {...p.deck} />
        </div>
      </div>
    </section>
  );
}
