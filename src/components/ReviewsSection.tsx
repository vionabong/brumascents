import React, { useMemo, useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { BrumaProduct, ReviewItem } from '../types/bruma';

interface ReviewsSectionProps {
  products: BrumaProduct[];
  reviews: ReviewItem[];
  onAddReview: (review: Omit<ReviewItem, 'id' | 'createdAt' | 'verified'>) => void;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  products,
  reviews,
  onAddReview,
}) => {
  const [filterProductId, setFilterProductId] = useState<string>('all');
  const [showForm, setShowForm] = useState<boolean>(false);

  // Review form state
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [rating, setRating] = useState<number>(5);
  const [usageDuration, setUsageDuration] = useState('Pemakaian 2 minggu');
  const [comment, setComment] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 5.0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (filterProductId === 'all') return reviews;
    return reviews.filter((r) => r.productId === filterProductId);
  }, [reviews, filterProductId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    const selectedProduct = products.find((p) => p.id === productId);
    onAddReview({
      productId,
      productName: selectedProduct?.name ?? 'Varian Bruma',
      author: author.trim(),
      city: city.trim() || 'Indonesia',
      rating,
      usageDuration,
      comment: comment.trim(),
    });
    setAuthor('');
    setCity('');
    setComment('');
    setRating(5);
    setShowForm(false);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 4500);
  };

  return (
    <section id="ulasan" className="vintage-paper-surface border-b border-[#141612]/12">
      <div className="mx-auto max-w-[1200px] px-6 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#141612]/12">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141612]">
              Pengalaman Pembeli Bruma
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="font-mono-stamp text-3xl font-bold text-[#141612] tabular-nums">
                {avgRating.toFixed(1)}
                <span className="text-base font-normal text-[#4e5347]"> / 5.0</span>
              </p>
              <p className="text-xs text-[#4e5347] tabular-nums">
                Dari {reviews.length} ulasan terverifikasi
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="rounded-lg bg-[#141612] px-4 py-2.5 text-xs font-medium text-[#efece6] hover:bg-[#5b6936] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showForm ? 'Tutup Form' : '+ Tulis Ulasan'}
            </button>
          </div>
        </div>

        {submittedNotice && (
          <div className="mt-6 flex items-center gap-2 rounded-lg border border-[#5b6936]/30 bg-[#5b6936]/10 p-3.5 text-xs font-medium text-[#141612]">
            <CheckCircle2 className="h-4 w-4 text-[#5b6936] shrink-0" />
            <span>Terima kasih! Ulasan Anda berhasil diterbitkan di halaman Bruma.</span>
          </div>
        )}

        {/* Add Review Collapsible Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-xl border border-[#141612]/18 bg-[#f6f4ef] p-6 space-y-4"
          >
            <h3 className="text-base font-semibold text-[#141612]">
              Bagikan Pengalaman Anda dengan Lilin Bruma
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nama Anda *"
                aria-label="Nama Anda"
                className="rounded-lg border border-[#141612]/18 bg-[#efece6] px-3.5 py-2 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Kota (mis. Jakarta)"
                aria-label="Kota"
                className="rounded-lg border border-[#141612]/18 bg-[#efece6] px-3.5 py-2 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
              />
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                aria-label="Pilih varian yang diulas"
                className="rounded-lg border border-[#141612]/18 bg-[#efece6] px-3.5 py-2 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#4e5347]">Penilaian:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      aria-label={`Beri ${starVal} bintang`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          starVal <= rating
                            ? 'fill-[#141612] text-[#141612]'
                            : 'text-[#141612]/25'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <select
                value={usageDuration}
                onChange={(e) => setUsageDuration(e.target.value)}
                aria-label="Lama pemakaian"
                className="rounded-lg border border-[#141612]/18 bg-[#efece6] px-3 py-1.5 text-xs text-[#141612]"
              >
                <option value="Pemakaian 1 minggu">Pemakaian 1 minggu</option>
                <option value="Pemakaian 2 minggu">Pemakaian 2 minggu</option>
                <option value="Pemakaian 1 bulan">Pemakaian 1 bulan</option>
                <option value="Pembelian kado / hampers">Pembelian kado / hampers</option>
              </select>
            </div>

            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ceritakan aroma, kebersihan nyala api, atau efek tenangnya di ruangan Anda..."
              aria-label="Isi ulasan"
              className="w-full rounded-lg border border-[#141612]/18 bg-[#efece6] px-3.5 py-2.5 text-sm text-[#141612] focus:border-[#141612] focus:outline-none"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-[#141612] px-5 py-2.5 text-xs font-semibold text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
              >
                Kirim Ulasan
              </button>
            </div>
          </form>
        )}

        {/* Filter by Variant */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterProductId('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filterProductId === 'all'
                ? 'bg-[#141612] text-[#efece6]'
                : 'bg-[#e4e0d7] text-[#4e5347] hover:text-[#141612]'
            }`}
          >
            Semua Varian
          </button>
          {products.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setFilterProductId(p.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filterProductId === p.id
                  ? 'bg-[#141612] text-[#efece6]'
                  : 'bg-[#e4e0d7] text-[#4e5347] hover:text-[#141612]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Review Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-xl border border-[#141612]/12 bg-[#f6f4ef] p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-0.5" aria-label={`Rating ${rev.rating} dari 5`}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < rev.rating ? 'fill-[#141612] text-[#141612]' : 'text-[#141612]/20'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono-stamp text-[11px] text-[#4e5347] tabular-nums">
                    {rev.createdAt}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#141612]">&ldquo;{rev.comment}&rdquo;</p>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#141612]/10 pt-3 text-xs text-[#4e5347]">
                <div>
                  <span className="font-semibold text-[#141612]">{rev.author}</span>
                  <span> · {rev.city}</span>
                </div>
                <span className="font-mono-stamp text-[11px] text-[#5b6936]">
                  {rev.productName} · {rev.usageDuration}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
