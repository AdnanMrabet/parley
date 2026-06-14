'use client';

import { motion } from 'framer-motion';
import { Turn } from '@/lib/contract';
import { shiftStyle } from '@/lib/format';

interface ChatTurnProps {
  turn: Turn;
  personaName: string;
}

function ShiftBadge({ shift, magnitude, delta }: { shift: string; magnitude: number; delta: number }) {
  const s = shiftStyle(shift);
  const sign = delta > 0 ? `+${delta}` : `${delta}`;
  return (
    <span
      className="tag"
      style={{ color: s.color, borderColor: `${s.color}55`, fontSize: 11 }}
      title={`The persona is ${s.verb}`}
    >
      {s.label}
      <span className="font-mono" style={{ opacity: 0.8 }}>
        {sign} ({magnitude})
      </span>
    </span>
  );
}

export function ChatTurn({ turn, personaName }: ChatTurnProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* challenger message, aligned right */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ display: 'flex', justifyContent: 'flex-end' }}
      >
        <div
          style={{
            maxWidth: '82%',
            background: 'linear-gradient(180deg, rgba(91,140,255,0.16), rgba(91,140,255,0.08))',
            border: '1px solid rgba(91,140,255,0.3)',
            borderRadius: '16px 16px 4px 16px',
            padding: '11px 15px',
          }}
        >
          <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
            You, turn {turn.n}
          </p>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {turn.message}
          </p>
        </div>
      </motion.div>

      {/* persona reply, aligned left */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.08 }}
        style={{ display: 'flex', justifyContent: 'flex-start' }}
      >
        <div
          className="panel-soft"
          style={{
            maxWidth: '82%',
            borderRadius: '16px 16px 16px 4px',
            padding: '11px 15px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 6,
            }}
          >
            <p className="font-display" style={{ margin: 0, fontSize: 15 }}>
              {personaName}
            </p>
            <ShiftBadge shift={turn.shift} magnitude={turn.magnitude} delta={turn.delta} />
          </div>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {turn.reply}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
