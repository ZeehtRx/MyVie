"use client";

import { useState } from "react";
import { Play } from "@/components/icons";

type TrailerProps = {
  videoKey: string;
  title: string;
};

/** Trailer YouTube: gambar dulu, video baru dimuat setelah tombol putar ditekan. */
export function Trailer({ videoKey, title }: TrailerProps) {
  const [playing, setPlaying] = useState(false);
  const [thumbnail, setThumbnail] = useState(`https://img.youtube.com/vi/${videoKey}/maxresdefault.jpg`);

  if (playing) {
    return (
      <div className="relative aspect-video w-full overflow-hidden border border-ink bg-ink">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0&modestbranding=1`}
          title={`Trailer ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden border border-ink bg-ink">
      <img
        src={thumbnail}
        onError={() => setThumbnail(`https://img.youtube.com/vi/${videoKey}/hqdefault.jpg`)}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover opacity-80"
      />
      <div className="absolute inset-0 flex items-end justify-between gap-4 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent p-4 sm:p-6">
        <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-paper-light/80 sm:block">
          Cuplikan resmi · YouTube
        </p>
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="btn btn-accent ml-auto"
          aria-label={`Putar trailer ${title}`}
        >
          <Play className="h-4 w-4" />
          Putar trailer
        </button>
      </div>
    </div>
  );
}
