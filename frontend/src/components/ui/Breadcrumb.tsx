import { ChevronRight, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface BreadcrumbItem {
  label: string
  to?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center space-x-2 text-sm">
      <Link
        to="/"
        className="text-gray-400 hover:text-neon-blue transition-colors"
      >
        <Home className="w-4 h-4" />
      </Link>
      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          <ChevronRight className="w-4 h-4 text-gray-600" />
          {item.to ? (
            <Link
              to={item.to}
              className={cn(
                'text-gray-400 hover:text-neon-blue transition-colors',
                index === items.length - 1 && 'text-white'
              )}
            >
              {item.label}
            </Link>
          ) : (
            <span className={cn('text-gray-400', index === items.length - 1 && 'text-white')}>
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  )
}

