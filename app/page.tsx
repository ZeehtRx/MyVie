import Link from "next/link";
import { CitySelect } from "@/components/city-select";
import { HeroSpotlight, type HeroMovie } from "@/components/hero-spotlight";
import { ArrowRight } from "@/components/icons";
import { Poster } from "@/components/poster";
import { SearchForm } from "@/components/search-form";
import { TmdbNotice } from "@/components/tmdb-notice";
import { getCityFromCookies } from "@/lib/city-server";
import { getCinemasByCity, getCityName } from "@/lib/cinemas";
import {
  formatDateLong,
  formatDateMedium,
  formatVote,
  formatYear,
  todayJakarta,
} from "@/lib/format";
import { buildBookingHref, getShowtimesForDay, isShowtimePast, type Showtime } from "@/lib/schedule";
import {
  getGenreNames,
  getNowPlaying,
  getTmdbSetupIssue,
  getUpcoming,
  type TmdbMovieSummary,
} from "@/lib/tmdb";

export const dynamic = "force-dynamic";

/** Latar kursi bioskop untuk banner BIOSKOP, mengikuti ilustrasi arsip SINEKALA. */
function CinemaSeatsArt() {
  const rows = Array.from({ length: 5 }, (_, row) => {
    const y = 60 + row * 44;
    const count = 9 + row;
    const width = 44 + row * 10;
    const gap = 12 + row * 3;
    const totalWidth = count * width + (count - 1) * gap;
    const startX = (1200 - totalWidth) / 2;
    const opacity = 0.25 + row * 0.14;
    return Array.from({ length: count }, (_, col) => {
      const x = startX + col * (width + gap);
      return (
        <rect
          key={`${row}-${col}`}
          x={x}
          y={y}
          width={width}
          height={28 + row * 6}
          rx={10}
          fill="#6E1212"
          opacity={opacity}
          stroke="#9E1E1E"
          strokeOpacity={opacity * 0.8}
          strokeWidth={1}
        />
      );
    });
  });

  return (
    <svg
      viewBox="0 0 1200 320"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="myvieCineGlow" cx="50%" cy="20%" r="75%">
          <stop offset="0%" stopColor="#7A1313" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="1" />
        </radialGradient>
        <linearGradient id="myvieCineFade" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#09090B" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0.96" />
        </linearGradient>
      </defs>
      <rect width="1200" height="320" fill="url(#myvieCineGlow)" />
      {rows}
      <rect width="1200" height="320" fill="url(#myvieCineFade)" />
    </svg>
  );
}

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
  const dateLabel = formatDateLong(today);
  const city = await getCityFromCookies();
  const cityName = getCityName(city);
  const cinemas = getCinemasByCity(city);
  const primaryCinema = cinemas[0] ?? null;

  // Sorotan utama: utamakan film terpopuler yang punya still, lalu film populer lain sebagai slide cadangan.
  const heroMovies: HeroMovie[] = [...nowPlaying]
    .sort(
      (a, b) =>
        Number(Boolean(b.backdrop_path)) - Number(Boolean(a.backdrop_path)) ||
        (b.popularity ?? 0) - (a.popularity ?? 0),
    )
    .slice(0, 5)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      backdropPath: movie.backdrop_path,
      releaseDate: movie.release_date,
      genres: getGenreNames(movie.genre_ids).slice(0, 3),
      overview: movie.overview,
      vote: movie.vote_average,
    }));

  const scheduleRows: { movie: TmdbMovieSummary; showtimes: Showtime[] }[] = nowPlaying.map((movie) => ({
    movie,
    showtimes: primaryCinema
      ? getShowtimesForDay(movie.id, primaryCinema.id, today).filter((showtime) => !isShowtimePast(showtime.time, today, now))
      : [],
  }));

  const visibleUpcoming = upcoming.slice(0, 8);

  return (
    <main className="pb-12 lg:pb-16">
      <div className="container-x">
        <div className="sub-header">
          <div className="sub-header-left">
            <span className="date-label">{dateLabel}</span>
            <span className="divider-pipe" aria-hidden="true">
              |
            </span>
            <CitySelect initialCity={city} />
            <span className="hidden text-xs text-dim sm:inline">
              {cinemas.length} bioskop · {cityName}
            </span>
          </div>
          <SearchForm className="w-full sm:w-[300px] lg:w-[360px]" />
        </div>

        <HeroSpotlight movies={heroMovies} cityName={cityName} />

        {/* ------------------------------ Sedang tayang ------------------------------ */}
        <section id="tayang" className="scroll-mt-24" aria-labelledby="tayang-heading">
          <div className="section-header">
            <h2 id="tayang-heading" className="section-title">
              Sedang Tayang
            </h2>
            <Link href="/cari" className="section-link">
              Cari Film Lain <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {scheduleRows.length ? (
            <ol className="movie-grid">
              {scheduleRows.map(({ movie, showtimes }) => {
                const year = formatYear(movie.release_date);
                const genres = getGenreNames(movie.genre_ids).slice(0, 2);
                return (
                  <li key={movie.id} className="min-w-0">
                    <article className="movie-card h-full">
                      <div className="poster-wrap">
                        <Link
                          href={`/film/${movie.id}`}
                          className="block h-full w-full"
                          aria-label={`Detail film ${movie.title}`}
                          tabIndex={-1}
                        >
                          <Poster
                            path={movie.poster_path}
                            title={movie.title}
                            sizes="(min-width: 1024px) 386px, (min-width: 769px) 31vw, (min-width: 481px) 46vw, 92vw"
                          />
                        </Link>
                        {movie.vote_average > 0 ? (
                          <div className="poster-badge-top">
                            <span className="badge-imdb">TMDB {formatVote(movie.vote_average)}</span>
                          </div>
                        ) : null}
                        {year !== "—" ? (
                          <div className="poster-badge-right">
                            <span className="badge-age">{year}</span>
                          </div>
                        ) : null}
                        <div className="poster-hover-action">
                          <Link href={`/film/${movie.id}#jadwal`} className="btn btn-primary btn-sm btn-full">
                            Pilih Jadwal
                          </Link>
                        </div>
                      </div>

                      <div className="movie-card-body">
                        <h3>
                          <Link href={`/film/${movie.id}`} className="movie-card-title block">
                            {movie.title}
                          </Link>
                        </h3>
                        <p className="movie-card-meta">
                          {genres.length ? genres.join(" | ") : "Film bioskop"} | {year}
                        </p>

                        <div className="movie-card-showtimes">
                          <span className="showtimes-label">
                            Jadwal hari ini{primaryCinema ? ` · ${primaryCinema.name}` : ""}
                          </span>
                          {showtimes.length ? (
                            <div className="flex flex-wrap items-center gap-2">
                              {showtimes.slice(0, 3).map((showtime) => (
                                <Link
                                  key={showtime.key}
                                  href={buildBookingHref(showtime)}
                                  className="time-chip time-chip-sm"
                                  title={`${showtime.formatLabel} · ${showtime.studioName}`}
                                  aria-label={`Pesan tiket ${movie.title} pukul ${showtime.time}, ${showtime.formatLabel}, ${showtime.studioName}`}
                                >
                                  {showtime.time}
                                </Link>
                              ))}
                              <Link href={`/film/${movie.id}#jadwal`} className="section-link ml-1 text-xs">
                                {showtimes.length > 3 ? `+${showtimes.length - 3} jadwal` : "Semua jadwal"}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          ) : (
                            <p className="text-xs leading-relaxed text-muted">
                              Jadwal hari ini sudah selesai.{" "}
                              <Link href={`/film/${movie.id}#jadwal`} className="text-link">
                                Lihat jadwal berikutnya
                              </Link>
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="card px-6 py-10">
              <p className="font-display text-2xl font-bold">Belum ada film yang sedang tayang.</p>
              <p className="mt-2 text-sm text-muted">Coba muat ulang halaman atau cari judul lain di katalog.</p>
            </div>
          )}
        </section>

        {/* ------------------------------ Segera hadir ------------------------------ */}
        {visibleUpcoming.length ? (
          <section id="segera" className="mt-12 scroll-mt-24" aria-labelledby="segera-heading">
            <div className="section-header">
              <h2 id="segera-heading" className="section-title">
                Segera Hadir
              </h2>
              <Link href="/cari" className="section-link">
                Lihat Katalog <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="movie-grid-4">
              {visibleUpcoming.map((movie) => {
                const genres = getGenreNames(movie.genre_ids).slice(0, 2);
                return (
                  <Link key={movie.id} href={`/film/${movie.id}`} className="movie-card group">
                    <div className="poster-wrap">
                      <Poster
                        path={movie.poster_path}
                        title={movie.title}
                        sizes="(min-width: 1024px) 286px, (min-width: 641px) 24vw, (min-width: 481px) 45vw, 92vw"
                        className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      {movie.release_date ? (
                        <div className="poster-badge-top">
                          <span className="badge-age">{formatDateMedium(movie.release_date)}</span>
                        </div>
                      ) : null}
                    </div>
                    <div className="movie-card-body">
                      <h3 className="movie-card-title">{movie.title}</h3>
                      <p className="movie-card-meta">
                        {genres.length ? genres.join(" | ") : "Film bioskop"} | Segera tayang
                      </p>
                      <div className="mt-2">
                        <span className="btn btn-ghost btn-sm btn-full">Lihat Detail</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* ------------------------------ Banner bioskop ------------------------------ */}
        <section id="bioskop" className="editorial-cinema scroll-mt-24" aria-labelledby="bioskop-heading">
          <div className="editorial-cinema-bg">
            <CinemaSeatsArt />
          </div>
          <div className="editorial-cinema-content">
            <div>
              <div className="editorial-kicker">Studio Unggulan</div>
              <div className="editorial-giant-word">BIOSKOP</div>
            </div>
            <div className="max-w-[340px]">
              <h2 id="bioskop-heading" className="font-display text-[28px] leading-tight font-bold">
                {primaryCinema ? primaryCinema.name : `Bioskop ${cityName}`}
              </h2>
              <p className="mt-1 mb-3.5 text-[13px] leading-relaxed text-muted">
                {[primaryCinema?.area, cityName, "Reguler 2D", "Premiere 2D"].filter(Boolean).join(" | ")}
              </p>
              <Link href="#tayang" className="btn btn-primary btn-pill">
                Pesan Tiket
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
