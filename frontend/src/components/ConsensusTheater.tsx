'use client';

import { motion } from 'framer-motion';
import { Loader2, Check, Info } from 'lucide-react';
import { LeaderDraft } from '@/lib/contract';
import { shiftStyle } from '@/lib/format';
import { TxPhase } from '@/hooks/useTransaction';

interface ConsensusTheaterProps {
  phase: TxPhase;
  liveStatus: string;
  draft: LeaderDraft | null;
}

const STAGES = [
  { key: 'wallet', label: 'Signing your turn', match: ['wallet'] },
  { key: 'submitted', label: 'Sent to Bradbury', match: ['submitted', 'pending'] },
  {
    key: 'leader',
    label: 'The persona considers your words',
    match: ['proposing', 'committing', 'leader_timeout'],
  },
  { key: 'validators', label: 'Validators weigh the shift', match: ['revealing', 'validators_timeout'] },
  { key: 'sealed', label: 'Verdict sealed', match: ['accepted', 'finalized', 'confirmed'] },
];

function stageIndex(phase: TxPhase, status: string): number {
  const s = status.toLowerCase();
  if (phase === 'confirmed') return STAGES.length - 1;
  if (phase === 'wallet') return 0;
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (STAGES[i].match.includes(s)) return i;
  }
  if (phase === 'submitted') return 1;
  if (phase === 'consensus') return 2;
  return 1;
}

export function ConsensusTheater({ phase, liveStatus, draft }: ConsensusTheaterProps) {
  const active = stageIndex(phase, liveStatus);
  const isTimeout = /timeout/i.test(liveStatus);
  const leaning = draft?.shift ? shiftStyle(draft.shift) : null;

  return (
    <div className="panel" style={{ padding: 22 }}>
      <p className="eyebrow" style={{ marginBottom: 18 }}>
        Consensus in progress
      </p>

      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 13 }}>
        {STAGES.map((stage, i) => {
          const done = i < active;
          const current = i === active;
          return (
            <li key={stage.key} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                aria-hidden
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  background: done || current ? 'rgba(91,140,255,0.16)' : 'rgba(8,8,14,0.6)',
                  border: `1px solid ${done || current ? 'var(--cool)' : 'var(--hairline)'}`,
                }}
              >
                {done ? (
                  <Check size={14} color="var(--cool)" aria-hidden />
                ) : current ? (
                  <Loader2 size={14} color="var(--cool)" className="animate-spin" aria-hidden />
                ) : (
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--text-muted)' }} />
                )}
              </span>
              <span
                style={{
                  fontSize: 14.5,
                  color: done || current ? 'var(--text-high)' : 'var(--text-muted)',
                  fontWeight: current ? 600 : 400,
                }}
              >
                {stage.label}
              </span>
            </li>
          );
        })}
      </ol>

      {isTimeout ? (
        <div
          style={{
            marginTop: 16,
            display: 'flex',
            gap: 9,
            alignItems: 'flex-start',
            fontSize: 13,
            color: 'var(--cool)',
          }}
        >
          <Info size={15} aria-hidden style={{ marginTop: 1 }} />
          <span>
            A leader timed out. The network is rotating to another and carrying on. This is normal,
            not an error.
          </span>
        </div>
      ) : null}

      {leaning ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel-soft"
          style={{ marginTop: 18, padding: '14px 16px' }}
        >
          <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
            The persona&apos;s leaning, sealing under consensus
          </p>
          <p style={{ margin: '7px 0 0', display: 'flex', alignItems: 'center', gap: 9 }}>
            <span
              className="tag"
              style={{ color: leaning.color, borderColor: `${leaning.color}55` }}
            >
              {leaning.label}
            </span>
            <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              It is {leaning.verb}.
            </span>
          </p>
          {draft?.reply ? (
            <p
              style={{
                margin: '11px 0 0',
                fontSize: 14,
                lineHeight: 1.55,
                color: 'var(--text-high)',
                fontStyle: 'italic',
                opacity: 0.92,
              }}
            >
              {draft.reply}
            </p>
          ) : null}
        </motion.div>
      ) : (
        <p style={{ margin: '16px 0 0', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.55 }}>
          An AI turn can take one to five minutes while validators reach agreement. Stay on this
          page; the verdict will arrive here.
        </p>
      )}
    </div>
  );
}
