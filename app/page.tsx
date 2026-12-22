import Link from "next/link";
import { ArrowDown, ArrowRight } from "@/components/icons";
import { Poster } from "@/components/poster";
import { TmdbNotice } from "@/components/tmdb-notice";
import { getCityFromCookies } from "@/lib/city-server";
import { getCinemasByCity, getCityName } from "@/lib/cinemas";
import {
  cn,
  formatDayNumber,
  formatMonthShort,
  formatMonthYear,
  formatReleaseDate,
  formatVote,
  formatYear,
  todayJakarta,
} from "@/lib/format";
import { backdropSrcSet, backdropUrl } from "@/lib/images";
import { buildBookingHref, getShowtimesForDay, isShowtimePast, type Showtime } from "@/lib/schedule";
import {
  getGenreNames,
  getNowPlaying,
  getTmdbSetupIssue,
  getUpcoming,
  pickFeatured,
  type TmdbMovieSummary,
} from "@/lib/tmdb";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    title: "Pilih film & jadwal",
    text: "Cek film yang sedang tayang atau cari judulnya, lalu tentukan tanggal, bioskop, dan jam.",
  },
  {
    title: "Tentukan kursi",
    text: "Denah studio Reguler 2D dan Premiere 2D. Pilih hingga enam kursi sekaligus.",
  },
  {
    title: "Isi data, bayar, tiket terbit",
    text: "Tanpa daftar akun. Cukup nama dan nomor WhatsApp, lalu e-tiket langsung tampil di layar.",
  },
];

export default async function HomePage() {
  let nowPlaying: TmdbMovieSummary[];
  let upcoming: TmdbMovieSummary[];

  try {
    [nowPlaying, upcoming] = await Promise.all([getNowPlaying(), getUpcoming()]);
  } catch (error) {
    const issue = getTmdbSetupIssue(error);
    if (issue) return <TmdbNotice detail={issue} />;
    throw error;
  }

  const now = new Date();
  const today = todayJakarta(now);
  const edition = formatMonthYear(now);
  const city = await getCityFromCookies();
  const cityName = getCityName(city);
  const cinemas = getCinemasByCity(city);
  const primaryCinema = cinemas[0] ?? null;
  const featured = pickFeatured(nowPlaying);

  const scheduleRows: { movie: TmdbMovieSummary; showtimes: Showtime[] }[] = nowPlaying.map((movie) => ({
    movie,
    showtimes: primaryCinema
      ? getShowtimesForDay(movie.id, primaryCinema.id, today).filter((showtime) => !isShowtimePast(showtime.time, today, now))
      : [],
  }));

  const visibleUpcoming = upcoming.slice(0, 10);
  const featuredGenres = featured ? getGenreNames(featured.genre_ids).slice(0, 3) : [];

  return (
    <main>
      {/* ------------------------------ Hero ------------------------------ */}
      {featured ? (
        <section className="border-b border-ink" aria-labelledby="hero-heading">
          <div className="container-x pt-5 pb-12 lg:pb-16">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-rule pb-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-soft">
              <p>Program bioskop · Edisi {edition}</p>
              <p>
                {cityName} · {cinemas.length} lokasi
              </p>
            </div>

            <div className="mt-8 grid items-center gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <p className="eyebrow">
                  <span className="text-accent">01</span> / Film unggulan
                </p>
                <h1
                  id="hero-heading"
                  className="mt-4 text-balance font-display text-[clamp(2.9rem,6.4vw,5.6rem)] font-semibold leading-[0.9] tracking-[-0.035em]"
                >
                  {featured.title}
                </h1>

                <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft sm:text-xs">
                  <span>{formatYear(featured.release_date)}</span>
                  {featuredGenres.length ? (
                    <>
                      <span className="text-accent" aria-hidden="true">/</span>
                      <span>{featuredGenres.join(", ")}</span>
                    </>
                  ) : null}
                  <span className="text-accent" aria-hidden="true">/</span>
                  <span>Rating TMDB {formatVote(featured.vote_average)}</span>
                </div>

                {featured.overview ? (
                  <p className="mt-5 line-clamp-4 max-w-xl text-[15px] leading-[1.75] text-ink-soft">{featured.overview}</p>
                ) : null}

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href={`/film/${featured.id}`} className="btn btn-accent">
                    Lihat film &amp; jadwal <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="#tayang" className="btn btn-outline">
                    Jadwal hari ini <ArrowDown className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <figure className="relative">
                  <div className="absolute -top-3 -right-3 hidden h-full w-full border border-ink sm:block" aria-hidden="true" />
                  <div className="relative aspect-[16/10] overflow-hidden border border-ink bg-paper-deep">
                    {featured.backdrop_path ? (
                      <img
                        src={backdropUrl(featured.backdrop_path, "w1280")}
                        srcSet={backdropSrcSet(featured.backdrop_path)}
                        sizes="(min-width: 1024px) 620px, 100vw"
                        alt={`Still film ${featured.title}`}
                        width={1280}
                        height={800}
                        fetchPriority="high"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-ink p-6 text-center font-display text-3xl italic text-paper-light">
                        {featured.title}
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between gap-4 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-soft">
                    <span className="truncate">Still · {featured.title}</span>
                    <span className="shrink-0 text-ink-faint">Gambar: TMDB</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------ Cara pesan ------------------------------ */}
      <section aria-label="Cara memesan tiket" className="border-b border-ink bg-paper-light">
        <div className="container-x grid md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className={cn(
                "flex gap-4 py-6 md:px-6 lg:px-8",
                index === 0 && "md:pl-0",
                index === STEPS.length - 1 && "md:pr-0",
                index > 0 && "border-t border-rule md:border-t-0 md:border-l",
              )}
            >
              <span className="pt-1 font-mono text-[11px] font-medium text-accent">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="font-display text-xl font-semibold leading-tight tracking-[-0.015em]">{step.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ Sedang tayang ------------------------------ */}
      <section id="tayang" className="scroll-mt-20 border-b border-ink">
        <div className="container-x py-14 lg:py-20">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">
                <span className="text-accent">02</span> / Sedang tayang
              </p>
              <h2 className="mt-3 font-display text-5xl font-semibold leading-[0.92] tracking-[-0.03em] sm:text-6xl">
                Jadwal <em className="font-light">hari ini</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ink-soft">
              Pilih jam tayang untuk langsung memilih kursi. Jam di bawah adalah jadwal hari ini di{" "}
              <strong className="font-semibold text-ink">{primaryCinema?.name ?? "bioskop terdekat"}</strong>, {cityName}.
            </p>
          </div>

          {scheduleRows.length ? (
            <ol className="mt-9 border-t border-ink">
              {scheduleRows.map(({ movie, showtimes }, index) => {
                const year = formatYear(movie.release_date);
                const genres = getGenreNames(movie.genre_ids).slice(0, 2);
                return (
                  <li
                    key={movie.id}
                    className="grid grid-cols-[68px_minmax(0,1fr)] items-start gap-x-4 gap-y-4 border-b border-rule py-5 md:grid-cols-[36px_84px_minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:gap-x-6"
                  >
                    <span className="hidden font-mono text-[11px] font-medium text-ink-faint md:block">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <Link
                      href={`/film/${movie.id}`}
                      className="block w-[68px] shrink-0 border border-ink/15 bg-paper-deep md:w-[84px]"
                      aria-label={`Detail film ${movie.title}`}
                    >
                      <div className="aspect-[2/3] overflow-hidden">
                        <Poster path={movie.poster_path} title={movie.title} size="w342" sizes="84px" />
                      </div>
                    </Link>

                    <div className="min-w-0">
                      <h3>
                        <Link
                          href={`/film/${movie.id}`}
                          className="font-display text-[1.45rem] font-semibold leading-[1.05] tracking-[-0.02em] decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent hover:underline md:text-[1.65rem]"
                        >
                          {movie.title}
                        </Link>
                      </h3>
                      <p className="mt-2 font-mono text-[10px] font-medium uppercase leading-relaxed tracking-[0.12em] text-ink-soft sm:text-[11px]">
                        {year}
                        {genres.length ? ` / ${genres.join(", ")}` : ""} / Rating {formatVote(movie.vote_average)}
                      </p>
                    </div>

                    <div className="col-span-2 md:col-span-1">
                      {showtimes.length ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {showtimes.slice(0, 3).map((showtime) => (
                            <Link
                              key={showtime.key}
                              href={buildBookingHref(showtime)}
                              className="time-chip"
                              title={`${showtime.formatLabel} · ${showtime.studioName}`}
                              aria-label={`Pesan tiket ${movie.title} pukul ${showtime.time}, ${showtime.formatLabel}, ${showtime.studioName}`}
                            >
                              {showtime.time}
                            </Link>
                          ))}
                          <Link
                            href={`/film/${movie.id}#jadwal`}
                            className="ml-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-accent hover:decoration-accent sm:text-[11px]"
                          >
                            {showtimes.length > 3 ? `+${showtimes.length - 3} jadwal` : "Semua jadwal"}
                          </Link>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          <span className="text-sm text-ink-soft">Jadwal hari ini sudah selesai.</span>
                          <Link href={`/film/${movie.id}#jadwal`} className="text-link text-sm">
                            Lihat jadwal berikutnya
                          </Link>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="mt-9 border border-ink/25 bg-paper-light px-6 py-10">
              <p className="font-display text-2xl font-semibold">Belum ada film yang sedang tayang.</p>
              <p className="mt-2 text-sm text-ink-soft">Coba muat ulang halaman atau cari judul lain di katalog.</p>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------ Segera tayang ------------------------------ */}
      {visibleUpcoming.length ? (
        <section id="segera" className="scroll-mt-20 border-b border-ink">
          <div className="container-x py-14 lg:py-20">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="eyebrow">
                  <span className="text-accent">03</span> / Segera tayang
                </p>
                <h2 className="mt-3 font-display text-5xl font-semibold leading-[0.92] tracking-[-0.03em] sm:text-6xl">
                  Akan segera <em className="font-light">tayang</em>
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-ink-soft">
                Sudah masuk program bioskop, tiketnya belum dijual. Buka halaman film untuk melihat sinopsis dan
                cuplikannya.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
              {visibleUpcoming.map((movie, index) => (
                <Link key={movie.id} href={`/film/${movie.id}`} className="group flex flex-col">
                  <div className="relative aspect-[2/3] overflow-hidden border border-ink/20 bg-paper-deep">
                    <Poster
                      path={movie.poster_path}
                      title={movie.title}
                      sizes="(min-width: 1024px) 230px, (min-width: 640px) 30vw, 46vw"
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    {movie.release_date ? (
                      <span className="absolute top-2 left-2 border border-ink/15 bg-paper-light px-2 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.1em] text-ink">
                        {formatDayNumber(movie.release_date)} {formatMonthShort(movie.release_date)}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-semibold leading-[1.08] tracking-[-0.015em] transition-colors group-hover:text-accent">
                    {movie.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{formatReleaseDate(movie.release_date)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------ Ajakan cari film ------------------------------ */}
      <section>
        <div className="container-x flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between lg:py-12">
          <div>
            <p className="eyebrow">Katalog lengkap</p>
            <p className="mt-2 max-w-xl font-display text-[1.7rem] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-3xl">
              Tidak menemukan judulnya di daftar? <em className="font-light">Cari di katalog film.</em>
            </p>
          </div>
          <Link href="/cari" className="btn btn-outline shrink-0 self-start sm:self-auto">
            Cari film <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
