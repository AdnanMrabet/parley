interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number;
  className?: string;
}

export function Skeleton({ width = '100%', height = 16, radius = 10, className }: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className ?? ''}`}
      style={{ width, height, borderRadius: radius }}
      aria-hidden
    />
  );
}

// A themed placeholder for the persona panels while the chain answers.
export function PersonaSkeleton() {
  return (
    <div className="panel" style={{ padding: 22, minHeight: 320 }} aria-hidden>
      <Skeleton width={120} height={13} />
      <div style={{ height: 18 }} />
      <Skeleton width="70%" height={30} />
      <div style={{ height: 16 }} />
      <Skeleton height={13} />
      <div style={{ height: 8 }} />
      <Skeleton width="90%" height={13} />
      <div style={{ height: 8 }} />
      <Skeleton width="60%" height={13} />
      <div style={{ height: 28 }} />
      <Skeleton height={44} radius={13} />
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="panel-soft" style={{ padding: '14px 18px' }} aria-hidden>
      <Skeleton width={60} height={11} />
      <div style={{ height: 10 }} />
      <Skeleton width={48} height={24} />
    </div>
  );
}
