"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import { formatBulan } from "@/lib/format";
import { labelStatus } from "../kolam/KolamCard";
import { useKolam } from "../kolam/useKolam";

function IlustrasiAir() {
  return (
    <svg
      viewBox="0 0 320 72"
      fill="none"
      aria-hidden="true"
      className="h-16 w-full text-emerald-700/20"
      preserveAspectRatio="none"
    >
      <path
        d="M-20 28C30 0 65 55 115 28S200 0 250 28s70 25 100 0"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M-20 44C30 16 65 71 115 44s85-28 135 0 70 25 100 0"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity=".65"
      />
      <path
        d="M-20 60C30 32 65 87 115 60s85-28 135 0 70 25 100 0"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity=".35"
      />
    </svg>
  );
}

export default function KolamRingkas() {
  const { daftar } = useKolam();

  return (
    <Card>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Area pemeliharaan
          </p>

          <h2 className="text-lg font-semibold tracking-tight text-emerald-950">
            Kolam budidaya
          </h2>
        </div>

        <Link
          href="/kolam"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-900/10 bg-white px-3 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50"
        >
          Kelola kolam
          <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {!daftar ? (
        <div
          role="status"
          aria-label="Memuat data kolam"
          className="grid gap-4 sm:grid-cols-2"
        >
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-slate-100 motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : daftar.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-900/15 bg-[#f7f9f4] px-6 py-12 text-center">
          <p className="font-medium text-emerald-950">
            Mulai dari kolam pertamamu
          </p>

          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
            Tambahkan kolam untuk mencatat jumlah ikan dan rencana panennya.
          </p>

          <Link
            href="/kolam"
            className="mt-5 inline-flex rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-900"
          >
            Kelola kolam
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {daftar.map((k) => {
              const kosong = k.jumlahEkor === 0;
              const status = labelStatus[k.status];

              const target = k.targetPanenMulai
                ? `${formatBulan(k.targetPanenMulai)}${
                    k.targetPanenSelesai
                      ? ` – ${formatBulan(k.targetPanenSelesai)}`
                      : ""
                  }`
                : "Belum dijadwalkan";

              return (
                <article
                  key={k.id}
                  className="relative overflow-hidden rounded-2xl border border-[#e0e8da] bg-[#f5f8f0] transition-shadow hover:shadow-[0_8px_24px_-16px_rgba(20,65,40,0.35)]"
                >
                  <div className="relative z-10 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-emerald-950">
                        {k.nama}
                      </h3>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          kosong
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-900"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            kosong ? "bg-amber-600" : "bg-emerald-600"
                          }`}
                        />

                        {status.teks}
                      </span>
                    </div>

                    <div className="-mx-5 my-4">
                      <IlustrasiAir />
                    </div>

                    <p className="text-[11px] text-slate-600">
                      Populasi tercatat
                    </p>

                    <div className="mt-1 flex flex-wrap items-baseline gap-2">
                      <p className="text-4xl font-semibold tracking-[-0.05em] text-emerald-950 tabular-nums">
                        {k.jumlahEkor.toLocaleString("id-ID")}
                      </p>

                      <span className="text-xs text-slate-600">
                        ekor{k.jumlahEstimasi ? "*" : ""}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-emerald-900/10 pt-4">
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Bobot rata-rata
                        </p>

                        <p className="mt-1.5 text-xs font-medium text-emerald-950">
                          {k.beratRataGram != null && k.beratRataGram > 0
                            ? `${k.beratRataGram.toLocaleString("id-ID")} g/ekor`
                            : "Belum diukur"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          Target panen
                        </p>

                        <p className="mt-1.5 text-xs font-medium leading-relaxed text-emerald-950">
                          {target}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-4 text-3xl font-semibold tracking-tight text-white tabular-nums">
            <span>{daftar.length} kolam tercatat</span>

            {daftar.some((k) => k.jumlahEstimasi) && (
              <span>* Jumlah ikan masih estimasi.</span>
            )}
          </div>
        </>
      )}
    </Card>
  );
}
