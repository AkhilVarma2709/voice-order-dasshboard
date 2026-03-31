'use client'

import { useState } from 'react'
import { Phone, Clock, ShoppingBag, AlertCircle, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  cn,
  timeAgo,
  maskPhone,
  formatCentralTime,
  STATUS_COLORS,
  STATUS_LABELS,
  STATUS_BADGE_CLASSES,
  NEXT_STATUS,
} from '@/lib/utils'
import type { Order, OrderStatus } from '@/types'

interface OrderCardProps {
  order: Order
  onStatusUpdate: (orderId: string, status: OrderStatus) => Promise<void>
}

export function OrderCard({ order, onStatusUpdate }: OrderCardProps) {
  const [loading, setLoading] = useState(false)

  const handleAction = async () => {
    const next = NEXT_STATUS[order.status]
    if (!next) return
    setLoading(true)
    try {
      await onStatusUpdate(order.id, next.status)
    } finally {
      setLoading(false)
    }
  }

  const next = NEXT_STATUS[order.status]
  const isCompleted = order.status === 'completed'

  const actionVariant =
    order.status === 'new'
      ? 'amber'
      : order.status === 'accepted'
      ? 'blue'
      : 'green'

  return (
    <div
      className={cn(
        'bg-gray-900 rounded-lg border border-gray-800 border-l-4 p-4 transition-all duration-200 animate-slide-in',
        STATUS_COLORS[order.status],
        isCompleted && 'opacity-60'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="font-semibold text-white truncate text-sm">
            {order.customer_name || 'Unknown Customer'}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Phone className="w-3 h-3 text-gray-500 flex-shrink-0" />
            <span className="text-xs text-gray-500 font-mono">
              {maskPhone(order.customer_phone)}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <Badge className={STATUS_BADGE_CLASSES[order.status]}>
            {STATUS_LABELS[order.status]}
          </Badge>
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <Clock className="w-3 h-3" />
            <span>{timeAgo(order.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="mb-3">
        <div className="flex items-start gap-1.5">
          <ShoppingBag className="w-3.5 h-3.5 text-gray-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-gray-200 leading-relaxed">
            {order.order_items || '—'}
          </p>
        </div>
      </div>

      {/* Special Instructions */}
      {order.special_instructions && (
        <div className="mb-3 bg-amber-500/10 border border-amber-500/20 rounded-md px-3 py-2">
          <div className="flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-300 leading-relaxed">
              {order.special_instructions}
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-800">
        <div className="flex items-center gap-1 text-gray-400">
          <DollarSign className="w-3.5 h-3.5" />
          <span className="text-sm font-semibold text-gray-300">
            {order.order_total != null ? `$${Number(order.order_total).toFixed(2)}` : '—'}
          </span>
          <span className="text-xs text-gray-600 ml-1">
            · {formatCentralTime(order.created_at)} CT
          </span>
        </div>

        {next && (
          <Button
            variant={actionVariant}
            size="sm"
            onClick={handleAction}
            disabled={loading}
            className="flex-shrink-0"
          >
            {loading ? 'Updating…' : next.label}
          </Button>
        )}
      </div>
    </div>
  )
}
