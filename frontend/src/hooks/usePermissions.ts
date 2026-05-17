'use client';
import { useAuth } from '@/context/AuthContext';

export function usePermissions() {
  const { user, loading } = useAuth();
  const isAdmin = user?.role === 'admin';
  return {
    loading,
    canEdit: isAdmin,
    canDelete: isAdmin,
    canViewProfit: isAdmin,
  };
}
