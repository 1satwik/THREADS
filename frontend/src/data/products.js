export const categories = ['All', 'Men', 'Women', 'Accessories']

export const products = [
  {
    id: 1,
    name: 'Oversized Linen Shirt',
    price: 89,
    category: 'Women',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'A breezy oversized shirt in stonewashed linen. Soft structure with a relaxed collar and curved hem for everyday polish.',
    image:
      'https://images.unsplash.com/photo-1596755094514-f87e34085b81?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    name: 'Tailored Wool Coat',
    price: 248,
    category: 'Men',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'A sharply tailored coat in Italian wool blend. Clean lines, notch lapels, and a mid-weight drape for transitional weather.',
    image:
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    name: 'Silk Slip Dress',
    price: 162,
    category: 'Women',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Bias-cut silk slip with a delicate sheen. Minimal straps and a fluid silhouette that moves from day to evening.',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    name: 'Minimal Leather Boots',
    price: 198,
    category: 'Men',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Hand-finished leather Chelsea boots with a low stacked heel and soft round toe. Built for lasting everyday wear.',
    image:
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    name: 'Merino Crew Knit',
    price: 118,
    category: 'Men',
    featured: false,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Fine-gauge merino crewneck with a clean finish. Lightweight warmth without bulk, in a timeless neutral tone.',
    image:
      'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    name: 'High-Rise Wide Trousers',
    price: 134,
    category: 'Women',
    featured: false,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'High-rise trousers with a soft wide leg and pressed crease. Tailored comfort for office days and weekends alike.',
    image:
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 7,
    name: 'Structured Leather Tote',
    price: 176,
    category: 'Accessories',
    featured: false,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'A structured tote in smooth leather with clean hardware. Spacious interior and a refined everyday profile.',
    image:
      'https://images.unsplash.com/photo-1590874103328-eac38a67437a?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 8,
    name: 'Gold Hoop Earrings',
    price: 64,
    category: 'Accessories',
    featured: false,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Polished gold-tone hoops with a medium diameter. Lightweight enough for all-day wear, bold enough to finish a look.',
    image:
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 9,
    name: 'Relaxed Cotton Tee',
    price: 48,
    category: 'Men',
    featured: false,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Organic cotton tee with a slightly boxy fit and softened collar. An elevated staple for layering or wearing alone.',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 10,
    name: 'Cashmere Wrap Scarf',
    price: 96,
    category: 'Accessories',
    featured: false,
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Feather-light cashmere wrap in a generous length. Soft hand-feel with raw edges for an understated finish.',
    image:
      'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=800&q=80',
  },
]

export const featuredProducts = products.filter((product) => product.featured)

export function getProductById(id) {
  return products.find((product) => String(product.id) === String(id))
}
