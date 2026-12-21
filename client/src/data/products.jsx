const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 1999,
    oldPrice: 2499,
    category: "Electronics",
    rating: 4.5,
    ratingCount: 128,
    description:
      "Over-ear Bluetooth 5.3 headphones with active noise cancellation, 40-hour battery life, and plush memory foam ear cushions.",
    createdAt: "2026-12-10",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    name: "Running Shoes",
    price: 1499,
    oldPrice: 1999,
    category: "Fashion",
    rating: 4.2,
    ratingCount: 86,
    description:
      "Lightweight breathable mesh running shoes engineered with responsive cushioning and a high-grip rubber outsole for daily training.",
    createdAt: "2026-12-12",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    name: "Smart Watch",
    price: 2999,
    oldPrice: 3499,
    category: "Electronics",
    rating: 4.8,
    ratingCount: 214,
    description:
      "AMOLED fitness smartwatch with continuous heart-rate tracking, SpO2 monitoring, GPS, and 7-day battery life.",
    createdAt: "2026-12-14",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 4,
    name: "Minimalist Leather Backpack",
    price: 2299,
    oldPrice: 2799,
    category: "Accessories",
    rating: 4.6,
    ratingCount: 64,
    description:
      "Water-resistant everyday backpack with a padded 15-inch laptop sleeve, hidden anti-theft pocket, and ergonomic straps.",
    createdAt: "2026-12-08",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 5,
    name: "Mechanical Gaming Keyboard",
    price: 3499,
    oldPrice: 4199,
    category: "Electronics",
    rating: 4.7,
    ratingCount: 152,
    description:
      "Compact 75% mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and customizable RGB backlighting.",
    createdAt: "2026-12-09",
    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 6,
    name: "Classic Denim Jacket",
    price: 1799,
    oldPrice: 2299,
    category: "Fashion",
    rating: 4.4,
    ratingCount: 73,
    description:
      "Timeless mid-wash cotton denim jacket tailored for a relaxed everyday fit with reinforced stitching and dual chest pockets.",
    createdAt: "2026-12-06",
    image:
      "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 7,
    name: "Polarized Sunglasses",
    price: 899,
    oldPrice: 1299,
    category: "Accessories",
    rating: 4.3,
    ratingCount: 49,
    description:
      "UV400 polarized sunglasses featuring a lightweight acetate frame and scratch-resistant lenses for crisp outdoor clarity.",
    createdAt: "2026-12-05",
    image:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 8,
    name: "Ceramic Pour-Over Coffee Set",
    price: 1299,
    oldPrice: 1599,
    category: "Home & Living",
    rating: 4.9,
    ratingCount: 95,
    description:
      "Handcrafted matte ceramic dripper and carafe set designed for clean, balanced single-origin coffee extraction.",
    createdAt: "2026-12-11",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 9,
    name: "Portable Bluetooth Speaker",
    price: 1699,
    oldPrice: 2199,
    category: "Electronics",
    rating: 4.6,
    ratingCount: 110,
    description:
      "IP67 waterproof portable speaker delivering 360-degree stereo sound, deep bass, and 18 hours of continuous playback.",
    createdAt: "2026-12-07",
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 10,
    name: "Aroma Diffuser & Desk Lamp",
    price: 1199,
    oldPrice: null,
    category: "Home & Living",
    rating: 4.5,
    ratingCount: 58,
    description:
      "Ultrasonic essential oil diffuser paired with a warm dimmable ambient LED lamp and automatic shut-off timer.",
    createdAt: "2026-12-13",
    image:
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80",
  },
];

export function getProductById(id) {
  return products.find((item) => item.id === Number(id)) || null;
}

export function getCategories() {
  return [...new Set(products.map((item) => item.category))];
}

export default products;
