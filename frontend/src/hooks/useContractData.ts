'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Duel, Persona, Stats, fetchDuels, fetchPersonas, fetchStats } from '@/lib/contract';

const POLL_MS = 90_000;

export interface ContractData {
  personas: Persona[];
  duels: Duel[];
  stats: Stats | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

interface Classified {
  message: string;
  diagnostic: boolean;
}

function classifyError(e: unknown): Classified {
  const msg = String(e);
  if (/contract not found|no contract/i.test(msg)) {
    return {
      message: 'No parley contract answers at the configured address on Bradbury.',
      diagnostic: true,
    };
  }
  if (/execution reverted/i.test(msg)) {
    return {
      message: 'The contract refused the read. The address may point at the wrong deployment.',
      diagnostic: true,
    };
  }
  if (/rate limit|429|too many/i.test(msg)) {
    return { message: 'The network is rate limiting reads. Catching breath, then retrying.', diagnostic: false };
  }
  return {
    message: 'Could not reach the dialogue room. Check your connection and try again.',
    diagnostic: false,
  };
}

export function useContractData(): ContractData {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    try {
      const [p, d, st] = await Promise.all([fetchPersonas(), fetchDuels(0), fetchStats()]);
      if (!alive.current) return;
      setPersonas(p);
      setDuels(d);
      setStats(st);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading((prev) => prev || duels.length === 0);
    await load();
  }, [load, duels.length]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (busy.current) return; // pause polling entirely while a tx is in flight
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  return { personas, duels, stats, loading, error, diagnostic, refresh, setBusy };
}
