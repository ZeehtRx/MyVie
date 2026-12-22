"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CITIES, type CityId } from "@/lib/cinemas";
import { cn } from "@/lib/format";
import { ChevronDown, Pin } from "@/components/icons";

type CitySelectProps = {
  initialCity: CityId;
  className?: string;
};

/** Pemilih kota bioskop. Pilihan disimpan di cookie agar jadwal dirender ulang di server. */
export function CitySelect({ initialCity, className }: CitySelectProps) {
  const router = useRouter();
  const [city, setCity] = useState<CityId>(initialCity);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setCity(initialCity);
  }, [initialCity]);

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as CityId;
    setCity(next);
    document.cookie = `myvie_city=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <label
      className={cn(
        "relative inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft",
        pending && "opacity-50",
        className,
      )}
    >
      <Pin className="h-3.5 w-3.5 shrink-0" />
      <span className="sr-only">Kota bioskop</span>
      <select
        value={city}
        onChange={handleChange}
        disabled={pending}
        className="cursor-pointer appearance-none bg-transparent pr-5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink outline-none"
        aria-label="Pilih kota bioskop"
      >
        {CITIES.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-ink-soft" />
    </label>
  );
}
