"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight } from "@/components/icons";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-x flex min-h-[62vh] max-w-3xl flex-col justify-center py-14">
      <div className="card px-6 py-9 sm:px-9 sm:py-10">
        <p className="eyebrow mb-3">Katalog sedang gangguan</p>
        <h1 className="font-display text-[42px] leading-[0.95] font-extrabold uppercase sm:text-5xl">
          Film belum bisa dimuat.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
          TMDB sedang tidak dapat diakses atau koneksi terputus. Coba lagi beberapa saat lagi — tidak perlu memuat
          ulang seluruh browser.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-primary btn-pill">
            Coba lagi <ArrowRight className="h-4 w-4" />
          </button>
          <Link href="/" className="btn btn-secondary btn-pill">
            Ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
