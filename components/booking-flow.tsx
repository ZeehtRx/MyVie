"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, TicketIcon } from "@/components/icons";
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
import {
  cn,
  formatDateMedium,
  formatIDR,
  SITE_FULL_NAME,
  SITE_NAME,
} from "@/lib/format";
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
        <Link href={`/film/${movie.id}#jadwal`} className="text-link inline-flex items-center gap-1.5 text-sm">
          <ArrowLeft className="h-4 w-4" /> Jadwal film
        </Link>
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-soft">
          Pemesanan · {showtime.formatLabel}
        </p>
      </div>

      <StepIndicator step={step} />

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_336px] lg:gap-9">
        <div className="order-2 min-w-0 lg:order-1">
          {step === 1 ? (
            <section aria-labelledby="seat-heading" className="border border-ink/25 bg-paper-light">
              <div className="flex flex-col gap-4 border-b border-rule px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                  <p className="eyebrow">Langkah 1</p>
                  <h2 id="seat-heading" className="mt-1 font-display text-3xl font-semibold leading-none tracking-[-0.02em]">
                    Pilih kursi
                  </h2>
                </div>
                <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-soft" aria-label="Keterangan kursi">
                  <li className="flex items-center gap-1.5">
                    <span className="legend-seat" aria-hidden="true" /> Tersedia
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="legend-seat legend-selected" aria-hidden="true" /> Dipilih
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="legend-seat legend-occupied" aria-hidden="true" /> Terisi
                  </li>
                </ul>
              </div>

              <div className="px-2 py-6 sm:px-6 sm:py-8">
                <div className="seatmap">
                  <div className="seatmap-inner">
                    <div aria-hidden="true">
                      <span className="screen-bar" />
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

                <div className="mt-7 flex flex-col gap-1.5 border-t border-rule px-1 pt-4 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
                  <p>
                    {showtime.formatLabel} · <span className="font-medium text-ink">{formatIDR(showtime.price)}</span> per kursi
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em]">Maks. {MAX_SEATS_PER_BOOKING} kursi</p>
                </div>

                <div aria-live="polite" className="px-1">
                  {limitMessage ? (
                    <p role="alert" className="mt-3 border-l-2 border-accent pl-3 text-sm font-medium text-accent-deep">
                      {limitMessage}
                    </p>
                  ) : selectedSeats.length > 0 ? (
                    <p className="mt-3 text-sm text-ink-soft">
                      Kursi dipilih:{" "}
                      <span className="font-mono text-[13px] font-medium text-ink">{selectedSeats.join(", ")}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            </section>
          ) : (
            <form onSubmit={handleSubmit} noValidate aria-labelledby="customer-heading" className="border border-ink/25 bg-paper-light">
              <div className="border-b border-rule px-4 py-4 sm:px-6">
                <p className="eyebrow">Langkah 2</p>
                <h2 id="customer-heading" className="mt-1 font-display text-3xl font-semibold leading-none tracking-[-0.02em]">
                  Data pemesan
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  Tanpa akun. E-tiket diterbitkan atas nama dan nomor di bawah ini.
                </p>
              </div>

              <div className="space-y-7 px-4 py-6 sm:px-6">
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
                    <p id="customer-name-error" className="mt-1.5 text-xs font-medium text-accent">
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
                    <p id="customer-phone-error" className="mt-1.5 text-xs font-medium text-accent">
                      {errors.phone}
                    </p>
                  ) : (
                    <p id="customer-phone-help" className="mt-1.5 text-xs text-ink-soft">
                      Dipakai untuk mencocokkan tiket saat pengambilan di loket.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="customer-email" className="field-label">
                    Email <span className="normal-case tracking-normal text-ink-faint">(opsional)</span>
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
                    <p id="customer-email-error" className="mt-1.5 text-xs font-medium text-accent">
                      {errors.email}
                    </p>
                  ) : (
                    <p id="customer-email-help" className="mt-1.5 text-xs text-ink-soft">
                      Hanya tersimpan di e-tiket; prototipe ini tidak mengirim email.
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="field-label">
                    Metode pembayaran <span className="normal-case tracking-normal text-ink-faint">(simulasi)</span>
                  </legend>
                  <div className="mt-3 grid gap-2.5">
                    {PAYMENT_METHODS.map((method) => {
                      const active = payment === method.id;
                      return (
                        <label
                          key={method.id}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 border px-4 py-3.5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
                            active ? "border-ink bg-paper" : "border-rule hover:border-ink/50",
                          )}
                        >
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
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-ink",
                              active && "bg-ink",
                            )}
                          >
                            {active ? <span className="h-1.5 w-1.5 rounded-full bg-paper-light" /> : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[15px] font-medium leading-tight text-ink">{method.label}</span>
                            <span className="mt-1 block text-sm leading-snug text-ink-soft">{method.description}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="flex gap-3 border-l-2 border-accent bg-paper px-4 py-3.5">
                  <TicketIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <p className="text-xs leading-relaxed text-ink-soft">
                    <strong className="font-semibold text-ink">Ini pembayaran tiruan.</strong> Tidak ada uang sungguhan
                    yang berpindah dan tidak ada data kartu yang diminta. Setelah tombol bayar ditekan, e-tiket langsung
                    diterbitkan.
                  </p>
                </div>

                {submitError ? (
                  <p role="alert" className="border-l-2 border-accent pl-3 text-sm font-medium text-accent-deep">
                    {submitError}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-rule px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <button type="button" onClick={backToSeats} disabled={processing} className="btn btn-outline">
                  <ArrowLeft className="h-4 w-4" /> Ubah kursi
                </button>
                <button type="submit" disabled={processing || !selectedSeats.length} className="btn btn-accent min-w-[210px]">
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

        <aside className="order-1 lg:order-2 lg:sticky lg:top-24">
          <OrderSummary movie={movie} cinema={cinema} showtime={showtime} seats={selectedSeats} />
          {step === 1 ? (
            <>
              <button type="button" onClick={goToStepTwo} disabled={!selectedSeats.length} className="btn btn-accent mt-4 hidden w-full lg:flex">
                Lanjut isi data <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 hidden text-xs leading-relaxed text-ink-soft lg:block">
                Belum perlu daftar akun. Data pemesan diisi di langkah berikutnya.
              </p>
            </>
          ) : (
            <div className="mt-4 border border-ink/20 px-4 py-3.5">
              <p className="eyebrow">Tanpa akun</p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                E-tiket langsung terbit setelah pembayaran tiruan dan bisa dibuka lagi lewat menu Tiket Saya di
                perangkat ini.
              </p>
            </div>
          )}
        </aside>
      </div>

      {step === 1 ? (
        <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-paper-light px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-soft">
                {selectedSeats.length ? `${selectedSeats.length} kursi dipilih` : "Belum ada kursi"}
              </p>
              <p className="font-display text-2xl font-semibold leading-none tracking-[-0.02em]">{formatIDR(total)}</p>
            </div>
            <button type="button" onClick={goToStepTwo} disabled={!selectedSeats.length} className="btn btn-accent">
              Lanjut isi data <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StepIndicator({ step }: { step: 1 | 2 }) {
  const base = "flex items-center gap-2";
  return (
    <ol className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] sm:text-[11px]" aria-label="Tahapan pemesanan">
      <li className={cn(base, "text-ink")} aria-current={step === 1 ? "step" : undefined}>
        <span className={cn("flex h-6 w-6 items-center justify-center border", step === 1 ? "border-accent bg-accent text-paper-light" : "border-ink text-ink")}>
          {step > 1 ? <Check className="h-3.5 w-3.5" /> : "1"}
        </span>
        Pilih kursi
      </li>
      <li aria-hidden="true" className="h-px w-5 bg-rule sm:w-8" />
      <li className={cn(base, step === 2 ? "text-ink" : "text-ink-faint")} aria-current={step === 2 ? "step" : undefined}>
        <span className={cn("flex h-6 w-6 items-center justify-center border", step === 2 ? "border-accent bg-accent text-paper-light" : "border-rule text-ink-faint")}>
          2
        </span>
        Data &amp; pembayaran
      </li>
      <li aria-hidden="true" className="h-px w-5 bg-rule sm:w-8" />
      <li className={cn(base, "text-ink-faint")}>
        <span className="flex h-6 w-6 items-center justify-center border border-rule">3</span>
        E-tiket
      </li>
    </ol>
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
    <div className="relative overflow-hidden border border-ink bg-paper-light">
      <div className="flex items-start gap-4 p-4 pb-4 sm:p-5">
        <div className="w-14 shrink-0 border border-ink/20 sm:w-16">
          <div className="aspect-[2/3] overflow-hidden bg-paper-deep">
            <Poster path={movie.posterPath} title={movie.title} size="w342" sizes="64px" />
          </div>
        </div>
        <div className="min-w-0">
          <p className="eyebrow">Ringkasan pesanan</p>
          <h2 className="mt-1.5 font-display text-[1.6rem] font-semibold leading-[1.02] tracking-[-0.02em]">{movie.title}</h2>
          <p className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink-soft">
            {movie.year} · {showtime.formatLabel}
          </p>
        </div>
      </div>

      <dl className="space-y-2 px-4 pb-4 text-sm sm:px-5 sm:pb-5">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-soft">Bioskop</dt>
          <dd className="text-right font-medium">{cinema.name}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-soft">Tanggal</dt>
          <dd className="text-right font-medium">{formatDateMedium(showtime.date, { weekday: true })}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-soft">Jam &amp; studio</dt>
          <dd className="text-right font-medium">
            <span className="font-mono">{showtime.time}</span> · {showtime.studioName}
          </dd>
        </div>
      </dl>

      <div className="relative border-t border-dashed border-ink/35 px-4 py-4 sm:px-5">
        <span className="ticket-notch -left-[13px]" aria-hidden="true" />
        <span className="ticket-notch -right-[13px]" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <span className="eyebrow pt-0.5">Kursi</span>
          {seats.length ? (
            <div className="flex max-w-[70%] flex-wrap justify-end gap-1.5">
              {seats.map((seat) => (
                <span key={seat} className="border border-accent px-1.5 py-0.5 font-mono text-xs font-semibold leading-none text-accent">
                  {seat}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-sm italic text-ink-faint">Belum dipilih</span>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between gap-4 border-t border-rule pt-3">
          <div>
            <p className="eyebrow">Total</p>
            <p className="mt-1.5 text-xs text-ink-soft">
              {formatIDR(showtime.price)} × {seats.length} kursi
            </p>
          </div>
          <p className="font-display text-[2rem] font-semibold leading-none tracking-[-0.02em]">{formatIDR(total)}</p>
        </div>

        <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">
          {SITE_NAME} · {SITE_FULL_NAME} · E-tiket
        </p>
      </div>
    </div>
  );
}
