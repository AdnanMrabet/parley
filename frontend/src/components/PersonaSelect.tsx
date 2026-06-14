'use client';

import { useState } from 'react';
import { Persona } from '@/lib/contract';
import { PersonaCard } from './PersonaCard';
import { PersonaSkeleton } from './Skeleton';

interface PersonaSelectProps {
  personas: Persona[];
  loading: boolean;
  busy: boolean;
  pendingKey: string | null;
  onBegin: (persona: Persona) => void;
}

export function PersonaSelect({
  personas,
  loading,
  busy,
  pendingKey,
  onBegin,
}: PersonaSelectProps) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <section id="personas" aria-label="Choose your persona" style={{ padding: '40px 0 92px' }}>
      <div className="wrap">
        <p className="eyebrow" style={{ marginBottom: 14 }}>
          Choose your persona
        </p>
        <h2
          className="font-display"
          style={{ fontSize: 'clamp(30px, 5vw, 46px)', margin: 0, maxWidth: 700 }}
        >
          Each one will refuse you for a different reason.
        </h2>
        <p style={{ margin: '14px 0 0', color: 'var(--text-muted)', fontSize: 16, maxWidth: 560 }}>
          Read what moves them and what hardens them. Then open the room.
        </p>

        <div
          className="persona-grid"
          style={{
            marginTop: 38,
            display: 'flex',
            gap: 16,
            alignItems: 'stretch',
          }}
        >
          {loading && personas.length === 0
            ? [0, 1, 2].map((i) => (
                <div key={i} style={{ flex: 1 }}>
                  <PersonaSkeleton />
                </div>
              ))
            : personas.map((p) => (
                <PersonaCard
                  key={p.key}
                  persona={p}
                  active={active === p.key}
                  busy={busy && pendingKey === p.key}
                  onSelect={() => setActive(p.key)}
                  onBegin={() => onBegin(p)}
                />
              ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .persona-grid { flex-direction: column; }
        }
      `}</style>
    </section>
  );
}
