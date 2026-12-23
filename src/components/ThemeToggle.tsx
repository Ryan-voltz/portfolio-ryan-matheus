'use client';

import { useEffect } from 'react';
import { Sun, Moon } from './Icons';

type Props = {
  className?: string;
  ariaLabel?: string;
};

export default function ThemeToggle({ className, ariaLabel = 'Alternar tema claro/escuro' }: Props) {
  // Switching locale re-renders the root layout — which owns <html> — for
  // the new locale param. That wipes the `dark` class and `data-theme`
  // attribute this component sets imperatively, since neither is part of
  // <html>'s actual render output; they only ever existed as a DOM mutation
  // layered on top of it. Re-apply the stored preference every time this
  // component (re)mounts so a locale switch can't silently revert the
  // reader's theme choice back to the OS/browser default.
  useEffect(() => {
    try {
      const stored = localStorage.getItem('theme');
      const theme = stored === 'light' || stored === 'dark'
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.classList.toggle('dark', theme === 'dark');
    } catch {
      // localStorage may be disabled
    }
  }, []);

  const toggle = () => {
    const isDark = document.documentElement.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // localStorage may be disabled
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={ariaLabel}
      title="Alternar tema claro/escuro"
      className={`relative flex h-11 w-11 lg:h-9 lg:w-9 shrink-0 items-center justify-center border border-[var(--rule)] bg-[var(--sheet)] text-[var(--ink-2)] transition-colors duration-200 hover:border-[var(--brand)] hover:bg-[var(--field)] hover:text-[var(--brand-ink)] focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${className ?? ''}`}
    >
      <Sun size={15} className="hidden dark:block transition-transform duration-300 hover:rotate-45" />
      <Moon size={15} className="block dark:hidden transition-transform duration-300 hover:-rotate-12" />
    </button>
  );
}
