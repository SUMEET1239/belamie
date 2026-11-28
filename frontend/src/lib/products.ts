export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  image: string;
  badge?: string;
  colors: string[];
};

export const products: Product[] = [
  {
    id: "bra-001",
    name: "Everyday Comfort Bra",
    category: "Bras",
    price: 1299,
    originalPrice: 1599,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=85",
    badge: "BESTSELLER",
    colors: ["#c98f91", "#d8c5b4", "#292321"],
  },
  {
    id: "panty-001",
    name: "Soft Seamless Brief",
    category: "Panties",
    price: 599,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=85",
    colors: ["#d8b8a9", "#b77c82", "#292321"],
  },
  {
    id: "set-001",
    name: "Lace Essentials Set",
    category: "Lingerie",
    price: 1999,
    originalPrice: 2499,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=85",
    badge: "NEW",
    colors: ["#8f3948", "#d5a4a0"],
  },
  {
    id: "bra-002",
    name: "Everyday Lift Bra",
    category: "Bras",
    price: 1499,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=800&q=85",
    colors: ["#b88b91", "#e2d4c8", "#292321"],
  },
];

export const categories = [
  {
    name: "Bras",
    description: "Everyday support",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80",
    href: "/shop?category=bras",
  },
  {
    name: "Panties",
    description: "Soft essentials",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=500&q=80",
    href: "/shop?category=panties",
  },
  {
    name: "Lingerie",
    description: "Feel beautiful",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=500&q=80",
    href: "/shop?category=lingerie",
  },
  {
    name: "Sleepwear",
    description: "Rest in comfort",
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=500&q=80",
    href: "/shop?category=sleepwear",
  },
];
