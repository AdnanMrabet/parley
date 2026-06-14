'use client';

interface LiquidBackdropProps {
  color?: string;
  intensity?: number;
}

// Pure-CSS liquid backdrop: morphing blobs over the ultra-dark field. No images.
// The hue can be driven by the live disposition so the room warms as you win.
export function LiquidBackdrop({ color = 'var(--cool)', intensity = 1 }: LiquidBackdropProps) {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      <div
        className="blob"
        style={{
          position: 'absolute',
          top: '-12%',
          left: '-8%',
          width: '46vw',
          height: '46vw',
          maxWidth: 620,
          maxHeight: 620,
          background: `radial-gradient(circle at 40% 40%, ${color}, transparent 68%)`,
          filter: 'blur(64px)',
          opacity: 0.42 * intensity,
        }}
      />
      <div
        className="blob"
        style={{
          position: 'absolute',
          bottom: '-16%',
          right: '-10%',
          width: '52vw',
          height: '52vw',
          maxWidth: 700,
          maxHeight: 700,
          background: `radial-gradient(circle at 60% 60%, ${color}, transparent 70%)`,
          filter: 'blur(80px)',
          opacity: 0.3 * intensity,
          animationDelay: '-6s',
        }}
      />
      <div
        className="blob"
        style={{
          position: 'absolute',
          top: '34%',
          left: '52%',
          width: '30vw',
          height: '30vw',
          maxWidth: 380,
          maxHeight: 380,
          background: `radial-gradient(circle at 50% 50%, var(--ember), transparent 72%)`,
          filter: 'blur(72px)',
          opacity: 0.14 * intensity,
          animationDelay: '-12s',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 0%, transparent 40%, rgba(10,10,15,0.5) 100%)',
        }}
      />
    </div>
  );
}
