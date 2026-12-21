'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { formatPrice, isProductSoldOut, type Product } from '@/lib/products'
import { cn } from '@/lib/utils'

interface ProductCardProps {
  product: Product
  index: number
  onView: (product: Product) => void
}

export function ProductCard({ product, index, onView }: ProductCardProps) {
  const [hovered, setHovered] = useState(false)
  const currentImage = hovered && product.images.back ? product.images.back : product.images.front
  const isSoldOut = isProductSoldOut(product)
  const isComingSoon = Boolean(product.comingSoon)

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.7, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      {/* 圖片區塊 */}
      <div
        className="relative aspect-[4/5] w-full overflow-hidden bg-secondary cursor-pointer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => onView(product)}
      >
        {currentImage ? (
          <Image
            src={currentImage}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          /* 尚未上架商品圖時的 COMING SOON 佔位視覺 */
          <div className="flex h-full w-full flex-col items-center justify-center border border-ink/10 bg-secondary px-6 text-center transition-transform duration-700 ease-out group-hover:scale-[1.02]">
            {product.drop && (
              <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-burgundy">
                DROP {product.drop}
              </span>
            )}
            <p className="mt-3 font-display text-4xl font-extrabold tracking-[0.08em] text-ink md:text-5xl">
              COMING
              <br />
              SOON
            </p>
            {product.launchLabel && (
              <>
                <div className="my-4 h-px w-10 bg-ink/20" />
                <p className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground">
                  {product.launchLabel}
                </p>
              </>
            )}
          </div>
        )}

        {/* 左上角 NEW / COMING SOON 標籤（有圖片且非售完時顯示） */}
        {currentImage && !isSoldOut && isComingSoon && (
          <span className="absolute left-4 top-4 bg-ink px-2.5 py-1 text-[10px] font-semibold tracking-widest text-cream">
            COMING SOON
          </span>
        )}
        {currentImage && !isSoldOut && !isComingSoon && product.isNew && (
          <span className="absolute left-4 top-4 bg-cream px-2.5 py-1 text-[10px] font-semibold tracking-widest text-ink">
            NEW
          </span>
        )}

        {/* 置中正圓形 SOLD OUT 徽章 */}
        {isSoldOut && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="flex size-24 flex-col items-center justify-center rounded-full bg-[#2b2927]/75 text-center text-cream shadow-lg backdrop-blur-sm">
              <span className="text-[11px] font-semibold tracking-[0.2em] leading-tight">
                SOLD
                <br />
                OUT
              </span>
            </div>
          </div>
        )}

        {/* 懸浮快速預覽按鈕 */}
        <div
          className={cn(
            'absolute inset-0 z-20 flex justify-center bg-black/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
            isSoldOut || !currentImage ? 'items-end pb-6' : 'items-center',
          )}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onView(product)
            }}
            className="flex items-center gap-2 bg-cream/95 px-5 py-2.5 text-xs font-medium tracking-[0.2em] text-ink shadow-lg backdrop-blur-sm transition-transform hover:scale-105"
          >
            <Eye className="size-4" /> {isSoldOut || isComingSoon ? 'DETAILS' : 'QUICK VIEW'}
          </button>
        </div>
      </div>

      {/* 資訊與價格區塊 */}
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3
              onClick={() => onView(product)}
              className="font-display font-serif-tc text-lg font-bold tracking-tight text-ink cursor-pointer hover:opacity-70 transition-opacity"
            >
              {product.name}
            </h3>
            <p className="font-serif-tc text-xs text-muted-foreground">{product.subtitle}</p>

            {/* 多色商品顯示色票小圓點 */}
            {product.colors.length > 1 && (
              <div className="mt-2 flex items-center gap-1.5">
                {product.colors.map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="size-3 rounded-full border border-ink/20"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <span className="ml-1 text-[10px] tracking-wider text-muted-foreground">
                  {product.colors.length} 色
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1.5">
              {isSoldOut ? (
                <span className="rounded bg-ink/10 px-1.5 py-0.5 text-[10px] font-medium text-ink/70">
                  已售完
                </span>
              ) : isComingSoon ? (
                <span className="rounded bg-ink/10 px-1.5 py-0.5 text-[10px] font-medium text-ink/75">
                  即將發售
                </span>
              ) : (
                product.originalPrice && (
                  <span className="rounded bg-[#e8d3cb] px-1.5 py-0.5 text-[10px] font-medium text-[#7a3528]">
                    預購折扣
                  </span>
                )
              )}
              <span
                className={cn(
                  'font-display text-base font-bold',
                  isSoldOut ? 'text-ink/65' : 'text-ink',
                )}
              >
                {formatPrice(product.price)}
              </span>
            </div>
            {product.originalPrice && (
              <span className="font-display text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
