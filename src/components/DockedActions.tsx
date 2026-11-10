'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowOut } from './Icons';

type Props = {
  email: string;
  whatsappHref: string;
  status: string;
  cta: string;
  whatsappLabel: string;
};

/**
 * The issue stamp, docked where a thumb already rests.
 *
 * It arrives only once the hero's own action has scrolled out of reach, so the
 * page never puts two primary actions on screen at the same time, and it
 * carries the one fact a buyer is looking for at that moment — that Ryan is
 * open to work — beside the two channels Brazilian and international clients
 * actually use. Hidden entirely at ≥1024px, where the header's action is
 * always visible.
 */
export default function DockedActions({ email, whatsappHref, status, cta, whatsappLabel }: Props) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('top');
    const contact = document.getElementById('contact');

    let heroPast = false;
    let atContact = false;

    const update = () => {
      setShown(heroPast && !atContact);
    };

    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        heroPast = !entry.isIntersecting;
        update();
      },
      { threshold: 0.1 }
    );

    const contactObserver = new IntersectionObserver(
      ([entry]) => {
        atContact = entry.isIntersecting;
        update();
      },
      { threshold: 0.15 }
    );

    if (hero) heroObserver.observe(hero);
    if (contact) contactObserver.observe(contact);

    return () => {
      heroObserver.disconnect();
      contactObserver.disconnect();
    };
  }, []);

  return (
    <div className="dock" data-shown={shown} aria-hidden={!shown}>
      <p className="dock-status mf-code truncate text-[var(--ink-2)]" title={status}>
        {status}
      </p>

      <a href={`mailto:${email}`} className="mf-ghost min-h-11 shrink-0 px-3 py-2" tabIndex={shown ? undefined : -1}>
        {cta}
        <ArrowRight size={14} />
      </a>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer noopener"
        className="mf-dispatch min-h-11 shrink-0 px-4 py-2 text-sm"
        tabIndex={shown ? undefined : -1}
      >
        {whatsappLabel}
        <ArrowOut size={13} />
      </a>
    </div>
  );
}
