import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowsClockwise,
  ArrowCounterClockwise,
  ChartBar,
  CurrencyGbp,
  GlobeHemisphereWest,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
  Storefront,
  Users,
  WarningCircle,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  LOW_STOCK_THRESHOLD,
  NEXT_STATUS,
  ORDERS,
  PRODUCTS,
  weekOfMonth,
  type OrderStatus,
  type Product,
} from './data/store'

const LANG_KEY = 'store-admin-lang'
const ORDERS_KEY = 'store-admin-orders'
const PRODUCTS_KEY = 'store-admin-products'

function loadOverrides(): Record<string, OrderStatus> {
  try {
    const raw = localStorage.getItem(ORDERS_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Record<string, OrderStatus> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v === 'pending' || v === 'paid' || v === 'shipped' || v === 'delivered' || v === 'refunded') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

function loadAddedProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (p): p is Product =>
        !!p && typeof p === 'object' &&
        typeof (p as Product).id === 'string' &&
        typeof (p as Product).name === 'string' &&
        typeof (p as Product).pricePence === 'number' &&
        typeof (p as Product).stock === 'number',
    )
  } catch {
    return []
  }
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  paid: 'bg-sky-100 text-sky-800 ring-sky-200',
  shipped: 'bg-violet-100 text-violet-800 ring-violet-200',
  delivered: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  refunded: 'bg-rose-100 text-rose-800 ring-rose-200',
}

type StatusFilter = 'all' | OrderStatus

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [overrides, setOverrides] = useState<Record<string, OrderStatus>>(loadOverrides)
  const [addedProducts, setAddedProducts] = useState<Product[]>(loadAddedProducts)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [activeNav, setActiveNav] = useState('dashboard')

  const [newName, setNewName] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [newStock, setNewStock] = useState('')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(overrides))
    } catch {
      // storage unavailable
    }
  }, [overrides])

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(addedProducts))
    } catch {
      // storage unavailable
    }
  }, [addedProducts])

  // Orders with any persisted status overrides applied
  const orders = useMemo(
    () => ORDERS.map((o) => (overrides[o.id] ? { ...o, status: overrides[o.id] } : o)),
    [overrides],
  )

  const products = useMemo(() => [...PRODUCTS, ...addedProducts], [addedProducts])

  const fmt = (pence: number) =>
    new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(pence / 100)

  // ---- Live-computed figures (nothing headline is hard-coded) ----
  const activeOrders = useMemo(() => orders.filter((o) => o.status !== 'refunded'), [orders])
  const revenuePence = useMemo(
    () => activeOrders.reduce((s, o) => s + o.amountPence, 0),
    [activeOrders],
  )
  const refundedPence = useMemo(
    () => orders.filter((o) => o.status === 'refunded').reduce((s, o) => s + o.amountPence, 0),
    [orders],
  )
  const avgOrderPence = activeOrders.length > 0 ? Math.round(revenuePence / activeOrders.length) : 0
  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock < LOW_STOCK_THRESHOLD).length,
    [products],
  )

  const statusCounts = useMemo(() => {
    const c: Record<OrderStatus, number> = { pending: 0, paid: 0, shipped: 0, delivered: 0, refunded: 0 }
    for (const o of orders) c[o.status] += 1
    return c
  }, [orders])

  // Weekly chart: revenue by week of the month, re-aggregated live
  const chartData = useMemo(() => {
    const weeks = [
      { label: t('chart.week1'), total: 0 },
      { label: t('chart.week2'), total: 0 },
      { label: t('chart.week3'), total: 0 },
      { label: t('chart.week4'), total: 0 },
    ]
    for (const o of activeOrders) weeks[weekOfMonth(o.date)].total += o.amountPence
    return weeks
  }, [activeOrders, t])
  const chartMax = Math.max(...chartData.map((w) => w.total), 1)

  // Top customers ranked by spend (active orders only)
  const topCustomers = useMemo(() => {
    const map = new Map<string, { spent: number; orders: number }>()
    for (const o of activeOrders) {
      const cur = map.get(o.customer) ?? { spent: 0, orders: 0 }
      cur.spent += o.amountPence
      cur.orders += 1
      map.set(o.customer, cur)
    }
    return [...map.entries()]
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 5)
  }, [activeOrders])
  const topSpend = topCustomers[0]?.spent ?? 1

  const filteredOrders = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)

  const advance = (id: string) => {
    setOverrides((prev) => {
      const cur = prev[id] ?? ORDERS.find((o) => o.id === id)?.status ?? 'pending'
      const next = NEXT_STATUS[cur]
      if (!next) return prev
      return { ...prev, [id]: next }
    })
  }

  const refund = (id: string) => {
    setOverrides((prev) => ({ ...prev, [id]: 'refunded' }))
  }

  const addProduct = () => {
    const name = newName.trim()
    const price = Math.round(Number(newPrice) * 100)
    const stock = Math.floor(Number(newStock))
    if (!name || !Number.isFinite(price) || price <= 0 || !Number.isFinite(stock) || stock < 0) return
    const id = `PRD-${String(PRODUCTS.length + addedProducts.length + 1).padStart(2, '0')}`
    setAddedProducts((prev) => [...prev, { id, name, pricePence: price, stock }])
    setNewName('')
    setNewPrice('')
    setNewStock('')
  }

  const resetDemo = () => {
    setOverrides({})
    setAddedProducts([])
    setStatusFilter('all')
    try {
      localStorage.removeItem(ORDERS_KEY)
      localStorage.removeItem(PRODUCTS_KEY)
    } catch {
      // storage unavailable
    }
  }

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: Storefront, href: '#top' },
    { id: 'orders', label: t('nav.orders'), icon: Receipt, href: '#orders' },
    { id: 'products', label: t('nav.products'), icon: Package, href: '#products' },
    { id: 'customers', label: t('nav.customers'), icon: Users, href: '#customers' },
  ]

  const filters: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: t('orders.all'), count: orders.length },
    { id: 'pending', label: t('orders.pending'), count: statusCounts.pending },
    { id: 'paid', label: t('orders.paid'), count: statusCounts.paid },
    { id: 'shipped', label: t('orders.shipped'), count: statusCounts.shipped },
    { id: 'delivered', label: t('orders.delivered'), count: statusCounts.delivered },
    { id: 'refunded', label: t('orders.refunded'), count: statusCounts.refunded },
  ]

  return (
    <div id="top" className="min-h-screen bg-stone-100 text-stone-900">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Sidebar */}
        <aside className="sticky top-6 hidden h-fit w-60 shrink-0 flex-col gap-1 rounded-2xl bg-teal-950 p-4 text-white md:flex">
          <div className="mb-4 flex items-center gap-3 px-2 pt-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500">
              <Storefront size={22} weight="bold" />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-tight">{t('app.name')}</p>
              <p className="text-xs text-teal-300">{t('app.store')}</p>
            </div>
          </div>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setActiveNav(item.id)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                activeNav === item.id ? 'bg-teal-800 text-white' : 'text-teal-200 hover:bg-teal-900'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </a>
          ))}
          <div className="mt-6 rounded-xl bg-teal-900 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-300">{t('stats.revenue')}</p>
            <p className="mt-1 text-2xl font-extrabold">{fmt(revenuePence)}</p>
            <p className="mt-1 text-xs text-teal-300">{t('stats.revenueSub')}</p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          {/* Header */}
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-teal-700">
                {t('header.greeting')}, {t('app.store')}
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{t('header.title')}</h1>
              <p className="mt-1 text-sm text-stone-500">{t('header.subtitle')}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-stone-200 hover:bg-stone-50"
              >
                <GlobeHemisphereWest size={18} />
                {lang === 'en' ? 'العربية' : 'English'}
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-stone-200 hover:bg-stone-50"
              >
                <ArrowsClockwise size={18} />
                {t('actions.reset')}
              </button>
            </div>
          </header>

          {/* Stats */}
          <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl bg-teal-700 p-5 text-white shadow-sm">
              <div className="flex items-center gap-2 text-teal-100">
                <CurrencyGbp size={18} />
                <p className="text-sm font-semibold">{t('stats.revenue')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{fmt(revenuePence)}</p>
              <p className="mt-1 text-xs text-teal-100">{t('stats.revenueSub')}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
              <div className="flex items-center gap-2 text-stone-500">
                <ShoppingBag size={18} />
                <p className="text-sm font-semibold">{t('stats.orders')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{activeOrders.length}</p>
              <p className="mt-1 text-xs text-stone-500">{t('stats.ordersSub')}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
              <div className="flex items-center gap-2 text-stone-500">
                <Receipt size={18} />
                <p className="text-sm font-semibold">{t('stats.avgOrder')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{fmt(avgOrderPence)}</p>
              <p className="mt-1 text-xs text-stone-500">{t('stats.avgOrderSub')}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
              <div className="flex items-center gap-2 text-stone-500">
                <WarningCircle size={18} />
                <p className="text-sm font-semibold">{t('stats.lowStock')}</p>
              </div>
              <p className="mt-2 text-3xl font-extrabold">{lowStockCount}</p>
              <p className="mt-1 text-xs text-stone-500">{t('stats.lowStockSub')}</p>
            </div>
          </section>

          {refundedPence > 0 && (
            <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800 ring-1 ring-rose-200">
              {t('stats.refunded')}: {fmt(refundedPence)} — {t('stats.refundedSub')}
            </p>
          )}

          {/* Chart + Top customers */}
          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200 lg:col-span-3">
              <div className="flex items-center gap-2">
                <ChartBar size={20} className="text-teal-700" />
                <h2 className="text-lg font-extrabold">{t('chart.title')}</h2>
              </div>
              <p className="mt-1 text-sm text-stone-500">{t('chart.subtitle')}</p>
              <svg viewBox="0 0 560 220" className="mt-6 w-full" role="img" aria-label={t('chart.title')}>
                {[0.25, 0.5, 0.75, 1].map((f) => (
                  <line
                    key={f}
                    x1="0"
                    x2="560"
                    y1={190 - f * 160}
                    y2={190 - f * 160}
                    stroke="#e7e5e4"
                    strokeWidth="1"
                  />
                ))}
                {chartData.map((w, i) => {
                  const h = (w.total / chartMax) * 160
                  const x = 40 + i * 130
                  return (
                    <g key={w.label}>
                      <rect x={x} y={190 - h} width="70" height={h} rx="8" fill="#0f766e" />
                      <text x={x + 35} y={180 - h} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f766e">
                        {fmt(w.total)}
                      </text>
                      <text x={x + 35} y={210} textAnchor="middle" fontSize="13" fill="#78716c">
                        {w.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </section>

            <section id="customers" className="scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200 lg:col-span-2">
              <div className="flex items-center gap-2">
                <Users size={20} className="text-teal-700" />
                <h2 className="text-lg font-extrabold">{t('customers.title')}</h2>
              </div>
              <p className="mt-1 text-sm text-stone-500">{t('customers.subtitle')}</p>
              <ul className="mt-5 space-y-4">
                {topCustomers.map((c, i) => (
                  <li key={c.name}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-bold">
                        <span className="me-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-100 text-xs font-extrabold text-teal-800">
                          {i + 1}
                        </span>
                        {c.name}
                      </p>
                      <p className="text-sm font-extrabold">{fmt(c.spent)}</p>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{ width: `${Math.max(4, (c.spent / topSpend) * 100)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {c.orders} {t('customers.orders')} · {t('customers.spent')} {fmt(c.spent)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Products */}
          <section id="products" className="mt-6 scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200">
            <div className="flex items-center gap-2">
              <Package size={20} className="text-teal-700" />
              <h2 className="text-lg font-extrabold">{t('products.title')}</h2>
            </div>
            <p className="mt-1 text-sm text-stone-500">{t('products.subtitle')}</p>
            <ul className="mt-5 divide-y divide-stone-100">
              {products.map((p) => {
                const low = p.stock < LOW_STOCK_THRESHOLD
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Package size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{p.name}</p>
                      <p className="text-xs text-stone-500">
                        {fmt(p.pricePence)} · {p.stock} {t('products.stock').toLowerCase()}
                      </p>
                    </div>
                    <div className="hidden h-2 w-32 overflow-hidden rounded-full bg-stone-100 sm:block">
                      <div
                        className={`h-full rounded-full ${low ? 'bg-rose-500' : 'bg-teal-600'}`}
                        style={{ width: `${Math.min(100, (p.stock / 35) * 100)}%` }}
                      />
                    </div>
                    {p.stock === 0 ? (
                      <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 ring-1 ring-rose-200">
                        {t('products.outOfStock')}
                      </span>
                    ) : low ? (
                      <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                        <WarningCircle size={14} />
                        {t('products.lowStock')} · {p.stock}
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                        {p.stock} {t('products.stock')}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>

            {/* Add product */}
            <div className="mt-6 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
              <h3 className="text-sm font-extrabold">{t('products.addTitle')}</h3>
              <p className="mt-0.5 text-xs text-stone-500">{t('products.addSubtitle')}</p>
              <div className="mt-3 flex flex-wrap items-end gap-3">
                <label className="min-w-44 flex-1">
                  <span className="mb-1 block text-xs font-bold text-stone-600">{t('products.nameLabel')}</span>
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={t('products.namePlaceholder')}
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-stone-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </label>
                <label className="w-32">
                  <span className="mb-1 block text-xs font-bold text-stone-600">{t('products.priceLabel')}</span>
                  <input
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    inputMode="decimal"
                    placeholder="49.99"
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-stone-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </label>
                <label className="w-28">
                  <span className="mb-1 block text-xs font-bold text-stone-600">{t('products.stockLabel')}</span>
                  <input
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    inputMode="numeric"
                    placeholder="12"
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-stone-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </label>
                <button
                  type="button"
                  onClick={addProduct}
                  className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
                >
                  <Plus size={16} weight="bold" />
                  {t('products.addButton')}
                </button>
              </div>
            </div>
          </section>

          {/* Orders */}
          <section id="orders" className="mt-6 scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200">
            <div className="flex items-center gap-2">
              <Receipt size={20} className="text-teal-700" />
              <h2 className="text-lg font-extrabold">{t('orders.title')}</h2>
            </div>
            <p className="mt-1 text-sm text-stone-500">{t('orders.subtitle')}</p>
            <p className="mt-2 text-xs font-semibold text-rose-700">{t('orders.refundNote')}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-bold ring-1 transition-colors ${
                    statusFilter === f.id
                      ? 'bg-teal-700 text-white ring-teal-700'
                      : 'bg-white text-stone-700 ring-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {f.label} · {f.count}
                </button>
              ))}
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-start text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
                    <th className="py-2 pe-3 text-start font-bold">{t('orders.id')}</th>
                    <th className="py-2 pe-3 text-start font-bold">{t('orders.customer')}</th>
                    <th className="py-2 pe-3 text-start font-bold">{t('orders.product')}</th>
                    <th className="py-2 pe-3 text-start font-bold">{t('orders.date')}</th>
                    <th className="py-2 pe-3 text-start font-bold">{t('orders.amount')}</th>
                    <th className="py-2 pe-3 text-start font-bold">{t('orders.status')}</th>
                    <th className="py-2 text-start font-bold">{t('orders.action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => {
                    const next = NEXT_STATUS[o.status]
                    return (
                      <tr key={o.id} className="border-b border-stone-100 last:border-0">
                        <td className="py-3 pe-3 font-bold">{o.id}</td>
                        <td className="py-3 pe-3">{o.customer}</td>
                        <td className="py-3 pe-3">{o.product}</td>
                        <td className="py-3 pe-3 text-stone-500">{o.date}</td>
                        <td className="py-3 pe-3 font-bold">{fmt(o.amountPence)}</td>
                        <td className="py-3 pe-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${STATUS_STYLE[o.status]}`}>
                            {t(`orders.${o.status}`)}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            {next ? (
                              <button
                                type="button"
                                onClick={() => advance(o.id)}
                                className="flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                              >
                                {t('orders.advance')}
                                <ArrowRight size={14} />
                              </button>
                            ) : (
                              <span className="px-2 text-xs font-semibold text-stone-400">{t('orders.done')}</span>
                            )}
                            {o.status !== 'refunded' && (
                              <button
                                type="button"
                                onClick={() => refund(o.id)}
                                title={t('orders.refundNote')}
                                className="flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-rose-700 ring-1 ring-rose-300 hover:bg-rose-50"
                              >
                                <ArrowCounterClockwise size={14} />
                                {t('orders.refund')}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-8 border-t border-stone-200 pt-4 pb-2 text-center text-xs text-stone-500">
            <p>{t('footer.demo')}</p>
            <p className="mt-1">{t('footer.refundDemo')}</p>
            <p className="mt-1">{t('footer.madeWith')}</p>
          </footer>
        </main>
      </div>
    </div>
  )
}
