import { AlertTriangle, ExternalLink, RotateCw } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';
import { shortAddress } from '@/lib/format';

interface ErrorStateProps {
  message: string;
  diagnostic?: boolean;
  onRetry?: () => void;
}

export function ErrorState({ message, diagnostic, onRetry }: ErrorStateProps) {
  return (
    <div
      className="panel"
      role="alert"
      style={{
        padding: '28px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        borderColor: 'rgba(255,107,107,0.4)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
        <AlertTriangle size={20} color="var(--danger)" aria-hidden />
        <h3 className="font-display" style={{ fontSize: 22, margin: 0 }}>
          The dialogue room would not answer
        </h3>
      </div>
      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.6 }}>{message}</p>
      {diagnostic ? (
        <p
          className="font-mono"
          style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)', wordBreak: 'break-all' }}
        >
          address {shortAddress(CONTRACT_ADDRESS, 10, 8)}
        </p>
      ) : null}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
        {onRetry ? (
          <button onClick={onRetry} className="btn btn-sm">
            <RotateCw size={15} aria-hidden />
            Try again
          </button>
        ) : null}
        <a
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm btn-ghost"
        >
          Inspect on explorer
          <ExternalLink size={14} aria-hidden />
        </a>
      </div>
    </div>
  );
}
