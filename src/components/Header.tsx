import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ cartCount, onOpenCart }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#141612]/12 bg-[#efece6]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#beranda"
          className="font-script text-3xl leading-none tracking-normal text-[#141612] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5b6936]"
        >
          Bruma
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4e5347]"
        >
          <a
            href="#koleksi"
            className="hover:text-[#141612] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Koleksi
          </a>
          <a
            href="#ritual"
            className="hover:text-[#141612] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ritual Aroma
          </a>
          <a
            href="#ulasan"
            className="hover:text-[#141612] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ulasan
          </a>
          <a
            href="#after-sales"
            className="hover:text-[#141612] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Kontak &amp; Garansi
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onOpenCart}
          className="inline-flex items-center gap-2 rounded-lg bg-[#141612] px-4 py-2 text-xs font-medium text-[#efece6] hover:bg-[#2f381a] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b6936]"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">Keranjang ({cartCount})</span>
        </button>
      </div>
    </header>
  );
};
