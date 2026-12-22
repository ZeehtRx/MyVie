import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Poster } from "@/components/poster";
import { SearchForm } from "@/components/search-form";
import { TmdbNotice } from "@/components/tmdb-notice";
import { formatVote, formatYear } from "@/lib/format";
import {
  getGenreNames,
  getNowPlaying,
  getTmdbSetupIssue,
  searchMovies,
  type TmdbMovieSummary,
} from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cari film",
  description: "Cari judul film di katalog MyVie lalu lihat jadwal dan pesan tiketnya tanpa akun.",
};

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const queryParams = await searchParams;
  const rawQuery = Array.isArray(queryParams.q) ? queryParams.q[0] : queryParams.q;
  const query = (rawQuery ?? "").trim().slice(0, 80);

  let results: TmdbMovieSummary[] = [];
  let suggestions: TmdbMovieSummary[] = [];

  try {
    if (query) {
      results = await searchMovies(query);
    } else {
      suggestions = (await getNowPlaying()).slice(0, 6);
    }
  } catch (error) {
    const issue = getTmdbSetupIssue(error);
    if (issue) return <TmdbNotice detail={issue} />;
    throw error;
  }

  return (
    <main className="container-x py-10 lg:py-14">
      <p className="eyebrow">Katalog film</p>
      <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.92] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
        Cari <em className="font-light">film</em>
      </h1>
      <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
        Ketuk judul film untuk melihat sinopsis, jadwal tayang, dan memesan tiket. Katalog diambil dari TMDB.
      </p>

      <SearchForm defaultValue={query} />

      {query ? (
        <section className="mt-10" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ink pb-3">
            <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em]">
              Hasil untuk <em className="font-light">“{query}”</em>
            </h2>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-soft">
              {results.length} film ditemukan
            </p>
          </div>

          {results.length ? (
            <ul>
              {results.map((movie) => {
                const genres = getGenreNames(movie.genre_ids).slice(0, 2);
                return (
                  <li key={movie.id} className="border-b border-rule">
                    <Link
                      href={`/film/${movie.id}`}
                      className="group grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 py-5 sm:grid-cols-[68px_minmax(0,1fr)_auto] sm:gap-6"
                    >
                      <div className="w-14 shrink-0 border border-ink/15 bg-paper-deep sm:w-[68px]">
                        <div className="aspect-[2/3] overflow-hidden">
                          <Poster path={movie.poster_path} title={movie.title} size="w342" sizes="68px" />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold leading-[1.08] tracking-[-0.015em] transition-colors group-hover:text-accent sm:text-2xl">
                          {movie.title}
                        </h3>
                        <p className="mt-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-soft sm:text-[11px]">
                          {formatYear(movie.release_date)}
                          {genres.length ? ` / ${genres.join(", ")}` : ""} / Rating {formatVote(movie.vote_average)}
                        </p>
                        {movie.overview ? (
                          <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{movie.overview}</p>
                        ) : null}
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 items-center justify-center border border-ink/30 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-paper-light"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-6 border border-ink/25 bg-paper-light px-5 py-10 sm:px-8">
              <h3 className="font-display text-3xl font-semibold leading-[1] tracking-[-0.02em]">
                Tidak ada film yang <em className="font-light">cocok.</em>
              </h3>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-soft">
                Coba kata kunci yang lebih pendek, periksa ejaan judulnya, atau gunakan judul asli film dalam bahasa
                Inggris.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/#tayang" className="btn btn-accent">
                  Lihat jadwal hari ini <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/cari" className="btn btn-outline">
                  Kosongkan pencarian
                </Link>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="mt-10" aria-label="Saran film">
          <div className="border-b border-ink pb-3">
            <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em]">
              Belum tahu mau nonton apa?
            </h2>
          </div>
          <p className="mt-4 text-sm text-ink-soft">Mulai dari film yang sedang tayang:</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {suggestions.map((movie) => (
              <Link
                key={movie.id}
                href={`/film/${movie.id}`}
                className="inline-flex min-h-11 items-center border border-ink/35 px-4 py-2 font-display text-lg font-medium leading-tight tracking-[-0.01em] transition-colors hover:border-accent hover:bg-accent hover:text-paper-light"
              >
                {movie.title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
