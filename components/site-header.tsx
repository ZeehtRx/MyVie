"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CitySelect } from "@/components/city-select";
import { CalendarIcon, CloseIcon, FilmIcon, HomeIcon, MenuIcon, Search, TicketIcon } from "@/components/icons";
import type { CityId } from "@/lib/cinemas";
import { cn } from "@/lib/format";

const NAV_LINKS = [
  { key: "beranda", href: "/", label: "Beranda", icon: HomeIcon },
  { key: "tayang", href: "/#tayang", label: "Sedang Tayang", icon: FilmIcon },
  { key: "segera", href: "/#segera", label: "Segera Tayang", icon: CalendarIcon },
  { key: "tiket", href: "/tiket", label: "Tiket Saya", icon: TicketIcon },
] as const;

type NavKey = (typeof NAV_LINKS)[number]["key"];

export function SiteHeader({ city }: { city: CityId }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hash, setHash] = useState("");

  useEffect(() => {
    function syncHash() {
      setHash(window.location.hash);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 12);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  function isActive(key: NavKey): boolean {
    if (key === "tiket") return pathname.startsWith("/tiket");
    if (key === "tayang") {
      return hash === "#tayang" || pathname.startsWith("/film") || pathname.startsWith("/pesan");
    }
    if (key === "segera") return hash === "#segera";
    return pathname === "/" && hash !== "#tayang" && hash !== "#segera";
  }

  function handleNavClick(href: string) {
    setOpen(false);
    if (href === "/") setHash("");
    else if (href.startsWith("/#")) setHash(href.slice(1));
  }

  return (
    <header className={cn("site-header no-print", (scrolled || open) && "scrolled", open && "menu-open")}>
      <div className="container-x">
        <div className="header-inner">
          <Link
            href="/"
            className="brand-wordmark"
            aria-label="MyVie — kembali ke beranda"
            onClick={() => handleNavClick("/")}
          >
            MyVie
          </Link>

          <nav className="nav-pill" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.key);
              return (
                <Link
                  key={link.key}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn("nav-btn", active && "active")}
                  onClick={() => handleNavClick(link.href)}
                >
                  <Icon />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <Link
              href="/cari"
              aria-label="Cari film"
              aria-current={pathname === "/cari" ? "page" : undefined}
              className={cn("icon-btn", pathname === "/cari" && "active")}
            >
              <Search className="h-[18px] w-[18px]" />
            </Link>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <CloseIcon className="h-[18px] w-[18px]" /> : <MenuIcon className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>

        {open ? (
          <div id="menu-mobile" className="mobile-nav-drawer">
            <nav aria-label="Navigasi seluler" className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.key);
                return (
                  <Link
                    key={link.key}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => handleNavClick(link.href)}
                    className={cn("nav-btn", active && "active")}
                  >
                    <Icon />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-hairline px-2 pt-3 pb-1">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim">
                Kota bioskop
              </span>
              <CitySelect initialCity={city} />
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
