import { adminApi } from './client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'employee';
  fullName?: string;
  isActive: boolean;
}

export interface Project {
  _id: string;
  projectTitle: string;
  companyName: string;
  clientName: string;
  phoneNumber: string;
  email: string;
  gstNumber?: string;
  address?: { line1?: string; line2?: string; city?: string; state?: string; pincode?: string; country?: string };
  status: 'active' | 'draft' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Lead {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
  formName?: string;
  status: 'new' | 'contacted' | 'closed';
  source: string;
  notes?: string;
  createdAt: string;
}

export interface ProjectSnapshot {
  projectTitle: string;
  companyName: string;
  clientName: string;
  phoneNumber?: string;
  email?: string;
  address?: { line1?: string; line2?: string; city?: string; state?: string; pincode?: string; country?: string };
}

export interface ProfitData {
  projectId?: string;
  totalIncome: number;
  totalExpenditure: number;
  profit: number;
  profitPercentage: number;
}

export interface DownloadReportEntry {
  id: string;
  date: string;
  projectTitle: string;
  purpose: string;
  amount: number;
  paymentMode: string;
  refId: string;
  vendorName?: string;
  invoiceNumber?: string;
  gstNumber?: string;
}

export interface DownloadReportSection {
  credits: DownloadReportEntry[];
  creditTotal: number;
  debits: DownloadReportEntry[];
  debitTotal: number;
}

export interface DownloadReportData {
  companyName: string;
  generatedAt: string;
  projects: { projectTitle: string; projectId: string }[];
  paymentAdvice: DownloadReportSection;
  billing: DownloadReportSection;
}

export interface Expense {
  _id: string;
  expenseId: string;
  projectId: string;
  projectSnapshot: ProjectSnapshot;
  purpose: string;
  amount: number;
  amountType: 'credit' | 'debit';
  paymentMode: 'cash' | 'upi' | 'bank' | 'other';
  refId: string;
  remarks?: string;
  vendorName?: string;
  invoiceNumber?: string;
  gstNumber?: string;
  createdAt: string;
}

export interface Invoice {
  _id: string;
  invoiceId: string;
  projectId: string;
  projectSnapshot: ProjectSnapshot;
  purpose: string;
  amount: number;
  amountType: 'credit' | 'debit';
  paymentMode: 'cash' | 'upi' | 'bank' | 'other';
  refId: string;
  remarks?: string;
  vendorName?: string;
  invoiceNumber?: string;
  gstNumber?: string;
  createdAt: string;
}

export interface AdminShowcaseProject {
  _id: string;
  title: string;
  slug: string;
  client?: string;
  location?: string;
  category?: string;
  overview?: string;
  scopeOfWork?: string[];
  keyHighlights?: string[];
  status: 'draft' | 'published';
  isFeatured: boolean;
  order: number;
  createdAt: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const adminAuthService = {
  login: async (email: string, password: string) => {
    const res = await adminApi.post('/auth/login', { email, password });
    return res.data as { user: AdminUser; token: string };
  },
  getProfile: async () => {
    const res = await adminApi.get('/auth/profile');
    return res.data as AdminUser;
  },
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const adminDashboardService = {
  getMetrics: async () => {
    const res = await adminApi.get('/admin/dashboard-metrics');
    return res.data;
  },
  getEmployeeMetrics: async () => {
    const res = await adminApi.get('/admin/employee-metrics');
    return res.data as { projects: { total: number }; expenses: { total: number }; invoices: { total: number } };
  },
};

// ─── Projects ─────────────────────────────────────────────────────────────────

export const adminProjectsService = {
  list: async (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const res = await adminApi.get('/admin/projects', { params });
    return res.data as { projects: Project[]; total: number; page: number; limit: number };
  },
  get: async (id: string) => {
    const res = await adminApi.get(`/admin/projects/${id}`);
    return res.data as Project;
  },
  create: async (data: Partial<Project>) => {
    const res = await adminApi.post('/admin/projects', data);
    return res.data as Project;
  },
  update: async (id: string, data: Partial<Project>) => {
    const res = await adminApi.put(`/admin/projects/${id}`, data);
    return res.data as Project;
  },
  delete: async (id: string) => {
    await adminApi.delete(`/admin/projects/${id}`);
  },
};

// ─── Leads ────────────────────────────────────────────────────────────────────

export const adminLeadsService = {
  list: async (params?: { page?: number; limit?: number; status?: string; search?: string }) => {
    const res = await adminApi.get('/leads', { params });
    return res.data as { leads: Lead[]; total: number; page: number; limit: number };
  },
  update: async (id: string, data: { status?: string; notes?: string }) => {
    const res = await adminApi.patch(`/leads/${id}`, data);
    return res.data as Lead;
  },
  delete: async (id: string) => {
    await adminApi.delete(`/leads/${id}`);
  },
};

// ─── Expenses ─────────────────────────────────────────────────────────────────

export const adminExpensesService = {
  list: async (params?: { page?: number; limit?: number; projectId?: string; search?: string; paymentMode?: string; amountType?: string; startDate?: string; endDate?: string }) => {
    const res = await adminApi.get('/admin/expenses', { params });
    return res.data as { expenses: Expense[]; total: number; page: number; limit: number };
  },
  get: async (id: string) => {
    const res = await adminApi.get(`/admin/expenses/${id}`);
    return res.data as Expense;
  },
  create: async (data: Omit<Expense, '_id' | 'expenseId' | 'projectSnapshot' | 'createdAt'>) => {
    const res = await adminApi.post('/admin/expenses', data);
    return res.data as Expense;
  },
  update: async (id: string, data: Partial<Expense>) => {
    const res = await adminApi.put(`/admin/expenses/${id}`, data);
    return res.data as Expense;
  },
  delete: async (id: string) => {
    await adminApi.delete(`/admin/expenses/${id}`);
  },
  getProjectProfit: async (projectId: string) => {
    const res = await adminApi.get(`/admin/expenses/project/${projectId}/profit`);
    return res.data as ProfitData;
  },
};

// ─── Invoices ─────────────────────────────────────────────────────────────────

export const adminInvoicesService = {
  list: async (params?: { page?: number; limit?: number; projectId?: string; search?: string; paymentMode?: string; amountType?: string; startDate?: string; endDate?: string }) => {
    const res = await adminApi.get('/admin/invoices', { params });
    return res.data as { invoices: Invoice[]; total: number; page: number; limit: number };
  },
  get: async (id: string) => {
    const res = await adminApi.get(`/admin/invoices/${id}`);
    return res.data as Invoice;
  },
  create: async (data: Omit<Invoice, '_id' | 'invoiceId' | 'projectSnapshot' | 'createdAt'>) => {
    const res = await adminApi.post('/admin/invoices', data);
    return res.data as Invoice;
  },
  update: async (id: string, data: Partial<Invoice>) => {
    const res = await adminApi.put(`/admin/invoices/${id}`, data);
    return res.data as Invoice;
  },
  delete: async (id: string) => {
    await adminApi.delete(`/admin/invoices/${id}`);
  },
  getProjectProfit: async (projectId: string) => {
    const res = await adminApi.get(`/admin/invoices/project/${projectId}/profit`);
    return res.data as ProfitData;
  },
};

// ─── Page Content ─────────────────────────────────────────────────────────────

export const adminContentService = {
  getHomePage: async () => {
    const res = await adminApi.get('/page-content/home');
    return res.data;
  },
  updateHomePage: async (data: unknown) => {
    const res = await adminApi.put('/page-content/admin/home', data);
    return res.data;
  },
  getSolutionsPage: async () => {
    const res = await adminApi.get('/page-content/solutions');
    return res.data;
  },
  updateSolutionsPage: async (data: unknown) => {
    const res = await adminApi.put('/page-content/admin/solutions', data);
    return res.data;
  },
  getContactPage: async () => {
    const res = await adminApi.get('/page-content/contact');
    return res.data;
  },
  updateContactPage: async (data: unknown) => {
    const res = await adminApi.put('/page-content/admin/contact', data);
    return res.data;
  },
};

// ─── Showcase Projects ────────────────────────────────────────────────────────

export const adminShowcaseService = {
  list: async (params?: { status?: string; search?: string; limit?: number }) => {
    const res = await adminApi.get('/showcase-projects', { params });
    return res.data as { projects: AdminShowcaseProject[]; total: number };
  },
  get: async (id: string) => {
    const res = await adminApi.get(`/showcase-projects/admin/${id}`);
    return res.data as AdminShowcaseProject;
  },
  create: async (data: Partial<AdminShowcaseProject>) => {
    const res = await adminApi.post('/showcase-projects/admin', data);
    return res.data as AdminShowcaseProject;
  },
  update: async (id: string, data: Partial<AdminShowcaseProject>) => {
    const res = await adminApi.put(`/showcase-projects/admin/${id}`, data);
    return res.data as AdminShowcaseProject;
  },
  delete: async (id: string) => {
    await adminApi.delete(`/showcase-projects/admin/${id}`);
  },
};

// ─── Download Report ──────────────────────────────────────────────────────────

export const adminDownloadService = {
  getReport: async (companyName: string) => {
    const res = await adminApi.get('/admin/download/report', { params: { companyName } });
    return res.data as DownloadReportData;
  },
};
