'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { BottomAppBar } from '@/components/BottomAppBar';
import { DuelRoom } from '@/components/DuelRoom';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { PersonaSelect } from '@/components/PersonaSelect';
import { ToastData, ToastStack } from '@/components/Toast';
import { useContractData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { useWallet } from '@/hooks/useWallet';
import { openParley, speak, fetchDuels, Persona, Duel } from '@/lib/contract';
import { dispositionColor, statusStyle, shortAddress } from '@/lib/format';

let toastSeq = 0;
const nextId = () => `t${++toastSeq}`;

export default function Page() {
  const wallet = useWallet();
  const data = useContractData();
  const tx = useTransaction();

  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [activeDuelId, setActiveDuelId] = useState<string | null>(null);
  const [pendingPersona, setPendingPersona] = useState<string | null>(null);

  const addToast = useCallback((t: Omit<ToastData, 'id'>) => {
    const id = nextId();
    setToasts((prev) => [...prev, { ...t, id }]);
    return id;
  }, []);
  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const replaceToast = useCallback(
    (id: string, t: Omit<ToastData, 'id'>) => {
      setToasts((prev) => prev.map((x) => (x.id === id ? { ...t, id } : x)));
    },
    [],
  );

  const activeDuel: Duel | undefined = useMemo(
    () => data.duels.find((d) => d.id === activeDuelId),
    [data.duels, activeDuelId],
  );

  const activePersona: Persona | undefined = useMemo(
    () => data.personas.find((p) => p.key === activeDuel?.persona),
    [data.personas, activeDuel],
  );

  const busy = tx.state.phase === 'wallet' || tx.state.phase === 'submitted' || tx.state.phase === 'consensus';

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const ensureWallet = useCallback(async (): Promise<boolean> => {
    if (!wallet.address) {
      await wallet.connect();
      return false; // let the user retry after connecting
    }
    return true;
  }, [wallet]);

  // fetch the freshest duels directly and sync the polling state
  const refreshAndGet = useCallback(async (): Promise<Duel[]> => {
    void data.refresh();
    try {
      return await fetchDuels(0);
    } catch {
      return data.duels;
    }
  }, [data]);

  // ---- open a new parley -------------------------------------------------
  const handleOpenParley = useCallback(
    async (persona: Persona) => {
      const ready = await ensureWallet();
      if (!ready || !wallet.address) return;
      setPendingPersona(persona.key);

      const loadingId = addToast({
        kind: 'loading',
        title: `Opening a parley with ${persona.name}`,
        message: 'Confirm the transaction in your wallet.',
      });

      let txHash: string | undefined;
      await tx.run({
        account: wallet.address,
        send: async (client) => {
          const h = await openParley(client, persona.key);
          txHash = h as string;
          return h;
        },
        onBusy: data.setBusy,
        onConfirmed: async () => {
          const fresh = await refreshAndGet();
          const mine = fresh.find(
            (d) =>
              d.persona === persona.key &&
              d.challenger.toLowerCase() === wallet.address?.toLowerCase() &&
              d.used === 0 &&
              d.status.toUpperCase() === 'OPEN',
          );
          const chosen = mine ?? fresh[0];
          if (chosen) {
            setActiveDuelId(chosen.id);
            setTimeout(() => scrollTo('room'), 120);
          }
          replaceToast(loadingId, {
            kind: 'success',
            title: 'The room is open',
            message: `${persona.name} takes a seat. The floor is yours.`,
            hash: txHash,
          });
          setPendingPersona(null);
        },
      });
      if (tx.state.phase === 'error') {
        setPendingPersona(null);
      }
    },
    [ensureWallet, wallet.address, data.duels.length, data.setBusy, addToast, tx, replaceToast],
  );

  // ---- speak a turn ------------------------------------------------------
  const handleSpeak = useCallback(
    async (message: string) => {
      if (!wallet.address || !activeDuelId) return;
      const duelId = activeDuelId;

      const loadingId = addToast({
        kind: 'loading',
        title: 'Your turn is on its way',
        message: 'An AI turn can take a few minutes under consensus.',
      });

      let txHash: string | undefined;
      await tx.run({
        account: wallet.address,
        send: async (client) => {
          const h = await speak(client, duelId, message);
          txHash = h as string;
          return h;
        },
        onBusy: data.setBusy,
        onConfirmed: async () => {
          const fresh = await refreshAndGet();
          const updated = fresh.find((d) => d.id === duelId);
          const st = updated ? statusStyle(updated.status) : null;
          if (updated && updated.status.toUpperCase() === 'WON') {
            replaceToast(loadingId, {
              kind: 'success',
              title: 'The mind is won',
              message: 'You crossed the threshold. The persona stands with you.',
              hash: txHash,
            });
          } else if (updated && updated.status.toUpperCase() === 'LOST') {
            replaceToast(loadingId, {
              kind: 'info',
              title: 'The parley is lost',
              message: 'Your turns ran out. The persona held its ground.',
              hash: txHash,
              persistent: true,
            });
          } else {
            replaceToast(loadingId, {
              kind: 'success',
              title: 'Your turn landed',
              message: st ? `The persona is ${st.label.toLowerCase()} to you.` : 'The reply is in.',
              hash: txHash,
            });
          }
        },
      });
    },
    [wallet.address, activeDuelId, addToast, tx, data.setBusy, replaceToast],
  );

  // surface tx errors as a retry toast
  const lastErrRef = useRef<string | null>(null);
  if (tx.state.phase === 'error' && tx.state.error && lastErrRef.current !== tx.state.error) {
    lastErrRef.current = tx.state.error;
    addToast({
      kind: 'error',
      title: 'That turn did not go through',
      message: tx.state.error,
      persistent: true,
    });
  }
  if (tx.state.phase !== 'error') lastErrRef.current = null;

  const isChallenger =
    !!wallet.address &&
    !!activeDuel &&
    activeDuel.challenger.toLowerCase() === wallet.address.toLowerCase();

  return (
    <>
      <main className="page-pad-bottom">
        <Hero stats={data.stats} loading={data.loading} onEnter={() => scrollTo('personas')} />

        <HowItWorks />

        {data.error ? (
          <section aria-label="Data error" style={{ padding: '20px 0' }}>
            <div className="wrap">
              <ErrorState message={data.error} diagnostic={data.diagnostic} onRetry={data.refresh} />
            </div>
          </section>
        ) : null}

        <PersonaSelect
          personas={data.personas}
          loading={data.loading}
          busy={busy}
          pendingKey={pendingPersona}
          onBegin={handleOpenParley}
        />

        {activeDuel ? (
          <DuelRoom
            duel={activeDuel}
            persona={activePersona}
            tx={tx.state}
            busy={busy}
            connected={!!wallet.address}
            isChallenger={isChallenger}
            onSpeak={handleSpeak}
            onConnect={wallet.connect}
            onClose={() => {
              setActiveDuelId(null);
              tx.reset();
            }}
          />
        ) : (
          <section id="room" aria-label="The duel room" style={{ padding: '40px 0 92px' }}>
            <div className="wrap">
              <p className="eyebrow" style={{ marginBottom: 14 }}>
                The duel room
              </p>
              {data.duels.length === 0 ? (
                <EmptyState onEnter={() => scrollTo('personas')} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <h2
                    className="font-display"
                    style={{ fontSize: 'clamp(26px, 4vw, 38px)', margin: '0 0 8px' }}
                  >
                    Parleys already underway.
                  </h2>
                  {data.duels.map((d) => {
                    const st = statusStyle(d.status);
                    const persona = data.personas.find((p) => p.key === d.persona);
                    const accent = dispositionColor(d.disposition);
                    return (
                      <button
                        key={d.id}
                        onClick={() => {
                          setActiveDuelId(d.id);
                          setTimeout(() => scrollTo('room'), 80);
                        }}
                        className="panel"
                        style={{
                          textAlign: 'left',
                          padding: '16px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 14,
                          width: '100%',
                        }}
                      >
                        <span style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <span className="font-display" style={{ fontSize: 18 }}>
                              {persona?.name ?? d.persona}
                            </span>
                            <span
                              className="tag"
                              style={{ color: st.color, borderColor: `${st.color}55`, fontSize: 11 }}
                            >
                              {st.label}
                            </span>
                          </span>
                          <span className="font-mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {d.id} . challenger {shortAddress(d.challenger)} . {d.used}/{d.max_turns} turns
                          </span>
                        </span>
                        <span
                          className="font-mono"
                          style={{ fontSize: 20, fontWeight: 700, color: accent, flexShrink: 0 }}
                        >
                          {d.disposition}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        <Footer />
      </main>

      <BottomAppBar wallet={wallet} />
      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </>
  );
}
