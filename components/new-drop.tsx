'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ProductCard } from '@/components/product-card'
import { ProductQuickView } from '@/components/product-quick-view'
import { products, type GraphicTag, type Product } from '@/lib/products'
import { cn } from '@/lib/utils'

const filters: { label: string; value: GraphicTag | 'all' }[] = [
  { label: 'ALL', value: 'all' },
  { label: 'VULUNG', value: 'vulung' },
  { label: 'KADJIADJI', value: 'kadjiadji' },
]

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'popular'

const sortOptions: { label: string; value: SortKey }[] = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Most Popular', value: 'popular' },
]

const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
  newest: (a, b) => b.releasedAt.localeCompare(a.releasedAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  popular: (a, b) => b.sold - a.sold,
}

export function NewDrop() {
  const [filter, setFilter] = useState<GraphicTag | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('newest')
  const [active, setActive] = useState<Product | null>(null)

  const drop002 = useMemo(() => products.filter((p) => p.drop === '002'), [])
  const drop001 = useMemo(
    () =>
      products
        .filter((p) => p.drop === '001' || !p.drop)
        .filter((p) => filter === 'all' || p.graphics.includes(filter))
        .slice()
        .sort(sorters[sort]),
    [filter, sort],
  )

  return (
    <>
      {/* ================= DROP 002：長袖新品（置頂） ================= */}
      <section
        id="new-drop"
        className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-24 md:px-10 md:py-32"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[11px] font-medium tracking-[0.35em] text-burgundy">DROP 002</p>
          <h2 className="mt-3 font-display text-6xl font-extrabold leading-none tracking-tight md:text-8xl">
            NEW DROP
          </h2>
        </motion.div>

        <div className="mt-10 border-t border-border pt-12">
          <motion.div
            layout
            className={cn(
              'mx-auto grid gap-x-10 gap-y-14',
              drop002.length === 1
                ? 'max-w-md grid-cols-1'
                : 'max-w-4xl grid-cols-1 sm:grid-cols-2',
            )}
          >
            {drop002.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} onView={setActive} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================= DROP 001：短 T（下移） ================= */}
      <section
        id="drop-001"
        className="mx-auto max-w-[1440px] scroll-mt-16 border-t border-border px-5 py-24 md:px-10 md:py-32"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[11px] font-medium tracking-[0.35em] text-muted-foreground">
              DROP 001
            </p>
            <h2 className="mt-3 font-display text-5xl font-extrabold leading-none tracking-tight md:text-7xl">
              T-SHIRTS
            </h2>
          </motion.div>

          <label className="flex items-center gap-3 text-xs tracking-[0.2em]">
            <span className="text-muted-foreground">SORT BY</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="border-b border-ink bg-transparent py-1.5 pr-6 text-xs font-medium tracking-[0.1em] focus:outline-none"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div
          className="mt-10 flex gap-2 overflow-x-auto border-y border-border py-4 [scrollbar-width:none]"
          role="group"
          aria-label="Filter by graphic"
        >
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
              className="relative shrink-0 px-4 py-2 text-xs font-medium tracking-[0.2em]"
            >
              {filter === f.value && (
                <motion.span
                  layoutId="filter-pill"
                  className="absolute inset-0 bg-ink"
                  transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                />
              )}
              <span
                className={cn(
                  'relative transition-colors duration-300',
                  filter === f.value && 'text-cream',
                )}
              >
                {f.label}
              </span>
            </button>
          ))}
        </div>

        <motion.div
          layout
          className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {drop001.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} onView={setActive} />
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      <ProductQuickView product={active} onClose={() => setActive(null)} />
    </>
  )
}
