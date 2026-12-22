import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { Poster } from "@/components/poster";
import { ShowtimePicker } from "@/components/showtime-picker";
import { TmdbNotice } from "@/components/tmdb-notice";
import { Trailer } from "@/components/trailer";
import { getCityFromCookies } from "@/lib/city-server";
import { getCinemasByCity, getCityName } from "@/lib/cinemas";
import {
  cn,
  formatDateLong,
  formatRuntime,
  formatVote,
  formatYear,
  todayJakarta,
} from "@/lib/format";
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
    <main className="pb-4">
      <div className="container-x flex items-center justify-between gap-4 pt-6">
        <Link href="/" className="text-link inline-flex items-center gap-1.5 text-sm">
          <ArrowLeft className="h-4 w-4" /> Beranda
        </Link>
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-soft">Detail film</p>
      </div>

      <article>
        <header className="container-x pt-7 pb-12 lg:pt-10 lg:pb-16">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-[150px_minmax(0,1fr)] lg:grid-cols-12 lg:gap-x-12">
            <div className="self-start sm:row-span-2 lg:col-span-4 xl:col-span-3">
              <div className="relative ml-2 mt-2 w-[112px] sm:ml-2.5 sm:mt-2.5 sm:w-full">
                <div className="absolute -top-2.5 -left-2.5 h-full w-full border border-ink/70" aria-hidden="true" />
                <div className="relative aspect-[2/3] overflow-hidden border border-ink bg-paper-deep">
                  <Poster
                    path={movie.poster_path}
                    title={movie.title}
                    priority
                    sizes="(min-width: 1024px) 320px, 150px, 112px"
                  />
                </div>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-8 xl:col-span-9">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center border px-2.5 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.14em]",
                    isNowPlaying ? "border-ink bg-ink text-paper-light" : "border-ink/30 text-ink-soft",
                  )}
                >
                  {statusLabel}
                </span>
                {certification ? (
                  <span className="inline-flex items-center border border-ink/30 px-2.5 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.14em] text-ink-soft">
                    Usia {certification}
                  </span>
                ) : null}
              </div>

              <h1 className="mt-4 text-balance font-display text-[clamp(1.9rem,8vw,2.75rem)] font-semibold leading-[0.94] tracking-[-0.03em] lg:mt-5 lg:text-[clamp(2.75rem,5vw,4.6rem)]">
                {movie.title}
              </h1>

              {movie.tagline ? (
                <p className="mt-3 font-display text-lg italic leading-snug text-ink-soft sm:text-xl">{movie.tagline}</p>
              ) : null}

              {movie.original_title && movie.original_title !== movie.title ? (
                <p className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint">
                  Judul asli: {movie.original_title}
                </p>
              ) : null}
            </div>

            <div className="min-w-0 sm:col-start-2 lg:col-span-8 lg:col-start-5 xl:col-span-9 xl:col-start-4">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-rule py-5 sm:grid-cols-4">
                <div>
                  <dt className="eyebrow">Tanggal rilis</dt>
                  <dd className="mt-2 text-sm font-medium leading-snug">{releaseLabel}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Durasi</dt>
                  <dd className="mt-2 text-sm font-medium leading-snug">{formatRuntime(movie.runtime)}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Genre</dt>
                  <dd className="mt-2 text-sm font-medium leading-snug">{genres.length ? genres.join(", ") : "—"}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Rating TMDB</dt>
                  <dd className="mt-2 text-sm font-medium leading-snug">
                    {formatVote(movie.vote_average)}
                    {movie.vote_average > 0 ? <span className="font-normal text-ink-faint"> /10</span> : null}
                  </dd>
                </div>
              </dl>

              <p className="mt-6 max-w-3xl text-[15px] leading-[1.8] whitespace-pre-line text-ink-soft">
                {movie.overview?.trim() || "Sinopsis belum tersedia untuk film ini."}
              </p>

              <dl className="mt-7 grid gap-3 text-sm">
                <div className="flex gap-4">
                  <dt className="w-[84px] shrink-0 pt-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint">
                    Sutradara
                  </dt>
                  <dd className="min-w-0 flex-1">{director ?? "—"}</dd>
                </div>
                <div className="flex gap-4">
                  <dt className="w-[84px] shrink-0 pt-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint">
                    Pemain
                  </dt>
                  <dd className="min-w-0 flex-1">{cast.length ? cast.join(", ") : "—"}</dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        {isNowPlaying ? (
          <section id="jadwal" className="scroll-mt-20 border-t border-ink bg-paper-light/70" aria-labelledby="jadwal-heading">
            <div className="container-x py-12 lg:py-16">
              <ShowtimePicker
                movieId={movie.id}
                dates={dates}
                initialDate={initialDate}
                cinemas={cinemas}
                cityId={city}
                cityName={cityName}
                schedule={schedule}
              />
            </div>
          </section>
        ) : (
          <section className="border-t border-ink">
            <div className="container-x py-10 lg:py-12">
              <div className="flex flex-col gap-6 border border-ink/25 bg-paper-light px-5 py-7 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-8">
                <div className="max-w-xl">
                  <p className="eyebrow">{isUpcoming ? "Tiket belum dijual" : "Tidak sedang tayang"}</p>
                  <h2 className="mt-3 font-display text-3xl font-semibold leading-[1] tracking-[-0.025em] sm:text-4xl">
                    {isUpcoming ? (
                      <>
                        Tayang mulai <em className="font-light">{releaseLabel}.</em>
                      </>
                    ) : (
                      <>
                        Film ini sedang <em className="font-light">tidak tayang.</em>
                      </>
                    )}
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                    {isUpcoming
                      ? "Film ini baru bisa dipesan setelah masuk daftar sedang tayang di program MyVie. Sementara itu, lihat film lain yang jadwalnya sudah tersedia."
                      : "Film ini tidak tercantum di daftar sedang tayang MyVie, jadi tiketnya belum bisa dipesan. Pilih film lain yang masih berjadwal."}
                  </p>
                </div>
                <Link href="/#tayang" className="btn btn-accent shrink-0 self-start sm:self-auto">
                  Film yang sedang tayang <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {trailer ? (
          <section className="border-t border-ink" aria-labelledby="trailer-heading">
            <div className="container-x grid gap-7 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
              <div className="lg:col-span-4">
                <p className="eyebrow">Cuplikan resmi</p>
                <h2 id="trailer-heading" className="mt-3 font-display text-4xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-5xl">
                  Trailer <em className="font-light">{formatYear(movie.release_date)}</em>
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
                  Tonton cuplikan sebelum memilih jadwal. Video baru dimuat dari YouTube setelah tombol putar ditekan.
                </p>
              </div>
              <div className="lg:col-span-8">
                <Trailer videoKey={trailer.key} title={movie.title} />
              </div>
            </div>
          </section>
        ) : null}
      </article>
    </main>
  );
}
