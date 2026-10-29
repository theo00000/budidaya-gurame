"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const menu = [
  { href: "/", label: "Ringkasan", pendek: "Ringkasan" },
  { href: "/kolam", label: "Kolam & Panen", pendek: "Kolam" },
  { href: "/keuangan", label: "Keuangan", pendek: "Uang" },
  { href: "/pakan", label: "Inventaris Pakan", pendek: "Pakan" },
  { href: "/cadangan", label: "Cadangan Data", pendek: "Cadangan" },
];

const ikon: Record<string, ReactNode> = {
  "/": (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  "/kolam": (
    <>
      <path d="M3 6c3-3 6 3 9 0s6 3 9 0" />
      <path d="M3 12c3-3 6 3 9 0s6 3 9 0" />
      <path d="M3 18c3-3 6 3 9 0s6 3 9 0" />
    </>
  ),
  "/keuangan": (
    <>
      <rect x="3" y="5" width="18" height="15" rx="3" />
      <path d="M3 8V6a3 3 0 0 1 3-3h11" />
      <path d="M21 11h-5a2 2 0 0 0 0 4h5" />
      <path d="M16 13h.01" />
    </>
  ),
  "/pakan": (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="M3 8v9l9 5 9-5V8M12 13v9" />
      <path d="m7.5 5.5 9 5" />
    </>
  ),
  "/cadangan": (
    <>
      <path d="M12 3v12m-4-4 4 4 4-4" />
      <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
    </>
  ),
};

function IkonMenu({ href }: { href: string }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {ikon[href]}
    </svg>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  const aktif = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto border-r border-white/5 bg-[#153e35] px-5 py-8 lg:flex">
        <Link href="/" className="px-3">
          <span className="text-3xl font-semibold tracking-tight text-white">
            gurame<span className="text-[#b8d990]">.</span>
          </span>

          <span className="mt-2 block text-[9px] font-medium uppercase tracking-[0.24em] text-emerald-100/60">
            Ruang budidaya
          </span>
        </Link>

        <div className="mt-12 px-3 text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-100/50">
          Kelola usaha
        </div>

        <nav aria-label="Navigasi utama" className="mt-4 space-y-2">
          {menu.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={aktif(m.href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                aktif(m.href)
                  ? "bg-[#d9eac8] font-semibold text-[#193e2d]"
                  : "text-emerald-50/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <IkonMenu href={m.href} />
              {m.label}

              {aktif(m.href) && (
                <span
                  aria-hidden="true"
                  className="ml-auto h-1.5 w-1.5 rounded-full bg-[#477a45]"
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-12">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-medium text-emerald-50">
              Jaga catatan usahamu
            </p>

            <p className="mt-2 text-[11px] leading-relaxed text-emerald-100/65">
              Data usaha tersimpan di server. Ekspor cadangan secara berkala.
            </p>

            <Link
              href="/cadangan"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#d9eac8] hover:text-white"
            >
              Cadangkan data
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="mt-6 flex items-center gap-3 px-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#d9eac8] text-sm font-semibold text-[#193e2d]">
              G
            </div>

            <div>
              <p className="text-xs font-medium text-white">Pengelola</p>
              <p className="mt-0.5 text-[10px] text-emerald-100/60">
                Pengelola budidaya
              </p>
            </div>
          </div>
        </div>
      </aside>

      <nav
        aria-label="Navigasi utama seluler"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2e8df] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 py-2">
          {menu.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={aktif(m.href) ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-[10px] transition-colors ${
                aktif(m.href)
                  ? "bg-[#eaf2e3] font-semibold text-emerald-900"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <IkonMenu href={m.href} />
              {m.pendek}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
