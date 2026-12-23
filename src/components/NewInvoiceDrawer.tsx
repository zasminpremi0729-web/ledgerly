import { FormEvent, useEffect, useState } from 'react';
import { Calendar, DollarSign, FileText, User, X } from 'lucide-react';
import { Client, Invoice, InvoiceStatus, UserSettings } from '../types';
import { formatCurrency } from '../utils/format';

interface NewInvoiceDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreateInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  clients: Client[];
  nextInvoiceId: string;
  settings: UserSettings;
}

export function NewInvoiceDrawer({
  open,
  onClose,
  onCreateInvoice,
  clients,
  nextInvoiceId,
  settings,
}: NewInvoiceDrawerProps) {
  const today = new Date().toISOString().slice(0, 10);
  const defaultDue = new Date(Date.now() + settings.paymentTermsDays * 86400000)
    .toISOString()
    .slice(0, 10);

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [project, setProject] = useState('');
  const [amount, setAmount] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(defaultDue);
  const [status, setStatus] = useState<InvoiceStatus>('Pending');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const parsedAmount = Number.parseFloat(amount) || 0;
  const estimatedTax = parsedAmount * (settings.taxRate / 100);
  const estimatedNet = parsedAmount - estimatedTax;

  const handleSelectExistingClient = (company: string) => {
    const match = clients.find((c) => c.company === company);
    if (match) {
      setClientName(match.company);
      setClientEmail(match.email);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setError('Please enter a client name.');
      return;
    }
    if (!project.trim()) {
      setError('Please enter a project title.');
      return;
    }
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Please enter a valid invoice amount greater than 0.');
      return;
    }
    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }

    onCreateInvoice({
      clientName: clientName.trim(),
      clientEmail:
        clientEmail.trim() ||
        `billing@${clientName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')}.com`,
      project: project.trim(),
      issueDate,
      dueDate,
      amount: Math.round(parsedAmount * 100) / 100,
      status,
      notes: notes.trim() || undefined,
    });

    // Reset form
    setClientName('');
    setClientEmail('');
    setProject('');
    setAmount('');
    setIssueDate(today);
    setDueDate(defaultDue);
    setStatus('Pending');
    setNotes('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="animate-fade-in fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-invoice-title"
        className="animate-slide-in-right relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0E1117]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800/80">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="new-invoice-title"
                className="text-base font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                New Invoice
              </h2>
              <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                {nextInvoiceId}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Draft and append directly to your live ledger
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form id="new-invoice-form" onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
              {error}
            </div>
          )}

          {/* Quick-fill existing client */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Quick-select Existing Client
            </label>
            <select
              value=""
              onChange={(e) => handleSelectExistingClient(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#141821] dark:text-slate-200"
            >
              <option value="">Choose a client to auto-fill...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.company}>
                  {c.company} — {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Client Name */}
          <div>
            <label
              htmlFor="inv-client"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <User className="h-3.5 w-3.5 text-slate-400" />
              Client Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="inv-client"
              type="text"
              required
              value={clientName}
              onChange={(e) => {
                setClientName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Linear Studio"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 dark:border-slate-800 dark:bg-[#141821] dark:text-white dark:placeholder-slate-500"
            />
          </div>

          {/* Client Email */}
          <div>
            <label
              htmlFor="inv-email"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Billing Email
            </label>
            <input
              id="inv-email"
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="billing@clientstudio.com"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 dark:border-slate-800 dark:bg-[#141821] dark:text-white dark:placeholder-slate-500"
            />
          </div>

          {/* Project Title */}
          <div>
            <label
              htmlFor="inv-project"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              Project Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="inv-project"
              type="text"
              required
              value={project}
              onChange={(e) => {
                setProject(e.target.value);
                setError('');
              }}
              placeholder="e.g. Brand Website Redesign"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 dark:border-slate-800 dark:bg-[#141821] dark:text-white dark:placeholder-slate-500"
            />
          </div>

          {/* Amount + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="inv-amount"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                Amount ({settings.currency}) <span className="text-rose-500">*</span>
              </label>
              <input
                id="inv-amount"
                type="number"
                min="1"
                step="0.01"
                required
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="4500"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums placeholder-slate-400 transition-colors focus:border-indigo-500 dark:border-slate-800 dark:bg-[#141821] dark:text-white dark:placeholder-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="inv-status"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Status
              </label>
              <select
                id="inv-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-indigo-500 dark:border-slate-800 dark:bg-[#141821] dark:text-white"
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="inv-issue"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Issue Date
              </label>
              <input
                id="inv-issue"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 tabular-nums dark:border-slate-800 dark:bg-[#141821] dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="inv-due"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Due Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="inv-due"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 tabular-nums dark:border-slate-800 dark:bg-[#141821] dark:text-white"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="inv-notes"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Notes / Payment Details (optional)
            </label>
            <textarea
              id="inv-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Wire instructions, milestone summary, or PO number..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 dark:border-slate-800 dark:bg-[#141821] dark:text-white dark:placeholder-slate-500"
            />
          </div>

          {/* Live tax preview card */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#141821]/70">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Payout Breakdown
            </p>
            <div className="mt-2.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Invoice Total</span>
                <span className="font-medium text-slate-900 tabular-nums dark:text-white">
                  {formatCurrency(parsedAmount, settings.currency, 2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Tax Vault Reserve ({settings.taxRate}%)
                </span>
                <span className="font-medium text-violet-600 tabular-nums dark:text-violet-400">
                  -{formatCurrency(estimatedTax, settings.currency, 2)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200/80 pt-2 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Estimated Take-Home
                </span>
                <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                  {formatCurrency(estimatedNet, settings.currency, 2)}
                </span>
              </div>
            </div>
          </div>
        </form>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 px-6 py-4 dark:border-slate-800/80">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#141821] dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="new-invoice-form"
            className="h-9 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.98] dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            Create Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
