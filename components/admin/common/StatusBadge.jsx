'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { CheckCircle, Clock, XCircle, Archive, Eye, EyeOff, Globe, Lock, Building, AlertTriangle } from 'lucide-react'

const statusConfigs = {
  // Tenant statuses
  active: {
    label: 'Active',
    variant: 'default',
    className: 'bg-green-100 text-green-800 hover:bg-green-100',
    icon: CheckCircle
  },
  suspended: {
    label: 'Suspended',
    variant: 'secondary',
    className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    icon: AlertTriangle
  },
  deleted: {
    label: 'Deleted',
    variant: 'destructive',
    className: 'bg-red-100 text-red-800 hover:bg-red-100',
    icon: XCircle
  },

  // Document statuses
  draft: {
    label: 'Draft',
    variant: 'secondary',
    className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    icon: Clock
  },
  published: {
    label: 'Published',
    variant: 'default',
    className: 'bg-green-100 text-green-800 hover:bg-green-100',
    icon: CheckCircle
  },
  archived: {
    label: 'Archived',
    variant: 'outline',
    className: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
    icon: Archive
  },

  // Visibility statuses
  public: {
    label: 'Public',
    variant: 'default',
    className: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    icon: Globe
  },
  private: {
    label: 'Private',
    variant: 'secondary',
    className: 'bg-red-100 text-red-800 hover:bg-red-100',
    icon: Lock
  },
  internal: {
    label: 'Internal',
    variant: 'outline',
    className: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
    icon: Building
  }
}

const StatusBadge = ({
  status,
  type = 'status', // 'status', 'visibility', etc.
  showIcon = true,
  className,
  size = 'sm'
}) => {
  const config = statusConfigs[status?.toLowerCase()]
  const Icon = config?.icon

  if (!config) {
    return (
      <Badge variant="outline" className={className}>
        {status || 'Unknown'}
      </Badge>
    )
  }

  return (
    <Badge
      variant={config.variant}
      className={cn(
        config.className,
        size === 'xs' && 'text-xs px-1.5 py-0.5',
        className
      )}
    >
      {showIcon && Icon && <Icon className="h-3 w-3 mr-1" />}
      {config.label}
    </Badge>
  )
}

const MultiStatusBadge = ({
  statuses = [],
  maxVisible = 2,
  className,
  size = 'sm'
}) => {
  const visible = statuses.slice(0, maxVisible)
  const remaining = statuses.length - maxVisible

  return (
    <div className={cn('flex gap-1 flex-wrap', className)}>
      {visible.map((status, index) => (
        <StatusBadge
          key={index}
          status={status.value || status}
          type={status.type}
          size={size}
        />
      ))}
      {remaining > 0 && (
        <Badge variant="outline" className="text-xs">
          +{remaining}
        </Badge>
      )}
    </div>
  )
}

export default StatusBadge
export { MultiStatusBadge }