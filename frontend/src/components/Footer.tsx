import { ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddress } from '@/lib/format';

// A terminal / credits strip: one thin monospace line, sits above the bottom bar.
export function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--hairline-soft)',
        background: 'rgba(8,8,14,0.5)',
      }}
    >
      <div
        className="wrap font-mono"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          flexWrap: 'wrap',
          padding: '14px 22px',
          fontSize: 12.5,
          color: 'var(--text-muted)',
        }}
      >
        <span style={{ color: 'var(--cool)' }}>parley@bradbury</span>
        <span aria-hidden>:</span>
        <a
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
        >
          contract {shortAddress(CONTRACT_ADDRESS, 8, 6)}
          <ExternalLink size={12} aria-hidden />
        </a>
        <span aria-hidden style={{ opacity: 0.4 }}>|</span>
        <a
          href={FAUCET}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
        >
          faucet
          <ExternalLink size={12} aria-hidden />
        </a>
        <span aria-hidden style={{ opacity: 0.4 }}>|</span>
        <span>network GenLayer Bradbury Testnet</span>
        <span aria-hidden style={{ opacity: 0.4 }}>|</span>
        <span style={{ opacity: 0.7 }}>judged by on-chain AI under validator consensus</span>
      </div>
    </footer>
  );
}
