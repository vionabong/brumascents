export type ProductCategory = 'calming' | 'fokus' | 'hampers';

export type MoodType = 'stres' | 'fokus' | 'tidur' | 'inspirasi';

export type VesselTone = 'obsidian' | 'mauve' | 'moss' | 'blush' | 'charcoal' | 'hampers';

export interface CandleVariant {
  id: string;
  label: string;
  weightGram: number;
  containerType: string;
  burnHours: number;
  burnRangeText: string;
  suitableFor: string;
  price: number;
  allowCustomLabel?: boolean;
}

export interface ProductPhoto {
  url: string;
  label: string;
}

export interface BrumaProduct {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  moodTags: MoodType[];
  intensity: 'Lembut' | 'Seimbang' | 'Dalam';
  basePrice: number;
  burnHours: number;
  recycledOilMl: number;
  vesselTone: VesselTone;
  imageUrl: string;
  litImageUrl?: string;
  gallery?: ProductPhoto[];
  stock: number;
  featuredTag?: string;
  description: string;
  notes: {
    top: string;
    heart: string;
    base: string;
  };
  variants: CandleVariant[];
  rating: number;
  reviewCount: number;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  productName: string;
  productCode: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  burnHours: number;
  recycledOilMl: number;
  vesselTone: VesselTone;
  imageUrl: string;
  quantity: number;
  customLabelText?: string;
}

export interface ReviewItem {
  id: string;
  productId: string;
  productName: string;
  author: string;
  city: string;
  rating: number;
  usageDuration: string;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export type PaymentMethod = 'qris' | 'va_bca' | 'va_mandiri' | 'ewallet_gopay' | 'cod';

export interface ShippingOption {
  id: string;
  name: string;
  eta: string;
  cost: number;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  shippingName: string;
  shippingCost: number;
  discountAmount: number;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Menunggu Pembayaran' | 'Lunas' | 'Bayar di Tempat (COD)';
  fulfillmentStage: 0 | 1 | 2 | 3; // 0: Diterima, 1: Penyaringan & Tuang, 2: Kemas Zero-Waste, 3: Dikirim
  items: CartItem[];
  totalAmount: number;
}

export interface ActiveCandleTracker {
  id: string;
  productId: string;
  productName: string;
  variantLabel: string;
  totalHours: number;
  burnedHours: number;
  vesselTone: VesselTone;
  startedAt: string;
  autoReplenishAgreed?: boolean;
}

export interface AfterSalesTicket {
  ticketId: string;
  type: 'Garansi Pecah / Sumbu' | 'Tanya Produk & Aroma' | 'Setor Minyak Jelantah';
  orderNumber?: string;
  customerName: string;
  whatsapp: string;
  details: string;
  createdAt: string;
  status: string;
}
