import {
  FileText,
  LayoutDashboard,
  PiggyBank,
  Settings,
  Users,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { NavTab, UserSettings } from '../types';
import { cn, formatCurrency, getInitials } from '../utils/format';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  settings: UserSettings;
  pendingCount: number;
  taxReserve: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'tax-vault', label: 'Tax Vault', icon: PiggyBank },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  settings,
  pendingCount,
  taxReserve,
}: SidebarProps) {
  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0E1117]">
      <div>
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-5 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm dark:bg-indigo-500">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4.5 w-4.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 17l5-5 4 4 7-8" />
                <path d="M16 8h4v4" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-semibold leading-tight tracking-tight text-slate-900 dark:text-white">
                Ledgerly
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Freelance Finance
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={cn(
                    'group flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-slate-100 text-slate-900 shadow-[inset_0_0_0_1px_rgba(15,23,42,0.06)] dark:bg-slate-800/80 dark:text-white dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-200'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        'h-4 w-4 transition-colors',
                        isActive
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                      )}
                    />
                    {label}
                  </span>
                  {id === 'invoices' && pendingCount > 0 && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                        isActive
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      )}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom section: Tax vault mini card + user profile */}
      <div className="space-y-3 border-t border-slate-200/80 p-3 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => handleSelect('tax-vault')}
          className="group w-full rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/10"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Tax Vault ({settings.taxRate}%)
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-500" />
          </div>
          <p className="mt-1 text-base font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {formatCurrency(taxReserve, settings.currency)}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
            <div className="h-full w-3/4 rounded-full bg-indigo-500 transition-all duration-300" />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            Q4 estimated reserve on track
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-semibold text-white">
            {getInitials(settings.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
              {settings.fullName}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {settings.businessName}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 lg:block dark:border-slate-800/80">
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 border-r border-slate-200 shadow-2xl dark:border-slate-800">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
