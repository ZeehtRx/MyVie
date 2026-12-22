import type { Metadata } from "next";
import { TicketsList } from "@/components/tickets-list";

export const metadata: Metadata = {
  title: "Tiket Saya",
  description: "Daftar e-tiket MyVie yang tersimpan di browser ini.",
};

export default function TicketsPage() {
  return (
    <main className="container-x py-10 lg:py-14">
      <p className="eyebrow">
        <span className="text-accent">04</span> / E-tiket
      </p>
      <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.92] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
        Tiket <em className="font-light">Saya</em>
      </h1>
      <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
        Semua e-tiket yang pernah dipesan di browser ini. Tanpa akun, daftar ini tidak tersinkron ke perangkat lain.
      </p>
      <TicketsList />
    </main>
  );
}
