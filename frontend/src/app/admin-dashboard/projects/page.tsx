'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Search, Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { adminProjectsService } from '@/lib/admin/services';
import { AdminSpinner } from '@/components/admin/Spinner';
import { AdminBadge } from '@/components/admin/Badge';
import { AdminButton } from '@/components/admin/Button';
import { AdminPagination } from '@/components/admin/Pagination';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['all', 'active', 'draft', 'inactive'] as const;

function statusBadge(s: string) {
  if (s === 'active') return <AdminBadge variant="green">Active</AdminBadge>;
  if (s === 'draft') return <AdminBadge variant="yellow">Draft</AdminBadge>;
  return <AdminBadge variant="gray">Inactive</AdminBadge>;
}

export default function ProjectsPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-projects', page, search, status],
    queryFn: () => adminProjectsService.list({ page, limit: 20, search: search || undefined, status: status === 'all' ? undefined : status }),
  });

  const deleteMutation = useMutation({
    mutationFn: adminProjectsService.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-projects'] }); toast.success('Project deleted'); },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-1">EPC project records</p>
        </div>
        <AdminButton onClick={() => router.push('/admin-dashboard/projects/new')}>
          <Plus className="h-4 w-4 mr-1.5" /> New Project
        </AdminButton>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500"
            placeholder="Search projects…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex gap-1.5">
          {STATUS_OPTIONS.map((s) => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${status === s ? 'bg-forest-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? <AdminSpinner /> : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Title', 'Company', 'Client', 'Status', ''].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data?.projects ?? []).map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{p.projectTitle}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{p.companyName}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{p.clientName}</td>
                      <td className="px-4 py-3">{statusBadge(p.status)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <AdminButton size="sm" variant="ghost" onClick={() => router.push(`/admin-dashboard/projects/${p._id}`)}>
                            <Eye className="h-3.5 w-3.5" />
                          </AdminButton>
                          <AdminButton size="sm" variant="ghost" onClick={() => router.push(`/admin-dashboard/projects/${p._id}/edit`)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </AdminButton>
                          <AdminButton size="sm" variant="ghost" onClick={() => { if (confirm('Delete project?')) deleteMutation.mutate(p._id); }}>
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(data?.projects ?? []).length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">No projects found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <AdminPagination page={page} total={data?.total ?? 0} limit={20} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
