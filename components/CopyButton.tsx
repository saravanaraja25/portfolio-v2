'use client';
import { useState } from 'react';

export default function CopyButton({ text, className = 'btn btn-sm' }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      data-copied={copied}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {}
      }}
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
