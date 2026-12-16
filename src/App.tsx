import React, { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  ActiveCandleTracker,
  AfterSalesTicket,
  BrumaProduct,
  CandleVariant,
  CartItem,
  OrderRecord,
  ReviewItem,
} from './types/bruma';
import {
  BRUMA_PRODUCTS,
  HAMPERS_PRODUCT,
  INITIAL_REVIEWS,
  SINGLE_CANDLE_PRODUCTS,
} from './data/brumaData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCatalog } from './components/ProductCatalog';
import { HampersShowcaseSection } from './components/HampersShowcaseSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { RitualAssistantSection } from './components/RitualAssistantSection';
import { ReviewsSection } from './components/ReviewsSection';
import { AfterSalesSection } from './components/AfterSalesSection';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { BrumaInkLogo, VintageAsterisk } from './components/BrumaVisuals';

const STORAGE_KEYS = {
  cart: 'bruma_cart_v4',
  orders: 'bruma_orders_v5',
  reviews: 'bruma_reviews_v4',
  trackers: 'bruma_trackers_v4',
  tickets: 'bruma_tickets_v4',
};

const DEFAULT_SAMPLE_ORDER: OrderRecord = {
  orderNumber: 'BRM-2026-1042',
  createdAt: '2026-12-13',
  customerName: 'Nadia Kusuma',
  phone: '081299004411',
  email: 'nadia@contoh.id',
  address: 'Jl. Cipete Raya No. 12',
  city: 'Jakarta Selatan',
  postalCode: '12410',
  shippingName: 'Kurir Reguler Eco-Pack',
  shippingCost: 12000,
  discountAmount: 0,
  paymentMethod: 'qris',
  paymentStatus: 'Lunas',
  fulfillmentStage: 2,
  items: [
    {
      cartKey: 'bruma-01-kabut-hutan__reguler-80',
      productId: 'bruma-01-kabut-hutan',
      productName: 'Kabut Hutan',
      productCode: 'BRM-02',
      variantId: 'reguler-80',
      variantLabel: 'Reguler / Daily · 80 gr',
      unitPrice: 42000,
      burnHours: 16,
      recycledOilMl: 100,
      vesselTone: 'obsidian',
      imageUrl: '/src/assets/images/candle_kabut_hutan_v4.jpg',
      quantity: 1,
    },
  ],
  totalAmount: 54000,
};

const DEFAULT_TRACKERS: ActiveCandleTracker[] = [
  {
    id: 'trk-sample-1',
    productId: 'bruma-01-kabut-hutan',
    productName: 'Kabut Hutan',
    variantLabel: 'Reguler / Daily · 80 gr',
    totalHours: 16,
    burnedHours: 14,
    vesselTone: 'obsidian',
    startedAt: '01 Des 2026',
  },
  {
    id: 'trk-sample-2',
    productId: 'bruma-02-senja-hortensia',
    productName: 'Senja Hortensia',
    variantLabel: 'Mini / Travel Size · 60 gr',
    totalHours: 12,
    burnedHours: 4,
    vesselTone: 'mauve',
    startedAt: '10 Des 2026',
  },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.orders, [DEFAULT_SAMPLE_ORDER])
  );
  const [reviews, setReviews] = useState<ReviewItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [trackers, setTrackers] = useState<ActiveCandleTracker[]>(() =>
    loadFromStorage(STORAGE_KEYS.trackers, DEFAULT_TRACKERS)
  );
  const [tickets, setTickets] = useState<AfterSalesTicket[]>(() =>
    loadFromStorage(STORAGE_KEYS.tickets, [])
  );

  const [selectedProduct, setSelectedProduct] = useState<BrumaProduct | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeOrderLookup, setActiveOrderLookup] = useState('BRM-2026-1042');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.trackers, JSON.stringify(trackers));
  }, [trackers]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(tickets));
  }, [tickets]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const addItemToCart = (
    product: BrumaProduct,
    variant: CandleVariant,
    quantity: number,
    customLabelText?: string
  ) => {
    const cleanLabel = customLabelText?.trim() || undefined;
    const cartKey = `${product.id}__${variant.id}__${cleanLabel ?? 'plain'}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          productName: product.name,
          productCode: product.code,
          variantId: variant.id,
          variantLabel: variant.label,
          unitPrice: variant.price,
          burnHours: variant.burnHours,
          recycledOilMl: product.recycledOilMl,
          vesselTone: product.vesselTone,
          imageUrl: product.imageUrl,
          quantity,
          customLabelText: cleanLabel,
        },
      ];
    });
    showToast(`${product.name} ditambahkan ke keranjang.`);
  };

  const handleQuickAdd = (product: BrumaProduct) => {
    addItemToCart(product, product.variants[0], 1);
  };

  const handleBuyNow = (
    product: BrumaProduct,
    variant: CandleVariant,
    quantity: number,
    customLabelText?: string
  ) => {
    addItemToCart(product, variant, quantity, customLabelText);
    setIsCartOpen(true);
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handlePlaceOrder = (
    orderInput: Omit<OrderRecord, 'orderNumber' | 'createdAt' | 'fulfillmentStage'>
  ): OrderRecord => {
    const randomNum = Math.floor(1100 + Math.random() * 8800);
    const newOrder: OrderRecord = {
      ...orderInput,
      orderNumber: `BRM-2026-${randomNum}`,
      createdAt: new Date().toISOString().slice(0, 10),
      fulfillmentStage: orderInput.paymentStatus === 'Lunas' ? 1 : 0,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderLookup(newOrder.orderNumber);

    // Automatically register purchased candles into Burn Tracker
    const newTrackers: ActiveCandleTracker[] = orderInput.items.map((item, idx) => ({
      id: `trk-${Date.now()}-${idx}`,
      productId: item.productId,
      productName: item.productName,
      variantLabel: item.variantLabel,
      totalHours: item.burnHours,
      burnedHours: 0,
      vesselTone: item.vesselTone,
      startedAt: 'Baru dibeli',
    }));
    setTrackers((prev) => [...newTrackers, ...prev]);
    setCart([]);
    return newOrder;
  };

  const handleAddBurnHours = (trackerId: string, hours: number) => {
    setTrackers((prev) =>
      prev.map((t) =>
        t.id === trackerId
          ? { ...t, burnedHours: Math.min(t.totalHours, t.burnedHours + hours) }
          : t
      )
    );
  };

  const handleAddTrackerCandle = (product: BrumaProduct) => {
    const newTracker: ActiveCandleTracker = {
      id: `trk-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      variantLabel: product.variants[0].label,
      totalHours: product.variants[0].burnHours,
      burnedHours: 0,
      vesselTone: product.vesselTone,
      startedAt: 'Hari ini',
    };
    setTrackers((prev) => [newTracker, ...prev]);
    showToast(`Pelacak bakar untuk ${product.name} diaktifkan.`);
  };

  const handleOneClickReplenish = (productId: string) => {
    const product = BRUMA_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    addItemToCart(product, product.variants[0], 1);
    setIsCartOpen(true);
  };

  const handleAddReview = (input: Omit<ReviewItem, 'id' | 'createdAt' | 'verified'>) => {
    const newReview: ReviewItem = {
      ...input,
      id: `rev-${Date.now()}`,
      verified: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const handleSubmitTicket = (
    ticketInput: Omit<AfterSalesTicket, 'ticketId' | 'createdAt' | 'status'>
  ): AfterSalesTicket => {
    const newTicket: AfterSalesTicket = {
      ...ticketInput,
      ticketId: `CLM-${Math.floor(1000 + Math.random() * 8999)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Dalam Antrean Studio',
    };
    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const handleSubmitJelantah = (liters: number, city: string, whatsapp: string) => {
    handleSubmitTicket({
      type: 'Setor Minyak Jelantah',
      customerName: `Penyetor (${city})`,
      whatsapp,
      details: `Permintaan setor ${liters} liter minyak jelantah di ${city}.`,
    });
    showToast(`Jadwal setor ${liters}L jelantah berhasil tercatat.`);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#efece6] text-[#141612]">
      <Header cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1">
        <HeroSection onJumpToRitual={() => scrollToSection('ritual')} />

        <ProductCatalog
          products={SINGLE_CANDLE_PRODUCTS}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onQuickAdd={handleQuickAdd}
        />

        <HampersShowcaseSection
          hampersProduct={HAMPERS_PRODUCT}
          onAddHampers={addItemToCart}
          onBuyHampersNow={handleBuyNow}
        />

        <RitualAssistantSection
          products={BRUMA_PRODUCTS}
          trackers={trackers}
          onAddBurnHours={handleAddBurnHours}
          onAddTrackerCandle={handleAddTrackerCandle}
          onOneClickReplenish={handleOneClickReplenish}
          onQuickAddProduct={handleQuickAdd}
          onSubmitJelantah={handleSubmitJelantah}
        />

        <ReviewsSection
          products={BRUMA_PRODUCTS}
          reviews={reviews}
          onAddReview={handleAddReview}
        />

        <AfterSalesSection
          orders={orders}
          activeOrderLookup={activeOrderLookup}
          onSetOrderLookup={setActiveOrderLookup}
          tickets={tickets}
          onSubmitTicket={handleSubmitTicket}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#141612]/12 bg-[#e5e1d9] py-10 px-6">
        <div className="mx-auto max-w-[1200px] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <BrumaInkLogo className="h-9 w-9 text-[#141612]" />
            <div>
              <p className="font-script text-2xl leading-none text-[#141612]">Bruma</p>
              <p className="mt-1 text-xs text-[#4e5347]">
                Lilin Aromaterapi Daur Ulang Minyak Jelantah · Zero-Waste Circular Craft
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#4e5347]">
            <a href="#koleksi" className="hover:text-[#141612] hover:underline">
              Koleksi
            </a>
            <a href="#ritual" className="hover:text-[#141612] hover:underline">
              Pelacak Bakar
            </a>
            <a href="#ulasan" className="hover:text-[#141612] hover:underline">
              Ulasan
            </a>
            <a href="#after-sales" className="hover:text-[#141612] hover:underline">
              Garansi &amp; Kontak
            </a>
            <span className="inline-flex items-center gap-1.5 font-mono-stamp text-[11px]">
              <VintageAsterisk className="h-3 w-3 text-[#141612]" />
              <span>© 2026 Bruma Studio</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addItemToCart}
        onBuyNow={handleBuyNow}
      />

      {/* Cart & Payment Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onTrackOrderAfterCheckout={(orderNumber) => {
          setActiveOrderLookup(orderNumber);
          scrollToSection('after-sales');
        }}
      />

      {/* Non-intrusive Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border border-[#141612]/20 bg-[#141612] px-4 py-3 text-xs font-medium text-[#efece6] shadow-lg"
        >
          <Check className="h-4 w-4 text-[#e7c2bb]" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
