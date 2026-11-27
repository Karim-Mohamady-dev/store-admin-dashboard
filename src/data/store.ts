export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'refunded'

export interface Order {
  id: string
  date: string // ISO date, 2026-11-02 .. 2026-11-28
  customer: string
  product: string
  amountPence: number // integer pence — avoids float error
  status: OrderStatus
}

export interface Product {
  id: string
  name: string
  pricePence: number
  stock: number
}

// Demo orders for a fictional store ("Marlow & Co. — Shopdesk admin").
// The amounts below sum to exactly 951580 pence (£9,515.80) — verified by script, see README.
export const ORDERS: Order[] = [
  { id: 'ORD-2201', date: '2026-11-02', customer: 'Amelia Foster', product: 'Oak Dining Table', amountPence: 26900, status: 'delivered' },
  { id: 'ORD-2202', date: '2026-11-03', customer: 'Jack Thompson', product: 'Wool Cushion Set', amountPence: 16200, status: 'shipped' },
  { id: 'ORD-2203', date: '2026-11-03', customer: 'Priya Nair', product: 'Brass Table Lamp', amountPence: 31900, status: 'paid' },
  { id: 'ORD-2204', date: '2026-11-04', customer: 'Tom Becker', product: 'Linen Throw Blanket', amountPence: 59900, status: 'delivered' },
  { id: 'ORD-2205', date: '2026-11-05', customer: 'Grace Liu', product: 'Ceramic Vase Set', amountPence: 12499, status: 'pending' },
  { id: 'ORD-2206', date: '2026-11-06', customer: 'Sam Whitfield', product: 'Leather Tote Bag', amountPence: 13999, status: 'shipped' },
  { id: 'ORD-2207', date: '2026-11-07', customer: 'Elena Petrova', product: 'Oak Side Table', amountPence: 89900, status: 'delivered' },
  { id: 'ORD-2208', date: '2026-11-09', customer: 'Daniel Osei', product: 'Cotton Duvet Set', amountPence: 47900, status: 'paid' },
  { id: 'ORD-2209', date: '2026-11-10', customer: 'Hana Sato', product: 'Stoneware Mug Set', amountPence: 14900, status: 'delivered' },
  { id: 'ORD-2210', date: '2026-11-10', customer: 'Amelia Foster', product: 'Brass Table Lamp', amountPence: 29500, status: 'shipped' },
  { id: 'ORD-2211', date: '2026-11-11', customer: 'Chris Nolan', product: 'Oak Dining Table', amountPence: 50900, status: 'paid' },
  { id: 'ORD-2212', date: '2026-11-12', customer: 'Fatima Al-Sayed', product: 'Wool Cushion Set', amountPence: 12499, status: 'pending' },
  { id: 'ORD-2213', date: '2026-11-13', customer: 'Ben Carter', product: 'Leather Tote Bag', amountPence: 44900, status: 'delivered' },
  { id: 'ORD-2214', date: '2026-11-14', customer: 'Ingrid Larsen', product: 'Linen Throw Blanket', amountPence: 20390, status: 'shipped' },
  { id: 'ORD-2215', date: '2026-11-16', customer: 'Marcus Webb', product: 'Oak Side Table', amountPence: 17499, status: 'paid' },
  { id: 'ORD-2216', date: '2026-11-17', customer: 'Zoe Ahmed', product: 'Ceramic Vase Set', amountPence: 18999, status: 'delivered' },
  { id: 'ORD-2217', date: '2026-11-18', customer: 'Lucas Meyer', product: 'Cotton Duvet Set', amountPence: 38900, status: 'shipped' },
  { id: 'ORD-2218', date: '2026-11-19', customer: 'Nina Rossi', product: 'Oak Dining Table', amountPence: 38900, status: 'pending' },
  { id: 'ORD-2219', date: '2026-11-20', customer: 'Owen Price', product: 'Brass Table Lamp', amountPence: 18999, status: 'paid' },
  { id: 'ORD-2220', date: '2026-11-21', customer: 'Aisha Bello', product: 'Wool Cushion Set', amountPence: 25999, status: 'delivered' },
  { id: 'ORD-2221', date: '2026-11-21', customer: 'Amelia Foster', product: 'Leather Tote Bag', amountPence: 18999, status: 'shipped' },
  { id: 'ORD-2222', date: '2026-11-23', customer: 'Harry Quinn', product: 'Oak Side Table', amountPence: 52900, status: 'paid' },
  { id: 'ORD-2223', date: '2026-11-24', customer: 'Mia Novak', product: 'Linen Throw Blanket', amountPence: 38900, status: 'delivered' },
  { id: 'ORD-2224', date: '2026-11-25', customer: 'Leo Fontaine', product: 'Stoneware Mug Set', amountPence: 17499, status: 'pending' },
  { id: 'ORD-2225', date: '2026-11-26', customer: 'Sara Lindqvist', product: 'Oak Dining Table', amountPence: 89900, status: 'shipped' },
  { id: 'ORD-2226', date: '2026-11-27', customer: 'Noah Kim', product: 'Cotton Duvet Set', amountPence: 55900, status: 'paid' },
  { id: 'ORD-2227', date: '2026-11-27', customer: 'Ella Marsh', product: 'Ceramic Vase Set', amountPence: 19900, status: 'delivered' },
  { id: 'ORD-2228', date: '2026-11-28', customer: 'Adam Doyle', product: 'Brass Table Lamp', amountPence: 25999, status: 'pending' },
]

export const PRODUCTS: Product[] = [
  { id: 'PRD-01', name: 'Oak Dining Table', pricePence: 45900, stock: 14 },
  { id: 'PRD-02', name: 'Oak Side Table', pricePence: 18900, stock: 6 },
  { id: 'PRD-03', name: 'Brass Table Lamp', pricePence: 8999, stock: 22 },
  { id: 'PRD-04', name: 'Linen Throw Blanket', pricePence: 7499, stock: 4 },
  { id: 'PRD-05', name: 'Wool Cushion Set', pricePence: 3250, stock: 31 },
  { id: 'PRD-06', name: 'Ceramic Vase Set', pricePence: 4599, stock: 0 },
  { id: 'PRD-07', name: 'Leather Tote Bag', pricePence: 14999, stock: 9 },
  { id: 'PRD-08', name: 'Cotton Duvet Set', pricePence: 11200, stock: 17 },
  { id: 'PRD-09', name: 'Stoneware Mug Set', pricePence: 3499, stock: 26 },
]

// Stock below this level counts as low stock.
export const LOW_STOCK_THRESHOLD = 10

export const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  pending: 'paid',
  paid: 'shipped',
  shipped: 'delivered',
  delivered: null,
  refunded: null,
}

// Week of the month for the sales chart (Nov 2026): W1 2–8, W2 9–15, W3 16–22, W4 23–29.
export function weekOfMonth(date: string): number {
  const day = Number(date.slice(8, 10))
  if (day <= 8) return 0
  if (day <= 15) return 1
  if (day <= 22) return 2
  return 3
}
