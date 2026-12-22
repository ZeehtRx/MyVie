import { addDays, currentMinutesJakarta, minutesToTime, timeToMinutes, todayJakarta } from "@/lib/format";

export type StudioFormat = "reguler" | "premiere";

export type Studio = {
  id: number;
  name: string;
  format: StudioFormat;
  formatLabel: string;
  price: number;
};

/*
 * Semua bioskop memakai studio, harga, dan slot jam yang sama.
 * Jam tayang digeser secara deterministik per film/bioskop/studio
 * supaya setiap film punya jadwal yang berbeda namun tetap konsisten.
 */
export const STUDIOS: Studio[] = [
  { id: 1, name: "Studio 1", format: "reguler", formatLabel: "Reguler 2D", price: 45000 },
  { id: 2, name: "Studio 2", format: "reguler", formatLabel: "Reguler 2D", price: 45000 },
  { id: 3, name: "Studio 3", format: "premiere", formatLabel: "Premiere 2D", price: 70000 },
  { id: 4, name: "Studio 4", format: "premiere", formatLabel: "Premiere 2D", price: 70000 },
];

const BASE_SLOTS: Record<number, string[]> = {
  1: ["11:00", "13:40", "16:20", "19:00", "21:35"],
  2: ["11:45", "14:15", "16:50", "19:30"],
  3: ["12:30", "15:15", "18:00", "20:45"],
  4: ["11:15", "13:55", "16:35", "19:15", "22:00"],
};

export const BOOKING_WINDOW_DAYS = 5;

export type Showtime = {
  movieId: number;
  cinemaId: string;
  date: string;
  time: string;
  studioId: number;
  studioName: string;
  format: StudioFormat;
  formatLabel: string;
  price: number;
  key: string;
};

export function buildScheduleKey(
  movieId: number,
  cinemaId: string,
  date: string,
  time: string,
  studioId: number,
): string {
  return `${movieId}|${cinemaId}|${date}|${time}|${studioId}`;
}

export function getStudioById(studioId: number): Studio | null {
  return STUDIOS.find((studio) => studio.id === studioId) ?? null;
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Daftar tanggal yang bisa dipesan: hari ini sampai beberapa hari ke depan (waktu Jakarta). */
export function getBookingDates(count: number = BOOKING_WINDOW_DAYS, now: Date = new Date()): string[] {
  const today = todayJakarta(now);
  return Array.from({ length: count }, (_, index) => addDays(today, index));
}

/** Semua jadwal untuk satu film di satu bioskop pada satu tanggal, terurut berdasarkan jam. */
export function getShowtimesForDay(movieId: number, cinemaId: string, date: string): Showtime[] {
  const showtimes: Showtime[] = [];

  for (const studio of STUDIOS) {
    const slots = BASE_SLOTS[studio.id] ?? [];
    const shift = (hashString(`${movieId}|${cinemaId}|${date}|${studio.id}`) % 4) * 10;

    for (const slot of slots) {
      const time = minutesToTime(timeToMinutes(slot) + shift);
      showtimes.push({
        movieId,
        cinemaId,
        date,
        time,
        studioId: studio.id,
        studioName: studio.name,
        format: studio.format,
        formatLabel: studio.formatLabel,
        price: studio.price,
        key: buildScheduleKey(movieId, cinemaId, date, time, studio.id),
      });
    }
  }

  return showtimes.sort((a, b) => a.time.localeCompare(b.time) || a.studioId - b.studioId);
}

export function isShowtimePast(time: string, date: string, now: Date = new Date()): boolean {
  const today = todayJakarta(now);
  if (date < today) return true;
  if (date > today) return false;
  return timeToMinutes(time) < currentMinutesJakarta(now);
}

/** Cari satu jadwal yang valid. Mengembalikan null bila tidak ada atau sudah lewat. */
export function findShowtime(
  movieId: number,
  cinemaId: string,
  date: string,
  time: string,
  studioId: number,
  now: Date = new Date(),
): Showtime | null {
  if (!getBookingDates(BOOKING_WINDOW_DAYS, now).includes(date)) return null;
  const match = getShowtimesForDay(movieId, cinemaId, date).find(
    (showtime) => showtime.time === time && showtime.studioId === studioId,
  );
  if (!match) return null;
  if (isShowtimePast(match.time, match.date, now)) return null;
  return match;
}

/** URL halaman pemesanan untuk sebuah jadwal. */
export function buildBookingHref(showtime: Pick<Showtime, "movieId" | "cinemaId" | "date" | "time" | "studioId">): string {
  const params = new URLSearchParams({
    bioskop: showtime.cinemaId,
    tgl: showtime.date,
    jam: showtime.time,
    studio: String(showtime.studioId),
  });
  return `/pesan/${showtime.movieId}?${params.toString()}`;
}
