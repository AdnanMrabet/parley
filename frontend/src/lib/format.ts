import type { PersonaKey, Shift, DuelStatus } from './contract';

export function shortAddress(addr: string, lead = 6, tail = 4): string {
  if (!addr) return '';
  if (addr.length <= lead + tail + 2) return addr;
  return `${addr.slice(0, lead)}...${addr.slice(-tail)}`;
}

const intFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function formatInt(n: number): string {
  return intFormatter.format(Math.round(Number.isFinite(n) ? n : 0));
}

export function clamp100(n: number): number {
  if (!Number.isFinite(n)) return 0;
  if (n < 0) return 0;
  if (n > 100) return 100;
  return Math.round(n);
}

// ---- disposition -> color -----------------------------------------------

// The cool blue of a resistant persona, the warm ember of a won one.
const COOL = { r: 0x5b, g: 0x8c, b: 0xff }; // #5b8cff
const MID = { r: 0xb6, g: 0x86, b: 0xf0 }; // muted violet midpoint
const EMBER = { r: 0xff, g: 0x7a, b: 0x59 }; // #ff7a59

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function mix(
  from: { r: number; g: number; b: number },
  to: { r: number; g: number; b: number },
  t: number,
): string {
  return `rgb(${lerp(from.r, to.r, t)}, ${lerp(from.g, to.g, t)}, ${lerp(from.b, to.b, t)})`;
}

// Maps a 0-100 disposition to the morphing accent, cool blue -> ember.
export function dispositionColor(disposition: number): string {
  const v = clamp100(disposition) / 100;
  if (v <= 0.5) return mix(COOL, MID, v / 0.5);
  return mix(MID, EMBER, (v - 0.5) / 0.5);
}

export function dispositionGlow(disposition: number): string {
  const v = clamp100(disposition) / 100;
  const c = v <= 0.5 ? COOL : EMBER;
  return `rgba(${c.r}, ${c.g}, ${c.b}, 0.32)`;
}

// ---- shift styling ------------------------------------------------------

export interface ShiftStyle {
  label: string;
  verb: string;
  color: string;
}

const SHIFT_STYLE: Record<string, ShiftStyle> = {
  WARMS: { label: 'Warms', verb: 'warming toward you', color: '#ff7a59' },
  HOLDS: { label: 'Holds', verb: 'holding steady', color: '#b686f0' },
  COOLS: { label: 'Cools', verb: 'cooling away from you', color: '#5b8cff' },
};

export function shiftStyle(shift: Shift): ShiftStyle {
  return (
    SHIFT_STYLE[String(shift).toUpperCase()] ?? {
      label: String(shift || 'Holds'),
      verb: 'holding steady',
      color: '#b686f0',
    }
  );
}

// ---- status styling -----------------------------------------------------

export interface StatusStyle {
  label: string;
  color: string;
  tone: 'open' | 'won' | 'lost';
}

export function statusStyle(status: DuelStatus): StatusStyle {
  const s = String(status).toUpperCase();
  if (s === 'WON') return { label: 'Won', color: '#ff7a59', tone: 'won' };
  if (s === 'LOST') return { label: 'Lost', color: '#6c7486', tone: 'lost' };
  return { label: 'Open', color: '#5b8cff', tone: 'open' };
}

// ---- persona styling ----------------------------------------------------

export interface PersonaTone {
  tag: string;
  hue: string;
}

const PERSONA_TONE: Record<string, PersonaTone> = {
  GATEKEEPER: { tag: 'Dutiful and suspicious', hue: '#5b8cff' },
  SMUGGLER: { tag: 'Cynical and incentive-driven', hue: '#7fa0ff' },
  MAGISTRATE: { tag: 'Stern and bound by precedent', hue: '#6f7bff' },
};

export function personaTone(key: PersonaKey): PersonaTone {
  return (
    PERSONA_TONE[String(key).toUpperCase()] ?? {
      tag: 'An immovable mind',
      hue: '#5b8cff',
    }
  );
}
