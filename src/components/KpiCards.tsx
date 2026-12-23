import { ArrowDownRight, ArrowUpRight, Clock, DollarSign, ShieldCheck, Wallet } from 'lucide-react';
import { UserSettings } from '../types';
import { cn, formatCurrency } from '../utils/format';

interface KpiCardsProps {
  totalRevenue: number;
  pendingAmount: number;
  pendingCount: number;
  overdueCount: number;
  taxSetAside: number;
  netProfit: number;
  expenses: number;
  settings: UserSettings;
}

interface MetricCardData {
  id: string;
  label: string;
  value: string;
  trend: string;
  positive: boolean;
  subtitle: string;
  icon: typeof DollarSign;
  accent: string;
}

export function KpiCards({
  totalRevenue,
  pendingAmount,
  pendingCount,
  overdueCount,
  taxSetAside,
  netProfit,
  expenses,
  settings,
}: KpiCardsProps) {
  const c = settings.currency;

  const cards: MetricCardData[] = [
    {
      id: 'revenue',
      label: 'Total Revenue (This Month)',
      value: formatCurrency(totalRevenue, c),
      trend: '+14.2%',
      positive: true,
      subtitle: 'vs. last month paid volume',
      icon: DollarSign,
      accent: 'text-indigo-600 bg-indigo-50 border-indigo-100 dark:text-indigo-400 dark:bg-indigo-500/10 dark:border-indigo-500/20',
    },
    {
      id: 'pending',
      label: 'Pending Invoices',
      value: formatCurrency(pendingAmount, c),
      trend: overdueCount > 0 ? `${overdueCount} overdue` : '-4.1%',
      positive: overdueCount === 0,
      subtitle: `${pendingCount} awaiting payment`,
      icon: Clock,
      accent: 'text-amber-600 bg-amber-50 border-amber-100 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/20',
    },
    {
      id: 'tax',
      label: `Estimated Tax Set-Aside (${settings.taxRate}%)`,
      value: formatCurrency(taxSetAside, c),
      trend: '+8.6%',
      positive: true,
      subtitle: `Auto-reserved from paid revenue`,
      icon: ShieldCheck,
      accent: 'text-violet-600 bg-violet-50 border-violet-100 dark:text-violet-400 dark:bg-violet-500/10 dark:border-violet-500/20',
    },
    {
      id: 'profit',
      label: 'Net Profit',
      value: formatCurrency(netProfit, c),
      trend: '+18.4%',
      positive: netProfit >= 0,
      subtitle: `After ${formatCurrency(expenses, c)} expenses & tax`,
      icon: Wallet,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/20',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className="group relative rounded-xl border border-slate-200/80 bg-white p-5 transition-all duration-150 hover:border-slate-300 hover:shadow-sm dark:border-slate-800/80 dark:bg-[#11141B] dark:hover:border-slate-700"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </p>
              <span
                className={cn(
                  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                  card.accent
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {card.value}
              </span>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                  card.positive
                    ? 'border-emerald-200/70 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : 'border-rose-200/70 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400'
                )}
              >
                {card.positive ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {card.trend}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {card.subtitle}
            </p>
          </div>
        );
      })}
    </section>
  );
}
