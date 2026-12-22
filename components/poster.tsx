import { cn } from "@/lib/format";
import { posterSrcSet, posterUrl, type PosterSize } from "@/lib/images";

type PosterProps = {
  path: string | null | undefined;
  title: string;
  sizes?: string;
  size?: PosterSize;
  priority?: boolean;
  className?: string;
};

/** Poster film dari TMDB. Bila tidak ada gambar, tampil sampul tipografis. */
export function Poster({
  path,
  title,
  sizes = "(min-width: 1024px) 280px, (min-width: 640px) 30vw, 45vw",
  size = "w500",
  priority = false,
  className,
}: PosterProps) {
  if (!path) {
    return (
      <div
        role="img"
        aria-label={`Poster ${title} belum tersedia`}
        className={cn("poster-fallback flex h-full w-full flex-col justify-between p-2.5 text-mist sm:p-3", className)}
      >
        <span className="font-mono text-[9px] font-medium tracking-[0.2em] text-mist/50 uppercase">MyVie</span>
        <span className="line-clamp-4 font-display text-lg leading-[1.05] font-bold uppercase sm:text-xl">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={posterUrl(path, size)}
      srcSet={posterSrcSet(path)}
      sizes={sizes}
      alt={`Poster film ${title}`}
      width={500}
      height={750}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
