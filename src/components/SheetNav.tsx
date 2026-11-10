'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export type Station = { id: string; name: string };

/**
 * The manifest index, below 1024px only. A 44px button opens a native
 * <dialog> listing every station as a 52px row; Escape and the backdrop
 * close it and focus returns to the button. Extra controls (locale) ride
 * inside the sheet so the phone header keeps only logo, theme and menu.
 */
export default function SheetNav({
  stations,
  label,
  closeLabel = 'Close',
  children,
}: {
  stations: Station[];
  label: string;
  closeLabel?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClose = () => setOpen(false);
    d.addEventListener('close', onClose);
    return () => d.removeEventListener('close', onClose);
  }, []);

  const show = () => {
    ref.current?.showModal();
    setOpen(true);
  };
  const hide = () => ref.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="mf-ghost h-11 min-h-11 w-11 justify-center p-0"
      >
        <span className="sr-only">{label}</span>
        <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M2 5h14M2 9h14M2 13h14" />
        </svg>
      </button>

      <dialog
        ref={ref}
        aria-label={label}
        onClick={(e) => {
          if (e.target === ref.current) hide();
        }}
        className="mf-navsheet"
      >
        <div className="flex items-center justify-between border-b border-[var(--rule-strong)] px-5 py-3">
          <p className="mf-code text-[var(--ink)]">{label}</p>
          <button type="button" onClick={hide} className="mf-ghost h-11 min-h-11 px-3 py-0">
            {closeLabel}
          </button>
        </div>
        <ol>
          {stations.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={hide}
                className="mf-row min-h-[3.25rem] grid-cols-1 items-center px-5 py-3 text-lg font-semibold text-[var(--ink)] no-underline"
              >
                {s.name}
              </a>
            </li>
          ))}
        </ol>
        {children ? <div className="border-t border-[var(--rule-strong)] px-5 py-4">{children}</div> : null}
      </dialog>
    </div>
  );
}
