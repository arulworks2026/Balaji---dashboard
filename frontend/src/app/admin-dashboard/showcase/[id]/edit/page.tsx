'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminShowcaseService } from '@/lib/admin/services';
import { AdminButton } from '@/components/admin/Button';
import { AdminSpinner } from '@/components/admin/Spinner';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500';

export default function EditShowcasePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data: project, isLoading } = useQuery({ queryKey: ['admin-showcase', id], queryFn: () => adminShowcaseService.get(id) });
  const [form, setForm] = useState({ title: '', slug: '', client: '', location: '', category: '', overview: '', scopeOfWork: [''], keyHighlights: [''], status: 'draft' as 'draft'|'published', isFeatured: false, order: 0 });

  useEffect(() => {
    if (project) setForm({ title: project.title, slug: project.slug, client: project.client||'', location: project.location||'', category: project.category||'', overview: project.overview||'', scopeOfWork: project.scopeOfWork?.length ? project.scopeOfWork : [''], keyHighlights: project.keyHighlights?.length ? project.keyHighlights : [''], status: project.status, isFeatured: project.isFeatured, order: project.order });
  }, [project]);

  const mutation = useMutation({
    mutationFn: () => adminShowcaseService.update(id, form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-showcase'] }); toast.success('Saved'); router.push('/admin-dashboard/showcase'); },
  });

  if (isLoading) return <AdminSpinner />;

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const setList = (k: 'scopeOfWork'|'keyHighlights', i: number, v: string) => setForm((f) => { const arr = [...f[k]]; arr[i] = v; return { ...f, [k]: arr }; });
  const addItem = (k: 'scopeOfWork'|'keyHighlights') => setForm((f) => ({ ...f, [k]: [...f[k], ''] }));
  const removeItem = (k: 'scopeOfWork'|'keyHighlights', i: number) => setForm((f) => ({ ...f, [k]: f[k].filter((_, idx) => idx !== i) }));

  return (
    <div className="max-w-2xl space-y-5">
      <div><h1 className="text-2xl font-bold text-gray-900">Edit Showcase Project</h1></div>
      <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[['Title *', 'title'], ['Slug *', 'slug'], ['Client', 'client'], ['Location', 'location'], ['Category', 'category']].map(([label, key]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input required={label.endsWith('*')} value={(form as unknown as Record<string, string>)[key]||''} onChange={(e) => set(key, e.target.value)} className={inputCls} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)} className={inputCls}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Overview</label><textarea value={form.overview} onChange={(e) => set('overview', e.target.value)} rows={3} className={inputCls} /></div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="featured" checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} className="rounded" />
          <label htmlFor="featured" className="text-sm font-medium text-gray-700">Featured</label>
        </div>
        {(['scopeOfWork', 'keyHighlights'] as const).map((field) => (
          <div key={field}>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{field === 'scopeOfWork' ? 'Scope of Work' : 'Key Highlights'}</label>
            <div className="space-y-2">
              {form[field].map((item, i) => (
                <div key={i} className="flex gap-2">
                  <input value={item} onChange={(e) => setList(field, i, e.target.value)} className={`flex-1 ${inputCls}`} />
                  <button type="button" onClick={() => removeItem(field, i)} className="p-1.5 text-red-400 hover:bg-red-50 rounded"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              <button type="button" onClick={() => addItem(field)} className="flex items-center gap-1 text-sm text-forest-600 font-medium"><Plus className="h-3.5 w-3.5" /> Add</button>
            </div>
          </div>
        ))}
        <div className="flex gap-3 justify-end pt-2">
          <AdminButton type="button" variant="secondary" onClick={() => router.back()}>Cancel</AdminButton>
          <AdminButton type="submit" loading={mutation.isPending}>Save Changes</AdminButton>
        </div>
      </form>
    </div>
  );
}
