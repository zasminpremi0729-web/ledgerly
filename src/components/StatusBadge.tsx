import { InvoiceStatus } from '../types';
import { cn } from '../utils/format';

interface StatusBadgeProps {
  status: InvoiceStatus;
  className?: string;
}

const STYLES: Record<InvoiceStatus, { wrapper: string; dot: string }> = {
  Paid: {
    wrapper:
      'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
  Pending: {
    wrapper:
      'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  Overdue: {
    wrapper:
      'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = STYLES[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight',
        style.wrapper,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />
      {status}
    </span>
  );
}
