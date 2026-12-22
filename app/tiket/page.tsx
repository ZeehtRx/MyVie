import type { Metadata } from "next";
import { TicketsList } from "@/components/tickets-list";

export const metadata: Metadata = {
  title: "Tiket Saya",
  description: "Daftar e-tiket MyVie yang tersimpan di browser ini.",
};

export default function TicketsPage() {
  return (
    <main className="pb-6">
      <div className="container-x">
        <div className="section-header mb-3 items-end">
          <div>
            <p className="eyebrow mb-2">E-tiket</p>
            <h1 className="section-title text-[42px] sm:text-[48px]">Tiket Saya</h1>
          </div>
        </div>
        <p className="max-w-xl text-[15px] leading-relaxed text-muted">
          Semua e-tiket yang pernah dipesan di browser ini. Tanpa akun, daftar ini tidak tersinkron ke perangkat lain.
        </p>
        <TicketsList />
      </div>
    </main>
  );
}
