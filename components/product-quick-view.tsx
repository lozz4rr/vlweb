'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useCart } from '@/components/cart-context'
import {
  formatPrice,
  getVariantStock,
  isProductSoldOut,
  type Product,
} from '@/lib/products'
import { cn } from '@/lib/utils'

interface ProductQuickViewProps {
  product: Product | null
  onClose: () => void
}

export function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const { addItem } = useCart()
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [selectedSize, setSelectedSize] = useState<string>('M')
  const [activeSide, setActiveSide] = useState<'front' | 'back' | 'detail'>('front')
  const [added, setAdded] = useState(false)
  const [showSizeGuide, setShowSizeGuide] = useState(false)

  useEffect(() => {
    if (product) {
      const initialColor = product.colors[0]?.name ?? 'Standard'
      const preferredSize = product.sizes[1] ?? product.sizes[0] ?? 'M'
      const initialSize =
        getVariantStock(product, initialColor, preferredSize) !== 0
          ? preferredSize
          : (product.sizes.find((s) => getVariantStock(product, initialColor, s) !== 0) ??
            preferredSize)

      setSelectedColor(initialColor)
      setSelectedSize(initialSize)
      setActiveSide('front')
      setAdded(false)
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

  const activeColor = selectedColor || product.colors[0]?.name || 'Standard'
  const colorImageSet = product.colorImages?.[activeColor]
  const currentImage = colorImageSet
    ? activeSide === 'detail' && colorImageSet.detail
      ? colorImageSet.detail
      : activeSide === 'back' && colorImageSet.back
        ? colorImageSet.back
        : colorImageSet.front
    : activeSide === 'back' && product.images.back
      ? product.images.back
      : product.images.front
  const hasDetail = Boolean(colorImageSet?.detail)
  const hasBack = colorImageSet
    ? Boolean(colorImageSet.back && colorImageSet.back !== colorImageSet.front)
    : Boolean(product.images.front && product.images.back && product.images.back !== product.images.front)

  const isSoldOut = isProductSoldOut(product)
  const isComingSoon = Boolean(product.comingSoon)
  const selectedSizeStock = getVariantStock(product, activeColor, selectedSize)
  const isSelectedSizeOut = selectedSizeStock === 0
  const isUnavailable = isComingSoon || isSoldOut || isSelectedSizeOut
  const sizeGuideSrc = product.sizeGuide ?? '/images/size-guide-short-sleeve.png'

  const handleColorSelect = (colorName: string) => {
    setSelectedColor(colorName)
    setActiveSide('front')
    if (getVariantStock(product, colorName, selectedSize) === 0) {
      const firstAvailable = product.sizes.find(
        (s) => getVariantStock(product, colorName, s) !== 0,
      )
      if (firstAvailable) setSelectedSize(firstAvailable)
    }
  }

  const handleAddToCart = () => {
    if (isUnavailable || added) return
    addItem(product, activeColor, selectedSize)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const sizeStatusText = isComingSoon
    ? (product.launchLabel ?? '即將發售')
    : isSoldOut
      ? '全尺碼完售'
      : selectedSizeStock === 0
        ? `${selectedSize} 已售完`
        : typeof selectedSizeStock === 'number'
          ? `${selectedSize}（剩餘 ${selectedSizeStock} 件）`
          : selectedSize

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
            {currentImage ? (
              <Image
                src={currentImage}
                alt={`${product.name} - ${activeColor}`}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-opacity duration-300"
                priority
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-8 text-center">
                {product.drop && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-burgundy">
                    DROP {product.drop}
                  </span>
                )}
                <p className="mt-3 font-display text-5xl font-extrabold tracking-[0.08em] text-ink">
                  COMING
                  <br />
                  SOON
                </p>
                {product.launchLabel && (
                  <>
                    <div className="my-4 h-px w-10 bg-ink/20" />
                    <p className="font-mono text-[11px] tracking-[0.25em] text-muted-foreground">
                      {product.launchLabel}
                    </p>
                  </>
                )}
              </div>
            )}

            {isSoldOut && (
              <div className="absolute left-4 top-4 bg-ink/85 px-3 py-1 text-[11px] font-medium tracking-[0.25em] text-cream backdrop-blur-sm">
                SOLD OUT
              </div>
            )}
            {!isSoldOut && isComingSoon && currentImage && (
              <div className="absolute left-4 top-4 bg-ink/85 px-3 py-1 text-[11px] font-medium tracking-[0.25em] text-cream backdrop-blur-sm">
                COMING SOON
              </div>
            )}

            {(hasDetail || hasBack) && (
              <div className="absolute bottom-4 left-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSide('front')}
                  className={cn(
                    'px-3 py-1 text-[11px] font-medium tracking-widest transition-colors',
                    activeSide === 'front' ? 'bg-ink text-cream' : 'bg-cream/80 text-ink hover:bg-cream',
                  )}
                >
                  {hasDetail ? 'FULL' : 'FRONT'}
                </button>
                {hasDetail && (
                  <button
                    type="button"
                    onClick={() => setActiveSide('detail')}
                    className={cn(
                      'px-3 py-1 text-[11px] font-medium tracking-widest transition-colors',
                      activeSide === 'detail' ? 'bg-ink text-cream' : 'bg-cream/80 text-ink hover:bg-cream',
                    )}
                  >
                    DETAIL
                  </button>
                )}
                {hasBack && (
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
                )}
              </div>
            )}
          </div>

          {/* 內容設定區 */}
          <div className="flex flex-1 flex-col overflow-y-auto p-6 md:p-8">
            <h2 className="mt-1 font-serif font-serif-tc text-3xl font-bold tracking-tight text-ink md:text-4xl">
              {product.name}
            </h2>
            <p className="mt-2.5 font-serif-tc text-xs text-muted-foreground">{product.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-3 border-b border-border/60 pb-5">
              <span
                className={cn(
                  'font-display text-3xl font-bold',
                  isSoldOut ? 'text-ink/60' : 'text-ink',
                )}
              >
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="font-display text-base text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {isSoldOut ? (
                <span className="rounded bg-ink/10 px-2.5 py-0.5 font-sans text-xs font-medium tracking-wider text-ink/70">
                  SOLD OUT 已售完
                </span>
              ) : isComingSoon ? (
                <span className="rounded bg-ink/10 px-2.5 py-0.5 font-sans text-xs font-medium tracking-wider text-ink/75">
                  {product.launchLabel ?? 'COMING SOON'}
                </span>
              ) : (
                product.originalPrice && (
                  <span className="rounded bg-[#e8d3cb] px-2.5 py-0.5 font-sans text-xs font-medium tracking-wider text-[#7a3528]">
                    預購折扣
                  </span>
                )
              )}
            </div>

            <div className="py-5 font-serif-tc text-[15px] leading-relaxed text-ink/85 whitespace-pre-line">
              {product.description}
            </div>

            {/* 顏色選擇（超過 1 色時顯示） */}
            {product.colors.length > 1 && (
              <div className="border-t border-border/60 py-4">
                <div className="flex items-center justify-between text-xs tracking-[0.2em]">
                  <span className="font-medium">COLOR 顏色</span>
                  <span className="text-muted-foreground">{activeColor}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = color.name === activeColor
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => handleColorSelect(color.name)}
                        className={cn(
                          'flex items-center gap-2 border px-3.5 py-2 text-xs font-medium tracking-wider transition-colors',
                          active
                            ? 'border-ink bg-ink text-cream'
                            : 'border-border bg-transparent text-ink hover:border-ink',
                        )}
                      >
                        <span
                          className="size-3 rounded-full border border-black/15"
                          style={{ backgroundColor: color.hex }}
                        />
                        {color.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 尺寸選擇 */}
            <div className="border-t border-border/60 py-4">
              <div className="flex items-center justify-between text-xs tracking-[0.2em]">
                <div className="flex items-center gap-2">
                  <span className={cn('font-medium', isSoldOut && 'text-muted-foreground')}>
                    SIZE 尺寸
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(true)}
                    className="underline underline-offset-4 decoration-border/90 text-muted-foreground transition-colors hover:text-burgundy hover:decoration-burgundy text-[11px]"
                  >
                    尺寸表
                  </button>
                </div>
                <span
                  className={cn(
                    'text-muted-foreground',
                    typeof selectedSizeStock === 'number' &&
                      selectedSizeStock > 0 &&
                      selectedSizeStock <= 3 &&
                      !isComingSoon &&
                      'font-medium text-[#7a3528]',
                  )}
                >
                  {sizeStatusText}
                </span>
              </div>

              <div
                className={cn(
                  'mt-3 grid gap-2',
                  product.sizes.length === 5 ? 'grid-cols-5' : 'grid-cols-4',
                )}
              >
                {product.sizes.map((size) => {
                  const stock = getVariantStock(product, activeColor, size)
                  const out = stock === 0
                  const active = size === selectedSize && !out && !isComingSoon
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={out || isSoldOut}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        'border py-2 text-xs font-medium transition-colors',
                        product.sizes.length === 5 ? 'tracking-wider' : 'tracking-widest',
                        out || isSoldOut
                          ? 'cursor-not-allowed border-border/50 bg-transparent text-muted-foreground/40 line-through'
                          : isComingSoon
                            ? 'cursor-default border-border/70 bg-transparent text-ink/70'
                            : active
                              ? 'border-ink bg-ink text-cream'
                              : 'border-border bg-transparent hover:border-ink',
                      )}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 購買／狀態按鈕 */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isUnavailable || added}
              className={cn(
                'mt-6 w-full py-4 text-xs font-medium tracking-[0.25em] transition-all duration-300',
                added
                  ? 'bg-burgundy text-cream'
                  : isUnavailable
                    ? 'cursor-not-allowed bg-ink/20 text-ink/60'
                    : 'bg-ink text-cream hover:bg-burgundy active:scale-[0.99]',
              )}
            >
              {added ? (
                <span className="flex items-center justify-center gap-2">
                  <Check className="size-4" /> ADDED TO BAG
                </span>
              ) : isComingSoon ? (
                product.launchLabel ? `COMING SOON — ${product.launchLabel}` : 'COMING SOON'
              ) : isSoldOut ? (
                'SOLD OUT — 已售完'
              ) : isSelectedSizeOut ? (
                `${selectedSize} 已售完`
              ) : (
                `ADD TO CART — ${formatPrice(product.price)}`
              )}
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
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#d4af37]">
                      HELP
                    </p>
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
                    src={sizeGuideSrc}
                    alt={`${product.name} Size Guide`}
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
