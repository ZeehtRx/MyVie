"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, Check, Printer } from "@/components/icons";
import { Poster } from "@/components/poster";
import { getBookingByCode, getPaymentMethod, type Booking } from "@/lib/bookings";
import { formatDateLong, formatIDR } from "@/lib/format";
import { formatPhoneDisplay } from "@/lib/phone";

type TicketViewProps = {
  code: string;
  isNew?: boolean;
};

export function TicketView({ code, isNew = false }: TicketViewProps) {
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);
  const [ticketUrl, setTicketUrl] = useState("");

  useEffect(() => {
    const found = getBookingByCode(code);
    setBooking(found);
    if (found) {
      setTicketUrl(`${window.location.origin}/tiket/${encodeURIComponent(found.code)}`);
    }
    window.scrollTo(0, 0);
  }, [code]);

  if (booking === undefined) {
    return (
      <div className="container-x py-20">
        <p className="eyebrow pulse-dot">Memuat e-tiket…</p>
      </div>
    );
  }

  if (booking === null) {
    return (
      <div className="container-x py-12 lg:py-16">
        <div className="card mx-auto max-w-xl px-6 py-9 sm:px-9">
          <p className="eyebrow mb-3">E-tiket</p>
          <h1 className="text-balance font-display text-[42px] leading-[0.96] font-extrabold uppercase sm:text-5xl">
            Tiket tidak ditemukan
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Kode <span className="font-mono text-sm break-all text-mist">{code}</span> tidak tersimpan di browser ini.
            Tanpa akun, tiket MyVie hanya tersimpan di perangkat yang dipakai saat memesan — pastikan kamu membuka
            tautan ini di browser yang sama.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary btn-pill">
              Pesan tiket baru <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/tiket" className="btn btn-secondary btn-pill">
              Lihat Tiket Saya
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const payment = getPaymentMethod(booking.paymentMethod);

  return (
    <div className="container-x pt-7 pb-16 lg:pt-10 lg:pb-20">
      {isNew ? (
        <div
          className="no-print mx-auto mb-7 flex max-w-3xl items-start gap-3 rounded-2xl border border-[rgba(52,211,153,0.25)] bg-success-soft px-5 py-4 text-mist"
          role="status"
        >
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-[#06281d]">
            <Check className="h-4 w-4" />
          </span>
          <div>
            <p className="font-semibold">Pembayaran simulasi berhasil — e-tiket sudah terbit.</p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              Simpan halaman ini atau cetak tiketnya untuk dibawa ke bioskop.
            </p>
          </div>
        </div>
      ) : null}

      <div className="print-area mx-auto max-w-3xl">
        <article className="ticket-stub">
          <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <p className="brand-wordmark text-[26px]">
              MyVie<span className="text-accent">.</span>
            </p>
            <div className="text-right">
              <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-muted uppercase">E-Tiket Bioskop</p>
              <p className="mt-0.5 font-mono text-[9px] tracking-[0.16em] text-dim uppercase">MyMovie · MyVie</p>
            </div>
          </div>

          <div className="grid gap-6 border-t border-hairline px-5 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8 sm:px-8 sm:py-7">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-[80px] shrink-0 self-start overflow-hidden rounded-[10px] border border-strong bg-surface-2 sm:w-[92px]">
                <div className="aspect-[2/3]">
                  <Poster path={booking.posterPath} title={booking.movieTitle} sizes="92px" size="w342" />
                </div>
              </div>
              <div className="min-w-0">
                <span className="badge-status badge-paid mb-2">Lunas</span>
                <h1 className="text-balance font-display text-[32px] leading-[0.98] font-extrabold uppercase sm:text-[38px]">
                  {booking.movieTitle}
                </h1>
                <p className="mt-2 text-sm font-semibold text-mist">{booking.cinemaName}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{booking.cinemaAddress}</p>
                <p className="mt-2 font-mono text-[11px] font-medium tracking-[0.1em] text-muted uppercase">
                  {booking.formatLabel} · {booking.studioName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 border-t border-dashed border-strong pt-5 sm:flex-col sm:items-end sm:gap-3 sm:border-0 sm:pt-0">
              <div className="qr-box">
                {ticketUrl ? (
                  <QRCodeSVG
                    value={ticketUrl}
                    size={112}
                    bgColor="#ffffff"
                    fgColor="#09090b"
                    level="M"
                    marginSize={0}
                    title={`Kode QR tiket ${booking.code}`}
                  />
                ) : (
                  <div className="h-28 w-28 bg-surface-2" aria-hidden="true" />
                )}
              </div>
              <div className="sm:text-right">
                <p className="eyebrow">Kode booking</p>
                <p className="mt-1 font-mono text-lg font-semibold tracking-[0.06em] text-gold">{booking.code}</p>
                <p className="mt-0.5 text-xs text-dim">Tunjukkan ke petugas</p>
              </div>
            </div>
          </div>

          <div className="py-1">
            <div className="ticket-tear-line" aria-hidden="true" />
          </div>

          <dl className="grid grid-cols-2 gap-x-5 gap-y-5 px-5 py-6 sm:grid-cols-4 sm:px-8">
            <div>
              <dt className="eyebrow">Tanggal</dt>
              <dd className="mt-1.5 text-sm leading-snug font-medium text-mist">{formatDateLong(booking.date)}</dd>
            </div>
            <div>
              <dt className="eyebrow">Jam</dt>
              <dd className="mt-1.5 font-mono text-lg leading-none font-semibold text-mist">{booking.time}</dd>
            </div>
            <div>
              <dt className="eyebrow">Kursi</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {booking.seats.map((seat) => (
                  <span key={seat} className="chip-seat">
                    {seat}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Total</dt>
              <dd className="mt-1.5 font-display text-[26px] leading-none font-bold text-gold">{formatIDR(booking.total)}</dd>
            </div>

            <div className="col-span-2">
              <dt className="eyebrow">Nama pemesan</dt>
              <dd className="mt-1.5 text-sm font-medium break-words text-mist">{booking.customer.name}</dd>
            </div>
            <div>
              <dt className="eyebrow">WhatsApp</dt>
              <dd className="mt-1.5 font-mono text-sm text-mist">{formatPhoneDisplay(booking.customer.phone)}</dd>
            </div>
            <div>
              <dt className="eyebrow">Pembayaran</dt>
              <dd className="mt-1.5 text-sm leading-snug font-medium text-mist">
                {payment.label}
                <span className="block text-xs font-normal text-dim">Simulasi</span>
              </dd>
            </div>

            {booking.customer.email ? (
              <div className="col-span-2 sm:col-span-4">
                <dt className="eyebrow">Email</dt>
                <dd className="mt-1.5 text-sm break-all text-mist">{booking.customer.email}</dd>
              </div>
            ) : null}
          </dl>

          <div className="flex flex-col gap-1 border-t border-hairline bg-surface-2 px-5 py-4 font-mono text-[9px] leading-relaxed font-medium tracking-[0.12em] text-muted uppercase sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span>Datang 15 menit sebelum tayang</span>
            <span>Pembayaran tiruan · bukan transaksi nyata</span>
          </div>
        </article>
      </div>

      <p className="no-print mx-auto mt-5 max-w-3xl text-center text-xs leading-relaxed text-dim">
        Tiket tersimpan di browser perangkat ini. Kode QR mengarah ke halaman tiket ini selama data browser tidak
        dihapus.
      </p>

      <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => window.print()} className="btn btn-primary btn-pill">
          <Printer className="h-4 w-4" /> Cetak tiket
        </button>
        <Link href="/tiket" className="btn btn-secondary btn-pill">
          Lihat semua tiket
        </Link>
        <Link href="/#tayang" className="btn btn-ghost btn-pill">
          Pesan tiket lain
        </Link>
      </div>
    </div>
  );
}
