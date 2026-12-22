"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "@/components/icons";
import { readBookings, type Booking } from "@/lib/bookings";
import {
  formatDayNumber,
  formatMonthShort,
  formatWeekdayShort,
} from "@/lib/format";

export function TicketsList() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  useEffect(() => {
    setBookings(readBookings());
  }, []);

  if (bookings === null) {
    return (
      <div className="mt-10 border-t border-ink pt-8">
        <p className="eyebrow pulse-dot">Memuat tiket…</p>
      </div>
    );
  }

  if (!bookings.length) {
    return (
      <div className="mt-8 border border-ink/25 bg-paper-light px-5 py-12 text-center sm:px-8 sm:py-16">
        <p className="eyebrow">Arsip kosong</p>
        <h2 className="mt-3 font-display text-4xl font-semibold leading-[0.95] tracking-[-0.025em] sm:text-5xl">
          Belum ada <em className="font-light">tiket.</em>
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
          Tiket yang selesai dipesan akan muncul di sini. Pilih film yang sedang tayang untuk mulai memesan — tanpa
          perlu membuat akun.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/#tayang" className="btn btn-accent">
            Lihat jadwal hari ini <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/cari" className="btn btn-outline">
            Cari film
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p className="text-sm text-ink-soft">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink">{bookings.length} tiket</span>{" "}
        tersimpan di browser ini.
      </p>
      <ul className="mt-4 border-t border-ink">
        {bookings.map((booking) => (
          <li key={booking.code} className="border-b border-rule">
            <Link
              href={`/tiket/${booking.code}`}
              className="group grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 py-5 sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:gap-6"
            >
              <div className="flex h-[68px] w-14 flex-col items-center justify-center border border-ink/30 bg-paper-light text-center sm:h-[74px] sm:w-16">
                <span className="font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-ink-soft">
                  {formatMonthShort(booking.date)}
                </span>
                <span className="font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em]">
                  {formatDayNumber(booking.date)}
                </span>
                <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">
                  {formatWeekdayShort(booking.date)}
                </span>
              </div>

              <div className="min-w-0">
                <h3 className="font-display text-xl font-semibold leading-[1.08] tracking-[-0.015em] transition-colors group-hover:text-accent sm:text-2xl">
                  {booking.movieTitle}
                </h3>
                <p className="mt-1.5 font-mono text-[10px] font-medium uppercase leading-relaxed tracking-[0.1em] text-ink-soft sm:text-[11px]">
                  {booking.cinemaName} · {booking.time} · {booking.formatLabel}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {booking.seats.map((seat) => (
                    <span key={seat} className="border border-accent px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none text-accent">
                      {seat}
                    </span>
                  ))}
                  <span className="ml-1 text-xs text-ink-soft">a.n. {booking.customer.name}</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 text-right">
                <span className="hidden font-mono text-[11px] font-medium tracking-[0.06em] text-ink-soft sm:block">
                  {booking.code}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center border border-ink/30 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-paper-light"
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs leading-relaxed text-ink-soft">
        Tanpa akun, tiket hanya tersimpan di browser dan perangkat ini. Menghapus data browser akan menghapus daftar
        tiket di atas.
      </p>
    </div>
  );
}
