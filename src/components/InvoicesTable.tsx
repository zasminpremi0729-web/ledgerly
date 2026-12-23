import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Search,
  Trash2,
} from 'lucide-react';
import { Invoice, InvoiceStatus, UserSettings } from '../types';
import { cn, formatCurrency, formatDate } from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface InvoicesTableProps {
  invoices: Invoice[];
  currency: UserSettings['currency'];
  onUpdateStatus: (id: string, status: InvoiceStatus) => void;
  onDeleteInvoice: (id: string) => void;
  title?: string;
  compact?: boolean;
}

type FilterTab = 'All' | InvoiceStatus;
type SortKey = 'id' | 'clientName' | 'dueDate' | 'amount' | 'status';
type SortDir = 'asc' | 'desc';

const STATUS_ORDER: Record<InvoiceStatus, number> = {
  Overdue: 0,
  Pending: 1,
  Paid: 2,
};

export function InvoicesTable({
  invoices,
  currency,
  onUpdateStatus,
  onDeleteInvoice,
  title = 'Invoices',
  compact = false,
}: InvoicesTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterTab>('All');
  const [sortKey, setSortKey] = useState<SortKey>('dueDate');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const counts = useMemo(() => {
    return {
      All: invoices.length,
      Paid: invoices.filter((i) => i.status === 'Paid').length,
      Pending: invoices.filter((i) => i.status === 'Pending').length,
      Overdue: invoices.filter((i) => i.status === 'Overdue').length,
    };
  }, [invoices]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'amount' || key === 'dueDate' ? 'desc' : 'asc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = invoices.filter((inv) => {
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        inv.id.toLowerCase().includes(query) ||
        inv.clientName.toLowerCase().includes(query) ||
        inv.project.toLowerCase().includes(query) ||
        inv.clientEmail.toLowerCase().includes(query)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'id':
          cmp = a.id.localeCompare(b.id);
          break;
        case 'clientName':
          cmp = a.clientName.localeCompare(b.clientName);
          break;
        case 'dueDate':
          cmp = a.dueDate.localeCompare(b.dueDate);
          break;
        case 'amount':
          cmp = a.amount - b.amount;
          break;
        case 'status':
          cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return compact ? sorted.slice(0, 8) : sorted;
  }, [invoices, search, statusFilter, sortKey, sortDir, compact]);

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400/70" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
    );
  };

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#11141B]">
      {/* Table Header & Toolbar */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 p-5 dark:border-slate-800/80">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base dark:text-white">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Showing {filteredAndSorted.length} of {invoices.length} invoices
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, client, or project..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-400 focus:bg-white sm:text-sm dark:border-slate-800 dark:bg-[#0B0D11] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-500 dark:focus:bg-[#0E1117]"
            />
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Paid', 'Pending', 'Overdue'] as FilterTab[]).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                  active
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-indigo-600 dark:text-white'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                )}
              >
                {tab}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-400'
                  )}
                >
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800/80 dark:bg-[#0D1016] dark:text-slate-400">
              <th className="py-3 pl-5 pr-3">
                <button
                  type="button"
                  onClick={() => handleSort('id')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                >
                  Invoice ID <SortIcon column="id" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('clientName')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                >
                  Client Name <SortIcon column="clientName" />
                </button>
              </th>
              <th className="px-3 py-3">Project</th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('dueDate')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                >
                  Due Date <SortIcon column="dueDate" />
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('amount')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                >
                  Amount <SortIcon column="amount" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('status')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                >
                  Status <SortIcon column="status" />
                </button>
              </th>
              <th className="py-3 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/70">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    No matching invoices found
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Try clearing your search query or switching the status filter.
                  </p>
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((inv) => (
                <tr
                  key={inv.id}
                  className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
                >
                  <td className="whitespace-nowrap py-3.5 pl-5 pr-3">
                    <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {inv.id}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {inv.clientName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {inv.clientEmail}
                      </p>
                    </div>
                  </td>
                  <td className="max-w-[260px] truncate px-3 py-3.5 text-slate-600 dark:text-slate-300">
                    {inv.project}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                    {formatDate(inv.dueDate)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-right font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatCurrency(inv.amount, currency)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      {inv.status !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(inv.id, 'Paid')}
                          title="Mark as Paid"
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 opacity-90 transition-all hover:bg-emerald-100 group-hover:opacity-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Mark Paid
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteInvoice(inv.id)}
                        title="Delete invoice"
                        aria-label={`Delete invoice ${inv.id}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
