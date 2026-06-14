'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp, LogOut, Wallet } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { WalletState } from '@/hooks/useWallet';
import { FAUCET } from '@/lib/contract';
import { shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';

interface WalletControlProps {
  wallet: WalletState;
}

export function WalletControl({ wallet }: WalletControlProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  if (!wallet.address) {
    return (
      <button
        onClick={wallet.connect}
        disabled={wallet.connecting}
        className="btn btn-accent btn-sm"
      >
        <Wallet size={16} aria-hidden />
        {wallet.connecting ? 'Opening...' : 'Connect wallet'}
      </button>
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="btn btn-sm"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span
          aria-hidden
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            background: wallet.onChain ? 'var(--ember)' : 'var(--text-muted)',
            boxShadow: wallet.onChain ? '0 0 8px var(--ember)' : 'none',
          }}
        />
        <span className="font-mono">{shortAddress(wallet.address)}</span>
        <ChevronUp
          size={15}
          aria-hidden
          style={{ transform: open ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.2s' }}
        />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="panel"
            style={{
              position: 'absolute',
              bottom: 'calc(100% + 10px)',
              right: 0,
              width: 286,
              padding: 16,
              zIndex: 60,
            }}
          >
            <p className="label" style={{ marginBottom: 7 }}>
              Your seat at the table
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                background: 'rgba(8,8,14,0.6)',
                border: '1px solid var(--hairline)',
                borderRadius: 11,
                padding: '9px 12px',
              }}
            >
              <Copyable value={wallet.address} display={shortAddress(wallet.address, 10, 8)} />
            </div>

            <div style={{ height: 12 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Balance</span>
              <span className="font-mono">{wallet.balance ?? '0'} GEN</span>
            </div>
            {!wallet.onChain ? (
              <p style={{ margin: '10px 0 0', fontSize: 12.5, color: 'var(--amber)' }}>
                Switch to Bradbury Testnet to take your turn.
              </p>
            ) : null}

            <div className="divider" style={{ margin: '14px 0' }} />
            <a
              href={FAUCET}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-ghost"
              style={{ width: '100%', marginBottom: 8 }}
            >
              Get testnet GEN
            </a>
            <button
              onClick={() => {
                wallet.disconnect();
                setOpen(false);
              }}
              className="btn btn-sm"
              style={{ width: '100%' }}
            >
              <LogOut size={15} aria-hidden />
              Leave the table
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
