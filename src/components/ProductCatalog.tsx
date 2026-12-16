import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Star } from 'lucide-react';
import { BrumaProduct, ProductCategory } from '../types/bruma';
import { formatRupiah } from '../data/brumaData';
import { CandleVesselArt } from './BrumaVisuals';

interface ProductCatalogProps {
  products: BrumaProduct[];
  onSelectProduct: (product: BrumaProduct) => void;
  onQuickAdd: (product: BrumaProduct) => void;
}

type CategoryFilter = 'all' | Exclude<ProductCategory, 'hampers'>;
type SortOption = 'popular' | 'price_asc' | 'burn_desc';

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = category === 'all' || p.category === category;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sortBy === 'burn_desc') {
      return [...list].sort((a, b) => b.burnHours - a.burnHours);
    }
    return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
  }, [products, category, searchQuery, sortBy]);

  return (
    <section id="koleksi" className="mx-auto max-w-[1200px] px-6 pt-12 pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#141612]/12">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141612]">
            Pilih Varian Aroma
          </h2>
          <p className="mt-1 text-sm text-[#4e5347]">
            Klik &apos;Detail&apos; pada produk untuk memilih varian ukuran dan wadah.
          </p>
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4e5347]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari aroma..."
              aria-label="Cari aroma lilin Bruma"
              className="w-48 rounded-lg border border-[#141612]/18 bg-[#f6f4ef] py-2 pl-9 pr-3 text-sm text-[#141612] placeholder:text-[#4e5347]/70 focus:border-[#141612] focus:outline-none"
            />
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-[#141612]/18 bg-[#f6f4ef] px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#4e5347]" aria-hidden="true" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Urutkan produk"
              className="bg-transparent text-xs font-medium text-[#141612] focus:outline-none cursor-pointer"
            >
              <option value="popular">Terpopuler</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="burn_desc">Tahan Terlama</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter kategori aroma"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#e4e0d7] p-1"
        >
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'calming', label: 'Rileks & Tidur' },
              { id: 'fokus', label: 'Fokus & Kerja' },
            ] as const
          ).map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#141612] text-[#efece6]'
                    : 'text-[#4e5347] hover:text-[#141612]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs font-mono-stamp text-[#4e5347] tabular-nums">
          {filteredProducts.length} varian
        </p>
      </div>

      {/* 3-Column Clean Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#141612]/12 bg-[#f6f4ef] p-8 text-center">
          <p className="text-sm font-medium text-[#141612]">Aroma tidak ditemukan.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSearchQuery('');
            }}
            className="mt-3 rounded-lg bg-[#141612] px-4 py-2 text-xs font-medium text-[#efece6] cursor-pointer"
          >
            Tampilkan Semua
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col rounded-xl border border-[#141612]/12 bg-[#f6f4ef] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#141612]/30"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="block h-full w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#5b6936]"
                >
                  <CandleVesselArt
                    imageUrl={product.imageUrl}
                    tone={product.vesselTone}
                    title={product.name}
                    className="w-full h-full group-hover:scale-[1.03]"
                  />
                </button>

                {product.featuredTag && (
                  <span className="pointer-events-none absolute top-3 right-3 font-mono-stamp text-[11px] bg-[#efece6]/92 px-2.5 py-1 rounded text-[#141612] border border-[#141612]/12">
                    {product.featuredTag}
                  </span>
                )}
              </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4e5347]">
                      <span>{product.intensity}</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#141612] tabular-nums shrink-0">
                        <Star className="h-3.5 w-3.5 fill-[#141612] text-[#141612]" aria-hidden="true" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-lg font-semibold text-[#141612]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left hover:underline underline-offset-4 cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>
                    <p className="mt-0.5 text-sm text-[#4e5347]">{product.subtitle}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 pt-3.5 border-t border-[#141612]/10">
                    <p className="font-mono-stamp text-base font-bold text-[#141612] tabular-nums">
                      {formatRupiah(product.basePrice)}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="rounded-lg border border-[#141612]/20 px-3 py-2 text-xs font-medium text-[#141612] hover:border-[#141612] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(product)}
                        className="rounded-lg bg-[#141612] px-3.5 py-2 text-xs font-medium text-[#efece6] hover:bg-[#5b6936] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        + Beli
                      </button>
                    </div>
                  </div>
                </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
