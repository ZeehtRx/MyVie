import Link from "next/link";
import { SITE_FULL_NAME } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/#tayang", label: "Sedang Tayang" },
  { href: "/#segera", label: "Segera Tayang" },
  { href: "/cari", label: "Cari Film" },
  { href: "/tiket", label: "Tiket Saya" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer no-print">
      <div className="container-x">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-[340px]">
            <Link href="/" className="brand-wordmark text-[26px]" aria-label="MyVie — beranda">
              MyVie
            </Link>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Pengalaman layar lebar pilihan dengan katalog film TMDB dan pemesanan tiket tanpa akun — dari pilih
              jadwal, kursi, hingga e-tiket terbit.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-9 gap-y-6 text-[13px]">
            <nav className="flex flex-col items-start gap-2" aria-label="Navigasi footer">
              <p className="font-bold text-mist">Navigasi</p>
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="footer-link">
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex max-w-[320px] flex-col gap-2 text-muted">
              <p className="font-bold text-mist">Catatan Prototipe</p>
              <span>Bioskop, jadwal, harga, kursi, dan pembayaran adalah simulasi.</span>
              <span>E-tiket tersimpan di browser perangkat yang dipakai memesan.</span>
              <span>
                Katalog film dan gambar berasal dari TMDB. Produk ini tidak didukung atau disertifikasi oleh TMDB.
              </span>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-between gap-2.5 border-t border-hairline pt-[18px] text-xs text-dim">
          <span>
            © {year} MyVie — {SITE_FULL_NAME}. Prototipe tugas RPL.
          </span>
          <span>Data film &amp; gambar: TMDB</span>
        </div>
      </div>
    </footer>
  );
}
