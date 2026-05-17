'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Save, ArrowLeft } from 'lucide-react';
import { adminProjectsService } from '@/lib/admin/services';
import { AdminButton } from '@/components/admin/Button';

interface ProjectFormData {
  projectTitle: string;
  companyName: string;
  clientName: string;
  phoneNumber: string;
  email: string;
  gstNumber: string;
  status: 'active' | 'draft' | 'inactive';
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
}

const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500';
const labelCls = 'block text-sm font-medium text-gray-700 mb-1';

export default function EmployeeNewProjectPage() {
  const router = useRouter();
  const qc = useQueryClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProjectFormData>({
    defaultValues: {
      projectTitle: '', companyName: '', clientName: '', phoneNumber: '', email: '', gstNumber: '',
      status: 'active',
      address: { line1: '', line2: '', city: '', state: '', pincode: '', country: 'India' },
    },
  });

  const createMutation = useMutation({
    mutationFn: adminProjectsService.create,
    onSuccess: (project) => {
      qc.invalidateQueries({ queryKey: ['employee-projects'] });
      toast.success('Project created');
      router.push(`/employee-dashboard/projects/${project._id}`);
    },
    onError: () => toast.error('Failed to create project'),
  });

  const onSubmit = (data: ProjectFormData) => createMutation.mutate(data);
  const isSaving = isSubmitting || createMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.push('/employee-dashboard/projects')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Project</h1>
          <p className="text-sm text-gray-500 mt-0.5">Create a new project</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Project Information */}
        <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Project Information</h2>
            <AdminButton type="submit" loading={isSaving} size="sm">
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Project'}
            </AdminButton>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className={labelCls}>Project Title *</label>
              <input
                {...register('projectTitle', { required: 'Project title is required' })}
                className={inputCls}
                placeholder="Enter project title"
              />
              {errors.projectTitle && <p className="mt-1 text-xs text-red-600">{errors.projectTitle.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Company Name *</label>
              <input
                {...register('companyName', { required: 'Company name is required' })}
                className={inputCls}
                placeholder="Enter company name"
              />
              {errors.companyName && <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Client Name *</label>
              <input
                {...register('clientName', { required: 'Client name is required' })}
                className={inputCls}
                placeholder="Enter client name"
              />
              {errors.clientName && <p className="mt-1 text-xs text-red-600">{errors.clientName.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Phone Number *</label>
              <input
                {...register('phoneNumber', { required: 'Phone number is required' })}
                className={inputCls}
                placeholder="Enter phone number"
              />
              {errors.phoneNumber && <p className="mt-1 text-xs text-red-600">{errors.phoneNumber.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Email *</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                className={inputCls}
                placeholder="Enter email address"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Company GST Number</label>
              <input
                {...register('gstNumber')}
                className={inputCls}
                placeholder="e.g. 33AABCU9603R1ZM"
              />
            </div>
          </div>
        </div>

        {/* Client Address */}
        <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">Client Address</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className={labelCls}>Address Line 1</label>
              <input {...register('address.line1')} className={inputCls} placeholder="Street address" />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Address Line 2</label>
              <input {...register('address.line2')} className={inputCls} placeholder="Apartment, suite, etc." />
            </div>
            <div>
              <label className={labelCls}>City</label>
              <input {...register('address.city')} className={inputCls} placeholder="City" />
            </div>
            <div>
              <label className={labelCls}>State</label>
              <input {...register('address.state')} className={inputCls} placeholder="State" />
            </div>
            <div>
              <label className={labelCls}>Pincode</label>
              <input {...register('address.pincode')} className={inputCls} placeholder="Pincode" />
            </div>
            <div>
              <label className={labelCls}>Country</label>
              <input {...register('address.country')} className={inputCls} placeholder="Country" />
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">Settings</h2>
          <div>
            <label className={labelCls}>Status</label>
            <select {...register('status')} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-forest-500">
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </form>
    </div>
  );
}
