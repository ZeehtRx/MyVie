import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Play } from "@/components/icons";
import { Poster } from "@/components/poster";
import { ShowtimePicker } from "@/components/showtime-picker";
import { TmdbNotice } from "@/components/tmdb-notice";
import { Trailer } from "@/components/trailer";
import { getCityFromCookies } from "@/lib/city-server";
import { getCinemasByCity, getCityName } from "@/lib/cinemas";
import {
  formatDateLong,
  formatRuntime,
  formatVote,
  formatYear,
  todayJakarta,
} from "@/lib/format";
import { backdropSrcSet, backdropUrl } from "@/lib/images";
import { getBookingDates, getShowtimesForDay, isShowtimePast, type Showtime } from "@/lib/schedule";
import {
  getMovie,
  getMovieAgeRating,
  getMovieCast,
  getMovieDirector,
  getMovieGenres,
  getMovieTrailer,
  getNowPlaying,
  getTmdbSetupIssue,
  TmdbError,
  type TmdbMovieDetails,
} from "@/lib/tmdb";

export const dynamic = "force-dynamic";

type MoviePageProps = {
  params: Promise<{ id: string }>;
};

function parseMovieId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movieId = parseMovieId(id);
  if (!movieId) return { title: "Film tidak ditemukan" };

  try {
    const movie = await getMovie(movieId);
    const description = movie.overview?.trim()
      ? movie.overview.trim().slice(0, 160)
      : `Detail film ${movie.title} di MyVie: jadwal, sinopsis, dan pemesanan tiket tanpa akun.`;
    return { title: movie.title, description };
  } catch {
    return { title: "Detail film" };
  }
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params;
  const movieId = parseMovieId(id);
  if (!movieId) notFound();

  let movie: TmdbMovieDetails;
  let nowPlayingIds: Set<number>;

  try {
    const [details, nowPlaying] = await Promise.all([getMovie(movieId), getNowPlaying()]);
    movie = details;
    nowPlayingIds = new Set(nowPlaying.map((item) => item.id));
  } catch (error) {
    const issue = getTmdbSetupIssue(error);
    if (issue) return <TmdbNotice detail={issue} />;
    if (error instanceof TmdbError && error.status === 404) notFound();
    throw error;
  }

  const now = new Date();
  const isNowPlaying = nowPlayingIds.has(movie.id);
  const isUpcoming = !isNowPlaying && Boolean(movie.release_date) && movie.release_date >= todayJakarta(now);

  const city = await getCityFromCookies();
  const cityName = getCityName(city);
  const cinemas = getCinemasByCity(city);
  const dates = isNowPlaying ? getBookingDates(5, now) : [];

  const schedule: Record<string, Record<string, Showtime[]>> = {};
  for (const cinema of cinemas) {
    schedule[cinema.id] = {};
    for (const date of dates) {
      schedule[cinema.id][date] = getShowtimesForDay(movie.id, cinema.id, date).filter(
        (showtime) => !isShowtimePast(showtime.time, date, now),
      );
    }
  }

  // Bila jadwal hari ini sudah habis, langsung arahkan ke tanggal terdekat yang masih punya jadwal.
  const initialDate =
    dates.find((date) => cinemas.some((cinema) => (schedule[cinema.id]?.[date]?.length ?? 0) > 0)) ?? dates[0] ?? "";

  const genres = getMovieGenres(movie);
  const certification = getMovieAgeRating(movie);
  const director = getMovieDirector(movie);
  const cast = getMovieCast(movie);
  const trailer = getMovieTrailer(movie);
  const releaseLabel = movie.release_date ? formatDateLong(movie.release_date) : "Belum diumumkan";
  const statusLabel = isNowPlaying ? "Sedang tayang" : isUpcoming ? "Segera tayang" : "Tidak sedang tayang";

  return (
    <main className="pb-6">
      <div className="container-x">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="btn btn-ghost btn-sm btn-pill">
            <ArrowLeft className="h-4 w-4" /> Beranda
          </Link>
          <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-dim uppercase">Detail film</p>
        </div>

        <article>
          <header className="mt-4 mb-7">
            <div className="card overflow-hidden">
              <div className="relative h-[180px] sm:h-[260px]">
                {movie.backdrop_path ? (
                  <img
                    src={backdropUrl(movie.backdrop_path, "w1280")}
                    srcSet={backdropSrcSet(movie.backdrop_path)}
                    sizes="(min-width: 1240px) 1200px, 100vw"
                    alt={`Still film ${movie.title}`}
                    width={1280}
                    height={720}
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="hero-artwork" aria-hidden="true" />
                )}
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(180deg, rgba(9,9,11,0.2) 0%, #141417 100%)" }}
                  aria-hidden="true"
                />
              </div>

              <div className="relative z-10 -mt-[70px] flex flex-wrap gap-6 px-5 pb-6 sm:px-7 sm:pb-7">
                <div className="w-[112px] shrink-0 self-start overflow-hidden rounded-xl border border-strong bg-surface-2 sm:w-[140px]">
                  <div className="aspect-[2/3]">
                    <Poster
                      path={movie.poster_path}
                      title={movie.title}
                      priority
                      sizes="(min-width: 640px) 140px, 112px"
                    />
                  </div>
                </div>

                <div className="min-w-[240px] flex-1">
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    {isNowPlaying ? (
                      <span className="badge-status badge-paid">{statusLabel}</span>
                    ) : (
                      <span className="badge-done badge-status">{statusLabel}</span>
                    )}
                    {movie.vote_average > 0 ? (
                      <span className="badge-imdb">TMDB {formatVote(movie.vote_average)}</span>
                    ) : null}
                    {certification ? <span className="badge-age">Usia {certification}</span> : null}
                    {movie.runtime ? <span className="chip">{formatRuntime(movie.runtime)}</span> : null}
                    {genres.map((genre) => (
                      <span key={genre} className="chip">
                        {genre}
                      </span>
                    ))}
                  </div>

                  <h1 className="text-balance font-display text-[38px] leading-[0.98] font-extrabold uppercase sm:text-[48px]">
                    {movie.title}
                  </h1>

                  {movie.tagline ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted italic">{movie.tagline}</p>
                  ) : null}
                  {movie.original_title && movie.original_title !== movie.title ? (
                    <p className="mt-1.5 font-mono text-[10px] font-medium tracking-[0.12em] text-dim uppercase">
                      Judul asli: {movie.original_title}
                    </p>
                  ) : null}

                  <p className="mt-3.5 max-w-3xl text-sm leading-relaxed whitespace-pre-line text-muted">
                    {movie.overview?.trim() || "Sinopsis belum tersedia untuk film ini."}
                  </p>

                  <div className="mt-5 mb-5 flex flex-wrap items-center gap-2.5">
                    {trailer ? (
                      <Link href="#trailer" className="btn btn-primary btn-pill">
                        <Play className="h-[15px] w-[15px]" /> Tonton Trailer
                      </Link>
                    ) : null}
                    {isNowPlaying ? (
                      <Link href="#jadwal" className="btn btn-secondary btn-pill">
                        Pilih Jadwal <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Link href="/#tayang" className="btn btn-primary btn-pill">
                        Film Sedang Tayang <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>

                  <dl className="grid grid-cols-2 gap-4 border-t border-hairline pt-4 text-[13px] sm:grid-cols-4">
                    <div className="min-w-0">
                      <dt className="text-[11px] text-dim">Sutradara</dt>
                      <dd className="mt-0.5 font-semibold text-mist">{director ?? "—"}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11px] text-dim">Pemeran</dt>
                      <dd className="mt-0.5 line-clamp-3 font-semibold text-mist">
                        {cast.length ? cast.join(", ") : "—"}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11px] text-dim">Rilis</dt>
                      <dd className="mt-0.5 font-semibold text-mist">{releaseLabel}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11px] text-dim">Rating TMDB</dt>
                      <dd className="mt-0.5 font-semibold text-gold">
                        {formatVote(movie.vote_average)}
                        {movie.vote_average > 0 ? <span className="font-normal text-dim"> /10</span> : null}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </header>

          {isNowPlaying ? (
            <section id="jadwal" className="scroll-mt-24" aria-labelledby="jadwal-heading">
              <ShowtimePicker
                movieId={movie.id}
                dates={dates}
                initialDate={initialDate}
                cinemas={cinemas}
                cityId={city}
                cityName={cityName}
                schedule={schedule}
              />
            </section>
          ) : (
            <section aria-label="Status penayangan">
              <div className="card px-5 py-9 text-center sm:px-9 sm:py-10">
                <p className="eyebrow mb-2">{isUpcoming ? "Tiket belum dijual" : "Tidak sedang tayang"}</p>
                <h2 className="font-display text-[30px] leading-none font-extrabold uppercase sm:text-4xl">
                  {isUpcoming ? `Tayang Mulai ${releaseLabel}` : "Belum Tayang di MyVie"}
                </h2>
                <p className="mx-auto mt-3 mb-5 max-w-xl text-sm leading-relaxed text-muted">
                  {isUpcoming
                    ? "Film ini baru bisa dipesan setelah masuk daftar sedang tayang di program MyVie. Sementara itu, lihat film lain yang jadwalnya sudah tersedia."
                    : "Film ini tidak tercantum di daftar sedang tayang MyVie, jadi tiketnya belum bisa dipesan. Pilih film lain yang masih berjadwal."}
                </p>
                <Link href="/#tayang" className="btn btn-primary btn-pill">
                  Film yang sedang tayang <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          )}

          {trailer ? (
            <section id="trailer" className="mt-10 scroll-mt-24" aria-labelledby="trailer-heading">
              <div className="section-header">
                <h2 id="trailer-heading" className="section-title">
                  Trailer {formatYear(movie.release_date)}
                </h2>
                <span className="section-link pointer-events-none">Cuplikan Resmi</span>
              </div>
              <div className="card overflow-hidden p-2.5 sm:p-3">
                <Trailer videoKey={trailer.key} title={movie.title} />
              </div>
            </section>
          ) : null}
        </article>
      </div>
    </main>
  );
}
