'use client'

import { useEffect, useState, useRef } from 'react'
import { Clock, AlertCircle, UtensilsCrossed } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { timeAgo, formatCentralTime } from '@/lib/utils'
import type { Order } from '@/types'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL

// Web Audio beep — no audio files needed
function playBeep() {
  try {
    const ctx = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.4, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.8)
  } catch {
    // Audio not available
  }
}

const STATUS_BADGE: Record<string, string> = {
  new: 'bg-amber-500 text-black',
  accepted: 'bg-blue-500 text-white',
}

export default function KitchenPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [, setTick] = useState(0) // force re-render for time updates
  const initialized = useRef(false)
  const supabase = createClient()

  // Fetch active kitchen orders
  const fetchOrders = async () => {
    try {
      const res = await fetch(
        `${BACKEND_URL}/orders?restaurant_id=swadeshi-frisco`,
        { cache: 'no-store' }
      )
      if (!res.ok) return
      const data: Order[] = await res.json()
      const active = data.filter(
        (o) => o.status === 'new' || o.status === 'accepted'
      )
      setOrders(active)
    } catch (err) {
      console.error('Kitchen fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
    initialized.current = true

    // Re-render every 30s to keep "time ago" fresh
    const ticker = setInterval(() => setTick((t) => t + 1), 30000)

    const channel = supabase
      .channel('kitchen-orders')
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
            if (newOrder.status === 'new' || newOrder.status === 'accepted') {
              setOrders((prev) => [newOrder, ...prev])
              playBeep()
            }
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as Order
            setOrders((prev) => {
              const isActive =
                updated.status === 'new' || updated.status === 'accepted'
              if (isActive) {
                const exists = prev.find((o) => o.id === updated.id)
                if (exists) return prev.map((o) => (o.id === updated.id ? updated : o))
                return [updated, ...prev]
              }
              // Remove if no longer active (ready / completed)
              return prev.filter((o) => o.id !== updated.id)
            })
          }
        }
      )
      .subscribe()

    return () => {
      clearInterval(ticker)
      supabase.removeChannel(channel)
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-gray-500 text-lg animate-pulse">Loading orders…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Kitchen header */}
      <header className="bg-gray-950 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Kitchen Display</h1>
          <p className="text-sm text-gray-500">Swadeshi Plaza · Frisco, TX</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm text-gray-400">Live</span>
        </div>
      </header>

      {/* Empty state */}
      {orders.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4">
          <div className="w-20 h-20 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center mb-5">
            <UtensilsCrossed className="w-9 h-9 text-gray-700" />
          </div>
          <p className="text-2xl font-semibold text-gray-400">No active orders</p>
          <p className="text-gray-600 mt-2">New orders will appear automatically</p>
        </div>
      )}

      {/* Orders grid */}
      {orders.length > 0 && (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className={`rounded-xl border-2 p-5 animate-slide-in ${
                order.status === 'new'
                  ? 'border-amber-500 bg-amber-500/5'
                  : 'border-blue-500 bg-blue-500/5'
              }`}
            >
              {/* Status + time */}
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest ${
                    STATUS_BADGE[order.status]
                  }`}
                >
                  {order.status}
                </span>
                <div className="flex items-center gap-1.5 text-gray-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {timeAgo(order.created_at)}
                  </span>
                </div>
              </div>

              {/* Customer */}
              <p className="text-2xl font-bold text-white mb-1 leading-tight">
                {order.customer_name || 'Customer'}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                {formatCentralTime(order.created_at)} CT
              </p>

              {/* Order items */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Order
                </p>
                <p className="text-lg font-medium text-gray-100 leading-snug">
                  {order.order_items || '—'}
                </p>
              </div>

              {/* Special instructions */}
              {order.special_instructions && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-amber-300 leading-snug">
                      {order.special_instructions}
                    </p>
                  </div>
                </div>
              )}

              {/* Total */}
              {order.order_total != null && (
                <p className="text-sm text-gray-600 mt-3">
                  Total: ${Number(order.order_total).toFixed(2)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
