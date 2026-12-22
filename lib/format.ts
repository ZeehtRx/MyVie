export const JAKARTA_TZ = "Asia/Jakarta";
export const SITE_NAME = "MyVie";
export const SITE_FULL_NAME = "MyMovie";

const datePartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: JAKARTA_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timePartsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: JAKARTA_TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Tanggal hari ini (YYYY-MM-DD) menurut zona waktu Jakarta. */
export function todayJakarta(now: Date = new Date()): string {
  const parts = datePartsFormatter.formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Menit sejak tengah malam menurut zona waktu Jakarta. */
export function currentMinutesJakarta(now: Date = new Date()): number {
  const parts = timePartsFormatter.formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(total: number): string {
  const normalized = ((total % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Tambah/kurangi hari pada string YYYY-MM-DD tanpa terpengaruh zona waktu lokal. */
export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

/** Date object untuk tanggal kalender Indonesia (pukul 12.00 WIB). */
export function dateFromIso(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00+07:00`);
}

export function formatDateLong(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: JAKARTA_TZ,
  }).format(dateFromIso(isoDate));
}

export function formatDateMedium(
  isoDate: string,
  options: { weekday?: boolean; year?: boolean } = {},
): string {
  return new Intl.DateTimeFormat("id-ID", {
    ...(options.weekday ? { weekday: "short" } : {}),
    day: "numeric",
    month: "short",
    ...(options.year === false ? {} : { year: "numeric" }),
    timeZone: JAKARTA_TZ,
  }).format(dateFromIso(isoDate));
}

export function formatWeekdayShort(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: JAKARTA_TZ }).format(dateFromIso(isoDate));
}

export function formatDayNumber(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", timeZone: JAKARTA_TZ }).format(dateFromIso(isoDate));
}

export function formatMonthShort(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: JAKARTA_TZ }).format(dateFromIso(isoDate));
}

export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: JAKARTA_TZ }).format(date);
}

export function formatReleaseDate(isoDate: string | undefined | null): string {
  if (!isoDate) return "Tanggal belum diumumkan";
  return `Tayang ${formatDateMedium(isoDate)}`;
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return "—";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours && rest) return `${hours}j ${rest}m`;
  if (hours) return `${hours}j`;
  return `${rest}m`;
}

export function formatVote(vote: number | null | undefined): string {
  if (!vote || vote <= 0) return "—";
  return vote.toFixed(1).replace(".", ",");
}

export function formatYear(releaseDate: string | undefined | null): string {
  if (!releaseDate || releaseDate.length < 4) return "—";
  return releaseDate.slice(0, 4);
}

const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatIDR(amount: number): string {
  return `Rp${rupiahFormatter.format(amount)}`;
}

/** Tanggal + jam lokal untuk stempel waktu ISO. */
export function formatDateTimeId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: JAKARTA_TZ,
  }).format(date);
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
