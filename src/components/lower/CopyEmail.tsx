'use client';

import { useState } from 'react';
import { Copy, Check } from '@/components/Icons';

export default function CopyEmail({ email, label, done }: { email: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="mf-ghost max-w-full"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span className="truncate">{email}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? done : label}
      </span>
    </button>
  );
}
