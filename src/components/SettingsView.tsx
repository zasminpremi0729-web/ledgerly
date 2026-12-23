import { FormEvent, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { UserSettings } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  onSaveSettings: (next: UserSettings) => void;
  onResetDemoData: () => void;
}

export function SettingsView({ settings, onSaveSettings, onResetDemoData }: SettingsViewProps) {
  const [draft, setDraft] = useState<UserSettings>(settings);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#11141B]"
      >
        <div className="border-b border-slate-200/80 px-6 py-4 dark:border-slate-800/80">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Studio Profile & Billing Defaults
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Changes immediately update KPI formatting, Tax Vault estimates, and new invoice defaults.
          </p>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={draft.fullName}
                onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Business / Studio Name
              </label>
              <input
                type="text"
                value={draft.businessName}
                onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Contact Email
              </label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Display Currency
              </label>
              <select
                value={draft.currency}
                onChange={(e) =>
                  setDraft({ ...draft, currency: e.target.value as UserSettings['currency'] })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
              >
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
                <option value="GBP">GBP (£) — British Pound</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Default Tax Set-Aside (%)
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={draft.taxRate}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    taxRate: Math.min(50, Math.max(5, Number(e.target.value) || 20)),
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Default Payment Terms (days)
              </label>
              <input
                type="number"
                min={1}
                max={90}
                value={draft.paymentTermsDays}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    paymentTermsDays: Math.min(90, Math.max(1, Number(e.target.value) || 14)),
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums dark:border-slate-800 dark:bg-[#0B0D11] dark:text-white"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800/80">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-slate-200/70 p-3 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Auto-allocate to Tax Vault
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatically compute reserve when an invoice is marked Paid
                </p>
              </div>
              <input
                type="checkbox"
                checked={draft.autoTaxAllocation}
                onChange={(e) => setDraft({ ...draft, autoTaxAllocation: e.target.checked })}
                className="h-4 w-4 rounded accent-indigo-600"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-slate-200/70 p-3 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Overdue Invoice Reminders
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Receive a summary digest for unpaid invoices past due date
                </p>
              </div>
              <input
                type="checkbox"
                checked={draft.emailNotifications}
                onChange={(e) => setDraft({ ...draft, emailNotifications: e.target.checked })}
                className="h-4 w-4 rounded accent-indigo-600"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200/80 px-6 py-4 dark:border-slate-800/80">
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {saved && (
              <span className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> Preferences saved
              </span>
            )}
          </span>
          <button
            type="submit"
            className="h-9 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            Save Changes
          </button>
        </div>
      </form>

      {/* Reset Demo Data Card */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800/80 dark:bg-[#11141B]">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Reset Demo Dataset
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Restore initial sample invoices, expenses, and default preferences.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDemoData}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Data
        </button>
      </div>
    </div>
  );
}
