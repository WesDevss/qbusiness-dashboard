import { cn } from '@/utils/cn'

interface BadgeProps {
  status: string
  className?: string
}

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-green-500/20 text-green-400 border-green-500/50',
  FAILED: 'bg-red-500/20 text-red-400 border-red-500/50',
  SYNCING: 'bg-blue-500/20 text-blue-400 border-blue-500/50 animate-pulse-neon',
  SUCCEEDED: 'bg-green-500/20 text-green-400 border-green-500/50',
  IN_PROGRESS: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
  PENDING: 'bg-gray-500/20 text-gray-400 border-gray-500/50',
}

export function Badge({ status, className }: BadgeProps) {
  const colorClass = statusColors[status] || 'bg-gray-500/20 text-gray-400 border-gray-500/50'
  
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border',
        colorClass,
        className
      )}
    >
      {status}
    </span>
  )
}

