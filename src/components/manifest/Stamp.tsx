import type { CSSProperties } from 'react';

type Props = {
  label: string;
  sub?: string;
  /** Degrees. Each stamp lands a little differently, like a real hand. */
  rotate?: number;
  className?: string;
  /** 'pending' until motion strikes it; omit for a stamp that is simply there. */
  strike?: 'pending' | 'struck';
};

/**
 * A clearance stamp. It marks a state that is true (a checkpoint passed, a
 * system live), never decoration. It is aria-hidden: the row it sits on says
 * the same thing in text.
 */
export default function Stamp({ label, sub, rotate = -6, className, strike }: Props) {
  return (
    <span
      aria-hidden
      className={`mf-stamp ${className ?? ''}`}
      data-strike={strike}
      style={{ '--stamp-rot': `${rotate}deg` } as CSSProperties}
    >
      {label}
      {sub ? <small>{sub}</small> : null}
    </span>
  );
}
