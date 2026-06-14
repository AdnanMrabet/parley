'use client';

import { ArrowDown, Swords, Trophy, Radio } from 'lucide-react';
import { Stats } from '@/lib/contract';
import { formatInt } from '@/lib/format';
import { LiquidBackdrop } from './LiquidBackdrop';

interface HeroProps {
  stats: Stats | null;
  loading: boolean;
  onEnter: () => void;
}

// Splits a phrase into kinetic, breathing word-spans.
function Kinetic({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <span className="kinetic">
      {words.map((w, i) => (
        <span key={`${w}-${i}`} style={{ ['--k-delay' as string]: `${i * 0.22}s` }}>
          {w}
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
}

function Chip({
  icon,
  label,
  value,
  loading,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  loading: boolean;
}) {
  return (
    <div
      className="panel-soft"
      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 15px' }}
    >
      <span aria-hidden style={{ display: 'grid', placeItems: 'center', color: 'var(--cool)' }}>
        {icon}
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
        <span className="font-mono" style={{ fontSize: 15, fontWeight: 600 }}>
          {loading ? '...' : value}
        </span>
      </span>
    </div>
  );
}

export function Hero({ stats, loading, onEnter }: HeroProps) {
  return (
    <section
      aria-label="Introduction"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <LiquidBackdrop color="var(--cool)" />
      <div className="wrap" style={{ position: 'relative', zIndex: 1, padding: '120px 22px 80px' }}>
        <p className="eyebrow" style={{ marginBottom: 22 }}>
          A persuasion duel on GenLayer
        </p>
        <h1
          className="font-display"
          style={{ fontSize: 'clamp(44px, 8vw, 92px)', margin: 0, maxWidth: 900 }}
        >
          <Kinetic text="Change a mind" />
          <br />
          <span style={{ color: 'var(--cool)' }}>
            <Kinetic text="that refuses to change." />
          </span>
        </h1>
        <p
          style={{
            margin: '26px 0 0',
            maxWidth: 600,
            fontSize: 'clamp(16px, 2.2vw, 19px)',
            lineHeight: 1.62,
            color: 'var(--text-muted)',
          }}
        >
          Pick a persona with a reason to resist you. Argue, turn by turn. An on-chain AI replies in
          character and its disposition shifts under validator consensus. Warm it past the threshold
          before your turns run out.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 34 }}>
          <button onClick={onEnter} className="btn btn-accent" style={{ minWidth: 190 }}>
            <Swords size={17} aria-hidden />
            Enter a parley
          </button>
          <a href="#how" className="btn btn-ghost">
            See how it works
            <ArrowDown size={15} aria-hidden />
          </a>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 40 }}>
          <Chip
            icon={<Radio size={17} aria-hidden />}
            label="Network"
            value="Bradbury"
            loading={false}
          />
          <Chip
            icon={<Swords size={17} aria-hidden />}
            label="Parleys opened"
            value={formatInt(stats?.duels ?? 0)}
            loading={loading && !stats}
          />
          <Chip
            icon={<Trophy size={17} aria-hidden />}
            label="Minds won"
            value={formatInt(stats?.wins ?? 0)}
            loading={loading && !stats}
          />
        </div>
      </div>
    </section>
  );
}
