"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "@/components/icons";
import { cn, formatVote, formatYear } from "@/lib/format";
import { backdropSrcSet, backdropUrl } from "@/lib/images";

export type HeroMovie = {
  id: number;
  title: string;
  backdropPath: string | null;
  releaseDate: string;
  genres: string[];
  overview: string;
  vote: number;
};

type HeroSpotlightProps = {
  movies: HeroMovie[];
  cityName: string;
};

/**
 * Banner sorotan utama + dua kartu info/pemesanan di bawahnya.
 * Mengikuti pola hero SINEKALA: latar still film, judul kapital besar,
 * bilah slide, tombol panah bundar, dan tombol pil merah.
 */
export function HeroSpotlight({ movies, cityName }: HeroSpotlightProps) {
  const [index, setIndex] = useState(0);

  if (!movies.length) return null;

  const active = Math.min(index, movies.length - 1);
  const movie = movies[active];

  function go(offset: number) {
    setIndex((current) => {
      const base = Math.min(current, movies.length - 1);
      return (base + offset + movies.length) % movies.length;
    });
  }

  return (
    <div className="view-enter">
      <section className="hero-banner" aria-labelledby="hero-heading">
        <div className="hero-artwork" key={movie.id}>
          {movie.backdropPath ? (
            <img
              src={backdropUrl(movie.backdropPath, "w1280")}
              srcSet={backdropSrcSet(movie.backdropPath)}
              sizes="(min-width: 1240px) 1200px, 100vw"
              alt={`Still film ${movie.title}`}
              width={1280}
              height={720}
              fetchPriority={active === 0 ? "high" : "auto"}
            />
          ) : null}
        </div>
        <div className="hero-overlay" aria-hidden="true" />

        <div className="hero-content">
          <div className="hero-top-row">
            <span className="hero-tag">Sorotan Utama</span>
            <Link
              href={`/film/${movie.id}`}
              className="hero-nav-arrow"
              aria-label={`Lihat detail film ${movie.title}`}
            >
              <ArrowUpRight className="h-[18px] w-[18px]" />
            </Link>
          </div>

          <div className="hero-bottom-row">
            <div className="hero-title-block">
              <h1 id="hero-heading">{movie.title}</h1>
              {movies.length > 1 ? (
                <div className="hero-slides-bars" role="tablist" aria-label="Sorotan utama">
                  {movies.map((item, itemIndex) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={itemIndex === active}
                      aria-label={`Sorotan ${itemIndex + 1}: ${item.title}`}
                      className={cn("slide-bar", itemIndex === active && "active")}
                      onClick={() => setIndex(itemIndex)}
                    />
                  ))}
                </div>
              ) : null}
            </div>

            <div className="hero-controls">
              {movies.length > 1 ? (
                <>
                  <button
                    type="button"
                    className="hero-nav-arrow"
                    aria-label="Sorotan sebelumnya"
                    onClick={() => go(-1)}
                  >
                    <ArrowLeft className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    className="hero-nav-arrow"
                    aria-label="Sorotan berikutnya"
                    onClick={() => go(1)}
                  >
                    <ArrowRight className="h-[18px] w-[18px]" />
                  </button>
                </>
              ) : null}
              <Link href={`/film/${movie.id}#trailer`} className="btn btn-primary btn-pill">
                <Play className="h-[15px] w-[15px]" />
                <span>Tonton Trailer</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="split-featured" aria-label={`Informasi film ${movie.title}`}>
        <div className="card featured-info-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[30px] leading-none font-bold tracking-[0.01em] sm:text-[34px]">
              {movie.title}
            </h2>
            {movie.vote > 0 ? <span className="badge-imdb">TMDB {formatVote(movie.vote)}</span> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="chip">{formatYear(movie.releaseDate)}</span>
            {movie.genres.map((genre) => (
              <span key={genre} className="chip">
                {genre}
              </span>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-muted">
            {movie.overview?.trim() || "Sinopsis belum tersedia untuk film ini."}{" "}
            <Link href={`/film/${movie.id}`} className="text-link">
              Selengkapnya
            </Link>
          </p>
        </div>

        <div className="card featured-book-card">
          <div>
            <div className="mb-2 flex items-start justify-between gap-3">
              <span className="font-display text-[24px] leading-none font-bold sm:text-[26px]">{movie.title}</span>
              <span className="shrink-0 font-mono text-[12px] font-semibold text-gold">
                TMDB {formatVote(movie.vote)}
              </span>
            </div>
            <p className="mb-3.5 text-xs text-muted">
              {movie.genres.join(" | ") || "Film bioskop"} | {formatYear(movie.releaseDate)}
            </p>
            <div className="promo-note">
              Pilih jadwal &amp; kursi langsung dari halaman film — tanpa daftar akun.
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs leading-relaxed text-dim">
              Tersedia di {cityName} · Reguler 2D &amp; Premiere 2D
            </p>
            <Link href={`/film/${movie.id}#jadwal`} className="btn btn-primary btn-full btn-pill">
              Pesan Sekarang
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
