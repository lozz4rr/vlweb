'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Minus, Plus, X } from 'lucide-react'
import { useCart } from '@/components/cart-context'
import { formatPrice } from '@/lib/products'

const SHIPPING_FEE = 50
const DISCOUNT_THRESHOLD = 2026
const DISCOUNT_RATE = 0.85
// 活動時間（台灣時間 UTC+8）：2026/12/25 22:30 ～ 2026/12/30 23:59:59
const PROMO_START = new Date('2026-12-25T22:30:00+08:00').getTime()
const PROMO_END = new Date('2026-12-30T23:59:59+08:00').getTime()

function getProductColor(productId: string, productName: string, fallbackColor?: string): string {
  const checkStr = `${productId} ${productName}`.toLowerCase()
  if (checkStr.includes('vulung') || checkStr.includes('百步蛇')) {
    return 'Black 黑'
  }
  if (checkStr.includes('kadjiadji') || checkStr.includes('蝴蝶')) {
    return 'White 白'
  }
  return fallbackColor || 'Standard'
}

export function MiniCart() {
  const { items, isOpen, closeCart, subtotal, count, lastAddedKey, updateQuantity, removeItem } = useCart()
  const [isPromoActive, setIsPromoActive] = useState(false)

  useEffect(() => {
    const checkPromo = () => {
      const now = Date.now()
      setIsPromoActive(now >= PROMO_START && now <= PROMO_END)
    }
    checkPromo()
    const timer = setInterval(checkPromo, 15000)
    return () => clearInterval(timer)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCart()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [isOpen, closeCart])

  const remaining = Math.max(DISCOUNT_THRESHOLD - subtotal, 0)
  const hasDiscount = isPromoActive && subtotal >= DISCOUNT_THRESHOLD
  const discountedSubtotal = hasDiscount ? Math.round(subtotal * DISCOUNT_RATE) : subtotal
  const discountAmount = subtotal - discountedSubtotal
  const finalTotal = discountedSubtotal + SHIPPING_FEE

  const handleCheckout = () => {
    const now = Date.now()
    const promoNow = now >= PROMO_START && now <= PROMO_END
    setIsPromoActive(promoNow)
    const activeDiscount = promoNow && subtotal >= DISCOUNT_THRESHOLD
    const checkoutSubtotal = activeDiscount ? Math.round(subtotal * DISCOUNT_RATE) : subtotal
    const checkoutDiscountAmount = subtotal - checkoutSubtotal
    const checkoutTotal = checkoutSubtotal + SHIPPING_FEE

    const itemsList = items
      .map((item) => {
        const correctColor = getProductColor(item.product.id, item.product.name, item.color)
        // 直接取用使用者選取的尺寸 item.size
        const actualSize = item.size || 'M'
        return `${item.product.name} (${correctColor} / 尺寸: ${actualSize}) x${item.quantity}`
      })
      .join(' ; ')

    const discountNote = activeDiscount
      ? ` | 滿 ${DISCOUNT_THRESHOLD.toLocaleString()} 打 85 折 (-NT$ ${checkoutDiscountAmount.toLocaleString()})`
      : ''
    const itemsDescription = `${itemsList}${discountNote}`

    const totalAmount = `NT$ ${checkoutTotal.toLocaleString()} 元`

    const params = new URLSearchParams()
    params.set('items', itemsDescription)
    params.set('total', totalAmount)

    const tallyUrl = `https://tally.so/r/o9EMxN?${params.toString()}`
    window.open(tallyUrl, '_blank')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex justify-end">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={closeCart} />

          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream text-ink shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <h2 className="font-display text-2xl font-bold tracking-wide">
                YOUR BAG <span className="text-muted-foreground">({count})</span>
              </h2>
              <button
                type="button"
                onClick={closeCart}
                className="flex size-9 items-center justify-center p-2 text-ink hover:opacity-70"
                aria-label="Close bag"
              >
                <X className="size-6" />
              </button>
            </div>

            <AnimatePresence>
              {lastAddedKey && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="flex items-center gap-2 overflow-hidden bg-burgundy px-6 text-sm text-cream"
                  role="status"
                >
                  <span className="flex items-center gap-2 py-3">
                    <Check className="size-4" aria-hidden />
                    Added to your bag
                    <span className="font-serif-tc text-cream/70">已加入購物袋</span>
                  </span>
                </motion.p>
              )}
            </AnimatePresence>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="font-serif text-2xl italic">Your bag is empty.</p>
                <p className="font-serif-tc text-sm text-muted-foreground">購物袋目前是空的</p>
                <button
                  type="button"
                  onClick={closeCart}
                  className="mt-4 border border-ink px-8 py-3 text-xs font-medium tracking-[0.2em] transition-colors hover:bg-ink hover:text-cream"
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
                  {items.map((item) => {
                    const itemDisplayColor = getProductColor(item.product.id, item.product.name, item.color)
                    // 直接取用選定的實際尺寸，不做覆蓋
                    const itemDisplaySize = item.size || 'M'

                    return (
                      <motion.li
                        layout
                        key={item.key}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="flex gap-4 py-5"
                      >
                        <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-secondary">
                          <Image
                            src={item.product.images.front || '/placeholder.svg'}
                            alt={item.product.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-display text-lg font-bold leading-tight">{item.product.name}</p>
                              <p className="text-sm text-muted-foreground">{item.product.subtitle}</p>
                            </div>
                            <p className="text-sm font-medium">{formatPrice(item.product.price * item.quantity)}</p>
                          </div>
                          
                          {/* 購物車顯示格式：印色 Black 黑 / 尺寸 M */}
                          <p className="mt-1 text-xs tracking-wide text-muted-foreground">
                            印色 {itemDisplayColor} / 尺寸 {itemDisplaySize}
                          </p>
                          
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center border border-border">
                              <button
                                type="button"
                                className="flex size-8 items-center justify-center"
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              >
                                <Minus className="size-3" />
                              </button>
                              <span className="w-8 text-center text-sm">{item.quantity}</span>
                              <button
                                type="button"
                                className="flex size-8 items-center justify-center"
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              >
                                <Plus className="size-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    )
                  })}
                </ul>

                <div className="border-t border-border px-6 py-6">
                  <div className="mb-3 space-y-1 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>商品小計 (Subtotal)</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    {hasDiscount && (
                      <div className="flex justify-between text-burgundy">
                        <span>滿 {DISCOUNT_THRESHOLD.toLocaleString()} 打 85 折</span>
                        <span>-{formatPrice(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>超商運費 (7-11 / 全家)</span>
                      <span>{formatPrice(SHIPPING_FEE)}</span>
                    </div>
                    {isPromoActive &&
                      (remaining > 0 ? (
                        <p className="pt-1 text-[11px] text-muted-foreground">
                          再消費 {formatPrice(remaining)} 即可享 85 折優惠（運費另計）。
                        </p>
                      ) : (
                        <p className="pt-1 text-[11px] text-burgundy">已達成滿 {formatPrice(DISCOUNT_THRESHOLD)} 打 85 折優惠！</p>
                      ))}
                  </div>

                  <div className="mb-5 flex items-baseline justify-between border-t border-border/60 pt-3">
                    <span className="text-xs font-medium tracking-[0.2em]">TOTAL</span>
                    <span className="font-display text-2xl font-bold">{formatPrice(finalTotal)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="w-full bg-ink py-4 text-xs font-medium tracking-[0.25em] text-cream transition-colors duration-300 hover:bg-burgundy active:scale-[0.99]"
                  >
                    CHECKOUT →
                  </button>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="mt-3 w-full py-2 text-xs tracking-[0.2em] text-muted-foreground hover:text-ink"
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AnimatePresence>
  )
}
