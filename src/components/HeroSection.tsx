import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { BrumaInkLogo, VintageAsterisk } from './BrumaVisuals';

interface HeroSectionProps {
  onJumpToRitual: () => void;
}

const CHIC_MODEL_LOOKBOOK = [
  {
    id: 'lighting',
    src: '/src/assets/images/hero_chic_model_lighting_v3.jpg',
    alt: 'Model bergaya chic minimalis menyalakan lilin aromaterapi Bruma Kabut Hutan',
    title: 'Menjemput Malam dalam Kabut Hutan',
    caption: 'Momen sore tenang sebelum beristirahat',
  },
  {
    id: 'relax',
    src: '/src/assets/images/hero_chic_model_relax_v3.jpg',
    alt: 'Model bergaya chic bersantai ditemani lilin aromaterapi Bruma Senja Hortensia',
    title: 'Bersantai dengan Senja Hortensia',
    caption: 'Cahaya hangat & wangi bunga yang menenangkan',
  },
  {
    id: 'desk',
    src: '/src/assets/images/hero_chic_model_desk_v3.jpg',
    alt: 'Model bergaya chic menulis jurnal di meja kerja dengan lilin Bruma Embun Pagi',
    title: 'Fokus Bersama Embun Pagi',
    caption: 'Menemani waktu belajar dan berkarya',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onJumpToRitual }) => {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % CHIC_MODEL_LOOKBOOK.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const currentLook = CHIC_MODEL_LOOKBOOK[activeSlide];

  return (
    <section id="beranda" className="vintage-paper-surface border-b border-[#141612]/12">
      <div className="mx-auto max-w-[1200px] px-6 py-10 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-7 py-2">
            <div className="space-y-5">
              <div className="flex items-center gap-3.5 text-xs font-mono-stamp text-[#4e5347]">
                <BrumaInkLogo className="w-12 h-12 shrink-0" />
                <span>Lilin Aromaterapi Daur Ulang</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-[clamp(2.25rem,4vw,3.3rem)] font-semibold leading-[1.1] tracking-tight text-[#141612] text-balance">
                  Ruang tenang yang lahir dari{' '}
                  <span className="font-script text-[#e7c2bb] text-[clamp(2.65rem,4.5vw,3.8rem)] font-normal leading-none inline-block pr-1">
                    Siklus Kedua
                  </span>
                </h1>
                <p className="max-w-lg text-base leading-relaxed text-[#4e5347]">
                  Mengubah jejak minyak jelantah menjadi cahaya dan aroma yang menenangkan jiwa,
                  lilin aromaterapi ramah lingkungan ini hadir memeluk ruangmu dengan kehangatan yang
                  merawat bumi.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#koleksi"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#141612] px-5 py-3 text-sm font-medium text-[#efece6] hover:bg-[#2f381a] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Pilih Aroma</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onJumpToRitual}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#141612]/25 bg-[#f6f4ef] px-5 py-3 text-sm font-medium text-[#141612] hover:border-[#141612] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#5b6936]" aria-hidden="true" />
                  <span>Cari Sesuai Mood</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#141612]/12 pt-4 text-xs font-mono-stamp text-[#4e5347]">
              <span className="flex items-center gap-2">
                <VintageAsterisk className="w-3.5 h-3.5 text-[#141612]" />
                <span>Bebas parafin &amp; sumbu kapas murni</span>
              </span>
            </div>
          </div>

          {/* Right Column: Minimalist Chic Model Lookbook */}
          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#141612]/18 bg-[#141612]">
            <img
              src={currentLook.src}
              alt={currentLook.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141612]/80 via-[#141612]/10 to-transparent" />

            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-base sm:text-lg font-semibold text-[#efece6]">
                  {currentLook.title}
                </p>
                <p className="mt-0.5 text-xs text-[#efece6]/85">{currentLook.caption}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Foto gaya sebelumnya"
                  onClick={() =>
                    setActiveSlide(
                      (prev) => (prev - 1 + CHIC_MODEL_LOOKBOOK.length) % CHIC_MODEL_LOOKBOOK.length
                    )
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#efece6]/90 text-[#141612] hover:bg-[#efece6] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Foto gaya berikutnya"
                  onClick={() =>
                    setActiveSlide((prev) => (prev + 1) % CHIC_MODEL_LOOKBOOK.length)
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#efece6]/90 text-[#141612] hover:bg-[#efece6] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
