'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface CopyableProps {
  value: string;
  label?: string;
  display?: string;
  className?: string;
}

export function Copyable({ value, label, display, className }: CopyableProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard may be unavailable */
    }
  };

  return (
    <button
      onClick={copy}
      aria-label={label ?? `Copy ${value}`}
      className={`font-mono ${className ?? ''}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        background: 'transparent',
        border: 'none',
        color: 'inherit',
        padding: 2,
        fontSize: 'inherit',
        minHeight: 'auto',
      }}
    >
      <span>{display ?? value}</span>
      {copied ? (
        <Check size={13} color="var(--accent)" aria-hidden />
      ) : (
        <Copy size={13} color="var(--text-muted)" aria-hidden />
      )}
      <AnimatePresence>
        {copied ? (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: -2 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--surface-2)',
              border: '1px solid var(--hairline)',
              color: 'var(--accent)',
              fontSize: 11,
              padding: '3px 8px',
              borderRadius: 6,
              whiteSpace: 'nowrap',
            }}
          >
            Copied
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}
