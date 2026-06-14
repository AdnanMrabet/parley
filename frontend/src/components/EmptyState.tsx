import { Swords } from 'lucide-react';

interface EmptyStateProps {
  onEnter?: () => void;
}

// A crafted, on-theme empty line unique to parley.
export function EmptyState({ onEnter }: EmptyStateProps) {
  return (
    <div
      className="panel"
      style={{
        padding: '40px 28px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div
        aria-hidden
        style={{
          width: 54,
          height: 54,
          borderRadius: 16,
          display: 'grid',
          placeItems: 'center',
          background: 'rgba(91,140,255,0.1)',
          border: '1px solid var(--hairline)',
        }}
      >
        <Swords size={24} color="var(--cool)" aria-hidden />
      </div>
      <h3 className="font-display" style={{ fontSize: 24, margin: 0 }}>
        The room is quiet. No one has spoken yet.
      </h3>
      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 15, maxWidth: 440, lineHeight: 1.6 }}>
        Three minds wait behind the threshold, each with a reason to refuse you. Choose one, open a
        parley, and find the words that move it.
      </p>
      {onEnter ? (
        <button onClick={onEnter} className="btn btn-accent" style={{ marginTop: 6 }}>
          Choose a persona
        </button>
      ) : null}
    </div>
  );
}
