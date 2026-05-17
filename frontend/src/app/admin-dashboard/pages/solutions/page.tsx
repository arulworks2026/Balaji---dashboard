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
  { key: 'solutionsHero', label: 'Hero' },
  { key: 'solutionsIntroServices', label: 'Service Cards' },
  { key: 'coreServices', label: 'Core Services' },
  { key: 'impactStats', label: 'Impact Stats' },
  { key: 'founderNote', label: "Founder's Note" },
  { key: 'solutionsAchievements', label: 'Achievements' },
  { key: 'solutionsWorkflow', label: 'How We Deliver' },
  { key: 'solutionsCTA', label: 'CTA Banner' },
];

export default function SolutionsPageEditorPage() {
  const qc = useQueryClient();
  const [activeSection, setActiveSection] = useState('solutionsHero');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-content-solutions'],
    queryFn: adminContentService.getSolutionsPage,
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => adminContentService.updateSolutionsPage(payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-content-solutions'] }); toast.success('Section saved!'); },
    onError: () => toast.error('Failed to save'),
  });

  if (isLoading) return <AdminSpinner />;

  const sectionData = (data || {}) as Record<string, unknown>;
  const label = SECTIONS.find((s) => s.key === activeSection)?.label || '';
  const v = (sectionData[activeSection] || {}) as Record<string, unknown>;

  const F = ({ fl, fkey, textarea, rows, val, onChange }: { fl: string; fkey: string; textarea?: boolean; rows?: number; val?: unknown; onChange?: (v: unknown) => void }) => {
    const cv = val !== undefined ? val : v[fkey];
    const ch = onChange || ((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      sectionData[activeSection] = { ...v, [fkey]: e.target.value };
    });
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{fl}</label>
        {textarea ? <textarea rows={rows||3} defaultValue={(cv as string)||''} className={inputCls} onChange={(e) => { const val2 = e.target.value; const upd = { ...(sectionData[activeSection] as object), [fkey]: val2 }; sectionData[activeSection] = upd; }} /> : <input defaultValue={(cv as string)||''} className={inputCls} onChange={(e) => { const upd = { ...(sectionData[activeSection] as object), [fkey]: e.target.value }; sectionData[activeSection] = upd; }} />}
      </div>
    );
  };

  const handleSave = () => { mutation.mutate({ [activeSection]: sectionData[activeSection] }); };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Solutions Page Editor</h1>
        <p className="text-sm text-gray-500 mt-1">Update your Solutions page content</p>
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

        {activeSection === 'solutionsHero' && (
          <div className="space-y-4">
            <F fl="Heading" fkey="headline" />
            <F fl="Description" fkey="subheadline" textarea rows={3} />
          </div>
        )}

        {activeSection === 'founderNote' && (
          <div className="space-y-4">
            <F fl="Section Label" fkey="sectionLabel" />
            <F fl="Quote" fkey="quote" textarea rows={4} />
            <div className="grid grid-cols-2 gap-3">
              <F fl="Name" fkey="name" />
              <F fl="Designation" fkey="designation" />
            </div>
          </div>
        )}

        {activeSection === 'solutionsCTA' && (
          <div className="space-y-4">
            <F fl="Heading" fkey="headline" />
            <F fl="Description" fkey="subtext" textarea rows={2} />
            <div className="grid grid-cols-2 gap-3">
              <F fl="Button 1" fkey="ctaButton1" />
              <F fl="Button 2" fkey="ctaButton2" />
            </div>
          </div>
        )}

        {['solutionsIntroServices', 'impactStats'].includes(activeSection) && (
          <p className="text-sm text-gray-500">Edit the {label} items below (this section uses the data directly from the server — refresh after saving).</p>
        )}

        {activeSection === 'coreServices' && (
          <div className="space-y-4">
            <F fl="Section Label" fkey="sectionLabel" />
            <F fl="Heading" fkey="heading" />
            <F fl="Description" fkey="description" textarea rows={2} />
            <p className="text-xs text-gray-400">Wind &amp; Solar solution points are edited directly in the backend seed or via the raw JSON.</p>
          </div>
        )}

        {activeSection === 'solutionsAchievements' && (
          <div className="space-y-4">
            <F fl="Section Label" fkey="sectionLabel" />
            <F fl="Heading" fkey="heading" />
            <F fl="Description" fkey="description" textarea rows={2} />
            <F fl="CTA Text" fkey="ctaText" />
          </div>
        )}

        {activeSection === 'solutionsWorkflow' && (
          <div className="space-y-4">
            <F fl="Section Heading" fkey="heading" />
            <F fl="CTA Text" fkey="ctaText" />
          </div>
        )}
      </div>
    </div>
  );
}
