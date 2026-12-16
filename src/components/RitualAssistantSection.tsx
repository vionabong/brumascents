import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ActiveCandleTracker, BrumaProduct, MoodType } from '../types/bruma';
import { formatRupiah } from '../data/brumaData';
import { CandleVesselArt } from './BrumaVisuals';

interface RitualAssistantSectionProps {
  products: BrumaProduct[];
  trackers: ActiveCandleTracker[];
  onAddBurnHours: (trackerId: string, hours: number) => void;
  onAddTrackerCandle: (product: BrumaProduct) => void;
  onOneClickReplenish: (productId: string) => void;
  onQuickAddProduct: (product: BrumaProduct) => void;
  onSubmitJelantah: (liters: number, city: string, whatsapp: string) => void;
}

type RitualTab = 'mood' | 'tracker' | 'jelantah';

const MOOD_OPTIONS: { id: MoodType; label: string; desc: string }[] = [
  { id: 'stres', label: 'Stres & Penat', desc: 'Istirahat setelah kuliah atau kerja' },
  { id: 'tidur', label: 'Sulit Tidur', desc: 'Tenangkan pikiran sebelum tidur' },
  { id: 'fokus', label: 'Butuh Fokus', desc: 'Teman belajar, tugas, atau WFH' },
  { id: 'inspirasi', label: 'Cari Inspirasi', desc: 'Suasana tenang untuk berkarya' },
];

export const RitualAssistantSection: React.FC<RitualAssistantSectionProps> = ({
  products,
  trackers,
  onAddBurnHours,
  onAddTrackerCandle,
  onOneClickReplenish,
  onQuickAddProduct,
  onSubmitJelantah,
}) => {
  const [activeTab, setActiveTab] = useState<RitualTab>('mood');

  // Mood matcher state
  const [selectedMood, setSelectedMood] = useState<MoodType>('stres');
  const [preferredIntensity, setPreferredIntensity] = useState<'Semua' | 'Lembut' | 'Seimbang' | 'Dalam'>('Semua');

  // Relaxation timer state
  const [durationMin, setDurationMin] = useState<number>(15);
  const [secondsLeft, setSecondsLeft] = useState<number>(15 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Tracker add dropdown
  const [newTrackerProductId, setNewTrackerProductId] = useState<string>(products[0]?.id ?? '');

  // Jelantah pickup form
  const [jelantahLiters, setJelantahLiters] = useState<number>(2);
  const [jelantahCity, setJelantahCity] = useState<string>('');
  const [jelantahWhatsapp, setJelantahWhatsapp] = useState<string>('');
  const [jelantahSuccess, setJelantahSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const handleSelectDuration = (mins: number) => {
    setTimerRunning(false);
    setDurationMin(mins);
    setSecondsLeft(mins * 60);
  };

  const formattedTimer = useMemo(() => {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [secondsLeft]);

  const matchedProduct = useMemo(() => {
    const candidates = products.filter((p) => p.moodTags.includes(selectedMood));
    const intensityMatches =
      preferredIntensity === 'Semua'
        ? candidates
        : candidates.filter((p) => p.intensity === preferredIntensity);
    return intensityMatches[0] ?? candidates[0] ?? products[0];
  }, [products, selectedMood, preferredIntensity]);

  const handleJelantahSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jelantahCity.trim() || !jelantahWhatsapp.trim()) return;
    onSubmitJelantah(jelantahLiters, jelantahCity.trim(), jelantahWhatsapp.trim());
    setJelantahSuccess(true);
    setJelantahCity('');
    setJelantahWhatsapp('');
    window.setTimeout(() => setJelantahSuccess(false), 5000);
  };

  return (
    <section
      id="ritual"
      className="border-y border-[#141612]/12 bg-[#141612] text-[#efece6]"
    >
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#efece6]/15">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#efece6]">
              Cari Aroma, Lacak Bakar &amp; Setor Jelantah
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Pilih fitur ritual Bruma"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#23271e] p-1 border border-[#efece6]/10"
          >
            {(
              [
                { id: 'mood', label: 'Cari Sesuai Mood' },
                { id: 'tracker', label: 'Pelacak Lilin' },
                { id: 'jelantah', label: 'Tukar Jelantah' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#e7c2bb] text-[#141612]'
                      : 'text-[#efece6]/75 hover:text-[#efece6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: Mood Matcher + Simple Timer */}
        {activeTab === 'mood' && (
          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            <div className="lg:col-span-7 rounded-xl border border-[#efece6]/15 bg-[#1b1f17] p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#efece6]">
                  Pilih suasana hati Anda sekarang:
                </h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {MOOD_OPTIONS.map((mood) => {
                    const active = selectedMood === mood.id;
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        onClick={() => setSelectedMood(mood.id)}
                        className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#e7c2bb] bg-[#e7c2bb]/12 text-[#efece6]'
                            : 'border-[#efece6]/15 bg-[#141612]/60 text-[#efece6]/80 hover:border-[#efece6]/35'
                        }`}
                      >
                        <p className="text-sm font-semibold">{mood.label}</p>
                        <p className="mt-0.5 text-xs text-[#efece6]/65">{mood.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#efece6]/85">Kekuatan aroma:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(['Semua', 'Lembut', 'Seimbang', 'Dalam'] as const).map((lvl) => {
                    const active = preferredIntensity === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setPreferredIntensity(lvl)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#e7c2bb] bg-[#e7c2bb] text-[#141612]'
                            : 'border-[#efece6]/20 text-[#efece6]/80 hover:border-[#efece6]/45'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#efece6]/12 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-mono-stamp text-xs text-[#e7c2bb] flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Timer Relaksasi</span>
                  </p>
                  <p className="mt-1 font-mono-stamp text-2xl font-bold text-[#efece6] tabular-nums">
                    {formattedTimer}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {[15, 30, 45].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleSelectDuration(m)}
                      className={`rounded px-2.5 py-1.5 font-mono-stamp text-xs cursor-pointer ${
                        durationMin === m
                          ? 'bg-[#efece6] text-[#141612]'
                          : 'bg-[#2a2f24] text-[#efece6]/75'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#e7c2bb] px-3.5 py-2 text-xs font-semibold text-[#141612] cursor-pointer"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{timerRunning ? 'Jeda' : 'Mulai'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectDuration(durationMin)}
                    aria-label="Reset timer"
                    className="rounded-lg border border-[#efece6]/20 p-2 text-[#efece6]/80 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {matchedProduct && (
              <div className="lg:col-span-5 rounded-xl border border-[#efece6]/15 bg-[#1b1f17] overflow-hidden flex flex-col justify-between">
                <div className="aspect-[4/3] w-full relative">
                  <CandleVesselArt
                    imageUrl={matchedProduct.imageUrl}
                    tone={matchedProduct.vesselTone}
                    title={matchedProduct.name}
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded bg-[#141612]/85 px-2.5 py-1 font-mono-stamp text-[11px] text-[#e7c2bb]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>Cocok Untuk Anda</span>
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-[#efece6]">{matchedProduct.name}</h3>
                    <p className="text-xs text-[#efece6]/75">{matchedProduct.subtitle}</p>
                    <p className="mt-2 text-sm text-[#efece6]/80">{matchedProduct.description}</p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#efece6]/12 pt-3.5">
                    <div>
                      <p className="font-mono-stamp text-base font-bold text-[#efece6] tabular-nums">
                        {formatRupiah(matchedProduct.basePrice)}
                      </p>
                      <p className="text-xs text-[#efece6]/65 tabular-nums">
                        {matchedProduct.variants[0]?.burnRangeText ?? `${matchedProduct.burnHours} jam`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAddProduct(matchedProduct)}
                      className="rounded-lg bg-[#e7c2bb] px-4 py-2 text-xs font-semibold text-[#141612] hover:bg-[#efece6] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      + Beli Sekarang
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Burn Tracker */}
        {activeTab === 'tracker' && (
          <div className="mt-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#efece6]/15 bg-[#1b1f17] p-5">
              <div>
                <h3 className="text-base font-semibold text-[#efece6]">
                  Pelacak Sisa Lilin &amp; Isi Ulang 1-Klik
                </h3>
                <p className="mt-0.5 text-xs text-[#efece6]/70">
                  Catat lama pemakaian agar langsung diingatkan saat lilin tersisa 15%.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={newTrackerProductId}
                  onChange={(e) => setNewTrackerProductId(e.target.value)}
                  aria-label="Pilih lilin untuk dilacak"
                  className="rounded-lg border border-[#efece6]/20 bg-[#141612] px-3 py-2 text-xs text-[#efece6]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.burnHours}j)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const p = products.find((item) => item.id === newTrackerProductId);
                    if (p) onAddTrackerCandle(p);
                  }}
                  className="rounded-lg bg-[#e7c2bb] px-3.5 py-2 text-xs font-semibold text-[#141612] cursor-pointer"
                >
                  + Lacak
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {trackers.map((item) => {
                const remainingHours = Math.max(0, item.totalHours - item.burnedHours);
                const remainingPct = Math.round((remainingHours / item.totalHours) * 100);
                const needsRefill = remainingPct <= 15;

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#efece6]/15 bg-[#1b1f17] p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono-stamp text-[11px] text-[#e7c2bb]">
                          {item.variantLabel}
                        </p>
                        <h4 className="mt-0.5 text-base font-semibold text-[#efece6]">
                          {item.productName}
                        </h4>
                      </div>
                      <span
                        className={`font-mono-stamp text-xs px-2.5 py-1 rounded tabular-nums ${
                          needsRefill
                            ? 'bg-[#e7c2bb] text-[#141612] font-bold'
                            : 'bg-[#2a2f24] text-[#efece6]'
                        }`}
                      >
                        Sisa {remainingPct}%
                      </span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-[#efece6]/70 mb-1.5 tabular-nums">
                        <span>Terpakai {item.burnedHours} jam</span>
                        <span>Sisa {remainingHours} / {item.totalHours} jam</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#2a2f24] overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            needsRefill ? 'bg-[#e7c2bb]' : 'bg-[#79884b]'
                          }`}
                          style={{ width: `${Math.max(4, remainingPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#efece6]/10">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 5].map((hrs) => (
                          <button
                            key={hrs}
                            type="button"
                            disabled={remainingHours <= 0}
                            onClick={() => onAddBurnHours(item.id, hrs)}
                            className="inline-flex items-center gap-1 rounded border border-[#efece6]/20 px-2.5 py-1 font-mono-stamp text-xs text-[#efece6] hover:border-[#e7c2bb] disabled:opacity-40 cursor-pointer"
                          >
                            <Flame className="h-3 w-3 text-[#e7c2bb]" />+{hrs}j
                          </button>
                        ))}
                      </div>

                      {needsRefill && (
                        <button
                          type="button"
                          onClick={() => onOneClickReplenish(item.productId)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#e7c2bb] px-3 py-1.5 text-xs font-semibold text-[#141612] cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Pesan Ulang</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Jelantah Exchange */}
        {activeTab === 'jelantah' && (
          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-6 rounded-xl border border-[#efece6]/15 bg-[#1b1f17] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#e7c2bb] font-mono-stamp text-xs">
                <Droplets className="h-4 w-4" aria-hidden="true" />
                <span>Tukar Jelantah Jadi Diskon</span>
              </div>
              <h3 className="text-lg font-semibold text-[#efece6]">
                1 Liter Jelantah = Voucher Belanja Rp 5.000
              </h3>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label htmlFor="jelantah-range" className="text-[#efece6]/85">
                    Jumlah jelantah Anda
                  </label>
                  <span className="font-mono-stamp font-bold text-[#e7c2bb] tabular-nums">
                    {jelantahLiters} Liter
                  </span>
                </div>
                <input
                  id="jelantah-range"
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={jelantahLiters}
                  onChange={(e) => setJelantahLiters(Number(e.target.value))}
                  className="w-full accent-[#e7c2bb] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-[#efece6]/12 pt-4">
                <div>
                  <p className="font-mono-stamp text-base font-bold text-[#efece6] tabular-nums">
                    {Math.round(jelantahLiters * 5)} Lilin
                  </p>
                  <p className="text-[11px] text-[#efece6]/65">Hasil olahan</p>
                </div>
                <div>
                  <p className="font-mono-stamp text-base font-bold text-[#efece6] tabular-nums">
                    {(jelantahLiters * 1000).toLocaleString('id-ID')} L
                  </p>
                  <p className="text-[11px] text-[#efece6]/65">Air terjaga</p>
                </div>
                <div>
                  <p className="font-mono-stamp text-base font-bold text-[#e7c2bb] tabular-nums">
                    {formatRupiah(jelantahLiters * 5000)}
                  </p>
                  <p className="text-[11px] text-[#efece6]/65">Voucher Bruma</p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleJelantahSubmit}
              className="lg:col-span-6 rounded-xl border border-[#efece6]/15 bg-[#1b1f17] p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-[#efece6]">
                Kirim Permintaan Jemput Jelantah
              </h3>
              <input
                type="text"
                required
                value={jelantahCity}
                onChange={(e) => setJelantahCity(e.target.value)}
                placeholder="Area / Kota (mis. Depok, Margonda)"
                aria-label="Kota penjemputan"
                className="w-full rounded-lg border border-[#efece6]/20 bg-[#141612] px-3.5 py-2.5 text-sm text-[#efece6] focus:border-[#e7c2bb] focus:outline-none"
              />
              <input
                type="tel"
                required
                value={jelantahWhatsapp}
                onChange={(e) => setJelantahWhatsapp(e.target.value)}
                placeholder="No. WhatsApp aktif"
                aria-label="Nomor WhatsApp"
                className="w-full rounded-lg border border-[#efece6]/20 bg-[#141612] px-3.5 py-2.5 text-sm text-[#efece6] focus:border-[#e7c2bb] focus:outline-none"
              />
              {jelantahSuccess && (
                <div className="flex items-center gap-2 rounded-lg border border-[#79884b] bg-[#79884b]/20 p-3 text-xs text-[#efece6]">
                  <CheckCircle2 className="h-4 w-4 text-[#e7c2bb] shrink-0" />
                  <span>Permintaan tercatat! Tim kami akan hubungi WhatsApp Anda.</span>
                </div>
              )}
              <button
                type="submit"
                className="w-full rounded-lg bg-[#e7c2bb] px-4 py-2.5 text-xs font-semibold text-[#141612] hover:bg-[#efece6] transition-colors cursor-pointer"
              >
                Jadwalkan Penjemputan
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};
