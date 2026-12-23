import { Menu, Moon, Plus, Sun, Download } from 'lucide-react';
import { NavTab } from '../types';

interface TopBarProps {
  activeTab: NavTab;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onOpenNewInvoice: () => void;
  onExportCsv: () => void;
}

const TAB_META: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your studio revenue, cash flow, and tax estimates',
  },
  invoices: {
    title: 'Invoices',
    subtitle: 'Manage client billing, track payment statuses, and send new invoices',
  },
  clients: {
    title: 'Clients',
    subtitle: 'Directory of active retainers, studios, and billed organizations',
  },
  'tax-vault': {
    title: 'Tax Vault',
    subtitle: 'Quarterly set-aside calculator, deductible expenses, and reserve tracking',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Workspace profile, tax allocation defaults, and billing preferences',
  },
};

export function TopBar({
  activeTab,
  darkMode,
  onToggleTheme,
  onOpenMobileMenu,
  onOpenNewInvoice,
  onExportCsv,
}: TopBarProps) {
  const meta = TAB_META[activeTab];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800/80 dark:bg-[#0B0D11]/85">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg dark:text-white">
              {meta.title}
            </h1>
            <span className="hidden rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500 sm:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Dec 2026
            </span>
          </div>
          <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={onExportCsv}
          title="Export invoices CSV"
          className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 md:inline-flex dark:border-slate-800 dark:bg-[#12161F] dark:text-slate-200 dark:hover:bg-slate-800/80"
        >
          <Download className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          Export CSV
        </button>

        {/* Light / Dark mode toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-[#12161F] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onOpenNewInvoice}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-[0.98] sm:text-sm dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          <span>New Invoice</span>
        </button>
      </div>
    </header>
  );
}
