'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { LogOut, RefreshCw, Wifi, WifiOff, UtensilsCrossed } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { OrderCard } from '@/components/OrderCard'
import { StatsBar } from '@/components/StatsBar'
import { OrderSkeleton } from '@/components/OrderSkeleton'
import type { Order, OrderStatus } from '@/types'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  // Fetch all orders
  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(
        `${BACKEND_URL}/orders?restaurant_id=swadeshi-frisco`,
        { cache: 'no-store' }
      )
      if (!res.ok) throw new Error(`Backend returned ${res.status}`)
      const data: Order[] = await res.json()
      setOrders(data)
      setError(null)
    } catch (err) {
      setError('Unable to reach VoiceOrder backend. Check your connection.')
      console.error('Fetch orders error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Update order status via backend
  const handleStatusUpdate = useCallback(
    async (orderId: string, status: OrderStatus) => {
      try {
        const res = await fetch(`${BACKEND_URL}/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })
        if (!res.ok) throw new Error('Status update failed')
        // Realtime will update the UI automatically
      } catch (err) {
        toast.error('Failed to update order status')
        console.error('Status update error:', err)
      }
    },
    []
  )

  // Logout
  const handleLogout = async () => {
    setLoggingOut(true)
    await supabase.auth.signOut()
    router.push('/login')
  }

  // Initial fetch + realtime subscription
  useEffect(() => {
    fetchOrders()

    const channel = supabase
      .channel('dashboard-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: 'restaurant_id=eq.swadeshi-frisco',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newOrder = payload.new as Order
            setOrders((prev) => [newOrder, ...prev])
            toast.success(`New order from ${newOrder.customer_name || 'Customer'}`, {
              description: newOrder.order_items ?? '',
              duration: 6000,
            })
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as Order
            setOrders((prev) =>
              prev.map((o) => (o.id === updated.id ? updated : o))
            )
          } else if (payload.eventType === 'DELETE') {
            setOrders((prev) => prev.filter((o) => o.id !== payload.old.id))
          }
        }
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchOrders])

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">
                Swadeshi Plaza — Live Orders
              </h1>
              <p className="text-xs text-gray-500">Frisco, TX · Central Time</p>
            </div>
            {/* Realtime indicator */}
            <div
              title={connected ? 'Realtime connected' : 'Connecting...'}
              className="flex items-center gap-1"
            >
              {connected ? (
                <Wifi className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-gray-600 animate-pulse" />
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchOrders}
              title="Refresh orders"
              className="p-2 rounded-md text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-6">

        {/* Error state */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 mb-6 flex items-center justify-between">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={fetchOrders}
              className="text-xs text-red-400 hover:text-red-300 underline ml-4"
            >
              Retry
            </button>
          </div>
        )}

        {/* Stats */}
        {!loading && <StatsBar orders={orders} />}

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <OrderSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && orders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center mb-4">
              <UtensilsCrossed className="w-7 h-7 text-gray-700" />
            </div>
            <p className="text-gray-400 font-medium">No orders yet</p>
            <p className="text-sm text-gray-600 mt-1">
              Waiting for calls… Orders will appear here in real time.
            </p>
          </div>
        )}

        {/* Order grid */}
        {!loading && orders.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onStatusUpdate={handleStatusUpdate}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
