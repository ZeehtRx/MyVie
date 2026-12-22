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
    <main className="pb-6">
      <div className="container-x">
        <div className="section-header mb-3 items-end">
          <div>
            <p className="eyebrow mb-2">Katalog film</p>
            <h1 className="section-title text-[42px] sm:text-[48px]">Cari Film</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/#tayang" className="filter-chip">
              Sedang Tayang
            </Link>
            <Link href="/#segera" className="filter-chip">
              Segera Hadir
            </Link>
          </div>
        </div>
        <p className="max-w-xl text-[15px] leading-relaxed text-muted">
          Ketuk judul film untuk melihat sinopsis, jadwal tayang, dan memesan tiket. Katalog diambil dari TMDB.
        </p>

        <div className="card mt-6 max-w-2xl p-4 sm:p-5">
          <SearchForm defaultValue={query} />
        </div>

        {query ? (
          <section className="mt-9" aria-live="polite">
            <div className="section-header mb-5 items-end">
              <h2 className="section-title text-[26px] normal-case">Hasil untuk “{query}”</h2>
              <span className="badge-age">{results.length} film ditemukan</span>
            </div>

            {results.length ? (
              <ul className="movie-grid">
                {results.map((movie) => {
                  const genres = getGenreNames(movie.genre_ids).slice(0, 2);
                  const year = formatYear(movie.release_date);
                  return (
                    <li key={movie.id} className="min-w-0">
                      <Link href={`/film/${movie.id}`} className="movie-card group h-full">
                        <div className="poster-wrap">
                          <Poster
                            path={movie.poster_path}
                            title={movie.title}
                            size="w342"
                            sizes="(min-width: 1024px) 386px, (min-width: 769px) 31vw, (min-width: 481px) 46vw, 92vw"
                            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                          <div className="poster-badge-top">
                            <span className="badge-age">{year}</span>
                          </div>
                          {movie.vote_average > 0 ? (
                            <div className="poster-badge-right">
                              <span className="badge-imdb">TMDB {formatVote(movie.vote_average)}</span>
                            </div>
                          ) : null}
                          <div className="poster-hover-action">
                            <span className="btn btn-primary btn-sm btn-full">Lihat Detail</span>
                          </div>
                        </div>
                        <div className="movie-card-body">
                          <h3 className="movie-card-title">{movie.title}</h3>
                          <p className="movie-card-meta">
                            {genres.length ? genres.join(" | ") : "Film bioskop"} | {year}
                          </p>
                          {movie.overview ? (
                            <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-muted">{movie.overview}</p>
                          ) : null}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="card px-5 py-9 text-center sm:px-8 sm:py-11">
                <p className="eyebrow mb-2.5">Tidak ditemukan</p>
                <h3 className="font-display text-[30px] leading-none font-extrabold uppercase sm:text-4xl">
                  Tidak Ada Film yang Cocok
                </h3>
                <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
                  Coba kata kunci yang lebih pendek, periksa ejaan judulnya, atau gunakan judul asli film dalam bahasa
                  Inggris.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/#tayang" className="btn btn-primary btn-pill">
                    Lihat jadwal hari ini <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/cari" className="btn btn-secondary btn-pill">
                    Kosongkan pencarian
                  </Link>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="mt-10" aria-label="Saran film">
            <div className="section-header mb-4">
              <h2 className="section-title text-[26px]">Belum Tahu Mau Nonton Apa?</h2>
            </div>
            <p className="text-sm text-muted">Mulai dari film yang sedang tayang:</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {suggestions.map((movie) => (
                <Link key={movie.id} href={`/film/${movie.id}`} className="btn btn-secondary btn-sm btn-pill">
                  {movie.title}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
