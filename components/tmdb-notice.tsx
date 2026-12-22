import Link from "next/link";
import { ArrowRight } from "@/components/icons";

type TmdbNoticeProps = {
  detail?: string;
};

/** Ditampilkan saat TMDB_API_KEY belum diatur atau tidak valid. Tidak pernah memuat nilai key. */
export function TmdbNotice({ detail }: TmdbNoticeProps) {
  return (
    <main className="container-x flex min-h-[62vh] max-w-3xl flex-col justify-center py-14">
      <div className="card px-6 py-9 sm:px-9 sm:py-10">
        <p className="eyebrow mb-3">Katalog belum terhubung</p>
        <h1 className="font-display text-[44px] leading-[0.95] font-extrabold uppercase sm:text-5xl">
          API TMDB belum siap.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
          Halaman ini membutuhkan <code className="font-mono text-sm text-gold">TMDB_API_KEY</code> di environment
          server. Tambahkan variabel tersebut ke <code className="font-mono text-sm text-gold">.env.local</code> untuk
          pengembangan lokal, atau ke Environment Variables Vercel untuk situs produksi, lalu muat ulang halaman ini.
        </p>
        {detail ? (
          <p className="mt-4 rounded-xl border border-accent-line bg-accent-soft px-4 py-3 font-mono text-xs leading-relaxed text-accent-deep">
            {detail}
          </p>
        ) : null}
        <div className="mt-7">
          <Link href="/" className="btn btn-primary btn-pill">
            Muat ulang <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
