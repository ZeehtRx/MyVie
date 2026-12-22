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
        className={cn("flex h-full w-full flex-col justify-between bg-ink p-2.5 text-paper-light sm:p-3", className)}
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper-light/50">MyVie</span>
        <span className="line-clamp-4 font-display text-base font-medium italic leading-[1.05] sm:text-lg">{title}</span>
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
      fetchPriority={priority ? "high" : "auto"}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
