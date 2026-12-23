export type NavTab = 'dashboard' | 'invoices' | 'clients' | 'tax-vault' | 'settings';

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface Invoice {
  id: string;
  clientName: string;
  clientEmail: string;
  project: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string;   // YYYY-MM-DD
  amount: number;
  status: InvoiceStatus;
  notes?: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  location: string;
  role: string;
  avatarColor: string;
  status: 'Active' | 'Retainer' | 'Completed';
}

export interface MonthlyMetric {
  month: string;
  income: number;
  expenses: number;
}

export interface Expense {
  id: string;
  category: string;
  vendor: string;
  date: string;
  amount: number;
  deductible: boolean;
}

export interface UserSettings {
  fullName: string;
  businessName: string;
  email: string;
  taxRate: number; // percentage, e.g., 20
  currency: 'USD' | 'EUR' | 'GBP';
  paymentTermsDays: number;
  autoTaxAllocation: boolean;
  emailNotifications: boolean;
}
