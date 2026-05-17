'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { adminProjectsService } from '@/lib/admin/services';
import { AdminButton } from '@/components/admin/Button';
import toast from 'react-hot-toast';

const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500';

export default function NewProjectPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    projectTitle: '', companyName: '', clientName: '', phoneNumber: '', email: '',
    gstNumber: '', status: 'active' as 'active' | 'draft' | 'inactive',
    address: { line1: '', line2: '', city: '', state: '', pincode: '', country: 'India' },
  });

  const mutation = useMutation({
    mutationFn: adminProjectsService.create,
    onSuccess: (p) => { toast.success('Project created'); router.push(`/admin-dashboard/projects/${p._id}`); },
    onError: () => toast.error('Failed to create project'),
  });

  const set = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));
  const setAddr = (field: string, value: string) => setForm((f) => ({ ...f, address: { ...f.address, [field]: value } }));

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); mutation.mutate(form); };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Project</h1>
        <p className="text-sm text-gray-500 mt-1">Create a new EPC project record</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Project Title *" required value={form.projectTitle} onChange={(v) => set('projectTitle', v)} />
          <Field label="Company Name *" required value={form.companyName} onChange={(v) => set('companyName', v)} />
          <Field label="Client Name *" required value={form.clientName} onChange={(v) => set('clientName', v)} />
          <Field label="Phone Number *" required value={form.phoneNumber} onChange={(v) => set('phoneNumber', v)} />
          <Field label="Email *" required type="email" value={form.email} onChange={(v) => set('email', v)} />
          <Field label="GST Number" value={form.gstNumber} onChange={(v) => set('gstNumber', v)} />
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
            <Field label="Line 1" value={form.address.line1} onChange={(v) => setAddr('line1', v)} />
            <Field label="Line 2" value={form.address.line2} onChange={(v) => setAddr('line2', v)} />
            <Field label="City" value={form.address.city} onChange={(v) => setAddr('city', v)} />
            <Field label="State" value={form.address.state} onChange={(v) => setAddr('state', v)} />
            <Field label="Pincode" value={form.address.pincode} onChange={(v) => setAddr('pincode', v)} />
            <Field label="Country" value={form.address.country} onChange={(v) => setAddr('country', v)} />
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-2">
          <AdminButton type="button" variant="secondary" onClick={() => router.back()}>Cancel</AdminButton>
          <AdminButton type="submit" loading={mutation.isPending}>Create Project</AdminButton>
        </div>
      </form>
    </div>
  );
}

function Field({ label, required, type = 'text', value, onChange }: {
  label: string; required?: boolean; type?: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500" />
    </div>
  );
}
