import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[62vh] max-w-3xl flex-col justify-center py-14">
      <div className="card px-6 py-9 sm:px-9 sm:py-10">
        <p className="eyebrow mb-3">404 · Halaman tidak ditemukan</p>
        <h1 className="font-display text-[46px] leading-[0.92] font-extrabold uppercase sm:text-6xl">
          Tidak ada di program.
        </h1>
        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
          Halaman atau film yang kamu cari tidak tersedia. Mungkin sudah tidak tayang, atau tautannya keliru.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary btn-pill">
            Kembali ke beranda <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/cari" className="btn btn-secondary btn-pill">
            Cari film
          </Link>
        </div>
      </div>
    </main>
  );
}
