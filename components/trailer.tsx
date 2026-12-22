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
      <div className="trailer-frame">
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
    <div className="trailer-frame">
      <img
        src={thumbnail}
        onError={() => setThumbnail(`https://img.youtube.com/vi/${videoKey}/hqdefault.jpg`)}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover opacity-80"
      />
      <div
        className="absolute inset-0 flex items-end justify-between gap-4 p-4 sm:p-6"
        style={{ background: "linear-gradient(0deg, rgba(9,9,11,0.85) 0%, rgba(9,9,11,0.15) 55%, transparent 100%)" }}
      >
        <p className="hidden font-mono text-[10px] tracking-[0.16em] text-mist/80 uppercase sm:block">
          Cuplikan resmi · YouTube
        </p>
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="btn btn-primary btn-pill ml-auto"
          aria-label={`Putar trailer ${title}`}
        >
          <Play className="h-4 w-4" />
          Putar trailer
        </button>
      </div>
    </div>
  );
}
