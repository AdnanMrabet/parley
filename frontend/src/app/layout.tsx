import type { Metadata } from 'next';
import { DM_Serif_Display, Inter, Ubuntu_Mono } from 'next/font/google';
import './globals.css';

// Display: DM Serif Display. Body: Inter (Geist is not yet in this Next font
// catalog; Inter is the closest neo-grotesque). Mono: Ubuntu Mono.
const display = DM_Serif_Display({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = Ubuntu_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Parley - a persuasion duel against an on-chain AI persona',
  description:
    'Pick a persona, take your turns, and argue. Each message is judged by an on-chain AI under validator consensus, and the persona warms or cools toward you. Cross the threshold before your turns run out.',
  openGraph: {
    title: 'Parley',
    description:
      'A multi-turn persuasion duel against an autonomous AI persona, settled under on-chain consensus on GenLayer Bradbury Testnet.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Parley',
    description: 'Argue your way past an on-chain AI persona under validator consensus.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
