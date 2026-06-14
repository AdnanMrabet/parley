'use client';

import { motion } from 'framer-motion';
import { dispositionColor, dispositionGlow } from '@/lib/format';

interface DispositionMeterProps {
  value: number;
  threshold: number;
  size?: 'lg' | 'sm';
}

// The morphing cool-to-warm meter. Animates to a new value each turn.
export function DispositionMeter({ value, threshold, size = 'lg' }: DispositionMeterProps) {
  const v = Math.max(0, Math.min(100, value));
  const color = dispositionColor(v);
  const glow = dispositionGlow(v);
  const big = size === 'lg';
  const trackH = big ? 16 : 10;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: big ? 12 : 7,
        }}
      >
        <span className="label" style={{ margin: 0 }}>
          Disposition
        </span>
        <span
          className="font-mono"
          style={{ fontSize: big ? 26 : 16, fontWeight: 700, color }}
          aria-live="polite"
        >
          {Math.round(v)}
          <span style={{ fontSize: big ? 14 : 11, color: 'var(--text-muted)' }}> / 100</span>
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={Math.round(v)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Persona disposition toward you"
        style={{
          position: 'relative',
          height: trackH,
          borderRadius: 999,
          background: 'rgba(8,8,14,0.85)',
          border: '1px solid var(--hairline)',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={false}
          animate={{ width: `${v}%`, backgroundColor: color }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            borderRadius: 999,
            boxShadow: `0 0 18px ${glow}`,
          }}
        />
        {/* threshold marker */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: `${threshold}%`,
            top: -2,
            bottom: -2,
            width: 2,
            background: 'var(--ember)',
            opacity: 0.85,
          }}
        />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 7,
          fontSize: 11,
          color: 'var(--text-muted)',
        }}
      >
        <span>Cold</span>
        <span style={{ color: 'var(--ember)' }}>Threshold {threshold}</span>
        <span>Won</span>
      </div>
    </div>
  );
}
