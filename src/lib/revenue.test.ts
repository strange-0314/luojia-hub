import { describe, expect, it } from 'vitest'
import type { OrderItem } from '../types'
import { revenueInMonth, revenueOnDate, skuSales, totalRevenue } from './revenue'

const orders: OrderItem[] = [
  { id: '1', sku: 'math-bundle', skuName: '高数B1+线代A三件套', platform: '小红书', price: 12.9, note: '', at: '2026-12-31 10:00' },
  { id: '2', sku: 'mil', skuName: '军事理论全5章精讲+速背纸', platform: '闲鱼', price: 6.9, note: '', at: '2026-12-31 18:20' },
  { id: '3', sku: 'math-bundle', skuName: '高数B1+线代A三件套', platform: '闲鱼', price: 12.9, note: '', at: '2026-11-02 09:00' },
]

describe('revenue aggregation', () => {
  it('sums totals, today and month', () => {
    expect(totalRevenue(orders)).toBe(32.7)
    expect(revenueOnDate(orders, '2026-12-31')).toBe(19.8)
    expect(revenueInMonth(orders, '2026-12')).toBe(19.8)
  })

  it('aggregates SKU sales', () => {
    const sales = skuSales(orders)
    expect(sales[0].sku).toBe('math-bundle')
    expect(sales[0].count).toBe(2)
    expect(sales[0].revenue).toBe(25.8)
  })
})
