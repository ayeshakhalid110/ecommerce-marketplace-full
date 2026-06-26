import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number | string) {
  const value = typeof price === 'string' ? parseFloat(price) : price
  return `$${value.toFixed(2)}`
}

export function firstImage(images: string) {
  return images?.split(',').map((s) => s.trim()).filter(Boolean)[0] || null
}

export function allImages(images: string) {
  return images?.split(',').map((s) => s.trim()).filter(Boolean) || []
}
