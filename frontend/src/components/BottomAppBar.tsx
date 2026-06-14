'use client';

import { WalletState } from '@/hooks/useWallet';
import { Mark } from './Mark';
import { WalletControl } from './WalletControl';

interface BottomAppBarProps {
  wallet: WalletState;
}

// A bottom app bar, not a top header. Brand, network badge, wallet control.
export function BottomAppBar({ wallet }: BottomAppBarProps) {
  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 80,
        background: 'rgba(10,10,15,0.82)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderTop: '1px solid var(--hairline)',
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          minHeight: 66,
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
          <Mark size={26} />
          <div style={{ minWidth: 0 }}>
            <p
              className="font-display"
              style={{ margin: 0, fontSize: 19, lineHeight: 1, letterSpacing: '0.02em' }}
            >
              Parley
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 11,
                color: 'var(--text-muted)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              persuasion under consensus
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            className="tag"
            style={{ color: 'var(--cool)', borderColor: 'rgba(91,140,255,0.3)' }}
          >
            <span
              aria-hidden
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                background: 'var(--cool)',
                boxShadow: '0 0 8px var(--cool)',
              }}
            />
            <span className="hide-narrow">Bradbury Testnet</span>
            <span className="show-narrow" aria-hidden>
              Bradbury
            </span>
          </span>
          <WalletControl wallet={wallet} />
        </div>
      </div>

      <style>{`
        .show-narrow { display: none; }
        @media (max-width: 460px) {
          .hide-narrow { display: none; }
          .show-narrow { display: inline; }
        }
      `}</style>
    </div>
  );
}
