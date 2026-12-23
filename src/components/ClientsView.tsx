import { useMemo, useState } from 'react';
import { Mail, MapPin, Plus, Search } from 'lucide-react';
import { Client, Invoice, UserSettings } from '../types';
import { cn, formatCurrency, getInitials } from '../utils/format';

interface ClientsViewProps {
  clients: Client[];
  invoices: Invoice[];
  currency: UserSettings['currency'];
  onOpenNewInvoice: () => void;
}

const CLIENT_STATUS_STYLE: Record<Client['status'], string> = {
  Retainer:
    'border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300',
  Active:
    'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  Completed:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
};

export function ClientsView({ clients, invoices, currency, onOpenNewInvoice }: ClientsViewProps) {
  const [search, setSearch] = useState('');

  const enrichedClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q)
        );
      })
      .map((client) => {
        const clientInvoices = invoices.filter(
          (i) => i.clientName.toLowerCase() === client.company.toLowerCase()
        );
        const totalBilled = clientInvoices.reduce((s, i) => s + i.amount, 0);
        const pending = clientInvoices
          .filter((i) => i.status !== 'Paid')
          .reduce((s, i) => s + i.amount, 0);
        return {
          ...client,
          invoiceCount: clientInvoices.length,
          totalBilled,
          pending,
        };
      });
  }, [clients, invoices, search]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter clients by name, company, or city..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 dark:border-slate-800 dark:bg-[#11141B] dark:text-white dark:placeholder-slate-500"
          />
        </div>
        <button
          type="button"
          onClick={onOpenNewInvoice}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#11141B] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Bill Existing Client
        </button>
      </div>

      {/* Client Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {enrichedClients.map((client) => (
          <div
            key={client.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 transition-all hover:border-slate-300 hover:shadow-sm dark:border-slate-800/80 dark:bg-[#11141B] dark:hover:border-slate-700"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white',
                      client.avatarColor
                    )}
                  >
                    {getInitials(client.company)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {client.company}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {client.name} · {client.role}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[11px] font-medium',
                    CLIENT_STATUS_STYLE[client.status]
                  )}
                >
                  {client.status}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{client.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{client.location}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Billed</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                  {formatCurrency(client.totalBilled, currency)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Outstanding</p>
                <p
                  className={cn(
                    'mt-0.5 text-sm font-semibold tabular-nums',
                    client.pending > 0
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-500 dark:text-slate-400'
                  )}
                >
                  {formatCurrency(client.pending, currency)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Invoices</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                  {client.invoiceCount}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
