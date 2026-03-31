import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow } from 'date-fns'
import type { OrderStatus } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function timeAgo(dateString: string): string {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true })
  } catch {
    return 'Unknown time'
  }
}

export function maskPhone(phone: string | null): string {
  if (!phone) return 'Unknown'
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 4) return '****'
  return `***-***-${digits.slice(-4)}`
}

export function formatCentralTime(dateString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(dateString))
}

export function isToday(dateString: string): boolean {
  const opts: Intl.DateTimeFormatOptions = {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }
  const date = new Intl.DateTimeFormat('en-US', opts).format(new Date(dateString))
  const now = new Intl.DateTimeFormat('en-US', opts).format(new Date())
  return date === now
}

export const STATUS_COLORS: Record<OrderStatus, string> = {
  new: 'border-l-amber-500',
  accepted: 'border-l-blue-500',
  ready: 'border-l-green-500',
  completed: 'border-l-gray-600',
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'New',
  accepted: 'Accepted',
  ready: 'Ready',
  completed: 'Completed',
}

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  new: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  accepted: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  ready: 'bg-green-500/20 text-green-400 border border-green-500/30',
  completed: 'bg-gray-500/20 text-gray-400 border border-gray-500/30',
}

export const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  new: { status: 'accepted', label: 'Accept Order' },
  accepted: { status: 'ready', label: 'Mark Ready' },
  ready: { status: 'completed', label: 'Mark Completed' },
}
