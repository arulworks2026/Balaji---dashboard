'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { adminShowcaseService } from '@/lib/admin/services';
import { AdminButton } from '@/components/admin/Button';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500';

const emptyForm = { title: '', slug: '', client: '', location: '', category: '', overview: '', scopeOfWork: [''], keyHighlights: [''], status: 'draft' as 'draft'|'published', isFeatured: false, order: 0 };

export default function NewShowcasePage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);

  const mutation = useMutation({
    mutationFn: () => adminShowcaseService.create(form),
    onSuccess: () => { toast.success('Project created'); router.push('/admin-dashboard/showcase'); },
    onError: () => toast.error('Failed — check slug is unique'),
  });

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const setList = (k: 'scopeOfWork' | 'keyHighlights', i: number, v: string) => setForm((f) => {
    const arr = [...f[k]];
    arr[i] = v;
    return { ...f, [k]: arr };
  });
  const addListItem = (k: 'scopeOfWork' | 'keyHighlights') => setForm((f) => ({ ...f, [k]: [...f[k], ''] }));
  const removeListItem = (k: 'scopeOfWork' | 'keyHighlights', i: number) => setForm((f) => ({ ...f, [k]: f[k].filter((_, idx) => idx !== i) }));

  const autoSlug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return (
    <div className="max-w-2xl space-y-5">
      <div><h1 className="text-2xl font-bold text-gray-900">New Showcase Project</h1></div>

      <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input required value={form.title} onChange={(e) => { set('title', e.target.value); if (!form.slug) set('slug', autoSlug(e.target.value)); }} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug * (URL)</label>
            <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} className={inputCls} placeholder="my-project-slug" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
            <input value={form.client} onChange={(e) => set('client', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input value={form.location} onChange={(e) => set('location', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input value={form.category} onChange={(e) => set('category', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)} className={inputCls}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Overview</label>
          <textarea value={form.overview} onChange={(e) => set('overview', e.target.value)} rows={3} className={inputCls} />
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="featured" checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} className="rounded" />
          <label htmlFor="featured" className="text-sm font-medium text-gray-700">Featured project</label>
        </div>

        {(['scopeOfWork', 'keyHighlights'] as const).map((field) => (
          <div key={field}>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{field === 'scopeOfWork' ? 'Scope of Work' : 'Key Highlights'}</label>
            <div className="space-y-2">
              {form[field].map((item, i) => (
                <div key={i} className="flex gap-2">
                  <input value={item} onChange={(e) => setList(field, i, e.target.value)} className={`flex-1 ${inputCls}`} placeholder={`Item ${i + 1}`} />
                  <button type="button" onClick={() => removeListItem(field, i)} className="p-1.5 text-red-400 hover:bg-red-50 rounded">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => addListItem(field)} className="flex items-center gap-1 text-sm text-forest-600 hover:text-forest-700 font-medium">
                <Plus className="h-3.5 w-3.5" /> Add item
              </button>
            </div>
          </div>
        ))}

        <div className="flex gap-3 justify-end pt-2">
          <AdminButton type="button" variant="secondary" onClick={() => router.back()}>Cancel</AdminButton>
          <AdminButton type="submit" loading={mutation.isPending}>Create Project</AdminButton>
        </div>
      </form>
    </div>
  );
}
