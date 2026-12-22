"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookingStepper } from "@/components/booking-stepper";
import { ArrowLeft, ArrowRight, TicketIcon } from "@/components/icons";
import { Poster } from "@/components/poster";
import {
  addBooking,
  generateBookingCode,
  isValidPaymentMethod,
  normalizeCustomer,
  PAYMENT_METHODS,
  readBookings,
  validateCustomer,
  type Booking,
  type Customer,
  type CustomerErrors,
  type PaymentMethodId,
} from "@/lib/bookings";
import type { Cinema } from "@/lib/cinemas";
import { cn, formatDateMedium, formatIDR, SITE_FULL_NAME, SITE_NAME } from "@/lib/format";
import type { Showtime } from "@/lib/schedule";
import {
  getOccupiedSeats,
  MAX_SEATS_PER_BOOKING,
  SEAT_BLOCKS,
  SEAT_ROWS,
  seatSortKey,
  SEATS_PER_ROW,
} from "@/lib/seats";

export type BookingMovie = {
  id: number;
  title: string;
  posterPath: string | null;
  year: string;
  genres: string[];
};

type BookingFlowProps = {
  movie: BookingMovie;
  cinema: Cinema;
  showtime: Showtime;
  scheduleKey: string;
};

const SEAT_NUMBERS = Array.from({ length: SEATS_PER_ROW }, (_, index) => index + 1);
const BLOCK_NUMBERS: number[][] = (() => {
  const blocks: number[][] = [];
  let cursor = 0;
  for (const size of SEAT_BLOCKS) {
    blocks.push(SEAT_NUMBERS.slice(cursor, cursor + size));
    cursor += size;
  }
  return blocks;
})();

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToTop() {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function BookingFlow({ movie, cinema, showtime, scheduleKey }: BookingFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);
  const [ownBookedSeats, setOwnBookedSeats] = useState<Set<string>>(new Set());
  const [form, setForm] = useState<Customer>({ name: "", phone: "", email: "" });
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [payment, setPayment] = useState<PaymentMethodId>("qris");
  const [processing, setProcessing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const processingRef = useRef(false);

  const draftKey = `myvie.draft.${scheduleKey}`;
  const occupiedBySchedule = useMemo(() => getOccupiedSeats(scheduleKey), [scheduleKey]);
  const takenSeats = useMemo(() => {
    const merged = new Set(occupiedBySchedule);
    for (const seat of ownBookedSeats) merged.add(seat);
    return merged;
  }, [occupiedBySchedule, ownBookedSeats]);

  // Kursi yang sudah dipesan dari browser ini dianggap terisi.
  useEffect(() => {
    const seats = new Set<string>();
    for (const booking of readBookings()) {
      if (booking.scheduleKey === scheduleKey) {
        for (const seat of booking.seats) seats.add(seat);
      }
    }
    setOwnBookedSeats(seats);
  }, [scheduleKey]);

  // Pulihkan draf data pemesan (sessionStorage) bila halaman dimuat ulang.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(draftKey);
      if (!raw) return;
      const draft = JSON.parse(raw) as { form?: Partial<Customer>; payment?: string };
      if (draft.form) {
        setForm({
          name: typeof draft.form.name === "string" ? draft.form.name : "",
          phone: typeof draft.form.phone === "string" ? draft.form.phone : "",
          email: typeof draft.form.email === "string" ? draft.form.email : "",
        });
      }
      if (typeof draft.payment === "string" && isValidPaymentMethod(draft.payment)) {
        setPayment(draft.payment);
      }
    } catch {
      // draf rusak atau storage tidak tersedia — abaikan
    }
  }, [draftKey]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(draftKey, JSON.stringify({ form, payment }));
    } catch {
      // abaikan bila storage tidak tersedia
    }
  }, [draftKey, form, payment]);

  const total = selectedSeats.length * showtime.price;

  function toggleSeat(id: string) {
    if (takenSeats.has(id)) return;

    if (selectedSeats.includes(id)) {
      setSelectedSeats(selectedSeats.filter((seat) => seat !== id));
      setLimitMessage(null);
      return;
    }

    if (selectedSeats.length >= MAX_SEATS_PER_BOOKING) {
      setLimitMessage(`Maksimal ${MAX_SEATS_PER_BOOKING} kursi per transaksi. Lepas salah satu kursi untuk memilih yang lain.`);
      return;
    }

    setLimitMessage(null);
    setSelectedSeats([...selectedSeats, id].sort((a, b) => seatSortKey(a) - seatSortKey(b)));
  }

  function goToStepTwo() {
    if (!selectedSeats.length) return;
    setLimitMessage(null);
    setStep(2);
    requestAnimationFrame(scrollToTop);
  }

  function backToSeats() {
    setStep(1);
    setErrors({});
    setSubmitError(null);
    requestAnimationFrame(scrollToTop);
  }

  function updateField(field: keyof Customer, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous));
    setSubmitError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processingRef.current) return;

    const nextErrors = validateCustomer(form);
    setErrors(nextErrors);
    const firstError = (["name", "phone", "email"] as const).find((field) => nextErrors[field]);
    if (firstError) {
      document.getElementById(`customer-${firstError}`)?.focus();
      return;
    }

    if (!selectedSeats.length) {
      setStep(1);
      return;
    }

    processingRef.current = true;
    setProcessing(true);
    setSubmitError(null);

    // Simulasi proses pembayaran — tidak ada gateway pembayaran sungguhan.
    await new Promise((resolve) => setTimeout(resolve, 1400));

    try {
      const existing = readBookings();
      const booking: Booking = {
        code: generateBookingCode(existing),
        scheduleKey,
        movieId: movie.id,
        movieTitle: movie.title,
        posterPath: movie.posterPath,
        cinemaId: cinema.id,
        cinemaName: cinema.name,
        cinemaAddress: cinema.address,
        studioName: showtime.studioName,
        formatLabel: showtime.formatLabel,
        date: showtime.date,
        time: showtime.time,
        seats: selectedSeats,
        pricePerSeat: showtime.price,
        total,
        customer: normalizeCustomer(form),
        paymentMethod: payment,
        createdAt: new Date().toISOString(),
      };

      addBooking(booking);
      try {
        window.sessionStorage.removeItem(draftKey);
      } catch {
        // abaikan
      }
      router.push(`/tiket/${booking.code}?baru=1`);
    } catch {
      processingRef.current = false;
      setProcessing(false);
      setSubmitError("Tiket belum berhasil disimpan. Coba lagi beberapa saat.");
    }
  }

  return (
    <div className="pb-28 lg:pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/film/${movie.id}#jadwal`} className="btn btn-ghost btn-sm btn-pill">
          <ArrowLeft className="h-4 w-4" /> Jadwal film
        </Link>
        <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-dim uppercase">
          Pemesanan · {showtime.formatLabel}
        </p>
      </div>

      <BookingStepper active={step === 1 ? 2 : 3} className="mt-5" />

      <div className="booking-grid mt-6">
        <div className="min-w-0">
          {step === 1 ? (
            <section aria-labelledby="seat-heading" className="card overflow-hidden">
              <div className="flex flex-col gap-4 border-b border-hairline px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                  <p className="eyebrow mb-1.5">Langkah 1 · Pilih kursi</p>
                  <h2 id="seat-heading" className="font-display text-[32px] leading-none font-bold">
                    Pilih Kursi
                  </h2>
                </div>
                <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted" aria-label="Keterangan kursi">
                  <li className="legend-item">
                    <span className="legend-box available" aria-hidden="true" /> Tersedia
                  </li>
                  <li className="legend-item">
                    <span className="legend-box selected" aria-hidden="true" /> Dipilih
                  </li>
                  <li className="legend-item">
                    <span className="legend-box occupied" aria-hidden="true" /> Terisi
                  </li>
                </ul>
              </div>

              <div className="px-2 py-6 sm:px-6 sm:py-7">
                <div className="seatmap">
                  <div className="seatmap-inner">
                    <div className="screen-arc-wrap" aria-hidden="true">
                      <span className="screen-arc" />
                      <p className="screen-label">Layar</p>
                    </div>
                    <div className="seat-rows" role="group" aria-label={`Denah kursi ${showtime.studioName}`}>
                      {SEAT_ROWS.map((row) => (
                        <div key={row} className="seat-row" role="group" aria-label={`Baris ${row}`}>
                          <span className="row-label" aria-hidden="true">
                            {row}
                          </span>
                          <div className="seat-blocks">
                            {BLOCK_NUMBERS.map((numbers, blockIndex) => (
                              <div key={blockIndex} className="seat-block">
                                {numbers.map((number) => {
                                  const id = `${row}${number}`;
                                  const isTaken = takenSeats.has(id);
                                  const isSelected = selectedSeats.includes(id);
                                  return (
                                    <button
                                      key={id}
                                      type="button"
                                      disabled={isTaken}
                                      aria-pressed={isSelected}
                                      aria-label={`Baris ${row}, kursi ${number} — ${isTaken ? "terisi" : isSelected ? "dipilih" : `tersedia, ${formatIDR(showtime.price)}`}`}
                                      title={isTaken ? "Sudah terisi" : `${id} · ${formatIDR(showtime.price)}`}
                                      onClick={() => toggleSeat(id)}
                                      className={cn("seat", isTaken && "seat-occupied", isSelected && "seat-selected")}
                                    >
                                      {number}
                                    </button>
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="seat-legend">
                  <p>
                    {showtime.formatLabel} ·{" "}
                    <span className="font-mono font-semibold text-gold">{formatIDR(showtime.price)}</span> per kursi
                  </p>
                  <p className="font-mono text-[11px] tracking-[0.08em] uppercase">
                    Maks. {MAX_SEATS_PER_BOOKING} kursi
                  </p>
                </div>

                <div aria-live="polite" className="px-1">
                  {limitMessage ? (
                    <p
                      role="alert"
                      className="mt-3 rounded-lg border border-accent-line bg-accent-soft px-3.5 py-2.5 text-sm font-medium text-accent-deep"
                    >
                      {limitMessage}
                    </p>
                  ) : selectedSeats.length > 0 ? (
                    <p className="mt-3.5 flex flex-wrap items-center gap-2 text-sm text-muted">
                      <span>Kursi dipilih:</span>
                      {selectedSeats.map((seat) => (
                        <span key={seat} className="chip-seat">
                          {seat}
                        </span>
                      ))}
                    </p>
                  ) : null}
                </div>
              </div>
            </section>
          ) : (
            <form onSubmit={handleSubmit} noValidate aria-labelledby="customer-heading" className="card overflow-hidden">
              <div className="border-b border-hairline px-5 py-5 sm:px-6">
                <p className="eyebrow mb-1.5">Langkah 2 · Data pemesan</p>
                <h2 id="customer-heading" className="font-display text-[32px] leading-none font-bold">
                  Data Pemesan
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  Tanpa akun. E-tiket diterbitkan atas nama dan nomor di bawah ini.
                </p>
              </div>

              <div className="space-y-7 px-5 py-6 sm:px-6">
                <div>
                  <label htmlFor="customer-name" className="field-label">
                    Nama lengkap <span className="text-accent" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="customer-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    placeholder="Nama sesuai identitas"
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    aria-required="true"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "customer-name-error" : undefined}
                    className={cn("field-input", errors.name && "field-input-error")}
                  />
                  {errors.name ? (
                    <p id="customer-name-error" className="mt-1.5 text-xs font-medium text-accent-deep">
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="customer-phone" className="field-label">
                    Nomor WhatsApp <span className="text-accent" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="customer-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={20}
                    placeholder="0812-3456-7890"
                    value={form.phone}
                    onChange={(event) => updateField("phone", event.target.value)}
                    aria-required="true"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "customer-phone-error" : "customer-phone-help"}
                    className={cn("field-input", errors.phone && "field-input-error")}
                  />
                  {errors.phone ? (
                    <p id="customer-phone-error" className="mt-1.5 text-xs font-medium text-accent-deep">
                      {errors.phone}
                    </p>
                  ) : (
                    <p id="customer-phone-help" className="mt-1.5 text-xs text-dim">
                      Dipakai untuk mencocokkan tiket saat pengambilan di loket.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="customer-email" className="field-label">
                    Email <span className="font-normal text-dim">(opsional)</span>
                  </label>
                  <input
                    id="customer-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    maxLength={120}
                    placeholder="nama@email.com"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "customer-email-error" : "customer-email-help"}
                    className={cn("field-input", errors.email && "field-input-error")}
                  />
                  {errors.email ? (
                    <p id="customer-email-error" className="mt-1.5 text-xs font-medium text-accent-deep">
                      {errors.email}
                    </p>
                  ) : (
                    <p id="customer-email-help" className="mt-1.5 text-xs text-dim">
                      Hanya tersimpan di e-tiket; prototipe ini tidak mengirim email.
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="field-label">
                    Metode pembayaran <span className="font-normal text-dim">(simulasi)</span>
                  </legend>
                  <div className="mt-3 grid gap-2.5">
                    {PAYMENT_METHODS.map((method) => {
                      const active = payment === method.id;
                      return (
                        <label key={method.id} className={cn("payment-option", active && "active")}>
                          <input
                            type="radio"
                            name="payment-method"
                            value={method.id}
                            checked={active}
                            onChange={() => {
                              setPayment(method.id);
                              setSubmitError(null);
                            }}
                            className="sr-only"
                          />
                          <span aria-hidden="true" className="payment-radio">
                            {active ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[15px] leading-tight font-semibold text-mist">{method.label}</span>
                            <span className="mt-1 block text-sm leading-snug text-muted">{method.description}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="flex gap-3 rounded-xl border border-accent-line bg-accent-soft px-4 py-3.5">
                  <TicketIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <p className="text-xs leading-relaxed text-muted">
                    <strong className="font-semibold text-mist">Ini pembayaran tiruan.</strong> Tidak ada uang
                    sungguhan yang berpindah dan tidak ada data kartu yang diminta. Setelah tombol bayar ditekan,
                    e-tiket langsung diterbitkan.
                  </p>
                </div>

                {submitError ? (
                  <p
                    role="alert"
                    className="rounded-lg border border-accent-line bg-accent-soft px-3.5 py-2.5 text-sm font-medium text-accent-deep"
                  >
                    {submitError}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-hairline px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <button type="button" onClick={backToSeats} disabled={processing} className="btn btn-ghost btn-pill">
                  <ArrowLeft className="h-4 w-4" /> Ubah kursi
                </button>
                <button
                  type="submit"
                  disabled={processing || !selectedSeats.length}
                  className="btn btn-primary btn-pill min-w-[210px]"
                >
                  {processing ? (
                    <>
                      <span className="spinner" aria-hidden="true" /> Memproses…
                    </>
                  ) : (
                    <>
                      Bayar {formatIDR(total)} <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
              <p role="status" aria-live="polite" className="sr-only">
                {processing ? "Memproses pembayaran simulasi." : ""}
              </p>
            </form>
          )}
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24">
          <OrderSummary movie={movie} cinema={cinema} showtime={showtime} seats={selectedSeats} />
          {step === 1 ? (
            <>
              <button
                type="button"
                onClick={goToStepTwo}
                disabled={!selectedSeats.length}
                className="btn btn-primary btn-pill mt-4 hidden w-full lg:flex"
              >
                Lanjut isi data <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 hidden text-xs leading-relaxed text-dim lg:block">
                Belum perlu daftar akun. Data pemesan diisi di langkah berikutnya.
              </p>
            </>
          ) : (
            <div className="card-flat mt-4 px-4 py-3.5">
              <p className="eyebrow mb-1.5">Tanpa akun</p>
              <p className="text-xs leading-relaxed text-muted">
                E-tiket langsung terbit setelah pembayaran tiruan dan bisa dibuka lagi lewat menu Tiket Saya di
                perangkat ini.
              </p>
            </div>
          )}
        </aside>
      </div>

      {step === 1 ? (
        <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-strong bg-obsidian/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted uppercase">
                {selectedSeats.length ? `${selectedSeats.length} kursi dipilih` : "Belum ada kursi"}
              </p>
              <p className="font-display text-[26px] leading-none font-bold text-gold">{formatIDR(total)}</p>
            </div>
            <button type="button" onClick={goToStepTwo} disabled={!selectedSeats.length} className="btn btn-primary btn-pill">
              Lanjut isi data <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

type OrderSummaryProps = {
  movie: BookingMovie;
  cinema: Cinema;
  showtime: Showtime;
  seats: string[];
};

function OrderSummary({ movie, cinema, showtime, seats }: OrderSummaryProps) {
  const total = seats.length * showtime.price;
  return (
    <div className="card relative overflow-hidden">
      <div className="flex items-start gap-4 p-5 pb-4">
        <div className="w-16 shrink-0 overflow-hidden rounded-[10px] border border-strong bg-surface-2">
          <div className="aspect-[2/3]">
            <Poster path={movie.posterPath} title={movie.title} size="w342" sizes="64px" />
          </div>
        </div>
        <div className="min-w-0">
          <p className="eyebrow">Ringkasan pesanan</p>
          <h2 className="mt-1.5 font-display text-[26px] leading-[1.02] font-bold">{movie.title}</h2>
          <p className="mt-1.5 font-mono text-[10px] font-medium tracking-[0.1em] text-muted uppercase">
            {movie.year} · {showtime.formatLabel}
          </p>
        </div>
      </div>

      <dl className="space-y-2 px-5 pb-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Bioskop</dt>
          <dd className="text-right font-medium text-mist">{cinema.name}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Tanggal</dt>
          <dd className="text-right font-medium text-mist">{formatDateMedium(showtime.date, { weekday: true })}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Jam &amp; studio</dt>
          <dd className="text-right font-medium text-mist">
            <span className="font-mono">{showtime.time}</span> · {showtime.studioName}
          </dd>
        </div>
      </dl>

      <div className="relative border-t border-dashed border-strong px-5 py-4">
        <span className="ticket-notch -left-[14px]" aria-hidden="true" />
        <span className="ticket-notch -right-[14px]" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <span className="eyebrow pt-1">Kursi</span>
          {seats.length ? (
            <div className="flex max-w-[70%] flex-wrap justify-end gap-1.5">
              {seats.map((seat) => (
                <span key={seat} className="chip-seat">
                  {seat}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-sm text-dim italic">Belum dipilih</span>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between gap-4 border-t border-hairline pt-3">
          <div>
            <p className="eyebrow">Total</p>
            <p className="mt-1.5 text-xs text-muted">
              {formatIDR(showtime.price)} × {seats.length} kursi
            </p>
          </div>
          <p className="font-display text-[32px] leading-none font-bold text-gold">{formatIDR(total)}</p>
        </div>

        <p className="mt-4 font-mono text-[9px] tracking-[0.14em] text-dim uppercase">
          {SITE_NAME} · {SITE_FULL_NAME} · E-tiket
        </p>
      </div>
    </div>
  );
}
