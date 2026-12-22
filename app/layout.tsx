import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo, Fraunces, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCityFromCookies } from "@/lib/city-server";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  style: ["normal", "italic"],
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MyVie — Pesan Tiket Bioskop Tanpa Akun",
    template: "%s · MyVie",
  },
  description:
    "MyVie (MyMovie) adalah prototipe pemesanan tiket bioskop: pilih film, jadwal, dan kursi, isi data pemesan, lalu e-tiket langsung terbit tanpa membuat akun.",
  applicationName: "MyVie",
  keywords: ["MyVie", "MyMovie", "tiket bioskop", "jadwal film", "pesan tiket bioskop", "prototipe RPL"],
  openGraph: {
    title: "MyVie — Pesan Tiket Bioskop Tanpa Akun",
    description:
      "Pilih film, jadwal, dan kursi; isi nama serta nomor WhatsApp; e-tiket langsung terbit. Prototipe pemesanan tiket bioskop MyVie (MyMovie).",
    siteName: "MyVie",
    locale: "id_ID",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f1ebdd",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const city = await getCityFromCookies();

  return (
    <html lang="id" className={`${fraunces.variable} ${archivo.variable} ${plexMono.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <a href="#konten" className="skip-link">
          Langsung ke konten
        </a>
        <SiteHeader city={city} />
        <div id="konten">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
