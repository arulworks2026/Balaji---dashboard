'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Users, TrendingUp, Clock, CheckCircle, FolderKanban, Receipt, FileText, Plus } from 'lucide-react';
import { adminDashboardService } from '@/lib/admin/services';
import { useAuth } from '@/context/AuthContext';
import { AdminSpinner } from '@/components/admin/Spinner';
import { AdminBadge } from '@/components/admin/Badge';
import { AdminButton } from '@/components/admin/Button';
import { format } from 'date-fns';

function StatCard({ title, value, icon: Icon, color, footer }: {
  title: string; value: string | number; icon: React.ElementType; color: string; footer?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center">
        <div className={`flex-shrink-0 p-2 rounded-lg ${color}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div className="ml-4 flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
      {footer && <div className="mt-3 pt-3 border-t border-gray-50 text-xs text-gray-500">{footer}</div>}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { isEmployee, user } = useAuth();
  const router = useRouter();

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['admin-metrics'],
    queryFn: adminDashboardService.getMetrics,
    refetchInterval: 30_000,
  });

  const leads = metrics?.leads;
  const recentLeads = leads?.recent ?? [];

  const statusBadge = (status: string) => {
    if (status === 'closed') return <AdminBadge variant="gray">Closed</AdminBadge>;
    if (status === 'contacted') return <AdminBadge variant="green">Contacted</AdminBadge>;
    return <AdminBadge variant="yellow">New</AdminBadge>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back, {user?.fullName || user?.email}</p>
      </div>

      {isLoading ? (
        <AdminSpinner />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Leads" value={leads?.total ?? 0} icon={Users} color="bg-forest-500"
              footer={<>{leads?.last7Days ?? 0} in last 7 days</>} />
            <StatCard title="New Leads" value={leads?.byStatus?.new ?? 0} icon={TrendingUp} color="bg-yellow-500"
              footer={<>Awaiting contact</>} />
            <StatCard title="Contacted" value={leads?.byStatus?.contacted ?? 0} icon={CheckCircle} color="bg-green-500"
              footer={<>In progress</>} />
            <StatCard
              title="Contact Rate"
              value={`${leads?.total ? Math.round(((leads.total - (leads.byStatus?.new ?? 0)) / leads.total) * 100) : 0}%`}
              icon={Clock} color="bg-purple-500"
              footer={<>{leads?.byStatus?.closed ?? 0} closed</>}
            />
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="flex flex-wrap gap-3">
              <AdminButton variant="secondary" onClick={() => router.push('/admin-dashboard/projects/new')}>
                <Plus className="h-4 w-4 mr-1.5" /> New Project
              </AdminButton>
              <AdminButton variant="secondary" onClick={() => router.push('/admin-dashboard/leads')}>
                <Users className="h-4 w-4 mr-1.5" /> View Leads
              </AdminButton>
            </div>
          </div>

          {/* Recent leads */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Recent Leads</h3>
              <AdminButton size="sm" variant="ghost" onClick={() => router.push('/admin-dashboard/leads')}>
                View all
              </AdminButton>
            </div>
            <div className="divide-y divide-gray-50">
              {recentLeads.length === 0 ? (
                <p className="px-6 py-8 text-center text-sm text-gray-400">No leads yet.</p>
              ) : (
                recentLeads.map((lead: { _id: string; name: string; email: string; formName?: string; createdAt: string; status: string }) => (
                  <div key={lead._id} className="flex items-center justify-between px-6 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{lead.name}</p>
                      <p className="text-xs text-gray-400 truncate">
                        {lead.email} · {lead.formName || 'Contact'} · {format(new Date(lead.createdAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div className="ml-4 flex-shrink-0">{statusBadge(lead.status)}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
