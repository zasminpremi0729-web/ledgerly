import { Invoice, UserSettings } from '../types';

export function formatCurrency(amount: number, currency: UserSettings['currency'] = 'USD', maximumFractionDigits = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits,
    minimumFractionDigits: maximumFractionDigits === 2 ? 2 : 0,
  }).format(amount);
}

export function formatDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function exportInvoicesCsv(invoices: Invoice[]): void {
  const header = ['Invoice ID', 'Client Name', 'Client Email', 'Project', 'Issue Date', 'Due Date', 'Amount', 'Status'];
  const rows = invoices.map((inv) => [
    inv.id,
    `"${inv.clientName.replace(/"/g, '""')}"`,
    inv.clientEmail,
    `"${inv.project.replace(/"/g, '""')}"`,
    inv.issueDate,
    inv.dueDate,
    inv.amount.toString(),
    inv.status,
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `ledgerly-invoices-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
