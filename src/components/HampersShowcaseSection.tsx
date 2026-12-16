import React, { useState } from 'react';
import { Check, Gift } from 'lucide-react';
import { BrumaProduct, CandleVariant } from '../types/bruma';
import { formatRupiah } from '../data/brumaData';
import { CandleVesselArt } from './BrumaVisuals';

interface HampersShowcaseSectionProps {
  hampersProduct: BrumaProduct;
  onAddHampers: (
    product: BrumaProduct,
    variant: CandleVariant,
    quantity: number,
    cardNote?: string
  ) => void;
  onBuyHampersNow: (
    product: BrumaProduct,
    variant: CandleVariant,
    quantity: number,
    cardNote?: string
  ) => void;
}

export const HampersShowcaseSection: React.FC<HampersShowcaseSectionProps> = ({
  hampersProduct,
  onAddHampers,
  onBuyHampersNow,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    hampersProduct.variants[0].id
  );
  const [cardMessage, setCardMessage] = useState<string>('');

  const selectedVariant =
    hampersProduct.variants.find((v) => v.id === selectedVariantId) ?? hampersProduct.variants[0];

  const withCard = selectedVariant.id === 'hampers-with-card';

  return (
    <section id="hampers" className="mx-auto max-w-[1200px] px-6 pt-4 pb-14">
      <div className="rounded-2xl border border-[#141612]/15 bg-[#f6f4ef] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Aesthetic Floral Hampers Photo */}
        <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-[400px] bg-[#e5e1d9]">
          <CandleVesselArt
            imageUrl={hampersProduct.imageUrl}
            tone={hampersProduct.vesselTone}
            title={hampersProduct.name}
            customLabel={withCard && cardMessage.trim() ? `Kartu: ${cardMessage.trim()}` : undefined}
            className="w-full h-full"
          />
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded bg-[#efece6]/95 px-3 py-1.5 font-mono-stamp text-[11px] font-semibold text-[#141612] border border-[#141612]/12">
            <Gift className="h-3.5 w-3.5 text-[#5b6936]" aria-hidden="true" />
            <span>Hampers</span>
          </span>
        </div>

        {/* Right: Concise Configurator */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141612]">
                  {hampersProduct.name}
                </h2>
                <span className="font-mono-stamp text-2xl font-bold text-[#141612] tabular-nums">
                  {formatRupiah(selectedVariant.price)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#4e5347]">
                {hampersProduct.description}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#141612] mb-2">Kartu Ucapan</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hampersProduct.variants.map((variant) => {
                  const active = variant.id === selectedVariant.id;
                  const isCard = variant.id === 'hampers-with-card';
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-3 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[#141612] bg-[#141612] text-[#efece6]'
                          : 'border-[#141612]/20 bg-[#efece6] text-[#141612] hover:border-[#141612]'
                      }`}
                    >
                      <div>
                        <span className="font-medium block">
                          {isCard ? 'Pakai Kartu Ucapan' : 'Tanpa Kartu Ucapan'}
                        </span>
                        <span
                          className={`font-mono-stamp text-[11px] tabular-nums ${
                            active ? 'text-[#e7c2bb]' : 'text-[#5b6936]'
                          }`}
                        >
                          {isCard ? '+ Rp 5.000' : 'Rp 80.000'}
                        </span>
                      </div>
                      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {withCard && (
              <div>
                <label
                  htmlFor="hampers-card-message"
                  className="block text-xs font-semibold text-[#141612]"
                >
                  Isi Pesan Kartu (opsional)
                </label>
                <textarea
                  id="hampers-card-message"
                  rows={2}
                  maxLength={120}
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  placeholder="Contoh: Selamat wisuda! Semoga selalu tenang."
                  className="mt-1.5 w-full rounded-lg border border-[#141612]/20 bg-[#efece6] px-3.5 py-2 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() =>
                onAddHampers(
                  hampersProduct,
                  selectedVariant,
                  1,
                  withCard ? cardMessage.trim() || 'Pakai Kartu Ucapan' : undefined
                )
              }
              className="flex-1 rounded-lg border border-[#141612] px-4 py-3 text-xs font-semibold text-[#141612] hover:bg-[#141612]/5 transition-colors cursor-pointer"
            >
              + Keranjang
            </button>
            <button
              type="button"
              onClick={() =>
                onBuyHampersNow(
                  hampersProduct,
                  selectedVariant,
                  1,
                  withCard ? cardMessage.trim() || 'Pakai Kartu Ucapan' : undefined
                )
              }
              className="flex-1 rounded-lg bg-[#141612] px-4 py-3 text-xs font-semibold text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
            >
              Pesan Hampers ({formatRupiah(selectedVariant.price)})
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
