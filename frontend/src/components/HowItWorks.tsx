const STEPS = [
  {
    n: '01',
    title: 'Choose who to face',
    body: 'Three fixed personas wait, each with a standpoint and a reason to refuse you. The Gatekeeper, the Smuggler, the Magistrate. Opening a parley is deterministic and quick.',
  },
  {
    n: '02',
    title: 'Make your case, turn by turn',
    body: 'Send a message between two and three hundred characters. An on-chain AI reads it in character, decides whether you warmed it, cooled it, or barely moved it, and replies. Validators must agree on the shift before it seals.',
  },
  {
    n: '03',
    title: 'Cross the threshold',
    body: 'Each turn nudges the disposition along a cool-to-warm meter. Reach eighty before your eight turns run out and the mind is won. Run dry first and the parley is lost.',
  },
];

export function HowItWorks() {
  return (
    <section id="how" aria-label="How it works" style={{ padding: '92px 0' }}>
      <div className="wrap">
        <p className="eyebrow" style={{ marginBottom: 14 }}>
          How a parley runs
        </p>
        <h2 className="font-display" style={{ fontSize: 'clamp(30px, 5vw, 46px)', margin: 0, maxWidth: 640 }}>
          Three steps between you and an immovable mind.
        </h2>

        <div style={{ marginTop: 50, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              style={{
                display: 'flex',
                gap: 'clamp(18px, 4vw, 48px)',
                alignItems: 'flex-start',
                padding: '26px 0',
                borderTop: i === 0 ? 'none' : '1px solid var(--hairline-soft)',
                // staggered, not equal cards
                paddingLeft: `${i * 5}%`,
              }}
            >
              <span
                className="font-display"
                style={{
                  fontSize: 'clamp(40px, 7vw, 72px)',
                  color: 'var(--cool)',
                  opacity: 0.55,
                  lineHeight: 0.9,
                  flexShrink: 0,
                  width: 'clamp(64px, 9vw, 110px)',
                }}
                aria-hidden
              >
                {s.n}
              </span>
              <div style={{ maxWidth: 560 }}>
                <h3 className="font-display" style={{ fontSize: 'clamp(22px, 3vw, 30px)', margin: 0 }}>
                  {s.title}
                </h3>
                <p
                  style={{
                    margin: '12px 0 0',
                    fontSize: 16,
                    lineHeight: 1.65,
                    color: 'var(--text-muted)',
                  }}
                >
                  {s.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
