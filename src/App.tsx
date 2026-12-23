import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ClientsView } from './components/ClientsView';
import { InvoicesTable } from './components/InvoicesTable';
import { KpiCards } from './components/KpiCards';
import { NewInvoiceDrawer } from './components/NewInvoiceDrawer';
import { RevenueChart } from './components/RevenueChart';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TaxVaultView } from './components/TaxVaultView';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_SETTINGS,
  INITIAL_CLIENTS,
  INITIAL_EXPENSES,
  INITIAL_INVOICES,
  MONTHLY_METRICS_1Y,
} from './data/mockData';
import { Expense, Invoice, InvoiceStatus, NavTab, UserSettings } from './types';
import { exportInvoicesCsv } from './utils/format';

const STORAGE_KEYS = {
  invoices: 'ledgerly-invoices-v1',
  expenses: 'ledgerly-expenses-v1',
  settings: 'ledgerly-settings-v1',
  theme: 'ledgerly-theme',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() =>
    loadJson(STORAGE_KEYS.invoices, INITIAL_INVOICES)
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadJson(STORAGE_KEYS.expenses, INITIAL_EXPENSES)
  );
  const [settings, setSettings] = useState<UserSettings>(() =>
    loadJson(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem(STORAGE_KEYS.theme, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(STORAGE_KEYS.theme, 'light');
    }
  }, [darkMode]);

  // Persist data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Next sequential invoice ID
  const nextInvoiceId = useMemo(() => {
    const maxNum = invoices.reduce((max, inv) => {
      const num = Number.parseInt(inv.id.replace(/\D/g, ''), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 2048);
    return `INV-${maxNum + 1}`;
  }, [invoices]);

  // Live financial metrics derived from state
  const metrics = useMemo(() => {
    const paidInvoices = invoices.filter((i) => i.status === 'Paid');
    const pendingInvoices = invoices.filter((i) => i.status === 'Pending');
    const overdueInvoices = invoices.filter((i) => i.status === 'Overdue');

    const totalRevenue = paidInvoices.reduce((s, i) => s + i.amount, 0);
    const pendingAmount = [...pendingInvoices, ...overdueInvoices].reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const taxSetAside = totalRevenue * (settings.taxRate / 100);
    const netProfit = totalRevenue - totalExpenses - taxSetAside;

    // Reflect current-month live paid revenue delta in the Dec chart bucket
    const baseDecRevenue = INITIAL_INVOICES.filter((i) => i.status === 'Paid').reduce(
      (s, i) => s + i.amount,
      0
    );
    const revenueDelta = totalRevenue - baseDecRevenue;
    const baseDecExpenses = INITIAL_EXPENSES.reduce((s, e) => s + e.amount, 0);
    const expensesDelta = totalExpenses - baseDecExpenses;

    const liveChartData = MONTHLY_METRICS_1Y.map((item, idx) => {
      if (idx !== MONTHLY_METRICS_1Y.length - 1) return item;
      return {
        ...item,
        income: Math.max(0, Math.round(item.income + revenueDelta)),
        expenses: Math.max(0, Math.round(item.expenses + expensesDelta)),
      };
    });

    return {
      totalRevenue,
      pendingAmount,
      pendingCount: pendingInvoices.length + overdueInvoices.length,
      overdueCount: overdueInvoices.length,
      totalExpenses,
      taxSetAside,
      netProfit,
      liveChartData,
    };
  }, [invoices, expenses, settings.taxRate]);

  // Handlers
  const handleCreateInvoice = (payload: Omit<Invoice, 'id'>) => {
    const created: Invoice = { ...payload, id: nextInvoiceId };
    setInvoices((prev) => [created, ...prev]);
    showToast(`Created ${created.id} for ${created.clientName}`);
  };

  const handleUpdateStatus = (id: string, status: InvoiceStatus) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status } : inv)));
    showToast(`${id} marked as ${status}`);
  };

  const handleDeleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    showToast(`Removed ${id}`);
  };

  const handleAddExpense = (payload: Omit<Expense, 'id'>) => {
    const created: Expense = { ...payload, id: `EX-${Date.now().toString().slice(-4)}` };
    setExpenses((prev) => [created, ...prev]);
    showToast(`Logged expense: ${created.vendor}`);
  };

  const handleResetDemoData = () => {
    setInvoices(INITIAL_INVOICES);
    setExpenses(INITIAL_EXPENSES);
    setSettings(DEFAULT_SETTINGS);
    showToast('Demo data restored');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0D11] dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        settings={settings}
        pendingCount={metrics.pendingCount}
        taxReserve={metrics.taxSetAside}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeTab={activeTab}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNewInvoice={() => setDrawerOpen(true)}
          onExportCsv={() => {
            exportInvoicesCsv(invoices);
            showToast('Exported invoices to CSV');
          }}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <>
              <KpiCards
                totalRevenue={metrics.totalRevenue}
                pendingAmount={metrics.pendingAmount}
                pendingCount={metrics.pendingCount}
                overdueCount={metrics.overdueCount}
                taxSetAside={metrics.taxSetAside}
                netProfit={metrics.netProfit}
                expenses={metrics.totalExpenses}
                settings={settings}
              />

              <RevenueChart
                data={metrics.liveChartData}
                darkMode={darkMode}
                currency={settings.currency}
              />

              <InvoicesTable
                title="Recent Invoices"
                invoices={invoices}
                currency={settings.currency}
                onUpdateStatus={handleUpdateStatus}
                onDeleteInvoice={handleDeleteInvoice}
              />
            </>
          )}

          {activeTab === 'invoices' && (
            <InvoicesTable
              title="All Invoices"
              invoices={invoices}
              currency={settings.currency}
              onUpdateStatus={handleUpdateStatus}
              onDeleteInvoice={handleDeleteInvoice}
            />
          )}

          {activeTab === 'clients' && (
            <ClientsView
              clients={INITIAL_CLIENTS}
              invoices={invoices}
              currency={settings.currency}
              onOpenNewInvoice={() => setDrawerOpen(true)}
            />
          )}

          {activeTab === 'tax-vault' && (
            <TaxVaultView
              paidRevenue={metrics.totalRevenue}
              expenses={expenses}
              settings={settings}
              onUpdateTaxRate={(taxRate) => setSettings((s) => ({ ...s, taxRate }))}
              onAddExpense={handleAddExpense}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={(next) => {
                setSettings(next);
                showToast('Workspace settings saved');
              }}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {/* Right-side Slide-Over Drawer */}
      <NewInvoiceDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreateInvoice={handleCreateInvoice}
        clients={INITIAL_CLIENTS}
        nextInvoiceId={nextInvoiceId}
        settings={settings}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="animate-fade-in fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
