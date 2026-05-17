import { Loader2 } from 'lucide-react';

export function AdminSpinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="h-6 w-6 animate-spin text-forest-600" />
    </div>
  );
}

export function AdminPageSpinner() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 z-50">
      <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
    </div>
  );
}
