import { ShoppingBag, DollarSign, Clock } from 'lucide-react'
import { isToday } from '@/lib/utils'
import type { Order } from '@/types'

interface StatsBarProps {
  orders: Order[]
}

export function StatsBar({ orders }: StatsBarProps) {
  const todayOrders = orders.filter((o) => isToday(o.created_at))
  const todayRevenue = todayOrders.reduce((sum, o) => sum + (o.order_total ?? 0), 0)
  const pendingOrders = orders.filter(
    (o) => o.status === 'new' || o.status === 'accepted'
  )

  const stats = [
    {
      label: "Today's Orders",
      value: todayOrders.length,
      icon: ShoppingBag,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20',
    },
    {
      label: "Today's Revenue",
      value: `$${todayRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-green-400',
      bg: 'bg-green-500/10 border-green-500/20',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders.length,
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`rounded-lg border p-4 ${stat.bg} flex items-center gap-3`}
        >
          <div className={`p-2 rounded-md bg-gray-900 ${stat.color}`}>
            <stat.icon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
