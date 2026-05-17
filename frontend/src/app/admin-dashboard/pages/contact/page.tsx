'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Plus, Trash2 } from 'lucide-react';
import { adminContentService } from '@/lib/admin/services';
import { AdminSpinner } from '@/components/admin/Spinner';
import { AdminButton } from '@/components/admin/Button';
import toast from 'react-hot-toast';

const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500';

const SECTIONS = [
  { key: 'contactHero', label: 'Contact Hero' },
  { key: 'contactInfoCards', label: 'Contact Cards' },
  { key: 'contactFAQs', label: 'FAQs' },
  { key: 'contactCTA', label: 'CTA Banner' },
];

export default function ContactPageEditorPage() {
  const qc = useQueryClient();
  const [activeSection, setActiveSection] = useState('contactHero');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-content-contact'],
    queryFn: adminContentService.getContactPage,
  });

  const [localData, setLocalData] = useState<Record<string, unknown> | null>(null);
  const d = (localData || data || {}) as Record<string, unknown>;

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => adminContentService.updateContactPage(payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-content-contact'] }); toast.success('Section saved!'); },
    onError: () => toast.error('Failed to save'),
  });

  if (isLoading) return <AdminSpinner />;

  const label = SECTIONS.find((s) => s.key === activeSection)?.label || '';
  const v = (d[activeSection] || {}) as Record<string, unknown>;
  const set = (k: string, val: unknown) => setLocalData({ ...d, [activeSection]: { ...v, [k]: val } });
  const F = ({ fl, fkey, textarea, rows }: { fl: string; fkey: string; textarea?: boolean; rows?: number }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{fl}</label>
      {textarea ? <textarea rows={rows||3} value={(v[fkey] as string)||''} onChange={(e) => set(fkey, e.target.value)} className={inputCls} />
        : <input value={(v[fkey] as string)||''} onChange={(e) => set(fkey, e.target.value)} className={inputCls} />}
    </div>
  );

  const handleSave = () => mutation.mutate({ [activeSection]: d[activeSection] });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Contact Page Editor</h1>
        <p className="text-sm text-gray-500 mt-1">Update your Contact page content</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <button key={s.key} onClick={() => setActiveSection(s.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${activeSection === s.key ? 'bg-forest-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">{label}</h2>
          <AdminButton size="sm" loading={mutation.isPending} onClick={handleSave}>
            <Save className="h-3.5 w-3.5 mr-1.5" />{mutation.isPending ? 'Saving…' : `Save ${label}`}
          </AdminButton>
        </div>

        {activeSection === 'contactHero' && (
          <div className="space-y-4">
            <F fl="Section Label" fkey="sectionLabel" />
            <F fl="Heading" fkey="headline" />
            <F fl="Description" fkey="subheadline" textarea rows={3} />
            <p className="text-xs text-gray-400 italic">The contact form fields are managed by the Leads system.</p>
          </div>
        )}

        {activeSection === 'contactInfoCards' && (
          <ContactCardsEditor cards={(d.contactInfoCards as Record<string, string>[]) || []}
            onChange={(cards) => setLocalData({ ...d, contactInfoCards: cards })} />
        )}

        {activeSection === 'contactFAQs' && (
          <div className="space-y-4">
            <F fl="Section Label" fkey="sectionLabel" />
            <F fl="Heading" fkey="heading" />
            <F fl="Description" fkey="description" textarea rows={2} />
            <hr />
            <FAQEditor items={((v.items as Record<string, string>[]) || [])}
              onChange={(items) => set('items', items)} />
          </div>
        )}

        {activeSection === 'contactCTA' && (
          <div className="space-y-4">
            <F fl="Prefix Label" fkey="prefixLabel" />
            <F fl="Heading" fkey="headline" />
            <F fl="Description" fkey="subtext" textarea rows={2} />
            <div className="grid grid-cols-2 gap-3">
              <F fl="Button 1" fkey="ctaButton1" />
              <F fl="Button 2" fkey="ctaButton2" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ContactCardsEditor({ cards, onChange }: { cards: Record<string, string>[]; onChange: (c: Record<string, string>[]) => void }) {
  const add = () => onChange([...cards, { title: '', email: '', description: '' }]);
  const remove = (i: number) => onChange(cards.filter((_, j) => j !== i));
  const update = (i: number, k: string, v: string) => { const a = [...cards]; a[i] = { ...a[i], [k]: v }; onChange(a); };
  return (
    <div className="space-y-3">
      <button type="button" onClick={add} className="flex items-center gap-1.5 text-sm text-forest-600 font-medium"><Plus className="h-4 w-4" /> Add Card</button>
      {cards.map((c, i) => (
        <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
          <div className="flex justify-between"><span className="text-xs text-gray-400">Card {i+1}</span><button type="button" onClick={() => remove(i)} className="p-1 text-red-400 hover:bg-red-50 rounded"><Trash2 className="h-3.5 w-3.5" /></button></div>
          {[['Title', 'title'], ['Email', 'email'], ['Description', 'description']].map(([label, k]) => (
            <div key={k}><label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input value={c[k]||''} onChange={(e) => update(i, k, e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function FAQEditor({ items, onChange }: { items: Record<string, string>[]; onChange: (v: Record<string, string>[]) => void }) {
  const add = () => onChange([...items, { question: '', answer: '' }]);
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const update = (i: number, k: string, v: string) => { const a = [...items]; a[i] = { ...a[i], [k]: v }; onChange(a); };
  return (
    <div className="space-y-3">
      <button type="button" onClick={add} className="flex items-center gap-1.5 text-sm text-forest-600 font-medium"><Plus className="h-4 w-4" /> Add FAQ</button>
      {items.map((item, i) => (
        <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
          <div className="flex justify-between"><span className="text-xs text-gray-400">FAQ {i+1}</span><button type="button" onClick={() => remove(i)} className="p-1 text-red-400 hover:bg-red-50 rounded"><Trash2 className="h-3.5 w-3.5" /></button></div>
          {[['Question', 'question'], ['Answer', 'answer']].map(([label, k]) => (
            <div key={k}><label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <textarea rows={2} value={item[k]||''} onChange={(e) => update(i, k, e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
