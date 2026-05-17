import { cn } from '@/lib/utils';

interface BadgeProps {
  variant?: 'green' | 'yellow' | 'red' | 'gray' | 'blue';
  children: React.ReactNode;
  className?: string;
}

export function AdminBadge({ variant = 'gray', children, className }: BadgeProps) {
  const variants = {
    green: 'bg-green-50 text-green-700 ring-green-600/20',
    yellow: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
    red: 'bg-red-50 text-red-700 ring-red-600/20',
    gray: 'bg-gray-50 text-gray-600 ring-gray-500/20',
    blue: 'bg-forest-50 text-forest-700 ring-forest-600/20',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
