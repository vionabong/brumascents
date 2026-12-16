import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { CartItem, OrderRecord, PaymentMethod } from '../types/bruma';
import { formatRupiah, PROMO_CODES, SHIPPING_OPTIONS } from '../data/brumaData';
import { CandleVesselArt } from './BrumaVisuals';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onPlaceOrder: (order: Omit<OrderRecord, 'orderNumber' | 'createdAt' | 'fulfillmentStage'>) => OrderRecord;
  onTrackOrderAfterCheckout: (orderNumber: string) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'payment_gateway' | 'receipt';

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onTrackOrderAfterCheckout,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<string>('');

  // Checkout customer fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [shippingId, setShippingId] = useState(SHIPPING_OPTIONS[0].id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [formError, setFormError] = useState('');

  // Receipt & Payment state
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const totalJelantahSaved = useMemo(
    () => items.reduce((sum, item) => sum + item.recycledOilMl * item.quantity, 0),
    [items]
  );

  const selectedShipping =
    SHIPPING_OPTIONS.find((s) => s.id === shippingId) ?? SHIPPING_OPTIONS[0];

  // Free regular shipping above Rp 100.000
  const baseShippingCost =
    subtotal >= 100000 && selectedShipping.id === 'reguler' ? 0 : selectedShipping.cost;

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    const promo = PROMO_CODES[appliedPromo];
    if (!promo) return 0;
    if (promo.type === 'percent') {
      return Math.round(subtotal * promo.value);
    }
    return Math.min(baseShippingCost, promo.value);
  }, [appliedPromo, subtotal, baseShippingCost]);

  const grandTotal = Math.max(0, subtotal + baseShippingCost - discountAmount);

  if (!isOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoMessage(`Kode ${code} aktif: ${PROMO_CODES[code].label}`);
    } else {
      setAppliedPromo(null);
      setPromoMessage('Kode tidak dikenali. Coba KABUT10 atau ZEROWASTE.');
    }
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim() || !city.trim() || !postalCode.trim()) {
      setFormError('Mohon lengkapi nama, nomor WhatsApp, alamat lengkap, kota, dan kode pos.');
      return;
    }
    setFormError('');

    if (paymentMethod === 'cod') {
      const order = onPlaceOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim() || 'pelanggan@bruma.id',
        address: address.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        shippingName: selectedShipping.name,
        shippingCost: baseShippingCost,
        discountAmount,
        promoCode: appliedPromo ?? undefined,
        paymentMethod,
        paymentStatus: 'Bayar di Tempat (COD)',
        items,
        totalAmount: grandTotal,
      });
      setCompletedOrder(order);
      setStep('receipt');
    } else {
      setStep('payment_gateway');
    }
  };

  const handleConfirmElectronicPayment = () => {
    const order = onPlaceOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || 'pelanggan@bruma.id',
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      shippingName: selectedShipping.name,
      shippingCost: baseShippingCost,
      discountAmount,
      promoCode: appliedPromo ?? undefined,
      paymentMethod,
      paymentStatus: 'Lunas',
      items,
      totalAmount: grandTotal,
    });
    setCompletedOrder(order);
    setStep('receipt');
  };

  const copyValue = (label: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(label);
    window.setTimeout(() => setCopiedText(null), 2000);
  };

  const resetAndClose = () => {
    setStep('cart');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141612]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang dan Pembayaran Bruma"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-[#efece6] border-l border-[#141612]/18 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#141612]/12 px-6 py-4 bg-[#f6f4ef]">
          <div className="flex items-center gap-3">
            {(step === 'checkout' || step === 'payment_gateway') && (
              <button
                type="button"
                onClick={() => setStep(step === 'payment_gateway' ? 'checkout' : 'cart')}
                aria-label="Kembali"
                className="rounded-md p-1.5 text-[#141612] hover:bg-[#141612]/10 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <h2 className="text-base font-semibold text-[#141612]">
                {step === 'cart' && `Keranjang Belanja (${items.reduce((s, i) => s + i.quantity, 0)})`}
                {step === 'checkout' && 'Pengiriman & Metode Bayar'}
                {step === 'payment_gateway' && 'Selesaikan Pembayaran'}
                {step === 'receipt' && 'Pesanan Dikonfirmasi'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup keranjang"
            className="rounded-full p-2 text-[#141612] hover:bg-[#141612]/10 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* STEP 1: CART */}
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <p className="font-script text-4xl text-[#141612]">Keranjang Masih Kosong</p>
                  <p className="text-sm text-[#4e5347] max-w-xs mx-auto">
                    Pilih varian lilin Bruma favorit Anda—mulai Rp 35.000.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-[#141612] px-5 py-2.5 text-xs font-medium text-[#efece6] cursor-pointer"
                  >
                    Lihat Koleksi Lilin
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Eco Impact Notice */}
                  <div className="rounded-lg border border-[#5b6936]/30 bg-[#5b6936]/10 px-4 py-3 text-xs text-[#141612]">
                    Daur ulang{' '}
                    <strong className="font-mono-stamp tabular-nums">
                      {totalJelantahSaved.toLocaleString('id-ID')} ml
                    </strong>{' '}
                    jelantah.{' '}
                    {subtotal >= 100000
                      ? 'Gratis Ongkir Reguler aktif!'
                      : `Tambah ${formatRupiah(100000 - subtotal)} lagi untuk gratis ongkir.`}
                  </div>

                  {/* Itemized Cart List */}
                  <ul className="divide-y divide-[#141612]/10">
                    {items.map((item) => (
                      <li key={item.cartKey} className="py-4 flex gap-4">
                        <div className="h-20 w-20 shrink-0 rounded-lg overflow-hidden border border-[#141612]/12">
                          <CandleVesselArt
                            imageUrl={item.imageUrl}
                            tone={item.vesselTone}
                            title={item.productName}
                            customLabel={item.customLabelText}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold text-[#141612] truncate">
                                {item.productName}
                              </h3>
                              <p className="text-xs text-[#4e5347]">{item.variantLabel}</p>
                              {item.customLabelText && (
                                <p className="mt-0.5 font-mono-stamp text-[11px] text-[#5b6936]">
                                  Label: &ldquo;{item.customLabelText}&rdquo;
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartKey)}
                              aria-label={`Hapus ${item.productName}`}
                              className="p-1 text-[#4e5347] hover:text-[#141612] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-md border border-[#141612]/18 bg-[#f6f4ef]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartKey, -1)}
                                aria-label="Kurangi jumlah"
                                className="p-1.5 text-[#141612] hover:bg-[#141612]/5 cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono-stamp text-xs tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartKey, 1)}
                                aria-label="Tambah jumlah"
                                className="p-1.5 text-[#141612] hover:bg-[#141612]/5 cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-mono-stamp text-sm font-semibold text-[#141612] tabular-nums">
                              {formatRupiah(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code */}
                  <form onSubmit={handleApplyPromo} className="pt-2">
                    <label htmlFor="promo-code" className="block text-xs font-medium text-[#4e5347]">
                      Kode Promo (coba <span className="font-mono-stamp">KABUT10</span> atau{' '}
                      <span className="font-mono-stamp">ZEROWASTE</span>)
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="promo-code"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Masukkan kode promo"
                        className="flex-1 rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2 text-xs uppercase text-[#141612] focus:border-[#141612] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-[#141612] px-4 py-2 text-xs font-semibold text-[#141612] hover:bg-[#141612] hover:text-[#efece6] transition-colors cursor-pointer"
                      >
                        Pakai
                      </button>
                    </div>
                    {promoMessage && (
                      <p className="mt-1.5 text-xs text-[#5b6936] font-medium">{promoMessage}</p>
                    )}
                  </form>
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM & PAYMENT SELECTION */}
          {step === 'checkout' && (
            <form id="bruma-checkout-form" onSubmit={handleProceedToPayment} className="space-y-5">
              <div className="space-y-3">
                <p className="font-mono-stamp text-xs text-[#5b6936]">1. Data Penerima</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Lengkap *"
                    aria-label="Nama Lengkap"
                    className="rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2.5 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="No. WhatsApp *"
                    aria-label="Nomor WhatsApp"
                    className="rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2.5 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
                  />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email (untuk bukti transaksi)"
                  aria-label="Email"
                  className="w-full rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2.5 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
                />
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Alamat Lengkap (Jalan, Nomor Rumah, Patokan) *"
                  aria-label="Alamat Lengkap"
                  className="w-full rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2.5 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Kota / Kabupaten *"
                    aria-label="Kota"
                    className="rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2.5 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Kode Pos *"
                    aria-label="Kode Pos"
                    className="rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2.5 text-sm font-mono-stamp text-[#141612] focus:border-[#141612] focus:outline-none"
                  />
                </div>
              </div>

              {/* Shipping Method */}
              <div className="space-y-2.5 pt-2 border-t border-[#141612]/10">
                <p className="font-mono-stamp text-xs text-[#5b6936]">2. Pengiriman Eco-Pack</p>
                {SHIPPING_OPTIONS.map((opt) => {
                  const cost = subtotal >= 100000 && opt.id === 'reguler' ? 0 : opt.cost;
                  const active = shippingId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between rounded-lg border p-3 text-xs cursor-pointer transition-colors ${
                        active
                          ? 'border-[#141612] bg-[#f6f4ef]'
                          : 'border-[#141612]/15 bg-[#f6f4ef]/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="shipping"
                          checked={active}
                          onChange={() => setShippingId(opt.id)}
                          className="accent-[#141612]"
                        />
                        <div>
                          <p className="font-semibold text-[#141612]">{opt.name}</p>
                          <p className="text-[#4e5347]">{opt.eta}</p>
                        </div>
                      </div>
                      <span className="font-mono-stamp font-semibold text-[#141612] tabular-nums">
                        {cost === 0 ? 'Gratis' : formatRupiah(cost)}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Payment Method */}
              <div className="space-y-2.5 pt-2 border-t border-[#141612]/10">
                <p className="font-mono-stamp text-xs text-[#5b6936]">3. Sistem Pembayaran</p>
                {(
                  [
                    { id: 'qris', label: 'QRIS Instan (Semua E-Wallet & M-Banking)', icon: QrCode },
                    { id: 'va_bca', label: 'Virtual Account BCA', icon: CreditCard },
                    { id: 'va_mandiri', label: 'Virtual Account Mandiri', icon: CreditCard },
                    { id: 'ewallet_gopay', label: 'GoPay / OVO / ShopeePay', icon: Wallet },
                    { id: 'cod', label: 'Bayar di Tempat (COD)', icon: Truck },
                  ] as const
                ).map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <label
                      key={method.id}
                      className={`flex items-center justify-between rounded-lg border p-3 text-xs cursor-pointer transition-colors ${
                        active
                          ? 'border-[#141612] bg-[#141612] text-[#efece6]'
                          : 'border-[#141612]/15 bg-[#f6f4ef] text-[#141612]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="payment"
                          checked={active}
                          onChange={() => setPaymentMethod(method.id)}
                          className="accent-[#e7c2bb]"
                        />
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="font-medium">{method.label}</span>
                      </div>
                    </label>
                  );
                })}

                {paymentMethod === 'cod' && (
                  <div className="rounded-lg border border-[#141612]/15 bg-[#f6f4ef] p-3 text-xs text-[#4e5347]">
                    COD tersedia untuk total tagihan hingga Rp 1.500.000. Pastikan nomor WhatsApp
                    aktif untuk verifikasi kurir sebelum pengantaran.
                  </div>
                )}
              </div>

              {formError && (
                <p className="rounded-lg border border-red-800/30 bg-red-900/10 p-3 text-xs text-red-900">
                  {formError}
                </p>
              )}
            </form>
          )}

          {/* STEP 3: ELECTRONIC PAYMENT GATEWAY */}
          {step === 'payment_gateway' && (
            <div className="space-y-6 py-2">
              <div className="rounded-xl border border-[#141612]/15 bg-[#f6f4ef] p-5 text-center space-y-3">
                <p className="font-mono-stamp text-xs text-[#5b6936]">Total Tagihan</p>
                <p className="font-mono-stamp text-3xl font-bold text-[#141612] tabular-nums">
                  {formatRupiah(grandTotal)}
                </p>
                <p className="text-xs text-[#4e5347]">
                  Atas nama <strong>{customerName}</strong> · {city} ({postalCode})
                </p>
              </div>

              {paymentMethod === 'qris' && (
                <div className="rounded-xl border border-[#141612]/15 bg-[#f6f4ef] p-6 text-center space-y-4">
                  <p className="text-sm font-semibold text-[#141612]">
                    Pindai QRIS Bruma Studio
                  </p>
                  {/* Crisp deterministic vector QR matrix */}
                  <div className="mx-auto w-44 h-44 rounded-xl bg-white p-3 border border-[#141612]/15 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Kode QRIS Bruma">
                      <rect x="4" y="4" width="24" height="24" fill="none" stroke="#141612" strokeWidth="4" />
                      <rect x="11" y="11" width="10" height="10" fill="#141612" />
                      <rect x="72" y="4" width="24" height="24" fill="none" stroke="#141612" strokeWidth="4" />
                      <rect x="79" y="11" width="10" height="10" fill="#141612" />
                      <rect x="4" y="72" width="24" height="24" fill="none" stroke="#141612" strokeWidth="4" />
                      <rect x="11" y="79" width="10" height="10" fill="#141612" />
                      <path
                        d="M36 8h8v8h-8zm16 0h12v6H52zm-16 14h6v10h-6zm14 4h14v6H50zm-14 14h10v8H36zm18 0h12v12H54zm18 0h10v8H72zm-36 16h12v12H36zm20 2h8v8h-8zm16-2h14v10H72zm-36 20h10v14H36zm16 4h12v10H52zm18-2h10v12H70zm16 4h10v10H86zM8 38h16v8H8zm0 16h10v10H8zm14-6h8v14h-8z"
                        fill="#141612"
                      />
                    </svg>
                  </div>
                  <p className="text-xs text-[#4e5347]">
                    Mendukung BCA Mobile, Mandiri Livin, GoPay, OVO, DANA, dan ShopeePay.
                  </p>
                </div>
              )}

              {(paymentMethod === 'va_bca' || paymentMethod === 'va_mandiri') && (
                <div className="rounded-xl border border-[#141612]/15 bg-[#f6f4ef] p-6 space-y-4">
                  <p className="text-sm font-semibold text-[#141612]">
                    {paymentMethod === 'va_bca' ? 'BCA Virtual Account' : 'Mandiri Virtual Account'}
                  </p>
                  <div className="flex items-center justify-between rounded-lg border border-[#141612]/15 bg-[#efece6] px-4 py-3">
                    <span className="font-mono-stamp text-base font-bold text-[#141612] tabular-nums">
                      {paymentMethod === 'va_bca' ? '3901081288450012' : '8890808128845001'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyValue(
                          'va',
                          paymentMethod === 'va_bca' ? '3901081288450012' : '8890808128845001'
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#5b6936] cursor-pointer"
                    >
                      {copiedText === 'va' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedText === 'va' ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-[#4e5347]">
                    Transfer sesuai nominal tepat hingga digit terakhir. Verifikasi otomatis dalam
                    hitungan detik.
                  </p>
                </div>
              )}

              {paymentMethod === 'ewallet_gopay' && (
                <div className="rounded-xl border border-[#141612]/15 bg-[#f6f4ef] p-6 space-y-3">
                  <p className="text-sm font-semibold text-[#141612]">
                    Pembayaran E-Wallet (GoPay / OVO / DANA)
                  </p>
                  <p className="text-xs text-[#4e5347]">
                    Konfirmasi permintaan pembayaran ke nomor <strong>{phone}</strong> sebesar{' '}
                    <strong className="font-mono-stamp">{formatRupiah(grandTotal)}</strong>, lalu
                    tekan tombol konfirmasi di bawah.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmElectronicPayment}
                className="w-full rounded-lg bg-[#141612] px-4 py-3.5 text-sm font-semibold text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
              >
                Konfirmasi Pembayaran Sudah Selesai
              </button>
            </div>
          )}

          {/* STEP 4: RECEIPT & ORDER CONFIRMATION */}
          {step === 'receipt' && completedOrder && (
            <div className="space-y-5 py-2">
              <div className="rounded-xl border border-[#5b6936]/35 bg-[#f6f4ef] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#5b6936]">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-mono-stamp text-xs font-bold">
                    {completedOrder.paymentStatus}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-[#141612]">
                  Terima kasih, {completedOrder.customerName}!
                </h3>
                <p className="text-xs text-[#4e5347] leading-relaxed">
                  Pesanan Anda telah masuk ke antrean studio Bruma dan otomatis ditambahkan ke
                  Pelacak Masa Bakar untuk kemudahan isi ulang nanti.
                </p>

                <div className="flex items-center justify-between rounded-lg bg-[#efece6] px-3.5 py-2.5 border border-[#141612]/12">
                  <div>
                    <p className="text-[11px] text-[#4e5347]">Nomor Pesanan</p>
                    <p className="font-mono-stamp text-sm font-bold text-[#141612]">
                      {completedOrder.orderNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue('order', completedOrder.orderNumber)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#141612] cursor-pointer"
                  >
                    {copiedText === 'order' ? (
                      <Check className="h-3.5 w-3.5 text-[#5b6936]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedText === 'order' ? 'Disalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#141612]/12 bg-[#f6f4ef] p-5 space-y-3 text-xs">
                <p className="font-semibold text-[#141612]">Ringkasan Struk Digital</p>
                <div className="space-y-2 border-y border-[#141612]/10 py-3">
                  {completedOrder.items.map((item) => (
                    <div key={item.cartKey} className="flex justify-between gap-4">
                      <span className="text-[#4e5347]">
                        {item.productName} ({item.quantity}x)
                      </span>
                      <span className="font-mono-stamp text-[#141612] tabular-nums">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4">
                    <span className="text-[#4e5347]">{completedOrder.shippingName}</span>
                    <span className="font-mono-stamp text-[#141612] tabular-nums">
                      {completedOrder.shippingCost === 0
                        ? 'Gratis'
                        : formatRupiah(completedOrder.shippingCost)}
                    </span>
                  </div>
                  {completedOrder.discountAmount > 0 && (
                    <div className="flex justify-between gap-4 text-[#5b6936]">
                      <span>Diskon ({completedOrder.promoCode})</span>
                      <span className="font-mono-stamp tabular-nums">
                        -{formatRupiah(completedOrder.discountAmount)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#141612]">
                  <span>Total Dibayar</span>
                  <span className="font-mono-stamp tabular-nums">
                    {formatRupiah(completedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onTrackOrderAfterCheckout(completedOrder.orderNumber);
                    resetAndClose();
                  }}
                  className="w-full rounded-lg bg-[#141612] px-4 py-3 text-xs font-semibold text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
                >
                  Lacak Status Pesanan &amp; Layanan Purna Jual
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full rounded-lg border border-[#141612]/25 px-4 py-2.5 text-xs font-medium text-[#141612] cursor-pointer"
                >
                  Kembali Berbelanja
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Totals for Cart & Checkout steps */}
        {(step === 'cart' || step === 'checkout') && items.length > 0 && (
          <div className="border-t border-[#141612]/12 bg-[#f6f4ef] px-6 py-4 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#4e5347]">
                <span>Subtotal Produk</span>
                <span className="font-mono-stamp tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              {step === 'checkout' && (
                <div className="flex justify-between text-[#4e5347]">
                  <span>Ongkos Kirim ({selectedShipping.name})</span>
                  <span className="font-mono-stamp tabular-nums">
                    {baseShippingCost === 0 ? 'Gratis' : formatRupiah(baseShippingCost)}
                  </span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#5b6936]">
                  <span>Potongan Promo</span>
                  <span className="font-mono-stamp tabular-nums">
                    -{formatRupiah(discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 border-t border-[#141612]/10 text-sm font-semibold text-[#141612]">
                <span>Total</span>
                <span className="font-mono-stamp tabular-nums">
                  {formatRupiah(step === 'cart' ? Math.max(0, subtotal - discountAmount) : grandTotal)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-lg bg-[#141612] px-4 py-3 text-xs font-semibold text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
              >
                Lanjut ke Pengiriman &amp; Pembayaran
              </button>
            ) : (
              <button
                type="submit"
                form="bruma-checkout-form"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#141612] px-4 py-3 text-xs font-semibold text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {paymentMethod === 'cod'
                    ? 'Buat Pesanan COD Sekarang'
                    : `Bayar ${formatRupiah(grandTotal)}`}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
