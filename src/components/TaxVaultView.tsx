import { FormEvent, useState } from 'react';
import { CalendarClock, CheckCircle2, Plus, Receipt, ShieldCheck } from 'lucide-react';
import { Expense, UserSettings } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface TaxVaultViewProps {
  paidRevenue: number;
  expenses: Expense[];
  settings: UserSettings;
  onUpdateTaxRate: (rate: number) => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

export function TaxVaultView({
  paidRevenue,
  expenses,
  settings,
  onUpdateTaxRate,
  onAddExpense,
}: TaxVaultViewProps) {
  const [vendor, setVendor] = useState('');
  const [category, setCategory] = useState('Software');
  const [amount, setAmount] = useState('');

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const deductibleTotal = expenses.filter((e) => e.deductible).reduce((sum, e) => sum + e.amount, 0);
  const taxableIncome = Math.max(0, paidRevenue - deductibleTotal);
  const estimatedTax = taxableIncome * (settings.taxRate / 100);
  const grossSetAside = paidRevenue * (settings.taxRate / 100);
  const deductionSavings = Math.max(0, grossSetAside - estimatedTax);

  const quarters = [
    { q: 'Q1 2026', due: 'Apr 15, 2026', amount: 3420, status: 'Filed' },
    { q: 'Q2 2026', due: 'Jun 15, 2026', amount: 3980, status: 'Filed' },
    { q: 'Q3 2026', due: 'Sep 15, 2026', amount: 4240, status: 'Filed' },
    { q: 'Q4 2026', due: 'Jan 15, 2027', amount: Math.round(estimatedTax), status: 'Upcoming' },
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = Number.parseFloat(amount);
    if (!vendor.trim() || !val || val <= 0) return;
    onAddExpense({
      vendor: vendor.trim(),
      category,
      date: new Date().toISOString().slice(0, 10),
      amount: Math.round(val * 100) / 100,
      deductible: true,
    });
    setVendor('');
    setAmount('');
  };

  return (
    <div className="space-y-6">
      {/* Top Reserve Summary + Slider */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 lg:col-span-2 dark:border-slate-800/80 dark:bg-[#11141B]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                <ShieldCheck className="h-3 w-3" />
                Live Tax Reserve Estimator
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(estimatedTax, settings.currency)}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Recommended set-aside based on {formatCurrency(taxableIncome, settings.currency)} taxable income after deductions.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Tax Rate</p>
              <p className="text-2xl font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                {settings.taxRate}%
              </p>
            </div>
          </div>

          {/* Interactive Rate Slider */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Adjust estimated withholding rate</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">5% – 40%</span>
            </div>
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={settings.taxRate}
              onChange={(e) => onUpdateTaxRate(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-800"
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800/80">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Paid Revenue</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(paidRevenue, settings.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Deductible Expenses</p>
              <p className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(totalExpenses, settings.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Est. Tax Savings</p>
              <p className="mt-0.5 text-base font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                {formatCurrency(deductionSavings, settings.currency)}
              </p>
            </div>
          </div>
        </div>

        {/* Quarterly Schedule */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-[#11141B]">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-indigo-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Quarterly Tax Schedule
            </h3>
          </div>
          <div className="mt-4 space-y-2.5">
            {quarters.map((item) => (
              <div
                key={item.q}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800/70 dark:bg-[#0D1016]"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{item.q}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Due {item.due}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatCurrency(item.amount, settings.currency)}
                  </p>
                  {item.status === 'Filed' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-2.5 w-2.5" /> Filed
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                      Upcoming
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deductible Expenses Table + Quick Add */}
      <div className="rounded-xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#11141B]">
        <div className="flex flex-col gap-4 border-b border-slate-200/80 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Business Expenses & Deductions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Log write-offs to lower your estimated quarterly payment
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              placeholder="Vendor (e.g. Adobe)"
              className="h-8 w-40 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0B0D11] dark:text-slate-200"
            >
              <option>Software</option>
              <option>Cloud & Hosting</option>
              <option>Equipment</option>
              <option>Contractors</option>
              <option>Office</option>
            </select>
            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="$ Amount"
              className="h-8 w-24 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 tabular-nums dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800/80 dark:bg-[#0D1016] dark:text-slate-400">
                <th className="py-2.5 pl-5 pr-3">Vendor</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Deductible</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 pl-5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                    {exp.vendor}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
                    {exp.category}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {formatDate(exp.date)}
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded-full border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                      Yes
                    </span>
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatCurrency(exp.amount, settings.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
