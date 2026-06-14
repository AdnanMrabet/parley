import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Live Parley contract on GenLayer Bradbury Testnet.
export const CONTRACT_ADDRESS =
  '0x97038b77a16c814669F1C2966c2873865af101f4' as const;
export const DEPLOY_TX =
  '0x8d76d11142fdecd06fde088db22ef328e20dff376cedf80abe4a89102467af39' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';
export const DOCS = 'https://docs.genlayer.com';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// ---- shapes returned by the contract views -----------------------------

export type PersonaKey = 'GATEKEEPER' | 'SMUGGLER' | 'MAGISTRATE' | string;
export type DuelStatus = 'OPEN' | 'WON' | 'LOST' | string;
export type Shift = 'WARMS' | 'HOLDS' | 'COOLS' | string;

export interface Persona {
  key: PersonaKey;
  name: string;
  start: number;
  standpoint: string;
  threshold: number;
  max_turns: number;
}

export interface Turn {
  n: number;
  message: string;
  shift: Shift;
  magnitude: number;
  delta: number;
  reply: string;
  disposition_after: number;
}

export interface Duel {
  id: string;
  challenger: string;
  persona: PersonaKey;
  disposition: number;
  max_turns: number;
  threshold: number;
  used: number;
  status: DuelStatus;
  turns: Turn[];
}

export interface Stats {
  duels: number;
  wins: number;
  personas: number;
}

// ---- resilient reads ----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function asPersona(raw: unknown): Persona {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    key: String(r.key ?? ''),
    name: String(r.name ?? ''),
    start: num(r.start),
    standpoint: String(r.standpoint ?? ''),
    threshold: num(r.threshold),
    max_turns: num(r.max_turns),
  };
}

function asTurn(raw: unknown): Turn {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    n: num(r.n),
    message: String(r.message ?? ''),
    shift: String(r.shift ?? 'HOLDS'),
    magnitude: num(r.magnitude),
    delta: num(r.delta),
    reply: String(r.reply ?? ''),
    disposition_after: num(r.disposition_after),
  };
}

function asDuel(raw: unknown): Duel {
  const r = toRecord<Record<string, unknown>>(raw);
  const turns = (normalize(r.turns) as unknown[]) ?? [];
  return {
    id: String(r.id ?? ''),
    challenger: String(r.challenger ?? ''),
    persona: String(r.persona ?? ''),
    disposition: num(r.disposition),
    max_turns: num(r.max_turns),
    threshold: num(r.threshold),
    used: num(r.used),
    status: String(r.status ?? 'OPEN'),
    turns: Array.isArray(turns) ? turns.map(asTurn) : [],
  };
}

export async function fetchPersonas(): Promise<Persona[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_personas', args: [] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return Array.isArray(arr) ? arr.map(asPersona) : [];
}

export async function fetchDuels(start = 0): Promise<Duel[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_duels', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return Array.isArray(arr) ? arr.map(asDuel) : [];
}

export async function fetchDuel(duelId: string): Promise<Duel> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_duel', args: [duelId] }),
  );
  return asDuel(normalize(raw));
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    duels: num(r.duels),
    wins: num(r.wins),
    personas: num(r.personas),
  };
}

// ---- writes -------------------------------------------------------------

export function openParley(client: WalletClient, persona: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'open_parley',
    args: [persona],
    value: 0n,
  });
}

export function speak(client: WalletClient, duelId: string, message: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'speak',
    args: [duelId, message],
    value: 0n,
  });
}

// ---- transaction polling ------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

// The persona's sealed leaning, peeked from the leader receipt while consensus runs.
export interface LeaderDraft {
  shift: Shift;
  magnitude?: number;
  reply?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i));
        if (obj && typeof obj === 'object' && 'shift' in obj) return obj as LeaderDraft;
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
