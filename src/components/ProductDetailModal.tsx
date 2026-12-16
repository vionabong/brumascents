import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, X } from 'lucide-react';
import { BrumaProduct, CandleVariant } from '../types/bruma';
import { formatRupiah } from '../data/brumaData';
import { CandleVesselArt } from './BrumaVisuals';

interface ProductDetailModalProps {
  product: BrumaProduct | null;
  onClose: () => void;
  onAddToCart: (
    product: BrumaProduct,
    variant: CandleVariant,
    quantity: number,
    customLabelText?: string
  ) => void;
  onBuyNow: (
    product: BrumaProduct,
    variant: CandleVariant,
    quantity: number,
    customLabelText?: string
  ) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [customLabel, setCustomLabel] = useState<string>('');
  const [activePhotoUrl, setActivePhotoUrl] = useState<string>('');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
      setCustomLabel('');
      setActivePhotoUrl(product.imageUrl);
    }
  }, [product]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const totalPrice = selectedVariant.price * quantity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141612]/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#141612]/20 bg-[#efece6] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="sticky top-4 float-right mr-4 mt-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f6f4ef] border border-[#141612]/15 text-[#141612] hover:bg-[#141612] hover:text-[#efece6] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Product Photo Gallery & Short Aroma Notes */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#141612]/12 bg-[#f6f4ef] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#141612]/12">
                <CandleVesselArt
                  imageUrl={activePhotoUrl || product.imageUrl}
                  tone={product.vesselTone}
                  title={product.name}
                  customLabel={selectedVariant.allowCustomLabel ? customLabel : undefined}
                />
              </div>

              {product.gallery && product.gallery.length > 1 && (
                <div
                  className={`grid gap-2 ${
                    product.gallery.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {product.gallery.map((photo) => {
                    const isCurrent = (activePhotoUrl || product.imageUrl) === photo.url;
                    return (
                      <button
                        key={photo.label}
                        type="button"
                        onClick={() => setActivePhotoUrl(photo.url)}
                        className={`flex flex-col items-center gap-1 rounded-lg border p-1 text-[10px] font-medium transition-colors cursor-pointer ${
                          isCurrent
                            ? 'border-[#141612] bg-[#141612] text-[#efece6]'
                            : 'border-[#141612]/15 bg-[#efece6] text-[#4e5347] hover:border-[#141612]'
                        }`}
                      >
                        <img
                          src={photo.url}
                          alt={`${product.name} - ${photo.label}`}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full rounded object-cover"
                        />
                        <span className="truncate w-full text-center">{photo.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-1.5 text-xs border-t border-[#141612]/10 pt-3">
              <p className="font-mono-stamp text-[11px] text-[#5b6936]">Komposisi Wangi</p>
              <p className="text-[#4e5347]">
                <strong className="text-[#141612]">Awal:</strong> {product.notes.top}
              </p>
              <p className="text-[#4e5347]">
                <strong className="text-[#141612]">Inti:</strong> {product.notes.heart}
              </p>
              <p className="text-[#4e5347]">
                <strong className="text-[#141612]">Akhir:</strong> {product.notes.base}
              </p>
            </div>
          </div>

          {/* Right: Essential Purchase Module */}
          <div className="md:col-span-7 p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div>
                <p className="font-mono-stamp text-xs text-[#5b6936]">
                  Intensitas {product.intensity} · {product.reviewCount} Ulasan
                </p>
                <h2 id="pdp-title" className="mt-1 text-2xl font-semibold text-[#141612]">
                  {product.name}
                </h2>
                <p className="text-sm text-[#4e5347]">{product.subtitle}</p>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="font-mono-stamp text-2xl font-bold text-[#141612] tabular-nums">
                  {formatRupiah(selectedVariant.price)}
                </span>
                <span className="text-xs text-[#4e5347] tabular-nums">
                  · Ketahanan {selectedVariant.burnRangeText}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#4e5347]">{product.description}</p>

              {/* Variant Selector with exact container, burn time, and price */}
              <div>
                <p className="text-xs font-semibold text-[#141612] mb-2">
                  Pilih Ukuran &amp; Wadah
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#141612] bg-[#141612] text-[#efece6]'
                            : 'border-[#141612]/20 bg-[#f6f4ef] text-[#141612] hover:border-[#141612]'
                        }`}
                      >
                        <div>
                          <p className="font-semibold">{variant.label}</p>
                          <p
                            className={`text-[11px] mt-0.5 ${
                              isSelected ? 'text-[#efece6]/75' : 'text-[#4e5347]'
                            }`}
                          >
                            {variant.containerType} · {variant.burnRangeText}
                          </p>
                        </div>
                        <span className="flex items-center gap-2 font-mono-stamp font-bold tabular-nums shrink-0">
                          {formatRupiah(variant.price)}
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-[#5b6936] font-medium">
                  {selectedVariant.suitableFor}
                </p>
              </div>

              {/* Optional Custom Label for Besar / Hampers */}
              {selectedVariant.allowCustomLabel && (
                <div>
                  <label
                    htmlFor="custom-label-input"
                    className="block text-xs font-semibold text-[#141612]"
                  >
                    Catatan Label Kustom (opsional, maks. 22 huruf)
                  </label>
                  <input
                    id="custom-label-input"
                    type="text"
                    maxLength={22}
                    value={customLabel}
                    onChange={(e) => setCustomLabel(e.target.value)}
                    placeholder="Contoh: Untuk Rania"
                    className="mt-1.5 w-full rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-3 py-2 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
                  />
                </div>
              )}

              {/* Concise Safety Line */}
              <div className="flex flex-wrap items-center gap-4 border-y border-[#141612]/10 py-2.5 text-xs text-[#4e5347]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#5b6936]" aria-hidden="true" />
                  <span>Jelantah bersih · Bebas bau sisa · Garansi pecah 7 hari</span>
                </span>
              </div>
            </div>

            {/* Quantity & Buy CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="inline-flex items-center justify-between rounded-lg border border-[#141612]/20 bg-[#f6f4ef] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="p-1.5 text-[#141612] hover:bg-[#141612]/10 rounded cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-mono-stamp text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Tambah jumlah"
                  className="p-1.5 text-[#141612] hover:bg-[#141612]/10 rounded cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(
                    product,
                    selectedVariant,
                    quantity,
                    selectedVariant.allowCustomLabel ? customLabel : undefined
                  );
                  onClose();
                }}
                className="flex-1 rounded-lg border border-[#141612] bg-transparent px-4 py-2.5 text-xs font-semibold text-[#141612] hover:bg-[#141612]/5 transition-colors whitespace-nowrap cursor-pointer"
              >
                + Keranjang ({formatRupiah(totalPrice)})
              </button>

              <button
                type="button"
                onClick={() => {
                  onBuyNow(
                    product,
                    selectedVariant,
                    quantity,
                    selectedVariant.allowCustomLabel ? customLabel : undefined
                  );
                  onClose();
                }}
                className="flex-1 rounded-lg bg-[#141612] px-4 py-2.5 text-xs font-semibold text-[#efece6] hover:bg-[#2f381a] transition-colors whitespace-nowrap cursor-pointer"
              >
                Beli Langsung
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
