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
      <div className="container-x py-14 lg:py-20">
        <div className="mx-auto max-w-xl">
          <p className="eyebrow">E-tiket</p>
          <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-6xl">
            Tiket tidak <em className="font-light">ditemukan.</em>
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
            Kode <span className="break-all font-mono text-sm text-ink">{code}</span> tidak tersimpan di browser ini.
            Tanpa akun, tiket MyVie hanya tersimpan di perangkat yang dipakai saat memesan — pastikan kamu membuka
            tautan ini di browser yang sama.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-accent">
              Pesan tiket baru <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/tiket" className="btn btn-outline">
              Lihat Tiket Saya
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const payment = getPaymentMethod(booking.paymentMethod);

  return (
    <div className="container-x pt-8 pb-16 lg:pt-12 lg:pb-20">
      {isNew ? (
        <div className="no-print mx-auto mb-8 flex max-w-3xl items-start gap-3 border border-ink bg-ink px-5 py-4 text-paper-light" role="status">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-paper-light">
            <Check className="h-4 w-4" />
          </span>
          <div>
            <p className="font-medium">Pembayaran simulasi berhasil — e-tiket sudah terbit.</p>
            <p className="mt-0.5 text-sm leading-relaxed text-paper-light/70">
              Simpan halaman ini atau cetak tiketnya untuk dibawa ke bioskop.
            </p>
          </div>
        </div>
      ) : null}

      <div className="print-area mx-auto max-w-3xl">
        <article className="ticket-card relative overflow-hidden border border-ink bg-paper-light shadow-[8px_8px_0_0_var(--color-ink)]">
          <div className="flex items-center justify-between gap-4 border-b border-ink px-5 py-4 sm:px-8">
            <p className="font-display text-2xl font-semibold leading-none tracking-[-0.03em]">
              MyVie<span className="text-accent">.</span>
            </p>
            <div className="text-right">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ink-soft">E-Tiket Bioskop</p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">MyMovie · MyVie</p>
            </div>
          </div>

          <div className="grid gap-6 px-5 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-8 sm:px-8 sm:py-7">
            <div className="flex gap-4 sm:gap-5">
              <div className="w-[76px] shrink-0 self-start border border-ink/20 sm:w-[92px]">
                <div className="aspect-[2/3] overflow-hidden bg-paper-deep">
                  <Poster path={booking.posterPath} title={booking.movieTitle} sizes="92px" size="w342" priority />
                </div>
              </div>
              <div className="min-w-0">
                <p className="eyebrow">Film</p>
                <h1 className="mt-1 font-display text-[1.9rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-4xl">
                  {booking.movieTitle}
                </h1>
                <p className="mt-3 text-sm font-medium text-ink">{booking.cinemaName}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{booking.cinemaAddress}</p>
                <p className="mt-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft">
                  {booking.formatLabel} · {booking.studioName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 border-t border-dashed border-ink/30 pt-5 sm:flex-col sm:items-end sm:gap-3 sm:border-0 sm:pt-0">
              <div className="border border-ink/15 bg-white p-2">
                {ticketUrl ? (
                  <QRCodeSVG value={ticketUrl} size={112} bgColor="#ffffff" fgColor="#17160f" level="M" marginSize={0} title={`Kode QR tiket ${booking.code}`} />
                ) : (
                  <div className="h-28 w-28 bg-paper-deep" aria-hidden="true" />
                )}
              </div>
              <div className="sm:text-right">
                <p className="eyebrow">Kode booking</p>
                <p className="mt-1 font-mono text-lg font-semibold tracking-[0.06em] text-ink">{booking.code}</p>
                <p className="mt-0.5 text-xs text-ink-soft">Tunjukkan ke petugas</p>
              </div>
            </div>
          </div>

          <div className="relative border-t border-dashed border-ink/35">
            <span className="ticket-notch -left-[13px]" aria-hidden="true" />
            <span className="ticket-notch -right-[13px]" aria-hidden="true" />

            <dl className="grid grid-cols-2 gap-x-5 gap-y-5 px-5 py-6 sm:grid-cols-4 sm:px-8">
              <div>
                <dt className="eyebrow">Tanggal</dt>
                <dd className="mt-1.5 text-sm font-medium leading-snug">{formatDateLong(booking.date)}</dd>
              </div>
              <div>
                <dt className="eyebrow">Jam</dt>
                <dd className="mt-1.5 font-mono text-lg font-medium leading-none">{booking.time}</dd>
              </div>
              <div>
                <dt className="eyebrow">Kursi</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {booking.seats.map((seat) => (
                    <span key={seat} className="border border-accent px-1.5 py-0.5 font-mono text-xs font-semibold leading-none text-accent">
                      {seat}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Total</dt>
                <dd className="mt-1.5 font-display text-2xl font-semibold leading-none tracking-[-0.02em]">{formatIDR(booking.total)}</dd>
              </div>

              <div className="col-span-2">
                <dt className="eyebrow">Nama pemesan</dt>
                <dd className="mt-1.5 break-words text-sm font-medium">{booking.customer.name}</dd>
              </div>
              <div>
                <dt className="eyebrow">WhatsApp</dt>
                <dd className="mt-1.5 font-mono text-sm">{formatPhoneDisplay(booking.customer.phone)}</dd>
              </div>
              <div>
                <dt className="eyebrow">Pembayaran</dt>
                <dd className="mt-1.5 text-sm font-medium leading-snug">
                  {payment.label}
                  <span className="block text-xs font-normal text-ink-faint">Simulasi</span>
                </dd>
              </div>

              {booking.customer.email ? (
                <div className="col-span-2 sm:col-span-4">
                  <dt className="eyebrow">Email</dt>
                  <dd className="mt-1.5 break-all text-sm">{booking.customer.email}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="flex flex-col gap-1 border-t border-ink/15 bg-paper px-5 py-4 font-mono text-[9px] font-medium uppercase leading-relaxed tracking-[0.12em] text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span>Datang 15 menit sebelum tayang</span>
            <span>Pembayaran tiruan · bukan transaksi nyata</span>
          </div>
        </article>
      </div>

      <p className="no-print mx-auto mt-5 max-w-3xl text-center text-xs leading-relaxed text-ink-faint lg:mx-0 lg:text-left">
        Tiket tersimpan di browser perangkat ini. Kode QR mengarah ke halaman tiket ini selama data browser tidak
        dihapus.
      </p>

      <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => window.print()} className="btn btn-accent">
          <Printer className="h-4 w-4" /> Cetak tiket
        </button>
        <Link href="/tiket" className="btn btn-outline">
          Lihat semua tiket
        </Link>
        <Link href="/#tayang" className="btn btn-outline">
          Pesan tiket lain
        </Link>
      </div>
    </div>
  );
}
