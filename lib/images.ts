const IMG_BASE = "https://image.tmdb.org/t/p";

export type PosterSize = "w185" | "w342" | "w500" | "w780";
export type BackdropSize = "w780" | "w1280" | "original";

export function posterUrl(path: string, size: PosterSize = "w500"): string {
  return `${IMG_BASE}/${size}${path}`;
}

export function posterSrcSet(path: string): string {
  return `${IMG_BASE}/w342${path} 342w, ${IMG_BASE}/w500${path} 500w, ${IMG_BASE}/w780${path} 780w`;
}

export function backdropUrl(path: string, size: BackdropSize = "w1280"): string {
  return `${IMG_BASE}/${size}${path}`;
}

export function backdropSrcSet(path: string, originalWidth: number = 1920): string {
  return `${IMG_BASE}/w780${path} 780w, ${IMG_BASE}/w1280${path} 1280w, ${IMG_BASE}/original${path} ${originalWidth}w`;
}
