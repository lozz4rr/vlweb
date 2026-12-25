export type GraphicTag =
  | 'vulung'
  | 'kadjiadji'
  | 'sun'
  | 'logo'
  | 'pinuqulijuan'
  | 'VULUNG'
  | 'KADJIADJI'
  | 'SUN'
  | 'LOGO'
  | 'PINUQULIJUAN'

export interface ProductColor {
  name: string
  hex: string
}

export interface Product {
  id: string
  name: string
  subtitle: string
  price: number
  originalPrice?: number
  drop?: '001' | '002' | string
  isNew?: boolean
  soldOut?: boolean
  comingSoon?: boolean
  launchLabel?: string
  fit: string
  description: string
  colors: ProductColor[]
  sizes: string[]
  /** 單色商品：各尺寸剩餘件數（例如 { S: 2, M: 5, L: 0, XL: 1 }） */
  stock?: Record<string, number>
  /** 多色商品：各顏色各尺寸剩餘件數 */
  colorStock?: Record<string, Record<string, number>>
  /** 商品專屬尺寸表路徑（不填則預設 /images/size-guide-short-sleeve.jpg） */
  sizeGuide?: string
  images: {
    front: string
    back?: string
  }
  /** 多色商品：依顏色切換整件與近拍圖 */
  colorImages?: Record<string, { front: string; detail?: string; back?: string }>
  graphics: GraphicTag[]
  sold: number
  releasedAt: string
}

export function formatPrice(price: number): string {
  return `NT$ ${price.toLocaleString()}`
}

/** 取得特定顏色＋尺寸的剩餘庫存；回傳 undefined 代表未啟用庫存限制 */
export function getVariantStock(
  product: Product,
  colorName: string,
  size: string,
): number | undefined {
  if (product.soldOut) return 0
  const colorMap = product.colorStock?.[colorName]
  if (colorMap && typeof colorMap[size] === 'number') {
    return colorMap[size]
  }
  if (product.stock && typeof product.stock[size] === 'number') {
    return product.stock[size]
  }
  return undefined
}

/** 判斷整件商品是否已全數完售 */
export function isProductSoldOut(product: Product): boolean {
  if (product.soldOut) return true

  if (product.colorStock) {
    const allTracked = product.colors.every((c) =>
      product.sizes.every((s) => typeof product.colorStock?.[c.name]?.[s] === 'number'),
    )
    if (allTracked) {
      return product.colors.every((c) =>
        product.sizes.every((s) => (product.colorStock?.[c.name]?.[s] ?? 0) <= 0),
      )
    }
  }

  if (product.stock) {
    const allTracked = product.sizes.every((s) => typeof product.stock?.[s] === 'number')
    if (allTracked) {
      return product.sizes.every((s) => (product.stock?.[s] ?? 0) <= 0)
    }
  }

  return false
}

export const products: Product[] = [
  // ================= DROP 002 =================
  {
    id: 'pinuqulijuan',
    name: 'pinuqulijuan／人形紋',
    subtitle: '祖靈意象幾何人形紋',
    price: 990,
    drop: '002',
    isNew: true,
    comingSoon: false, // 今晚 22:30 開賣時改成 false
    // launchLabel: '確定日期後可填寫，例如 12/27 開賣',
    fit: 'WASHED LONG SLEEVE',
    description:
      '取自排灣文化中的人形紋意象，承載人與文化之間的連結。\n透過一個個身影，留下屬於我們的文化印記。\n\nInspired by human figure motifs in Paiwan culture, reflecting our cultural connections. Each figure carries a mark of who we are.',
    colors: [
      { name: '水洗白', hex: '#efe8da' },
      { name: '水洗灰', hex: '#3d3c3a' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    // 之後想控管長袖庫存，打開下方註解並填入數字即可：
    // colorStock: {
    //   '水洗白': { S: 3, M: 5, L: 5, XL: 3, XXL: 1 },
    //   '水洗灰': { S: 3, M: 5, L: 5, XL: 3, XXL: 1 },
    // },
    sizeGuide: '/images/size-guide-long-sleeve.jpg',
    images: {
      // 列表預設顯示水洗白，滑鼠移過去自動切換水洗灰
      front: '/images/pinuqulijuan-white-front.jpg',
      back: '/images/pinuqulijuan-grey-front.jpg',
    },
    colorImages: {
      '水洗白': {
        front: '/images/pinuqulijuan-white-front.jpg',
        detail: '/images/pinuqulijuan-white-detail.png',
      },
      '水洗灰': {
        front: '/images/pinuqulijuan-grey-front.jpg',
        detail: '/images/pinuqulijuan-grey-detail.png',
      },
    },
    graphics: ['pinuqulijuan'],
    sold: 0,
    releasedAt: '',
  },

  // ================= DROP 001 =================
  {
    id: 'vulung',
    name: 'vulung／百步蛇',
    subtitle: '百步蛇與太陽',
    price: 790,
    drop: '001',
    isNew: true,
    soldOut: false, // 重開賣時改成 false，並可打開下方 stock 填入各尺寸件數
    // stock: { S: 2, M: 3, L: 0, XL: 1 },
    fit: 'HEAVYWEIGHT BOXY FIT',
    description:
      '取自排灣文化中的百步蛇與太陽意象，以潮流風格重新詮釋。\n讓來自根源的故事走進日常，繼續被看見。\n\nInspired by the hundred-pacer viper and sun motifs in Paiwan culture, reimagined through a contemporary streetwear style. Bringing stories from our roots into everyday life, so they continue to be seen.',
    colors: [{ name: 'Black 黑', hex: '#1e1c1a' }],
    sizes: ['S', 'M', 'L', 'XL'],
    sizeGuide: '/images/size-guide-short-sleeve.png',
    images: {
      front: '/images/vulung-front.jpg',
      back: '/images/vulung-back.jpg',
    },
    graphics: ['vulung', 'sun'],
    sold: 120,
    releasedAt: '2026-10-01',
  },
  {
    id: 'kadjiadji',
    name: 'kadjiadji／蝴蝶',
    subtitle: '蝴蝶',
    price: 790,
    drop: '001',
    isNew: true,
    soldOut: false, // 重開賣時改成 false，並可打開下方 stock 填入各尺寸件數
    // stock: { S: 2, M: 3, L: 2, XL: 0 },
    fit: 'RELAXED FIT',
    description:
      '從排灣文化的蝴蝶圖紋出發，轉化為當代服飾語言。\n把文化穿進生活，也讓故事在新的世代持續流動。\n\nDrawing from butterfly motifs in Paiwan culture, the design transforms tradition into a contemporary visual language. Made to be worn today, while carrying its story into a new generation.',
    colors: [{ name: 'White 白', hex: '#ffffff' }],
    sizes: ['S', 'M', 'L', 'XL'],
    sizeGuide: '/images/size-guide-short-sleeve.png',
    images: {
      front: '/images/kadjiadji-front.jpg',
      back: '/images/kadjiadji-back.jpg',
    },
    graphics: ['kadjiadji'],
    sold: 95,
    releasedAt: '2026-10-01',
  },
]
