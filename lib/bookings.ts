import { isValidPhone, normalizePhone } from "@/lib/phone";

export type PaymentMethodId = "qris" | "va" | "card";

export type PaymentMethod = {
  id: PaymentMethodId;
  label: string;
  description: string;
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "qris",
    label: "QRIS",
    description: "Pindai kode dari aplikasi dompet digital atau m-banking apa pun.",
  },
  {
    id: "va",
    label: "Virtual Account",
    description: "Transfer dari m-banking atau ATM ke nomor Virtual Account.",
  },
  {
    id: "card",
    label: "Kartu Debit / Kredit",
    description: "Kartu berlogo Visa, Mastercard, atau JCB.",
  },
];

export type Customer = {
  name: string;
  phone: string;
  email: string;
};

export type CustomerErrors = Partial<Record<keyof Customer, string>>;

export type Booking = {
  code: string;
  scheduleKey: string;
  movieId: number;
  movieTitle: string;
  posterPath: string | null;
  cinemaId: string;
  cinemaName: string;
  cinemaAddress: string;
  studioName: string;
  formatLabel: string;
  date: string;
  time: string;
  seats: string[];
  pricePerSeat: number;
  total: number;
  customer: Customer;
  paymentMethod: PaymentMethodId;
  createdAt: string;
};

const STORAGE_KEY = "myvie.bookings.v1";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/* ------------------------------ Validasi data pemesan ------------------------------ */

export function validateCustomer(customer: Customer): CustomerErrors {
  const errors: CustomerErrors = {};

  const name = customer.name.trim().replace(/\s+/g, " ");
  if (!name) errors.name = "Nama lengkap wajib diisi.";
  else if (name.length < 2) errors.name = "Nama lengkap minimal 2 karakter.";
  else if (name.length > 80) errors.name = "Nama lengkap maksimal 80 karakter.";
  else if (!/\p{L}/u.test(name)) errors.name = "Nama lengkap harus berisi huruf.";

  if (!customer.phone.trim()) errors.phone = "Nomor WhatsApp wajib diisi.";
  else if (!isValidPhone(customer.phone)) {
    errors.phone = "Masukkan nomor Indonesia yang valid, misalnya 0812-3456-7890.";
  }

  const email = customer.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = "Format email belum benar, contoh: nama@email.com.";
  }

  return errors;
}

export function normalizeCustomer(customer: Customer): Customer {
  return {
    name: customer.name.trim().replace(/\s+/g, " "),
    phone: normalizePhone(customer.phone),
    email: customer.email.trim(),
  };
}

export function getPaymentMethod(id: PaymentMethodId): PaymentMethod {
  return PAYMENT_METHODS.find((method) => method.id === id) ?? PAYMENT_METHODS[0];
}

export function isValidPaymentMethod(value: string): value is PaymentMethodId {
  return PAYMENT_METHODS.some((method) => method.id === value);
}

/* ------------------------------ Kode booking ------------------------------ */

export function generateBookingCode(existing: Booking[] = []): string {
  const taken = new Set(existing.map((booking) => booking.code));
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const bytes = new Uint8Array(6);
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      crypto.getRandomValues(bytes);
    } else {
      for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
    }
    let suffix = "";
    for (const byte of bytes) suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    const code = `MV-${suffix}`;
    if (!taken.has(code)) return code;
  }
  return `MV-${Date.now().toString(36).toUpperCase()}`;
}

/* ------------------------------ Penyimpanan lokal ------------------------------ */

function isBooking(value: unknown): value is Booking {
  if (!value || typeof value !== "object") return false;
  const booking = value as Partial<Booking>;
  return (
    typeof booking.code === "string" &&
    typeof booking.movieId === "number" &&
    typeof booking.movieTitle === "string" &&
    Array.isArray(booking.seats) &&
    typeof booking.total === "number" &&
    typeof booking.customer === "object" &&
    booking.customer !== null
  );
}

/** Semua tiket di browser ini, terbaru lebih dulu. */
export function readBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isBooking);
  } catch {
    return [];
  }
}

export function getBookingByCode(code: string): Booking | null {
  const normalized = code.trim().toUpperCase();
  return readBookings().find((booking) => booking.code.toUpperCase() === normalized) ?? null;
}

export function addBooking(booking: Booking): void {
  if (typeof window === "undefined") return;
  try {
    const existing = readBookings();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([booking, ...existing]));
  } catch {
    // penyimpanan penuh / mode privat — tiket tetap tampil di halaman hasil
  }
}
