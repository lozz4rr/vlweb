'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { formatPrice, type Product } from '@/lib/products'
import { cn } from '@/lib/utils'

interface ProductQuickViewProps {
  product: Product | null
  onClose: () => void
}

export function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front')
  const [showSizeGuide, setShowSizeGuide] = useState(false)

  // 設定為全品項已售完
  const isSoldOut = true

  useEffect(() => {
    if (product) {
      setActiveSide('front')
      setShowSizeGuide(false)
    }
  }, [product])

  useEffect(() => {
    if (!product) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSizeGuide) {
          setShowSizeGuide(false)
        } else {
          onClose()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [product, onClose, showSizeGuide])

  if (!product) return null

  const currentImage = product.images[activeSide] || product.images.front

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-none bg-cream text-ink shadow-2xl md:flex-row"
        >
          {/* 關閉按鈕 */}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-20 flex size-9 items-center justify-center rounded-full bg-cream/80 text-ink backdrop-blur-sm transition-opacity hover:opacity-70"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>

          {/* 圖片預覽區 */}
          <div className="relative aspect-square w-full shrink-0 bg-secondary md:w-1/2">
            <Image
              src={currentImage}
              alt={product.name}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-opacity duration-300"
              priority
            />
            {isSoldOut && (
              <div className="absolute left-4 top-4 bg-ink/85 px-3 py-1 text-[11px] font-medium tracking-[0.25em] text-cream backdrop-blur-sm">
                SOLD OUT
              </div>
            )}
            {product.images.back && product.images.back !== product.images.front && (
              <div className="absolute bottom-4 left-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSide('front')}
                  className={cn(
                    'px-3 py-1 text-[11px] font-medium tracking-widest transition-colors',
                    activeSide === 'front' ? 'bg-ink text-cream' : 'bg-cream/80 text-ink hover:bg-cream',
                  )}
                >
                  FRONT
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSide('back')}
                  className={cn(
                    'px-3 py-1 text-[11px] font-medium tracking-widest transition-colors',
                    activeSide === 'back' ? 'bg-ink text-cream' : 'bg-cream/80 text-ink hover:bg-cream',
                  )}
                >
                  BACK
                </button>
              </div>
            )}
          </div>

          {/* 內容設定區 */}
          <div className="flex flex-1 flex-col overflow-y-auto p-6 md:p-8">
            <h2 className="mt-1 font-serif font-serif-tc text-3xl font-bold tracking-tight text-ink md:text-4xl">
              {product.name}
            </h2>
            <p className="mt-1 font-serif-tc text-xs text-muted-foreground">{product.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-3 border-b border-border/60 pb-5">
              <span className="font-display text-3xl font-bold text-ink/60">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="font-display text-base text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="rounded bg-ink/10 px-2.5 py-0.5 font-sans text-xs font-medium tracking-wider text-ink/70">
                SOLD OUT 已售完
              </span>
            </div>

            <div className="py-5 font-serif-tc text-[15px] leading-relaxed text-ink/85 whitespace-pre-line">
              {product.description}
            </div>

            {/* 尺寸選擇（已售完反灰鎖定） */}
            <div className="border-t border-border/60 py-4">
              <div className="flex items-center justify-between text-xs tracking-[0.2em]">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-muted-foreground">SIZE 尺寸</span>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(true)}
                    className="underline underline-offset-4 decoration-border/90 text-muted-foreground transition-colors hover:text-burgundy hover:decoration-burgundy text-[11px]"
                  >
                    尺寸表
                  </button>
                </div>
                <span className="text-muted-foreground">全尺碼完售</span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled
                    className="cursor-not-allowed border border-border/50 bg-transparent py-2 text-xs font-medium tracking-widest text-muted-foreground/40 line-through"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* 售完按鈕 */}
            <button
              type="button"
              disabled
              className="mt-6 w-full cursor-not-allowed bg-ink/25 py-4 text-xs font-medium tracking-[0.25em] text-ink/60"
            >
              SOLD OUT — 已售完
            </button>
          </div>

          {/* 尺寸表彈窗 */}
          {showSizeGuide && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
              onClick={() => setShowSizeGuide(false)}
            >
              <div
                className="relative max-h-[85vh] w-full max-w-md overflow-hidden border border-[#efe8da]/20 bg-[#1e1c1a] p-5 text-[#efe8da] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between pb-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#d4af37]">HELP</p>
                    <h3 className="font-display text-xl font-bold tracking-wide">SIZE GUIDE</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(false)}
                    className="flex size-7 items-center justify-center rounded-full bg-[#efe8da]/10 text-sm text-[#efe8da]/80 transition-colors hover:bg-[#efe8da]/20 hover:text-[#efe8da]"
                    aria-label="Close size guide"
                  >
                    ✕
                  </button>
                </div>
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#efe8da]/10 bg-[#f4efe6]">
                  <Image
                    src="/images/size-guide.jpg"
                    alt="VL Boxy Fit T-Shirt Size Guide"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
