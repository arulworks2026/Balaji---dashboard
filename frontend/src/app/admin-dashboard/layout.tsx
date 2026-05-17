'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AdminPageSpinner } from '@/components/admin/Spinner';
import {
  LayoutDashboard, Users,
  FolderKanban, Receipt, FileText, Download, LogOut, Menu, X, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const adminNav: { name: string; href: string; icon: React.ElementType; exact?: boolean }[] = [
  { name: 'Dashboard', href: '/admin-dashboard', icon: LayoutDashboard, exact: true },
  { name: 'Leads', href: '/admin-dashboard/leads', icon: Users },
  { name: 'Projects', href: '/admin-dashboard/projects', icon: FolderKanban },
  { name: 'Payment Advice', href: '/admin-dashboard/expenses', icon: Receipt },
  { name: 'Billing', href: '/admin-dashboard/invoices', icon: FileText },
  { name: 'Download Report', href: '/admin-dashboard/download', icon: Download },
];

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) { router.replace('/admin-login'); return; }
      if (user.role === 'employee') { router.replace('/employee-dashboard'); return; }
    }
  }, [user, loading, router]);

  if (loading || !user || user.role === 'employee') return <AdminPageSpinner />;

  const navigation = adminNav;

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/');

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 h-16 px-5 border-b border-gray-200 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-forest-700 flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1M4.22 4.22l.707.707M18.364 18.364l.707.707M1 12h1m20 0h1M4.22 19.778l.707-.707M18.364 5.636l.707-.707M12 7a5 5 0 100 10 5 5 0 000-10z" />
          </svg>
        </div>
        <div>
          <p className="text-base font-bold text-forest-800 leading-none">Balaji & Co.</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">Admin Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={cn(
              'flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors',
              isActive(item.href, item.exact)
                ? 'bg-forest-50 text-forest-700'
                : 'text-gray-600 hover:bg-forest-50 hover:text-forest-700'
            )}
          >
            <item.icon className="mr-3 h-4 w-4 flex-shrink-0" />
            {item.name}
            {isActive(item.href, item.exact) && <ChevronRight className="ml-auto h-3.5 w-3.5" />}
          </Link>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-200 flex-shrink-0">
        <div className="flex items-center px-3 py-2 rounded-lg bg-gray-50">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user.fullName || user.email}</p>
            <p className="text-xs text-gray-400 capitalize">{user.role}</p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="ml-2 p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-gray-600/75" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex flex-col w-64 bg-white shadow-xl">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1 rounded-md text-gray-400 hover:text-gray-500">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col border-r border-gray-200 bg-white">
        <SidebarContent />
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-10 flex items-center h-14 px-4 bg-white border-b border-gray-200 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-md text-gray-400 hover:text-gray-500">
            <Menu className="h-5 w-5" />
          </button>
          <span className="ml-3 text-sm font-semibold text-gray-900">Balaji & Co. Admin</span>
        </div>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
