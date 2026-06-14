interface MarkProps {
  size?: number;
  color?: string;
}

// Two facing speech arcs locked in a parley, drawn as pure SVG.
export function Mark({ size = 26, color = 'var(--accent)' }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      role="presentation"
    >
      <path
        d="M5 9.5C5 7.6 6.6 6 8.5 6h8C18.4 6 20 7.6 20 9.5V14c0 1.9-1.6 3.5-3.5 3.5H11l-5 4V9.5Z"
        stroke={color}
        strokeWidth="1.7"
        strokeLinejoin="round"
        opacity="0.95"
      />
      <path
        d="M27 14.5C27 12.6 25.4 11 23.5 11h-2"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M27 14.5V19c0 1.9-1.6 3.5-3.5 3.5H21l-3.5 3v-4"
        stroke={color}
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="10.5" cy="11.6" r="1.15" fill={color} />
      <circle cx="15" cy="11.6" r="1.15" fill={color} />
    </svg>
  );
}
