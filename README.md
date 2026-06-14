# Parley

Three stubborn minds. Eight turns. One meter that warms or cools with every line you write. You are not filling a form, you are talking someone around, and an on-chain AI is the someone. Built on GenLayer.

## The premise

Pick a persona. The Gatekeeper guards a sealed vault and distrusts charm. The Smuggler trusts incentives, not ideals. The Magistrate bends only to principled argument. Each begins cold and carries a hidden disposition toward you, a number from 0 to 100. Your job is to move it past 80 before your eight turns are spent. You do that with words.

## How a turn plays out

> You write a line.
> The persona reads it, in character, against everything it stands for.
> It answers you, and its disposition shifts: it WARMS, it HOLDS, or it COOLS.
> The meter slides. A turn is spent. You write again.

The conversation is stateful: the persona remembers the recent exchange, so a cheap trick that worked once will not work twice, and pressure tends to backfire.

## The part that needs GenLayer

An adversary you argue with has to be a language model; only a model can hold a standpoint and answer a sentence it has never seen. But a model is a black box, and its words differ every run, so a blockchain cannot agree on them. Parley separates the theater from the settlement:

- The persona returns a SHIFT (WARMS, HOLDS, or COOLS) and a magnitude. Validators independently re-run the turn and must agree on the shift exactly and the magnitude within a tolerance. The in-character reply is theater and is never compared.
- Contract code turns the agreed shift and magnitude into a signed change, clamps the disposition, and decides WON at the threshold or LOST when the turns run out. Every validator lands on the same disposition.

The agreement rule is a custom validator handed to `gl.vm.run_nondet_unsafe`, never `strict_eq`. Confidential note: a persona's standpoint lives in the contract for all to read; the challenge is the persuasion, not secrecy.

## Methods

- `open_parley(persona)` starts a duel against GATEKEEPER, SMUGGLER, or MAGISTRATE (deterministic, no AI).
- `speak(duel_id, message)` is the consensus turn: the persona replies and its disposition shifts. Only the challenger who opened the duel may speak.
- `get_personas()`, `get_duels(start)`, `get_duel(id)`, `get_stats()` read the personas, the duels with their full transcripts, and the totals.

No server, no database, no stake. The transcripts and dispositions are contract state.

## The room

A scrolling page whose chrome sits in a bottom app bar, not a top header. The hero breathes over a liquid animated backdrop. You scroll to choose a persona, then drop into a single-focus duel room: a chat thread and a disposition meter that morphs from cool blue toward warm ember as you win them over. Built with Next.js (static export), framer-motion, genlayer-js, and hand-drawn SVG; type in DM Serif Display, Inter, and Ubuntu Mono. No images.

## Coordinates

```ini
live     = https://adnanmrabet.github.io/parley/
contract = 0x97038b77a16c814669F1C2966c2873865af101f4
explorer = https://explorer-bradbury.genlayer.com/address/0x97038b77a16c814669F1C2966c2873865af101f4
open_tx  = 0x8d76d11142fdecd06fde088db22ef328e20dff376cedf80abe4a89102467af39
faucet   = https://testnet-faucet.genlayer.foundation/
```

## Run it

```bash
genvm-lint lint contracts/contract.py
gltest tests/integration/ -v -s --network studionet
cd frontend && npm install && npm run dev
```

A browser wallet on GenLayer Bradbury Testnet and a little faucet GEN cover the fees. No one has spoken yet. Open a parley and make your case.
