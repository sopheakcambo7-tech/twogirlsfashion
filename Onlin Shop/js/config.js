
/**
 * ============================================================
 * LUXE KH - CONFIGURATION
 * Central configuration & constants
 * ============================================================
 */
/* ============================================================
   Supabase Credentials (Hardcoded for Hosting)
   ============================================================ */
// 🔐 បញ្ចូល URL និង Publishable Key ពិតរបស់អ្នកនៅទីនេះ
const SUPABASE_URL = 'https://luxpngopadzyiiarrrps.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_ImWLOKvBjE-Yu0bfWr_I8w_zFT_r_LJ'; 

const CONFIG = {
  APP_NAME: 'LUXE KH',
  VERSION: '2.0.0',
  CURRENCY: 'USD',
  FREE_SHIPPING_THRESHOLD: 50,
  SHIPPING_FEE: 2.50,
  LOW_STOCK_THRESHOLD: 5,
  SLIDESHOW_INTERVAL: 5500,
  
  STORAGE_KEYS: {
    PRODUCTS: 'luxekh_products',
    ORDERS: 'luxekh_orders',
    CART: 'luxekh_cart',
    SB_URL: 'luxekh_sb_url',
    SB_KEY: 'luxekh_sb_key'
  },
  
  CATEGORIES: {
    clothing: { kh: 'សម្លៀកបំពាក់', en: 'Clothing' },
    shoes: { kh: 'ស្បែកជើង', en: 'Shoes' },
    watches: { kh: 'នាឡិកា', en: 'Watches' }
  },
  
  ORDER_STATUS: {
    Pending: { kh: 'រង់ចាំ', class: 'bg-slate-200 text-slate-700' },
    Confirmed: { kh: 'បានបញ្ជាក់', class: 'bg-amber-100 text-amber-800' },
    Shipped: { kh: 'កំពុងដឹក', class: 'bg-sky-100 text-sky-700' },
    Delivered: { kh: 'ដល់ដៃអតិថិជន', class: 'bg-emerald-100 text-emerald-700' }
  }
};

// Initial seed data
const INITIAL_PRODUCTS = [
  {
    id: 101,
    name: "នាឡិកាដៃប្រណិត Royal Gold Chronograph",
    category: "watches",
    price: 145.00,
    old_price: 185.00,
    stock: 8,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80",
    description: "នាឡិកាដៃម៉ាកប្រណិត តួអ៊ីណុកមិនច្រេះ កញ្ចក់ Sapphire ធន់នឹងការឆ្កូត និងធន់នឹងទឹកជម្រៅ 50m។"
  },
  {
    id: 102,
    name: "អាវធំបុរសទាន់សម័យ Italian Slim Blazer",
    category: "clothing",
    price: 78.00,
    old_price: 95.00,
    stock: 14,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
    description: "អាវធំកាត់ដេរតាមស្តង់ដារអ៊ីតាលី សាច់ក្រណាត់ទន់ត្រជាក់ ស័ក្តិសមសម្រាប់កម្មវិធីផ្លូវការ និងការិយាល័យ។"
  },
  {
    id: 103,
    name: "ស្បែកជើងប៉ាតាកីឡា Air Pulse Runner Pro",
    category: "shoes",
    price: 65.00,
    old_price: 82.00,
    stock: 19,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    description: "ស្បែកជើងប៉ាតាទម្ងន់ស្រាល ទ្រនាប់បាតទន់កាត់បន្ថយការឈឺជើង មានខ្យល់ចេញចូលល្អឥតខ្ចោះ។"
  },
  {
    id: 104,
    name: "នាឡិកាដៃស្បែក Classic Minimalist Silver",
    category: "watches",
    price: 92.00,
    old_price: null,
    stock: 12,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80",
    description: "រចនាបទបែបសាមញ្ញតែថ្លៃថ្នូរ ខ្សែស្បែកសុទ្ធទន់ស្រួលពាក់ ស័ក្តិសមទាំងបុរស និងនារី។"
  },
  {
    id: 105,
    name: "អាវយឺតកប្បាសប្រេន Luxury Streetwear Tee",
    category: "clothing",
    price: 28.00,
    old_price: 35.00,
    stock: 25,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    description: "អាវយឺតសាច់កប្បាស 100% ក្រាស់ល្មម មិនយារ មិនបែកពណ៌ ពាក់ទៅត្រជាក់ស្រួលខ្លួន។"
  },
  {
    id: 106,
    name: "ស្បែកជើងប៉ាតាពណ៌ស Urban Court Leather",
    category: "shoes",
    price: 58.00,
    old_price: null,
    stock: 4,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    description: "ស្បែកជើងពណ៌សងាយស្រួលលេងស្ទីលជាមួយខោខូវប៊យ ឬខោជើងវែងគ្រប់ប្រភេទ។"
  },
  {
    id: 107,
    name: "នាឡិកាឆ្លាតវៃ Smart Watch Ultra Titanium",
    category: "watches",
    price: 119.00,
    old_price: 149.00,
    stock: 7,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80",
    description: "នាឡិកាឆ្លាតវៃអេក្រង់ AMOLED ច្បាស់ត្រជាក់ភ្នែក វាស់ចង្វាក់បេះដូង និងកាន់ថ្មបាន 10 ថ្ងៃ។"
  },
  {
    id: 108,
    name: "អាវក្រៅ Denim Jacket Vintage Wash",
    category: "clothing",
    price: 54.00,
    old_price: 68.00,
    stock: 11,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80",
    description: "អាវក្រៅខូវប៊យម៉ូដពេញនិយម សាច់ក្រណាត់ស្វិតមាំ ពាក់បានគ្រប់រដូវកាល។"
  }
];

const INITIAL_ORDERS = [
  {
    id: 1,
    order_code: "ORD-88241",
    customer_name: "ចាន់ តារា (Chan Dara)",
    customer_phone: "012 456 789",
    customer_address: "ផ្ទះលេខ 24, ផ្លូវ 310, បឹងកេងកង១, ភ្នំពេញ",
    payment_method: "ABA Pay",
    items: [{ id: 101, name: "នាឡិកាដៃប្រណិត Royal Gold Chronograph", qty: 1, price: 145.00 }],
    total: 145.00,
    status: "Delivered",
    created_at: new Date(Date.now() - 86400000).toISOString()
  }
];