export type OrderStatus = 'new' | 'accepted' | 'ready' | 'completed'

export interface Order {
  id: string
  restaurant_id: string | null
  call_id: string | null
  customer_name: string | null
  customer_phone: string | null
  order_items: string | null
  order_total: number | null
  special_instructions: string | null
  pickup_confirmed: boolean | null
  call_completed: boolean | null
  call_summary: string | null
  status: OrderStatus
  created_at: string
}
