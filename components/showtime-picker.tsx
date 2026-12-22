"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CitySelect } from "@/components/city-select";
import type { Cinema, CityId } from "@/lib/cinemas";
import {
  cn,
  formatDayNumber,
  formatIDR,
  formatMonthShort,
  formatWeekdayShort,
} from "@/lib/format";
import { buildBookingHref, type Showtime, type StudioFormat } from "@/lib/schedule";

type ShowtimePickerProps = {
  movieId: number;
  dates: string[];
  initialDate: string;
  cinemas: Cinema[];
  cityId: CityId;
  cityName: string;
  /** schedule[cinemaId][date] = daftar jadwal yang belum lewat */
  schedule: Record<string, Record<string, Showtime[]>>;
};

const FORMAT_ORDER: StudioFormat[] = ["reguler", "premiere"];

export function ShowtimePicker({ movieId, dates, initialDate, cinemas, cityId, cityName, schedule }: ShowtimePickerProps) {
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [, startTransition] = useTransition();

  function selectDate(date: string) {
    startTransition(() => setSelectedDate(date));
  }

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">
            <span className="text-accent">02</span> / Pilih jadwal
          </p>
          <h2 id="jadwal-heading" className="mt-3 font-display text-4xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-5xl">
            Jadwal &amp; <em className="font-light">bioskop</em>
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
          <span>Kota</span>
          <CitySelect initialCity={cityId} />
          <span className="text-ink-faint">·</span>
          <span>{cinemas.length} bioskop</span>
        </div>
      </div>

      <div className="mt-8 flex items-end gap-1 overflow-x-auto border-b border-ink pb-0 no-scrollbar" role="group" aria-label="Pilih tanggal tayang">
        {dates.map((date, index) => {
          const active = date === selectedDate;
          return (
            <button
              key={date}
              type="button"
              aria-pressed={active}
              onClick={() => selectDate(date)}
              className={cn(
                "-mb-px flex shrink-0 flex-col items-start border border-b-0 px-4 pt-3 pb-2.5 text-left transition-colors",
                active
                  ? "border-ink bg-ink text-paper-light"
                  : "border-rule bg-transparent text-ink hover:bg-paper-deep/60",
              )}
            >
              <span
                className={cn(
                  "font-mono text-[10px] font-medium uppercase tracking-[0.16em]",
                  active ? "text-paper-light/65" : "text-ink-faint",
                )}
              >
                {index === 0 ? "Hari ini" : formatWeekdayShort(date)}
              </span>
              <span className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em]">
                  {formatDayNumber(date)}
                </span>
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em]">
                  {formatMonthShort(date)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {cinemas.map((cinema) => {
          const showtimes = schedule[cinema.id]?.[selectedDate] ?? [];
          return (
            <article key={cinema.id} className="border border-ink/25 bg-paper p-5 sm:p-6">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <h3 className="font-display text-[1.65rem] font-semibold leading-[1.05] tracking-[-0.02em]">
                  {cinema.name}
                </h3>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint">
                  {cinema.area}
                </p>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">{cinema.address}</p>

              {showtimes.length === 0 ? (
                <p className="mt-5 border-t border-rule pt-4 text-sm text-ink-soft">
                  Tidak ada jadwal tersisa untuk tanggal ini. Pilih tanggal lain di atas.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {FORMAT_ORDER.map((format) => {
                    const group = showtimes.filter((showtime) => showtime.format === format);
                    if (!group.length) return null;
                    return (
                      <div key={format} className="border-t border-rule pt-4">
                        <div className="flex items-baseline justify-between gap-3">
                          <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
                            {group[0].formatLabel}
                          </h4>
                          <span className="font-mono text-[11px] text-ink-soft">{formatIDR(group[0].price)} / kursi</span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {group.map((showtime) => (
                            <Link
                              key={showtime.key}
                              href={buildBookingHref(showtime)}
                              className="time-chip gap-1.5 px-3"
                              aria-label={`Pilih jadwal ${showtime.time}, ${showtime.formatLabel}, ${showtime.studioName}`}
                            >
                              <span>{showtime.time}</span>
                              <span className="text-[10px] font-normal uppercase tracking-[0.06em] opacity-60">
                                {showtime.studioName}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="mt-5 text-xs leading-relaxed text-ink-soft">
        Jadwal berlaku untuk film ini di {cityName}. Harga dan jam tayang merupakan simulasi prototipe.
      </p>
    </div>
  );
}
