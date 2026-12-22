import Link from "next/link";
import { SITE_FULL_NAME } from "@/lib/format";

const NAV_LINKS = [
  { href: "/#tayang", label: "Sedang Tayang" },
  { href: "/#segera", label: "Segera Tayang" },
  { href: "/cari", label: "Cari Film" },
  { href: "/tiket", label: "Tiket Saya" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-ink bg-ink text-paper-light">
      <div className="container-x pt-14 pb-8 lg:pt-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="font-display text-5xl font-semibold leading-none tracking-[-0.035em] sm:text-6xl">
              MyVie<span className="text-accent">.</span>
            </p>
            <p className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-paper-light/50">
              {SITE_FULL_NAME} · Prototipe pemesanan tiket bioskop
            </p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-paper-light/65">
              Program bioskop mingguan dengan katalog film dari TMDB. Pilih jadwal, tentukan kursi, isi data pemesan,
              dan e-tiket langsung terbit — tanpa membuat akun.
            </p>
          </div>

          <nav className="lg:col-span-3" aria-label="Navigasi footer">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-paper-light/45">Jelajahi</p>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-paper-light/80 underline-offset-4 transition-colors hover:text-paper-light hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-paper-light/45">
              Catatan prototipe
            </p>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-paper-light/65">
              <li>Bioskop, jadwal, harga, dan kursi terisi adalah data simulasi.</li>
              <li>Pembayaran disimulasikan — tidak ada transaksi uang nyata.</li>
              <li>E-tiket tersimpan di browser perangkat yang dipakai memesan.</li>
              <li>
                Katalog film dan gambar berasal dari TMDB. Produk ini tidak didukung atau disertifikasi oleh TMDB.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-paper-light/15 pt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper-light/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} MyVie — {SITE_FULL_NAME}. Prototipe tugas RPL.</p>
          <p>Data film &amp; gambar: TMDB</p>
        </div>
      </div>
    </footer>
  );
}
