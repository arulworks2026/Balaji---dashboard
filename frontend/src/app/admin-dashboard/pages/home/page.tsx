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
  { key: 'hero', label: 'Hero' },
  { key: 'whoWeHelp', label: 'Who We Help' },
  { key: 'services', label: 'Services' },
  { key: 'keyProjects', label: 'Key Projects' },
  { key: 'values', label: 'Our Values' },
  { key: 'achievements', label: 'Achievements' },
  { key: 'about', label: 'About Us' },
  { key: 'faqs', label: 'FAQs' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'cta', label: 'CTA Banner' },
  { key: 'footer', label: 'Footer' },
];

export default function HomePageEditorPage() {
  const qc = useQueryClient();
  const [activeSection, setActiveSection] = useState('hero');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-content-home'],
    queryFn: adminContentService.getHomePage,
  });

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => adminContentService.updateHomePage(payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-content-home'] }); toast.success('Section saved!'); },
    onError: () => toast.error('Failed to save'),
  });

  if (isLoading) return <AdminSpinner />;

  const sectionData = (data || {}) as Record<string, unknown>;
  const label = SECTIONS.find((s) => s.key === activeSection)?.label || '';

  const save = (sectionValue: unknown) => {
    mutation.mutate({ [activeSection]: sectionValue });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Home Page Editor</h1>
        <p className="text-sm text-gray-500 mt-1">Update your Home page content, one section at a time</p>
      </div>

      {/* Section tabs */}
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

      {/* Section editor */}
      <SectionEditor
        section={activeSection}
        label={label}
        data={sectionData[activeSection]}
        onSave={save}
        saving={mutation.isPending}
      />
    </div>
  );
}

function SectionEditor({ section, label, data, onSave, saving }: {
  section: string; label: string; data: unknown; onSave: (v: unknown) => void; saving: boolean;
}) {
  const [value, setValue] = useState<Record<string, unknown>>((data as Record<string, unknown>) ?? {});

  const v = value;
  const set = (k: string, val: unknown) => setValue((prev: Record<string, unknown>) => ({ ...prev, [k]: val }));

  const F = ({ label: fl, fkey, textarea, rows }: { label: string; fkey: string; textarea?: boolean; rows?: number }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{fl}</label>
      {textarea
        ? <textarea value={(v[fkey] as string) || ''} onChange={(e) => set(fkey, e.target.value)} rows={rows || 3} className={inputCls} />
        : <input value={(v[fkey] as string) || ''} onChange={(e) => set(fkey, e.target.value)} className={inputCls} />
      }
    </div>
  );

  const renderSection = () => {
    switch (section) {
      case 'hero': return <div className="space-y-4"><F label="Heading" fkey="headline" /><F label="Subheading" fkey="subheadline" textarea rows={3} /><F label="CTA Button Text" fkey="ctaText" /></div>;
      case 'whoWeHelp': return <div className="space-y-4"><F label="Section Label" fkey="sectionLabel" /><F label="Heading" fkey="title" /><F label="Description" fkey="description" textarea rows={3} /><F label="CTA Text" fkey="ctaText" /></div>;
      case 'services': return <RepeaterField fieldKey="services" value={v} setValue={setValue} fields={['order', 'title', 'description']} labels={['Number', 'Title', 'Description']} textareas={['description']} addLabel="Add Service" />;
      case 'keyProjects': return <div className="space-y-4"><F label="Section Label" fkey="sectionLabel" /><F label="Heading" fkey="heading" /><F label="Description" fkey="description" textarea rows={3} /><F label="CTA Text" fkey="ctaText" /></div>;
      case 'values': return (
        <div className="space-y-5">
          <div className="space-y-4"><F label="Section Label" fkey="sectionLabel" /><F label="Heading" fkey="heading" /><F label="Sublabel" fkey="sublabel" /></div>
          <hr /><h4 className="text-sm font-semibold">Mission</h4>
          <div className="space-y-3"><F label="Mission Title" fkey="missionTitle" /><F label="Mission Text" fkey="missionText" textarea rows={3} /></div>
          <hr /><h4 className="text-sm font-semibold">Vision</h4>
          <div className="space-y-3"><F label="Vision Title" fkey="visionTitle" /><F label="Vision Text" fkey="visionText" textarea rows={3} /></div>
        </div>
      );
      case 'achievements': return (
        <div className="space-y-4">
          <F label="Section Label" fkey="sectionLabel" /><F label="Heading" fkey="heading" /><F label="Description" fkey="summaryText" textarea rows={3} /><F label="CTA Text" fkey="ctaText" />
          <RepeaterField fieldKey="stats" value={v} setValue={setValue} fields={['value', 'label']} labels={['Value', 'Label']} addLabel="Add Stat" />
        </div>
      );
      case 'about': return (
        <div className="space-y-4"><F label="Section Label" fkey="sectionLabel" /><F label="Title" fkey="title" />
          <ParagraphsField value={v} setValue={setValue} />
        </div>
      );
      case 'faqs': return (
        <div className="space-y-4"><F label="Section Label" fkey="sectionLabel" /><F label="Heading" fkey="heading" /><F label="Description" fkey="description" textarea rows={2} />
          <RepeaterField fieldKey="items" value={v} setValue={setValue} fields={['question', 'answer']} labels={['Question', 'Answer']} textareas={['answer']} addLabel="Add FAQ" />
        </div>
      );
      case 'certifications': return (
        <div className="space-y-4"><F label="Section Label" fkey="sectionLabel" /><F label="Heading" fkey="heading" /><F label="Description" fkey="description" textarea rows={2} />
          <RepeaterField fieldKey="items" value={v} setValue={setValue} fields={['name', 'description']} labels={['Name', 'Description']} textareas={['description']} addLabel="Add Certification" />
        </div>
      );
      case 'cta': return <div className="space-y-4"><F label="Heading" fkey="headline" /><F label="Description" fkey="subtext" textarea rows={2} /><F label="Button 1" fkey="ctaButton1" /><F label="Button 2" fkey="ctaButton2" /></div>;
      case 'footer': return <div className="space-y-4"><F label="Company Name" fkey="companyName" /><F label="Description" fkey="companyDescription" textarea rows={2} /><F label="Address" fkey="address" /><F label="Email" fkey="email" /><F label="Phone" fkey="phone" /><F label="Copyright" fkey="copyrightText" /><F label="Credit Line" fkey="creditLine" /></div>;
      default: return null;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-base font-semibold text-gray-900">{label}</h2>
        <AdminButton size="sm" loading={saving} onClick={() => onSave(value)}>
          <Save className="h-3.5 w-3.5 mr-1.5" />
          {saving ? 'Saving…' : `Save ${label}`}
        </AdminButton>
      </div>
      <div key={section} className="space-y-4">{renderSection()}</div>
    </div>
  );
}

function RepeaterField({ fieldKey, value, setValue, fields, labels, textareas = [], addLabel }: {
  fieldKey: string; value: Record<string, unknown>; setValue: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  fields: string[]; labels: string[]; textareas?: string[]; addLabel: string;
}) {
  const items = (value[fieldKey] as Record<string, string>[]) || [];
  const def = fields.reduce((a, k) => ({ ...a, [k]: '' }), {});
  const update = (arr: Record<string, string>[]) => setValue({ ...value, [fieldKey]: arr });

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => update([...items, def])} className="flex items-center gap-1.5 text-sm text-forest-600 font-medium">
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
      {items.map((item, i) => (
        <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Item {i + 1}</span>
            <button type="button" onClick={() => update(items.filter((_, j) => j !== i))} className="p-1 text-red-400 hover:bg-red-50 rounded">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          {fields.map((fk, fi) => (
            <div key={fk}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{labels[fi]}</label>
              {textareas.includes(fk)
                ? <textarea rows={2} value={item[fk] || ''} onChange={(e) => { const a = [...items]; a[i] = { ...a[i], [fk]: e.target.value }; update(a); }} className={inputCls} />
                : <input value={item[fk] || ''} onChange={(e) => { const a = [...items]; a[i] = { ...a[i], [fk]: e.target.value }; update(a); }} className={inputCls} />
              }
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function ParagraphsField({ value, setValue }: { value: Record<string, unknown>; setValue: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const paragraphs = (value.paragraphs as string[]) || [];
  const update = (arr: string[]) => setValue({ ...value, paragraphs: arr });
  return (
    <div className="space-y-2">
      <button type="button" onClick={() => update([...paragraphs, ''])} className="flex items-center gap-1.5 text-sm text-forest-600 font-medium"><Plus className="h-4 w-4" /> Add Paragraph</button>
      {paragraphs.map((p, i) => (
        <div key={i} className="flex gap-2">
          <textarea rows={3} value={p} onChange={(e) => { const a = [...paragraphs]; a[i] = e.target.value; update(a); }} className={`flex-1 ${inputCls}`} />
          <button type="button" onClick={() => update(paragraphs.filter((_, j) => j !== i))} className="p-1.5 text-red-400 hover:bg-red-50 rounded self-start mt-1"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      ))}
    </div>
  );
}
