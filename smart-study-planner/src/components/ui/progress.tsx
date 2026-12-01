import { cn } from '@/lib/utils/cn';

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-2 w-full rounded-full bg-muted overflow-hidden', className)}>
      <div
        className={cn('h-full bg-primary transition-all', barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}