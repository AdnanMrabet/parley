'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Trophy, Frown, X, ArrowLeft, Wallet, AlertTriangle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Duel, Persona } from '@/lib/contract';
import { dispositionColor, shortAddress, statusStyle } from '@/lib/format';
import { TxState } from '@/hooks/useTransaction';
import { ChatTurn } from './ChatTurn';
import { ConsensusTheater } from './ConsensusTheater';
import { DispositionMeter } from './DispositionMeter';
import { MessageComposer } from './MessageComposer';

interface DuelRoomProps {
  duel: Duel;
  persona: Persona | undefined;
  tx: TxState;
  busy: boolean;
  connected: boolean;
  isChallenger: boolean;
  onSpeak: (message: string) => void;
  onConnect: () => void;
  onClose: () => void;
}

function ConfirmDialog({
  message,
  onCancel,
  onConfirm,
}: {
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(6,6,12,0.7)',
        backdropFilter: 'blur(4px)',
        display: 'grid',
        placeItems: 'center',
        padding: 18,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Confirm your turn"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        onClick={(e) => e.stopPropagation()}
        className="panel"
        style={{ padding: 24, width: 460, maxWidth: '100%' }}
      >
        <h3 className="font-display" style={{ fontSize: 25, margin: 0 }}>
          Send this turn?
        </h3>
        <p style={{ margin: '12px 0 0', color: 'var(--text-muted)', fontSize: 14.5, lineHeight: 1.6 }}>
          This submits a transaction on Bradbury Testnet. Network fees apply. Continue?
        </p>
        <div
          className="panel-soft"
          style={{ margin: '16px 0', padding: '12px 14px', fontSize: 14, lineHeight: 1.55 }}
        >
          {message}
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} className="btn btn-sm btn-ghost">
            Hold on
          </button>
          <button onClick={onConfirm} className="btn btn-sm btn-accent">
            Send it
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function EndBanner({ status }: { status: string }) {
  const won = status.toUpperCase() === 'WON';
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="panel"
      style={{
        padding: '22px 24px',
        borderColor: won ? 'rgba(255,122,89,0.5)' : 'var(--hairline)',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}
    >
      <span
        aria-hidden
        style={{
          width: 48,
          height: 48,
          borderRadius: 14,
          display: 'grid',
          placeItems: 'center',
          background: won ? 'rgba(255,122,89,0.16)' : 'rgba(108,116,134,0.16)',
          border: `1px solid ${won ? 'var(--ember)' : 'var(--text-muted)'}`,
          flexShrink: 0,
        }}
      >
        {won ? (
          <Trophy size={22} color="var(--ember)" aria-hidden />
        ) : (
          <Frown size={22} color="var(--text-muted)" aria-hidden />
        )}
      </span>
      <div>
        <h3 className="font-display" style={{ fontSize: 24, margin: 0 }}>
          {won ? 'The mind is won.' : 'The parley is lost.'}
        </h3>
        <p style={{ margin: '5px 0 0', fontSize: 14.5, color: 'var(--text-muted)', lineHeight: 1.55 }}>
          {won
            ? 'You crossed the threshold. The persona stands with you now.'
            : 'Your turns ran out before the threshold fell. The persona holds its ground.'}
        </p>
      </div>
    </motion.div>
  );
}

export function DuelRoom({
  duel,
  persona,
  tx,
  busy,
  connected,
  isChallenger,
  onSpeak,
  onConnect,
  onClose,
}: DuelRoomProps) {
  const [pending, setPending] = useState<string | null>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const status = statusStyle(duel.status);
  const personaName = persona?.name ?? duel.persona;
  const open = duel.status.toUpperCase() === 'OPEN';
  const turnsLeft = Math.max(0, duel.max_turns - duel.used);
  const accent = dispositionColor(duel.disposition);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [duel.turns.length, busy]);

  return (
    <section id="room" aria-label="The duel room" style={{ padding: '40px 0 92px' }}>
      <div className="wrap">
        <button onClick={onClose} className="btn btn-sm btn-ghost" style={{ marginBottom: 18 }}>
          <ArrowLeft size={15} aria-hidden />
          Back to the personas
        </button>

        <div className="room-grid" style={{ display: 'grid', gap: 18 }}>
          {/* left: meter + identity */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="panel" style={{ padding: 22 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 18,
                }}
              >
                <div>
                  <p className="eyebrow" style={{ marginBottom: 6 }}>
                    Facing
                  </p>
                  <h2 className="font-display" style={{ fontSize: 28, margin: 0 }}>
                    {personaName}
                  </h2>
                </div>
                <span className="tag" style={{ color: status.color, borderColor: `${status.color}55` }}>
                  {status.label}
                </span>
              </div>

              <DispositionMeter value={duel.disposition} threshold={duel.threshold} />

              <div
                className="divider"
                style={{ margin: '18px 0' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>Turns used</span>
                <span className="font-mono">
                  {duel.used} / {duel.max_turns}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  marginTop: 8,
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>Challenger</span>
                <span className="font-mono">{shortAddress(duel.challenger)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  marginTop: 8,
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>Parley</span>
                <span className="font-mono" style={{ color: accent }}>
                  {duel.id}
                </span>
              </div>
            </div>

            {persona ? (
              <div className="panel-soft" style={{ padding: '16px 18px' }}>
                <p className="label" style={{ marginBottom: 8 }}>
                  Its standpoint
                </p>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>
                  {persona.standpoint}
                </p>
              </div>
            ) : null}
          </aside>

          {/* right: the thread + composer */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
            <div
              ref={threadRef}
              className="panel"
              style={{
                padding: 20,
                minHeight: 280,
                maxHeight: 460,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
              }}
              aria-live="polite"
            >
              {duel.turns.length === 0 ? (
                <div style={{ margin: 'auto', textAlign: 'center', maxWidth: 360 }}>
                  <p className="font-display" style={{ fontSize: 22, margin: 0 }}>
                    The floor is yours.
                  </p>
                  <p style={{ margin: '10px 0 0', color: 'var(--text-muted)', fontSize: 14.5, lineHeight: 1.6 }}>
                    {personaName} is seated across from you, arms folded. Open with the words you
                    think will move it.
                  </p>
                </div>
              ) : (
                duel.turns.map((t) => <ChatTurn key={t.n} turn={t} personaName={personaName} />)
              )}
            </div>

            {!open ? <EndBanner status={duel.status} /> : null}

            {open && busy ? (
              <ConsensusTheater phase={tx.phase} liveStatus={tx.liveStatus} draft={tx.draft} />
            ) : null}

            {open && !busy ? (
              !connected ? (
                <div className="panel" style={{ padding: 20, textAlign: 'center' }}>
                  <p style={{ margin: '0 0 12px', color: 'var(--text-muted)', fontSize: 14.5 }}>
                    Connect your wallet to take a turn in this parley.
                  </p>
                  <button onClick={onConnect} className="btn btn-accent">
                    <Wallet size={16} aria-hidden />
                    Connect wallet
                  </button>
                </div>
              ) : !isChallenger ? (
                <div
                  className="panel"
                  style={{ padding: 18, display: 'flex', gap: 10, alignItems: 'center' }}
                >
                  <AlertTriangle size={18} color="var(--amber)" aria-hidden />
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    Only the challenger who opened this parley may speak in it. Open your own to take
                    the floor.
                  </p>
                </div>
              ) : (
                <div className="panel" style={{ padding: 20 }}>
                  <MessageComposer
                    busy={busy}
                    disabled={!open}
                    turnsLeft={turnsLeft}
                    onSend={(m) => setPending(m)}
                  />
                </div>
              )
            ) : null}

            {tx.phase === 'error' && tx.error ? (
              <div
                className="panel"
                role="alert"
                style={{ padding: 16, borderColor: 'rgba(255,107,107,0.4)', display: 'flex', gap: 10 }}
              >
                <AlertTriangle size={18} color="var(--danger)" aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{tx.error}</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {pending ? (
          <ConfirmDialog
            message={pending}
            onCancel={() => setPending(null)}
            onConfirm={() => {
              const m = pending;
              setPending(null);
              if (m) onSpeak(m);
            }}
          />
        ) : null}
      </AnimatePresence>

      <style>{`
        .room-grid { grid-template-columns: 340px 1fr; }
        @media (max-width: 900px) {
          .room-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}
