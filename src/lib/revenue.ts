import type { OrderItem } from '../types'

export function totalRevenue(orders: OrderItem[]): number {
  return roundMoney(orders.reduce((sum, o) => sum + o.price, 0))
}

export function revenueOnDate(orders: OrderItem[], date: string): number {
  return roundMoney(
    orders.filter((o) => o.at.slice(0, 10) === date).reduce((sum, o) => sum + o.price, 0),
  )
}

export function revenueInMonth(orders: OrderItem[], yearMonth: string): number {
  return roundMoney(
    orders.filter((o) => o.at.slice(0, 7) === yearMonth).reduce((sum, o) => sum + o.price, 0),
  )
}

export function skuSales(orders: OrderItem[]): { sku: string; name: string; count: number; revenue: number }[] {
  const map = new Map<string, { sku: string; name: string; count: number; revenue: number }>()
  for (const order of orders) {
    const prev = map.get(order.sku) ?? { sku: order.sku, name: order.skuName, count: 0, revenue: 0 }
    prev.count += 1
    prev.revenue = roundMoney(prev.revenue + order.price)
    map.set(order.sku, prev)
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue || b.count - a.count)
}

export function ordersToCsv(orders: OrderItem[]): string {
  const header = ['时间', 'SKU', '商品', '平台', '金额', '备注']
  const rows = orders.map((o) =>
    [o.at, o.sku, o.skuName, o.platform, o.price.toFixed(2), o.note].map(csvCell).join(','),
  )
  return `\uFEFF${[header.join(','), ...rows].join('\n')}`
}

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100
}
