"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "@/components/icons";
import { readBookings, type Booking } from "@/lib/bookings";
import {
  formatDayNumber,
  formatIDR,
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
      <div className="mt-8">
        <p className="eyebrow pulse-dot">Memuat tiket…</p>
      </div>
    );
  }

  if (!bookings.length) {
    return (
      <div className="card mt-7 px-5 py-12 text-center sm:px-8 sm:py-14">
        <p className="eyebrow mb-3">Arsip kosong</p>
        <h2 className="font-display text-[34px] leading-[0.95] font-extrabold uppercase sm:text-4xl">
          Belum Ada Tiket
        </h2>
        <p className="mx-auto mt-3.5 max-w-md text-[15px] leading-relaxed text-muted">
          Tiket yang selesai dipesan akan muncul di sini. Pilih film yang sedang tayang untuk mulai memesan — tanpa
          perlu membuat akun.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/#tayang" className="btn btn-primary btn-pill">
            Lihat jadwal hari ini <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/cari" className="btn btn-secondary btn-pill">
            Cari film
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-7">
      <p className="text-sm text-muted">
        <span className="badge-age">{bookings.length} tiket</span>{" "}
        <span className="ml-1">tersimpan di browser ini.</span>
      </p>
      <ul className="mt-4 flex flex-col gap-3.5">
        {bookings.map((booking) => (
          <li key={booking.code}>
            <Link href={`/tiket/${booking.code}`} className="card order-card group">
              <div className="flex min-w-0 items-center gap-4">
                <div className="card-flat flex h-[72px] w-[60px] shrink-0 flex-col items-center justify-center text-center">
                  <span className="font-mono text-[9px] font-medium tracking-[0.12em] text-muted uppercase">
                    {formatMonthShort(booking.date)}
                  </span>
                  <span className="font-display text-[28px] leading-none font-bold text-mist">
                    {formatDayNumber(booking.date)}
                  </span>
                  <span className="mt-0.5 font-mono text-[9px] tracking-[0.1em] text-dim uppercase">
                    {formatWeekdayShort(booking.date)}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-[24px] leading-none font-bold transition-colors group-hover:text-accent sm:text-[26px]">
                      {booking.movieTitle}
                    </h3>
                    <span className="badge-status badge-paid">Lunas</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">
                    {booking.cinemaName} | {formatDayNumber(booking.date)} {formatMonthShort(booking.date)} |{" "}
                    {booking.time} WIB | {booking.formatLabel} · Kursi{" "}
                    <span className="font-mono font-semibold text-gold">{booking.seats.join(", ")}</span>
                  </p>
                  <p className="mt-1 text-xs text-dim">a.n. {booking.customer.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 sm:text-right">
                <div>
                  <p className="font-mono text-[12px] font-semibold tracking-[0.04em] text-gold">{booking.code}</p>
                  <p className="mt-1 font-display text-[24px] leading-none font-bold text-mist">
                    {formatIDR(booking.total)}
                  </p>
                </div>
                <span aria-hidden="true" className="order-arrow">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs leading-relaxed text-dim">
        Tanpa akun, tiket hanya tersimpan di browser dan perangkat ini. Menghapus data browser akan menghapus daftar
        tiket di atas.
      </p>
    </div>
  );
}
