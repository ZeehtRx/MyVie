import { todayJakarta } from "@/lib/format";

const API_BASE = "https://api.themoviedb.org/3";

/** Error ketika TMDB_API_KEY belum diatur di environment server. */
export class TmdbConfigError extends Error {
  constructor() {
    super("TMDB_API_KEY belum diatur di environment server.");
    this.name = "TmdbConfigError";
  }
}

/** Error dari TMDB atau kegagalan jaringan. */
export class TmdbError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "TmdbError";
    this.status = status;
  }
}

export function isTmdbConfigError(error: unknown): error is TmdbConfigError {
  return error instanceof TmdbConfigError || (error instanceof Error && error.name === "TmdbConfigError");
}

/**
 * Mengembalikan pesan untuk halaman pengaturan bila masalahnya ada di konfigurasi
 * (key kosong atau ditolak TMDB). Masalah lain dibiarkan dilempar ke error boundary.
 */
export function getTmdbSetupIssue(error: unknown): string | null {
  if (isTmdbConfigError(error)) return error.message;
  if (error instanceof TmdbError && (error.status === 401 || error.status === 403)) {
    return "TMDB menolak kredensial. Periksa kembali nilai TMDB_API_KEY di environment server.";
  }
  return null;
}

export type TmdbMovieSummary = {
  id: number;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count?: number;
  genre_ids?: number[];
  popularity?: number;
  adult?: boolean;
  original_language?: string;
};

export type TmdbGenre = { id: number; name: string };

export type TmdbCastMember = {
  id: number;
  name: string;
  character?: string;
  profile_path?: string | null;
  order?: number;
};

export type TmdbCrewMember = {
  id: number;
  name: string;
  job?: string;
  department?: string;
  profile_path?: string | null;
};

export type TmdbVideo = {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
  published_at?: string;
  iso_639_1?: string;
};

export type TmdbReleaseDateEntry = {
  certification: string;
  iso_639_1?: string;
  release_date: string;
  type: number;
  note?: string;
};

export type TmdbMovieDetails = TmdbMovieSummary & {
  genres?: TmdbGenre[];
  runtime?: number | null;
  tagline?: string;
  status?: string;
  homepage?: string;
  credits?: { cast?: TmdbCastMember[]; crew?: TmdbCrewMember[] };
  videos?: { results?: TmdbVideo[] };
  release_dates?: {
    results?: { iso_3166_1: string; release_dates: TmdbReleaseDateEntry[] }[];
  };
};

type ListResponse = { results?: TmdbMovieSummary[]; page?: number; total_pages?: number };

type Query = Record<string, string | number | undefined>;

async function request<T>(path: string, params: Query = {}, revalidate = 1800): Promise<T> {
  const key = process.env.TMDB_API_KEY?.trim();
  if (!key) throw new TmdbConfigError();

  const url = new URL(`${API_BASE}${path}`);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(name, String(value));
  }

  // Mendukung dua bentuk kredensial TMDB: v3 API Key (32 karakter) atau v4 Read Access Token (JWT).
  const headers: Record<string, string> = { Accept: "application/json" };
  const isBearerToken = key.startsWith("eyJ") || key.length > 60;
  if (isBearerToken) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);

  let response: Response;
  try {
    response = await fetch(url, { headers, next: { revalidate } });
  } catch {
    throw new TmdbError("Tidak dapat terhubung ke TMDB.", 0);
  }

  if (!response.ok) {
    if (response.status === 404) throw new TmdbError("Film tidak ditemukan.", 404);
    throw new TmdbError("TMDB sedang tidak dapat diakses.", response.status);
  }

  return (await response.json()) as T;
}

/* ------------------------------ Daftar film ------------------------------ */

/** Film yang sedang tayang di bioskop wilayah Indonesia (katalog TMDB). */
export async function getNowPlaying(): Promise<TmdbMovieSummary[]> {
  const data = await request<ListResponse>("/movie/now_playing", { language: "id-ID", region: "ID", page: 1 }, 900);
  return (data.results ?? []).filter((movie) => !movie.adult);
}

/** Film yang akan datang, diurutkan dari tanggal rilis terdekat. */
export async function getUpcoming(): Promise<TmdbMovieSummary[]> {
  const [data, nowPlaying] = await Promise.all([
    request<ListResponse>("/movie/upcoming", { language: "id-ID", region: "ID", page: 1 }, 3600),
    getNowPlaying().catch(() => [] as TmdbMovieSummary[]),
  ]);
  const today = todayJakarta();
  const nowPlayingIds = new Set(nowPlaying.map((movie) => movie.id));
  return (data.results ?? [])
    .filter((movie) => !movie.adult && movie.release_date && movie.release_date >= today && !nowPlayingIds.has(movie.id))
    .sort((a, b) => a.release_date.localeCompare(b.release_date));
}

/* ------------------------------ Detail film ------------------------------ */

export async function getMovie(id: number): Promise<TmdbMovieDetails> {
  const movie = await request<TmdbMovieDetails>(
    `/movie/${id}`,
    { language: "id-ID", append_to_response: "credits,videos,release_dates" },
    1800,
  );

  // Beberapa film belum punya sinopsis berbahasa Indonesia — ambil versi Inggris sebagai cadangan.
  if (!movie.overview?.trim()) {
    try {
      const fallback = await request<TmdbMovieDetails>(`/movie/${id}`, { language: "en-US" }, 3600);
      movie.overview = fallback.overview?.trim() ?? "";
      if (!movie.tagline && fallback.tagline) movie.tagline = fallback.tagline;
    } catch {
      // biarkan sinopsis kosong bila fallback juga gagal
    }
  }

  return movie;
}

export async function searchMovies(query: string): Promise<TmdbMovieSummary[]> {
  const data = await request<ListResponse>(
    "/search/movie",
    { query, language: "id-ID", region: "ID", include_adult: "false", page: 1 },
    600,
  );
  return (data.results ?? []).filter((movie) => !movie.adult).slice(0, 20);
}

/* ------------------------------ Genre & metadata ------------------------------ */

const GENRE_LABELS: Record<number, string> = {
  28: "Aksi",
  12: "Petualangan",
  16: "Animasi",
  35: "Komedi",
  80: "Kejahatan",
  99: "Dokumenter",
  18: "Drama",
  10751: "Keluarga",
  14: "Fantasi",
  36: "Sejarah",
  27: "Horor",
  10402: "Musik",
  9648: "Misteri",
  10749: "Romansa",
  878: "Fiksi Ilmiah",
  10770: "Film TV",
  53: "Thriller",
  10752: "Perang",
  37: "Barat",
};

export function getGenreNames(genreIds: number[] | undefined): string[] {
  return (genreIds ?? []).map((id) => GENRE_LABELS[id]).filter((label): label is string => Boolean(label));
}

export function getMovieGenres(movie: Pick<TmdbMovieDetails, "genres" | "genre_ids">): string[] {
  if (movie.genres?.length) {
    return movie.genres.map((genre) => GENRE_LABELS[genre.id] ?? genre.name);
  }
  return getGenreNames(movie.genre_ids);
}

const US_CERTIFICATION_MAP: Record<string, string> = {
  G: "SU",
  PG: "SU",
  "PG-13": "13+",
  R: "17+",
  "NC-17": "21+",
};

/** Ambil tanda usia dari data rilis Indonesia, atau petakan sertifikasi AS bila tidak ada. */
export function getMovieAgeRating(movie: TmdbMovieDetails): string | null {
  const results = movie.release_dates?.results ?? [];

  const indonesia = results.find((entry) => entry.iso_3166_1 === "ID");
  const localCert = indonesia?.release_dates
    .map((entry) => entry.certification.trim())
    .find((cert) => cert.length > 0);
  if (localCert) return localCert;

  const unitedStates = results.find((entry) => entry.iso_3166_1 === "US");
  const usCert = unitedStates?.release_dates
    .map((entry) => entry.certification.trim())
    .find((cert) => cert.length > 0);
  if (!usCert) return null;

  return US_CERTIFICATION_MAP[usCert] ?? usCert;
}

export function getMovieDirector(movie: TmdbMovieDetails): string | null {
  const crew = movie.credits?.crew ?? [];
  return crew.find((member) => member.job === "Director")?.name ?? null;
}

export function getMovieCast(movie: TmdbMovieDetails, limit = 4): string[] {
  return [...(movie.credits?.cast ?? [])]
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .slice(0, limit)
    .map((member) => member.name);
}

export function getMovieTrailer(movie: TmdbMovieDetails): TmdbVideo | null {
  const videos = (movie.videos?.results ?? []).filter(
    (video) => video.site === "YouTube" && (video.type === "Trailer" || video.type === "Teaser"),
  );
  if (!videos.length) return null;

  const score = (video: TmdbVideo): number => {
    let value = 0;
    if (video.type === "Trailer") value += 4;
    if (video.official) value += 2;
    if (video.iso_639_1 === "id") value += 2;
    if (video.iso_639_1 === "en") value += 1;
    return value;
  };

  return [...videos].sort((a, b) => score(b) - score(a))[0] ?? null;
}

/** Ambil film unggulan untuk hero beranda: popularitas tertinggi yang punya gambar backdrop. */
export function pickFeatured(movies: TmdbMovieSummary[]): TmdbMovieSummary | null {
  if (!movies.length) return null;
  const withBackdrop = movies.filter((movie) => Boolean(movie.backdrop_path));
  const pool = withBackdrop.length ? withBackdrop : movies;
  return [...pool].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))[0] ?? null;
}
