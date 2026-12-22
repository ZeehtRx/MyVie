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

export function ShowtimePicker({ dates, initialDate, cinemas, cityId, cityName, schedule }: ShowtimePickerProps) {
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [, startTransition] = useTransition();

  function selectDate(date: string) {
    startTransition(() => setSelectedDate(date));
  }

  return (
    <div>
      <div className="section-header flex-wrap">
        <div>
          <p className="eyebrow mb-2">Pilih jadwal</p>
          <h2 id="jadwal-heading" className="section-title text-[34px] sm:text-[40px]">
            Pilih Jadwal di {cityName}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase">Kota</span>
          <CitySelect initialCity={cityId} />
          <span className="text-dim" aria-hidden="true">
            ·
          </span>
          <span>
            {cinemas.length} bioskop di {cityName}
          </span>
        </div>
      </div>

      <div className="date-strip no-scrollbar" role="group" aria-label="Pilih tanggal tayang">
        {dates.map((date, index) => {
          const active = date === selectedDate;
          return (
            <button
              key={date}
              type="button"
              aria-pressed={active}
              onClick={() => selectDate(date)}
              className={cn("date-pill shrink-0", active && "active")}
            >
              <span className="day">{index === 0 ? "Hari ini" : formatWeekdayShort(date)}</span>
              <span className="num">{formatDayNumber(date)}</span>
              <span className="mon">{formatMonthShort(date)}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {cinemas.map((cinema) => {
          const showtimes = schedule[cinema.id]?.[selectedDate] ?? [];
          return (
            <article key={cinema.id} className="card p-5 sm:p-6">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-[26px] leading-none font-bold">{cinema.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{cinema.address}</p>
                </div>
                <span className="chip shrink-0 self-start">{cinema.area}</span>
              </div>

              {showtimes.length === 0 ? (
                <p className="mt-5 rounded-xl border border-dashed border-strong px-4 py-4 text-sm text-muted">
                  Tidak ada jadwal tersisa untuk tanggal ini. Pilih tanggal lain di atas.
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  {FORMAT_ORDER.map((format) => {
                    const group = showtimes.filter((showtime) => showtime.format === format);
                    if (!group.length) return null;
                    return (
                      <div key={format} className="border-t border-hairline pt-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <h4 className="flex items-center gap-2 font-display text-xl leading-none font-bold tracking-[0.02em] uppercase">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "inline-block h-2 w-2 rounded-full",
                                format === "premiere" ? "bg-gold" : "bg-accent",
                              )}
                            />
                            {group[0].formatLabel}
                          </h4>
                          <span className="font-mono text-[12px] font-semibold text-gold">
                            {formatIDR(group[0].price)} <span className="font-normal text-dim">/ kursi</span>
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {group.map((showtime) => (
                            <Link
                              key={showtime.key}
                              href={buildBookingHref(showtime)}
                              className="time-chip"
                              aria-label={`Pilih jadwal ${showtime.time}, ${showtime.formatLabel}, ${showtime.studioName}`}
                            >
                              <span>{showtime.time}</span>
                              <span className="time-studio">{showtime.studioName}</span>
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

      <p className="mt-5 text-xs leading-relaxed text-dim">
        Jadwal berlaku untuk film ini di {cityName}. Harga dan jam tayang merupakan simulasi prototipe.
      </p>
    </div>
  );
}
