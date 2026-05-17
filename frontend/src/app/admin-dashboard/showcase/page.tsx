'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminShowcaseService } from '@/lib/admin/services';
import { AdminSpinner } from '@/components/admin/Spinner';
import { AdminBadge } from '@/components/admin/Badge';
import { AdminButton } from '@/components/admin/Button';
import toast from 'react-hot-toast';

export default function ShowcasePage() {
  const router = useRouter();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-showcase'],
    queryFn: () => adminShowcaseService.list({ limit: 100 }),
  });

  const deleteMutation = useMutation({
    mutationFn: adminShowcaseService.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-showcase'] }); toast.success('Deleted'); },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Showcase Projects</h1>
          <p className="text-sm text-gray-500 mt-1">Portfolio projects shown on the public website</p>
        </div>
        <AdminButton onClick={() => router.push('/admin-dashboard/showcase/new')}>
          <Plus className="h-4 w-4 mr-1.5" /> New Project
        </AdminButton>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? <AdminSpinner /> : (
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>{['Title', 'Client', 'Category', 'Status', 'Featured', ''].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(data?.projects ?? []).map((p) => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{p.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.client || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.category || '—'}</td>
                  <td className="px-4 py-3">{p.status === 'published' ? <AdminBadge variant="green">Published</AdminBadge> : <AdminBadge variant="gray">Draft</AdminBadge>}</td>
                  <td className="px-4 py-3">{p.isFeatured ? <AdminBadge variant="blue">Featured</AdminBadge> : <span className="text-xs text-gray-400">—</span>}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <AdminButton size="sm" variant="ghost" onClick={() => router.push(`/admin-dashboard/showcase/${p._id}/edit`)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </AdminButton>
                      <AdminButton size="sm" variant="ghost" onClick={() => { if (confirm('Delete this project?')) deleteMutation.mutate(p._id); }}>
                        <Trash2 className="h-3.5 w-3.5 text-red-400" />
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
              {(data?.projects ?? []).length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">No showcase projects yet.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
