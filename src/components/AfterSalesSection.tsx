import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
} from 'lucide-react';
import { AfterSalesTicket, OrderRecord } from '../types/bruma';
import { formatRupiah } from '../data/brumaData';

interface AfterSalesSectionProps {
  orders: OrderRecord[];
  activeOrderLookup: string;
  onSetOrderLookup: (orderId: string) => void;
  tickets: AfterSalesTicket[];
  onSubmitTicket: (
    ticket: Omit<AfterSalesTicket, 'ticketId' | 'createdAt' | 'status'>
  ) => AfterSalesTicket;
}

const STAGES = [
  { label: 'Pesanan Diterima', desc: 'Pembayaran / COD terkonfirmasi studio' },
  { label: 'Filtrasi & Tuang Batch', desc: 'Lilin jelantah dituang & diuji 24 jam' },
  { label: 'Kemas Zero-Waste', desc: 'Bantalan serbuk kayu & label terpasang' },
  { label: 'Dalam Pengiriman', desc: 'Paket menuju alamat penerima' },
];

export const AfterSalesSection: React.FC<AfterSalesSectionProps> = ({
  orders,
  activeOrderLookup,
  onSetOrderLookup,
  tickets,
  onSubmitTicket,
}) => {
  const [lookupInput, setLookupInput] = useState(activeOrderLookup);
  const [careTab, setCareTab] = useState<'track' | 'claim' | 'guide'>('track');

  // Claim / Contact Seller Form State
  const [ticketType, setTicketType] = useState<AfterSalesTicket['type']>('Garansi Pecah / Sumbu');
  const [orderNumber, setOrderNumber] = useState(activeOrderLookup);
  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [details, setDetails] = useState('');
  const [latestTicket, setLatestTicket] = useState<AfterSalesTicket | null>(null);

  useEffect(() => {
    if (activeOrderLookup) {
      setLookupInput(activeOrderLookup);
      setOrderNumber(activeOrderLookup);
    }
  }, [activeOrderLookup]);

  const foundOrder = orders.find(
    (o) => o.orderNumber.toUpperCase() === lookupInput.trim().toUpperCase()
  );

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSetOrderLookup(lookupInput.trim().toUpperCase());
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !whatsapp.trim() || !details.trim()) return;
    const created = onSubmitTicket({
      type: ticketType,
      orderNumber: orderNumber.trim() || undefined,
      customerName: customerName.trim(),
      whatsapp: whatsapp.trim(),
      details: details.trim(),
    });
    setLatestTicket(created);
    setDetails('');
  };

  const waMessage = encodeURIComponent(
    `Halo Tim Bruma, saya ingin berkonsultasi mengenai ${
      foundOrder ? `pesanan ${foundOrder.orderNumber}` : 'lilin aromaterapi Bruma / garansi purna jual'
    }.`
  );

  return (
    <section id="after-sales" className="mx-auto max-w-[1200px] px-6 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#141612]/12">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#141612]">
            Lacak Pesanan, Garansi &amp; Kontak Penjual
          </h2>
        </div>

        {/* Segmented Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#e4e0d7] p-1">
          {(
            [
              { id: 'track', label: 'Lacak Pesanan' },
              { id: 'claim', label: 'Garansi & Kontak' },
              { id: 'guide', label: 'Tips Pemakaian' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCareTab(tab.id)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                careTab === tab.id
                  ? 'bg-[#141612] text-[#efece6]'
                  : 'text-[#4e5347] hover:text-[#141612]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Interactive After-Sales Workspace */}
        <div className="lg:col-span-7 space-y-6">
          {careTab === 'track' && (
            <div className="rounded-xl border border-[#141612]/12 bg-[#f6f4ef] p-6 space-y-6">
              <form onSubmit={handleTrackSubmit} className="space-y-2">
                <label htmlFor="order-lookup" className="block text-xs font-semibold text-[#141612]">
                  Masukkan Nomor Pesanan
                </label>
                <div className="flex gap-2">
                  <input
                    id="order-lookup"
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder="Contoh: BRM-2026-1042"
                    className="flex-1 rounded-lg border border-[#141612]/20 bg-[#efece6] px-3.5 py-2.5 font-mono-stamp text-sm uppercase text-[#141612] focus:border-[#141612] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#141612] px-4 py-2.5 text-xs font-medium text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
                  >
                    <PackageSearch className="h-4 w-4" aria-hidden="true" />
                    <span>Cek</span>
                  </button>
                </div>
                {orders.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#4e5347]">
                    <span>Pesanan terbaru:</span>
                    {orders.slice(0, 3).map((ord) => (
                      <button
                        key={ord.orderNumber}
                        type="button"
                        onClick={() => {
                          setLookupInput(ord.orderNumber);
                          onSetOrderLookup(ord.orderNumber);
                        }}
                        className="font-mono-stamp underline underline-offset-2 text-[#141612] hover:text-[#5b6936] cursor-pointer"
                      >
                        {ord.orderNumber}
                      </button>
                    ))}
                  </div>
                )}
              </form>

              {foundOrder ? (
                <div className="space-y-5 border-t border-[#141612]/10 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono-stamp text-xs text-[#5b6936]">
                        {foundOrder.orderNumber} · {foundOrder.paymentStatus}
                      </p>
                      <h3 className="text-base font-semibold text-[#141612]">
                        {foundOrder.customerName} ({foundOrder.city})
                      </h3>
                    </div>
                    <span className="font-mono-stamp text-sm font-bold text-[#141612] tabular-nums">
                      {formatRupiah(foundOrder.totalAmount)}
                    </span>
                  </div>

                  {/* 4-step progress */}
                  <ol className="space-y-3">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= foundOrder.fulfillmentStage;
                      return (
                        <li key={stage.label} className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono-stamp text-[11px] ${
                              done
                                ? 'bg-[#141612] text-[#efece6]'
                                : 'border border-[#141612]/25 text-[#4e5347]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div>
                            <p
                              className={`text-sm font-medium ${
                                done ? 'text-[#141612]' : 'text-[#4e5347]'
                              }`}
                            >
                              {stage.label}
                            </p>
                            <p className="text-xs text-[#4e5347]">{stage.desc}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : (
                <p className="text-xs text-[#4e5347] border-t border-[#141612]/10 pt-4">
                  Nomor tidak ditemukan. Coba{' '}
                  <span className="font-mono-stamp font-semibold text-[#141612]">
                    BRM-2026-1042
                  </span>
                  .
                </p>
              )}
            </div>
          )}

          {careTab === 'claim' && (
            <form
              onSubmit={handleClaimSubmit}
              className="rounded-xl border border-[#141612]/12 bg-[#f6f4ef] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-mono-stamp text-[#5b6936]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Garansi Ganti Baru 7 Hari</span>
              </div>
              <h3 className="text-lg font-semibold text-[#141612]">
                Ajukan Klaim atau Hubungi Studio
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={ticketType}
                  onChange={(e) => setTicketType(e.target.value as AfterSalesTicket['type'])}
                  aria-label="Topik layanan"
                  className="rounded-lg border border-[#141612]/20 bg-[#efece6] px-3 py-2.5 text-sm text-[#141612]"
                >
                  <option value="Garansi Pecah / Sumbu">Garansi Wadah Pecah / Sumbu</option>
                  <option value="Tanya Produk & Aroma">Tanya Aroma &amp; Kado Kustom</option>
                  <option value="Setor Minyak Jelantah">Setor Minyak Jelantah</option>
                </select>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="No. Pesanan (opsional)"
                  aria-label="Nomor pesanan"
                  className="rounded-lg border border-[#141612]/20 bg-[#efece6] px-3 py-2.5 font-mono-stamp text-sm text-[#141612]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama Lengkap *"
                  aria-label="Nama Lengkap"
                  className="rounded-lg border border-[#141612]/20 bg-[#efece6] px-3 py-2.5 text-sm text-[#141612]"
                />
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="No. WhatsApp *"
                  aria-label="Nomor WhatsApp"
                  className="rounded-lg border border-[#141612]/20 bg-[#efece6] px-3 py-2.5 text-sm text-[#141612]"
                />
              </div>

              <textarea
                rows={3}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Tuliskan kendala atau pertanyaan Anda..."
                aria-label="Detail pesan"
                className="w-full rounded-lg border border-[#141612]/20 bg-[#efece6] px-3.5 py-2.5 text-sm text-[#141612]"
              />

              {latestTicket && (
                <div className="rounded-lg border border-[#5b6936]/35 bg-[#5b6936]/10 p-3.5 text-xs text-[#141612] flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#5b6936] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      Tiket {latestTicket.ticketId} Diterima
                    </p>
                    <p className="text-[#4e5347]">
                      Tim kami akan membalas ke WhatsApp {latestTicket.whatsapp} dalam 1–3 jam kerja.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="rounded-lg bg-[#141612] px-5 py-2.5 text-xs font-semibold text-[#efece6] hover:bg-[#5b6936] transition-colors cursor-pointer"
              >
                Kirim Pesan
              </button>

              {tickets.length > 0 && (
                <div className="border-t border-[#141612]/10 pt-4 space-y-2">
                  <p className="font-mono-stamp text-[11px] text-[#4e5347]">
                    Riwayat Tiket ({tickets.length})
                  </p>
                  {tickets.slice(0, 2).map((t) => (
                    <div
                      key={t.ticketId}
                      className="flex items-center justify-between text-xs bg-[#efece6] rounded-md px-3 py-2"
                    >
                      <span className="font-mono-stamp font-semibold text-[#141612]">
                        {t.ticketId} · {t.type}
                      </span>
                      <span className="text-[#5b6936] font-medium">{t.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </form>
          )}

          {careTab === 'guide' && (
            <div className="rounded-xl border border-[#141612]/12 bg-[#f6f4ef] p-6 space-y-3">
              <h3 className="text-lg font-semibold text-[#141612]">
                Tips Pemakaian Lilin Bruma
              </h3>
              <ol className="space-y-2.5 text-sm text-[#4e5347] leading-relaxed list-decimal list-inside">
                <li>
                  <strong className="text-[#141612]">Nyalakan 1–2 jam di awal:</strong> agar permukaan
                  lilin cair merata ke tepi gelas.
                </li>
                <li>
                  <strong className="text-[#141612]">Potong sumbu 5 mm:</strong> sebelum dinyalakan
                  ulang supaya api tetap bersih tanpa asap.
                </li>
                <li>
                  <strong className="text-[#141612]">Simpan gelas kosong:</strong> tukar ke studio
                  Bruma untuk diskon Rp 5.000 pada pembelian berikutnya.
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* Right Column: Direct Seller Contact Card */}
        <aside className="lg:col-span-5 rounded-xl border border-[#141612]/15 bg-[#141612] text-[#efece6] p-6 sm:p-7 space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-[#efece6]">
              Terhubung Langsung dengan Tim Bruma
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#efece6]/75">
              Konsultasi aroma, pemesanan suvenir/hampers perusahaan (B2B), maupun klaim garansi
              ditangani langsung oleh studio kami setiap hari pukul 09.00–20.00 WIB.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={`https://wa.me/628211779449?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg bg-[#e7c2bb] px-4 py-3 text-xs font-semibold text-[#141612] hover:bg-[#efece6] transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat WhatsApp Penjual</span>
              </span>
              <span className="font-mono-stamp">+62 821-1779-449</span>
            </a>

            <a
              href="mailto:care@bruma.id?subject=Layanan%20Pelanggan%20Bruma"
              className="flex items-center justify-between rounded-lg border border-[#efece6]/20 px-4 py-3 text-xs text-[#efece6] hover:border-[#e7c2bb] transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#e7c2bb]" aria-hidden="true" />
                <span>Email Studio &amp; B2B</span>
              </span>
              <span className="font-mono-stamp">care@bruma.id</span>
            </a>

            <div className="flex items-center justify-between rounded-lg border border-[#efece6]/20 px-4 py-3 text-xs text-[#efece6]">
              <span className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 text-[#e7c2bb]" aria-hidden="true" />
                <span>Instagram &amp; TikTok Storytelling</span>
              </span>
              <span className="font-mono-stamp">@bruma.scent</span>
            </div>
          </div>

          <div className="border-t border-[#efece6]/15 pt-4 text-xs text-[#efece6]/70 space-y-1">
            <p className="font-semibold text-[#efece6]">Alamat Studio Pengolahan &amp; Penjemputan</p>
            <p>Jl. Kemang Timur Dalam No. 18, Jakarta Selatan 12730</p>
          </div>
        </aside>
      </div>
    </section>
  );
};
