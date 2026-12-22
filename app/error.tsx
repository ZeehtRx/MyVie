"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight } from "@/components/icons";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-x flex min-h-[62vh] max-w-3xl flex-col justify-center py-16">
      <p className="eyebrow">Katalog sedang gangguan</p>
      <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-6xl">
        Film belum bisa <em className="font-light">dimuat.</em>
      </h1>
      <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft">
        TMDB sedang tidak dapat diakses atau koneksi terputus. Coba lagi beberapa saat lagi — tidak perlu memuat ulang
        seluruh browser.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-accent">
          Coba lagi <ArrowRight className="h-4 w-4" />
        </button>
        <Link href="/" className="btn btn-outline">
          Ke beranda
        </Link>
      </div>
    </main>
  );
}
