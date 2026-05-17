'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Trash2, MessageSquare } from 'lucide-react';
import { adminLeadsService } from '@/lib/admin/services';
import { AdminSpinner } from '@/components/admin/Spinner';
import { AdminBadge } from '@/components/admin/Badge';
import { AdminButton } from '@/components/admin/Button';
import { AdminModal } from '@/components/admin/Modal';
import { AdminPagination } from '@/components/admin/Pagination';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['all', 'new', 'contacted', 'closed'] as const;

function statusBadge(status: string) {
  if (status === 'closed') return <AdminBadge variant="gray">Closed</AdminBadge>;
  if (status === 'contacted') return <AdminBadge variant="green">Contacted</AdminBadge>;
  return <AdminBadge variant="yellow">New</AdminBadge>;
}

export default function LeadsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('all');
  const [editLead, setEditLead] = useState<{ _id: string; status: string; notes?: string } | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-leads', page, search, status],
    queryFn: () => adminLeadsService.list({ page, limit: 20, search: search || undefined, status: status === 'all' ? undefined : status }),
    refetchInterval: 30_000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { status?: string; notes?: string } }) =>
      adminLeadsService.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-leads'] });
      setEditLead(null);
      toast.success('Lead updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminLeadsService.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-leads'] }); toast.success('Lead deleted'); },
  });

  const openEdit = (lead: { _id: string; status: string; notes?: string }) => {
    setEditLead(lead);
    setEditStatus(lead.status);
    setEditNotes(lead.notes || '');
  };

  const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
        <p className="text-sm text-gray-500 mt-1">Contact form submissions from the website</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500"
            placeholder="Search name, email…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="flex gap-1.5">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
                status === s ? 'bg-forest-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? <AdminSpinner /> : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Name', 'Email', 'Service', 'Form', 'Date', 'Status', ''].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data?.leads ?? []).map((lead) => (
                    <tr key={lead._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{lead.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{lead.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{lead.service || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-400">{lead.formName || 'contact'}</td>
                      <td className="px-4 py-3 text-xs text-gray-400">{format(new Date(lead.createdAt), 'MMM d, yyyy')}</td>
                      <td className="px-4 py-3">{statusBadge(lead.status)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <AdminButton size="sm" variant="ghost" onClick={() => openEdit(lead)}>
                            <MessageSquare className="h-3.5 w-3.5" />
                          </AdminButton>
                          <AdminButton size="sm" variant="ghost" onClick={() => {
                            if (confirm('Delete this lead?')) deleteMutation.mutate(lead._id);
                          }}>
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(data?.leads ?? []).length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-400">No leads found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <AdminPagination page={page} total={data?.total ?? 0} limit={20} onChange={setPage} />
          </>
        )}
      </div>

      {/* Edit modal */}
      <AdminModal open={!!editLead} onClose={() => setEditLead(null)} title="Update Lead">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className={inputCls}>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={4} className={inputCls} placeholder="Add notes…" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <AdminButton variant="secondary" onClick={() => setEditLead(null)}>Cancel</AdminButton>
            <AdminButton loading={updateMutation.isPending} onClick={() => {
              if (editLead) updateMutation.mutate({ id: editLead._id, data: { status: editStatus, notes: editNotes } });
            }}>Save</AdminButton>
          </div>
        </div>
      </AdminModal>
    </div>
  );
}
