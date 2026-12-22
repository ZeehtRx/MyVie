import Link from "next/link";
import { ArrowRight } from "@/components/icons";

type TmdbNoticeProps = {
  detail?: string;
};

/** Ditampilkan saat TMDB_API_KEY belum diatur atau tidak valid. Tidak pernah memuat nilai key. */
export function TmdbNotice({ detail }: TmdbNoticeProps) {
  return (
    <main className="container-x flex min-h-[62vh] max-w-3xl flex-col justify-center py-16">
      <p className="eyebrow">Katalog belum terhubung</p>
      <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-6xl">
        API TMDB belum <em className="font-light">siap.</em>
      </h1>
      <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft">
        Halaman ini membutuhkan <code className="font-mono text-sm text-ink">TMDB_API_KEY</code> di environment server.
        Tambahkan variabel tersebut ke <code className="font-mono text-sm text-ink">.env.local</code> untuk pengembangan
        lokal, atau ke Environment Variables Vercel untuk situs produksi, lalu muat ulang halaman ini.
      </p>
      {detail ? (
        <p className="mt-4 border-l-2 border-accent pl-3 font-mono text-xs leading-relaxed text-ink-soft">{detail}</p>
      ) : null}
      <div className="mt-8">
        <Link href="/" className="btn btn-outline">
          Muat ulang <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
