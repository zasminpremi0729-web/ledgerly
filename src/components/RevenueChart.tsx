import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { MonthlyMetric, UserSettings } from '../types';
import { cn, formatCurrency } from '../utils/format';

interface RevenueChartProps {
  data: MonthlyMetric[];
  darkMode: boolean;
  currency: UserSettings['currency'];
}

type Timeframe = '6M' | '1Y';
type ChartType = 'area' | 'bar';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string; dataKey: string }>;
  label?: string;
  currency: UserSettings['currency'];
}

function CustomTooltip({ active, payload, label, currency }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const income = payload.find((p) => p.dataKey === 'income')?.value ?? 0;
  const expenses = payload.find((p) => p.dataKey === 'expenses')?.value ?? 0;
  const net = income - expenses;
  const margin = income > 0 ? Math.round((net / income) * 100) : 0;

  return (
    <div className="min-w-[200px] rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm dark:border-slate-700/80 dark:bg-[#141821]/95">
      <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800">
        <span className="text-xs font-semibold text-slate-900 dark:text-white">{label} 2026</span>
        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
          {margin}% margin
        </span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            Income
          </span>
          <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
            {formatCurrency(income, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" />
            Expenses
          </span>
          <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
            {formatCurrency(expenses, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-slate-800">
          <span className="font-medium text-slate-500 dark:text-slate-400">Net Cash Flow</span>
          <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
            {formatCurrency(net, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RevenueChart({ data, darkMode, currency }: RevenueChartProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('6M');
  const [chartType, setChartType] = useState<ChartType>('area');

  const chartData = useMemo(() => {
    return timeframe === '6M' ? data.slice(-6) : data;
  }, [data, timeframe]);

  const totals = useMemo(() => {
    const income = chartData.reduce((sum, item) => sum + item.income, 0);
    const expenses = chartData.reduce((sum, item) => sum + item.expenses, 0);
    return { income, expenses, net: income - expenses };
  }, [chartData]);

  const gridStroke = darkMode ? '#1E2430' : '#E2E8F0';
  const tickColor = darkMode ? '#94A3B8' : '#64748B';
  const expenseColor = darkMode ? '#64748B' : '#94A3B8';

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800/80 dark:bg-[#11141B]">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Income vs. Expenses
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Monthly cash flow comparison across the last {timeframe === '6M' ? '6 months' : '12 months'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Chart type switch */}
          <div className="inline-flex rounded-lg border border-slate-200/90 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-[#0B0D11]">
            <button
              type="button"
              onClick={() => setChartType('area')}
              aria-label="Area chart"
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                chartType === 'area'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Area
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              aria-label="Bar chart"
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                chartType === 'bar'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Bar
            </button>
          </div>

          {/* Timeframe toggle */}
          <div className="inline-flex rounded-lg border border-slate-200/90 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-[#0B0D11]">
            {(['6M', '1Y'] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                  timeframe === tf
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inline summary legend */}
      <div className="mt-4 flex flex-wrap items-center gap-6 border-b border-slate-100 pb-4 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Income</span>
          <span className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
            {formatCurrency(totals.income, currency)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-slate-500" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Expenses</span>
          <span className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
            {formatCurrency(totals.expenses, currency)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Net</span>
          <span className="text-sm font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
            {formatCurrency(totals.net, currency)}
          </span>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="mt-5 h-[280px] w-full sm:h-[310px]">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="ledgerlyIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={darkMode ? 0.34 : 0.22} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ledgerlyExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={expenseColor} stopOpacity={darkMode ? 0.2 : 0.14} />
                  <stop offset="95%" stopColor={expenseColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: tickColor, fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: tickColor, fontSize: 12 }}
                tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
              />
              <Tooltip content={<CustomTooltip currency={currency} />} />
              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#6366f1"
                strokeWidth={2.2}
                fill="url(#ledgerlyIncomeGrad)"
                activeDot={{ r: 5, strokeWidth: 2, stroke: darkMode ? '#11141B' : '#FFFFFF' }}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke={expenseColor}
                strokeWidth={1.8}
                strokeDasharray="4 4"
                fill="url(#ledgerlyExpenseGrad)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: darkMode ? '#11141B' : '#FFFFFF' }}
              />
            </AreaChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: tickColor, fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: tickColor, fontSize: 12 }}
                tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
              />
              <Tooltip
                cursor={{ fill: darkMode ? 'rgba(148,163,184,0.06)' : 'rgba(15,23,42,0.03)' }}
                content={<CustomTooltip currency={currency} />}
              />
              <Bar dataKey="income" name="Income" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={32} />
              <Bar dataKey="expenses" name="Expenses" fill={expenseColor} radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
