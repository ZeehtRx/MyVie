import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[62vh] max-w-3xl flex-col justify-center py-16">
      <p className="eyebrow">404 · Halaman tidak ditemukan</p>
      <h1 className="mt-4 font-display text-6xl font-semibold leading-[0.9] tracking-[-0.03em] sm:text-7xl">
        Tidak ada di <em className="font-light">program.</em>
      </h1>
      <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft">
        Halaman atau film yang kamu cari tidak tersedia. Mungkin sudah tidak tayang, atau tautannya keliru.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-accent">
          Kembali ke beranda <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/cari" className="btn btn-outline">
          Cari film
        </Link>
      </div>
    </main>
  );
}
