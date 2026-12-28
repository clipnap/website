'use client';
import { useState } from 'react';

export function Copy({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          },
          () => {},
        )
      }
      className="min-h-12 cursor-pointer rounded-[13px] bg-plum px-5 font-bold text-white transition-transform hover:scale-105 active:scale-95">
      <span aria-live="polite">{copied ? 'Copied' : 'Copy the address'}</span>
    </button>
  );
}
