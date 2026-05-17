'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { FolderKanban, Receipt, FileText, Plus } from 'lucide-react';
import { adminDashboardService } from '@/lib/admin/services';
import { useAuth } from '@/context/AuthContext';
import { AdminSpinner } from '@/components/admin/Spinner';
import { AdminButton } from '@/components/admin/Button';

function StatCard({ title, value, icon: Icon, color }: {
  title: string; value: number; icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100">
      <div className="p-5">
        <div className="flex items-center">
          <div className={`flex-shrink-0 p-2 rounded-lg ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div className="ml-4 w-0 flex-1">
            <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EmployeeDashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['employee-metrics'],
    queryFn: adminDashboardService.getEmployeeMetrics,
    refetchInterval: 30_000,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back, {user?.fullName || user?.email}</p>
      </div>

      {isLoading ? <AdminSpinner /> : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard title="Total Projects" value={metrics?.projects.total ?? 0} icon={FolderKanban} color="bg-forest-500" />
            <StatCard title="Total Expenses" value={metrics?.expenses.total ?? 0} icon={Receipt} color="bg-orange-500" />
            <StatCard title="Total Invoices" value={metrics?.invoices.total ?? 0} icon={FileText} color="bg-green-500" />
          </div>

          <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <AdminButton variant="secondary" onClick={() => router.push('/employee-dashboard/projects/new')} className="justify-center">
                <Plus className="h-4 w-4 mr-2" /> New Project
              </AdminButton>
              <AdminButton variant="secondary" onClick={() => router.push('/employee-dashboard/expenses')} className="justify-center">
                <Plus className="h-4 w-4 mr-2" /> New Expense
              </AdminButton>
              <AdminButton variant="secondary" onClick={() => router.push('/employee-dashboard/invoices')} className="justify-center">
                <Plus className="h-4 w-4 mr-2" /> New Invoice
              </AdminButton>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
