import type { Metadata } from "next";
import { TicketView } from "@/components/ticket-view";

type TicketPageProps = {
  params: Promise<{ kode: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: TicketPageProps): Promise<Metadata> {
  const { kode } = await params;
  return {
    title: `E-Tiket ${kode.toUpperCase()}`,
    description: "E-tiket bioskop MyVie. Tunjukkan kode booking dan QR saat tiba di bioskop.",
    robots: { index: false, follow: false },
  };
}

export default async function TicketPage({ params, searchParams }: TicketPageProps) {
  const { kode } = await params;
  const query = await searchParams;
  const baru = Array.isArray(query.baru) ? query.baru[0] : query.baru;

  return (
    <main>
      <TicketView code={kode} isNew={baru === "1"} />
    </main>
  );
}
