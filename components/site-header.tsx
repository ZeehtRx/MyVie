"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CitySelect } from "@/components/city-select";
import { CloseIcon, MenuIcon, Search } from "@/components/icons";
import type { CityId } from "@/lib/cinemas";
import { cn } from "@/lib/format";

const DESKTOP_LINKS = [
  { href: "/#tayang", label: "Sedang Tayang" },
  { href: "/#segera", label: "Segera Tayang" },
  { href: "/tiket", label: "Tiket Saya" },
];

const MOBILE_LINKS = [
  { href: "/#tayang", label: "Sedang Tayang" },
  { href: "/#segera", label: "Segera Tayang" },
  { href: "/cari", label: "Cari Film" },
  { href: "/tiket", label: "Tiket Saya" },
];

export function SiteHeader({ city }: { city: CityId }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-ink bg-paper/95 backdrop-blur-sm">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="shrink-0 font-display text-[1.9rem] font-semibold leading-none tracking-[-0.035em] text-ink"
          aria-label="MyVie — kembali ke beranda"
          onClick={() => setOpen(false)}
        >
          MyVie<span className="text-accent">.</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigasi utama">
          {DESKTOP_LINKS.map((link) => {
            const active = link.href === "/tiket" && pathname === "/tiket";
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "font-mono text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:text-accent",
                  active ? "text-accent" : "text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <CitySelect initialCity={city} className="hidden md:inline-flex" />
          <Link
            href="/cari"
            aria-label="Cari film"
            className={cn(
              "hidden h-10 w-10 items-center justify-center border transition-colors md:inline-flex",
              pathname === "/cari"
                ? "border-ink bg-ink text-paper-light"
                : "border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-paper-light",
            )}
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-ink/25 text-ink transition-colors hover:border-ink md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-ink bg-paper md:hidden">
          <nav className="container-x flex flex-col py-3" aria-label="Navigasi seluler">
            {MOBILE_LINKS.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline justify-between gap-4 border-b border-rule py-3.5"
              >
                <span className="font-display text-[1.65rem] font-semibold leading-none tracking-[-0.02em] text-ink">
                  {link.label}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </Link>
            ))}
            <div className="flex items-center justify-between gap-4 pt-4 pb-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">Kota bioskop</span>
              <CitySelect initialCity={city} />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
