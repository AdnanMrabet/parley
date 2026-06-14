'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';

interface MessageComposerProps {
  busy: boolean;
  disabled: boolean;
  turnsLeft: number;
  onSend: (message: string) => void;
}

const MIN = 2;
const MAX = 300;

export function MessageComposer({ busy, disabled, turnsLeft, onSend }: MessageComposerProps) {
  const [value, setValue] = useState('');
  const trimmed = value.trim();
  const len = trimmed.length;
  const tooShort = len > 0 && len < MIN;
  const valid = len >= MIN && len <= MAX;
  const over = value.length > MAX;

  const submit = () => {
    if (!valid || busy || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  return (
    <div>
      <label className="label" htmlFor="parley-message">
        Your words {turnsLeft > 0 ? `(${turnsLeft} ${turnsLeft === 1 ? 'turn' : 'turns'} left)` : ''}
      </label>
      <div style={{ position: 'relative' }}>
        <textarea
          id="parley-message"
          className="field"
          value={value}
          maxLength={MAX + 40}
          disabled={busy || disabled}
          placeholder="Make your case. The persona is listening, and weighing every word."
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
          aria-describedby="composer-help"
          style={{ paddingBottom: 34 }}
        />
        <span
          className="font-mono"
          aria-hidden
          style={{
            position: 'absolute',
            right: 12,
            bottom: 10,
            fontSize: 12,
            color: over || tooShort ? 'var(--danger)' : 'var(--text-muted)',
          }}
        >
          {value.length}/{MAX}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginTop: 12,
          flexWrap: 'wrap',
        }}
      >
        <p id="composer-help" style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)' }}>
          {tooShort
            ? 'A word or two more, at least.'
            : over
              ? 'That runs long. Trim it under three hundred characters.'
              : 'Cmd or Ctrl plus Enter to send.'}
        </p>
        <button onClick={submit} disabled={!valid || busy || disabled} className="btn btn-accent">
          <Send size={16} aria-hidden />
          {busy ? 'Your turn is sealing...' : 'Send this turn'}
        </button>
      </div>
    </div>
  );
}
