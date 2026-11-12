'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { formatPrice, type Product } from '@/lib/products'

interface ProductCardProps {
  product: Product
  index: number
  onView: (product: Product) => void
}

export function ProductCard({ product, index, onView }: ProductCardProps) {
  const [hovered, setHovered] = useState(false)
  const currentImage = hovered && product.images.back ? product.images.back : product.images.front

  // 設定為已售完狀態
  const isSoldOut = true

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
        <Image
          src={currentImage}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* 置中正圓形 SOLD OUT 徽章 */}
        {isSoldOut && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="flex size-24 flex-col items-center justify-center rounded-full bg-[#2b2927]/75 text-center text-cream shadow-lg backdrop-blur-xs">
              <span className="text-[11px] font-semibold tracking-[0.2em] leading-tight">
                SOLD
                <br />
                OUT
              </span>
            </div>
          </div>
        )}

        {/* 懸浮快速預覽按鈕（下移至底部避免遮擋中央圓章） */}
        <div className="absolute inset-0 z-20 flex items-end justify-center bg-black/15 pb-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onView(product)
            }}
            className="flex items-center gap-2 bg-cream/95 px-5 py-2.5 text-xs font-medium tracking-[0.2em] text-ink shadow-lg backdrop-blur-xs transition-transform hover:scale-105"
          >
            <Eye className="size-4" /> DETAILS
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
          </div>

          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-ink/10 px-1.5 py-0.5 text-[10px] font-medium text-ink/70">
                已售完
              </span>
              <span className="font-display text-base font-bold text-ink/65">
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
