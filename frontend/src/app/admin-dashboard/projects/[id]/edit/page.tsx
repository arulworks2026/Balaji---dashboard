'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminProjectsService } from '@/lib/admin/services';
import { AdminButton } from '@/components/admin/Button';
import { AdminSpinner } from '@/components/admin/Spinner';
import toast from 'react-hot-toast';

const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500';

export default function EditProjectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: project, isLoading } = useQuery({
    queryKey: ['admin-project', id],
    queryFn: () => adminProjectsService.get(id),
  });

  const [form, setForm] = useState({
    projectTitle: '', companyName: '', clientName: '', phoneNumber: '', email: '',
    gstNumber: '', status: 'active' as 'active' | 'draft' | 'inactive',
    address: { line1: '', line2: '', city: '', state: '', pincode: '', country: 'India' },
  });

  useEffect(() => {
    if (project) {
      setForm({
        projectTitle: project.projectTitle,
        companyName: project.companyName,
        clientName: project.clientName,
        phoneNumber: project.phoneNumber,
        email: project.email,
        gstNumber: project.gstNumber || '',
        status: project.status,
        address: { line1: project.address?.line1 || '', line2: project.address?.line2 || '', city: project.address?.city || '', state: project.address?.state || '', pincode: project.address?.pincode || '', country: project.address?.country || 'India' },
      });
    }
  }, [project]);

  const mutation = useMutation({
    mutationFn: (data: typeof form) => adminProjectsService.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-project', id] });
      toast.success('Project updated');
      router.push(`/admin-dashboard/projects/${id}`);
    },
    onError: () => toast.error('Failed to update project'),
  });

  if (isLoading) return <AdminSpinner />;

  const set = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));
  const setAddr = (field: string, value: string) => setForm((f) => ({ ...f, address: { ...f.address, [field]: value } }));

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Project</h1>
        <p className="text-sm text-gray-500 mt-1">{project?.projectTitle}</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }}
        className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[['Project Title', 'projectTitle'], ['Company Name', 'companyName'], ['Client Name', 'clientName'], ['Phone', 'phoneNumber'], ['Email', 'email'], ['GST Number', 'gstNumber']].map(([label, key]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input value={(form as unknown as Record<string, string>)[key] || ''} onChange={(e) => set(key, e.target.value)} className={inputCls} />
            </div>
          ))}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select value={form.status} onChange={(e) => set('status', e.target.value)} className={inputCls}>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Address</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[['Line 1', 'line1'], ['Line 2', 'line2'], ['City', 'city'], ['State', 'state'], ['Pincode', 'pincode'], ['Country', 'country']].map(([label, key]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input value={(form.address as unknown as Record<string, string>)[key] || ''} onChange={(e) => setAddr(key, e.target.value)} className={inputCls} />
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <AdminButton type="button" variant="secondary" onClick={() => router.back()}>Cancel</AdminButton>
          <AdminButton type="submit" loading={mutation.isPending}>Save Changes</AdminButton>
        </div>
      </form>
    </div>
  );
}
