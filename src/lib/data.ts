export type Lang = "id" | "en" | "zh";

export const copy = {
  id: {
    home: "Beranda",
    catalog: "Koleksi",
    story: "Cerita Kami",
    track: "Lacak Pesanan",
    eyebrow: "Batch Perdana · Desember 2026",
    hero: "Motif yang bercerita, selembut rasa percaya diri.",
    sub: "Hijab bermotif rancangan sendiri, dibuat dalam jumlah terbatas untuk menemani cerita harian Kakak.",
    shop: "Jelajahi Koleksi",
    storyCta: "Kenali Dzayu",
    close: "Batch ditutup 20 Desember",
    stock: "Tersisa 48 helai",
    featured: "Motif pilihan untuk cerita Kakak",
    featuredSub: "Dirancang di Sleman, dicetak terbatas, dan dikurasi untuk mudah dipadukan.",
    bundle: "Lebih indah saat bersama",
    bundleSub: "Pilih lebih dari satu motif dan nikmati harga bundel spesial.",
    add: "Tambah ke keranjang",
    view: "Lihat detail",
    admin: "Buka Howaski",
  },
  en: {
    home: "Home",
    catalog: "Collection",
    story: "Our Story",
    track: "Track Order",
    eyebrow: "First Batch · December 2026",
    hero: "Patterns that tell stories, soft as confidence.",
    sub: "Self-designed patterned hijabs, made in limited quantities to accompany your everyday story.",
    shop: "Explore Collection",
    storyCta: "Meet Dzayu",
    close: "Batch closes December 20",
    stock: "48 scarves remaining",
    featured: "Selected patterns for your story",
    featuredSub: "Designed in Sleman, printed in limited runs, and curated for effortless styling.",
    bundle: "More beautiful together",
    bundleSub: "Choose more than one pattern and enjoy special bundle pricing.",
    add: "Add to bag",
    view: "View details",
    admin: "Open Howaski",
  },
  zh: {
    home: "首页",
    catalog: "系列",
    story: "品牌故事",
    track: "订单查询",
    eyebrow: "首批发售 · 2026年12月",
    hero: "每款图案都诉说故事，柔软如自信。",
    sub: "原创设计的限量印花头巾，陪伴您的每一个日常故事。",
    shop: "探索系列",
    storyCta: "认识 Dzayu",
    close: "本批次12月20日截止",
    stock: "仅剩48件",
    featured: "为您的故事精选图案",
    featuredSub: "设计于 Sleman，限量印制，轻松搭配。",
    bundle: "相伴更美好",
    bundleSub: "选择多款图案，享受特别组合价格。",
    add: "加入购物袋",
    view: "查看详情",
    admin: "打开 Howaski",
  },
} as const;

export type Product = {
  name: string;
  note: string;
  price: string;
  stock: string;
  pos: string;
};

export const products: Product[] = [
  {
    name: "Seruni Senja",
    note: "Dusty lilac · Botanical",
    price: "Rp189.000",
    stock: "Sisa 8",
    pos: "center",
  },
  {
    name: "Arunika",
    note: "Slate blue · Heritage",
    price: "Rp189.000",
    stock: "Sisa 12",
    pos: "65% center",
  },
  {
    name: "Larasa",
    note: "Soft ivory · Floral",
    price: "Rp189.000",
    stock: "Sisa 4",
    pos: "35% center",
  },
];
