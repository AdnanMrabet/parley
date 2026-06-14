'use client';

import { motion } from 'framer-motion';
import { Shield, Coins, Scale, ArrowRight } from 'lucide-react';
import { Persona } from '@/lib/contract';
import { personaTone } from '@/lib/format';

interface PersonaCardProps {
  persona: Persona;
  active: boolean;
  busy: boolean;
  onSelect: () => void;
  onBegin: () => void;
}

function PersonaIcon({ keyName, color }: { keyName: string; color: string }) {
  const k = keyName.toUpperCase();
  if (k === 'SMUGGLER') return <Coins size={22} color={color} aria-hidden />;
  if (k === 'MAGISTRATE') return <Scale size={22} color={color} aria-hidden />;
  return <Shield size={22} color={color} aria-hidden />;
}

// A full-height character panel within the horizontal selector.
export function PersonaCard({ persona, active, busy, onSelect, onBegin }: PersonaCardProps) {
  const tone = personaTone(persona.key);

  return (
    <motion.article
      layout
      onClick={onSelect}
      animate={{
        borderColor: active ? tone.hue : 'var(--hairline)',
      }}
      className="panel"
      style={{
        position: 'relative',
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 360,
        cursor: 'pointer',
        flex: active ? '1.4 1 0' : '1 1 0',
        transition: 'flex 0.4s ease',
        overflow: 'hidden',
      }}
      aria-pressed={active}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 20% -10%, ${tone.hue}22, transparent 60%)`,
          opacity: active ? 1 : 0.4,
          transition: 'opacity 0.3s',
        }}
      />
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(8,8,14,0.6)',
            border: `1px solid ${tone.hue}55`,
          }}
        >
          <PersonaIcon keyName={persona.key} color={tone.hue} />
        </div>

        <h3 className="font-display" style={{ fontSize: 28, margin: '18px 0 4px' }}>
          {persona.name}
        </h3>
        <p style={{ margin: 0, fontSize: 12.5, color: tone.hue, fontWeight: 600 }}>{tone.tag}</p>

        <p
          style={{
            margin: '16px 0 0',
            fontSize: 14,
            lineHeight: 1.6,
            color: 'var(--text-muted)',
            flex: 1,
          }}
        >
          {persona.standpoint}
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            margin: '18px 0 16px',
            fontSize: 13,
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>Starting disposition</span>
          <span className="font-mono" style={{ fontWeight: 700, color: tone.hue }}>
            {persona.start} / 100
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onBegin();
          }}
          disabled={busy}
          className={`btn ${active ? 'btn-accent' : ''}`}
          style={{ width: '100%' }}
        >
          {busy ? 'Opening the room...' : 'Begin'}
          {!busy ? <ArrowRight size={16} aria-hidden /> : null}
        </button>
      </div>
    </motion.article>
  );
}
