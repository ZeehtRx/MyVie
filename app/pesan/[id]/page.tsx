import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingFlow } from "@/components/booking-flow";
import { ArrowRight } from "@/components/icons";
import { TmdbNotice } from "@/components/tmdb-notice";
import { getCinemaById } from "@/lib/cinemas";
import { formatYear } from "@/lib/format";
import { buildScheduleKey, findShowtime, type Showtime } from "@/lib/schedule";
import {
  getMovie,
  getMovieGenres,
  getNowPlaying,
  getTmdbSetupIssue,
  TmdbError,
  type TmdbMovieDetails,
} from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pemesanan tiket",
  description: "Pilih kursi, isi data pemesan, dan selesaikan pembayaran tiruan MyVie tanpa akun.",
};

type BookingPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parseMovieId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export default async function BookingPage({ params, searchParams }: BookingPageProps) {
  const { id } = await params;
  const query = await searchParams;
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
  const cinema = getCinemaById(firstValue(query.bioskop));
  const studioId = Number(firstValue(query.studio));
  const date = firstValue(query.tgl);
  const time = firstValue(query.jam);

  let showtime: Showtime | null = null;
  if (nowPlayingIds.has(movie.id) && cinema && Number.isInteger(studioId) && date && time) {
    showtime = findShowtime(movie.id, cinema.id, date, time, studioId, now);
  }

  if (!showtime || !cinema) {
    const isNotScheduled = !nowPlayingIds.has(movie.id);
    return (
      <main className="container-x py-14 lg:py-20">
        <div className="mx-auto max-w-xl">
          <p className="eyebrow">Pemesanan tiket</p>
          <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-6xl">
            {isNotScheduled ? (
              <>
                Tiket belum <em className="font-light">tersedia.</em>
              </>
            ) : (
              <>
                Jadwal tidak <em className="font-light">tersedia.</em>
              </>
            )}
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
            {isNotScheduled
              ? "Film ini belum masuk daftar sedang tayang, jadi belum bisa dipesan. Lihat film lain yang jadwalnya sudah tersedia."
              : "Jadwal yang kamu buka sudah lewat, tidak lengkap, atau bukan bagian dari program yang berlaku. Pilih ulang jadwal dari halaman film."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/film/${movie.id}#jadwal`} className="btn btn-accent">
              Pilih jadwal lain <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#tayang" className="btn btn-outline">
              Film sedang tayang
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const genres = getMovieGenres(movie).slice(0, 2);
  const scheduleKey = buildScheduleKey(movie.id, cinema.id, showtime.date, showtime.time, showtime.studioId);

  return (
    <main className="container-x pt-6 pb-16 lg:pt-8 lg:pb-20">
      <BookingFlow
        movie={{
          id: movie.id,
          title: movie.title,
          posterPath: movie.poster_path,
          year: formatYear(movie.release_date),
          genres,
        }}
        cinema={cinema}
        showtime={showtime}
        scheduleKey={scheduleKey}
      />
    </main>
  );
}
