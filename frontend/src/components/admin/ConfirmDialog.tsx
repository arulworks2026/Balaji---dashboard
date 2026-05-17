'use client';

import { AdminButton } from './Button';
import { AdminModal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  loading?: boolean;
}

export function AdminConfirmDialog({ open, onClose, onConfirm, title, message, loading }: ConfirmDialogProps) {
  return (
    <AdminModal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <AdminButton variant="secondary" onClick={onClose} disabled={loading}>Cancel</AdminButton>
          <AdminButton variant="danger" onClick={onConfirm} loading={loading}>Delete</AdminButton>
        </>
      }
    >
      <p className="text-sm text-gray-600">{message}</p>
    </AdminModal>
  );
}
