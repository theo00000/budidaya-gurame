"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ringkasan } from "@/lib/hitung";
import { formatRupiah } from "@/lib/format";
import AktivitasTerbaru from "./AktivitasTerbaru";
import AlokasiUang from "./AlokasiUang";
import KolamRingkas from "./KolamRingkas";
import StatCard from "./StatCard";
import AksesCepat from "./AksesCepat";

const angka = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 2,
});

export default function RingkasanView() {
  const r = useLiveQuery(ringkasan, []);

  return (
    <div className="space-y-7 sm:space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-600"
            />

            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Ringkasan usaha
            </p>
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#173e35] sm:text-3xl lg:text-4xl">
            Tumbuh baik, tercatat rapi.
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
            Pantau kolam, arus uang, dan persediaan pakan dalam satu tempat.
          </p>
        </div>

        <Link
          href="/kolam"
          className="inline-flex w-fit shrink-0 items-center justify-center gap-3 rounded-xl bg-[#1d6248] px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#174d3b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
        >
          Kelola kolam
          <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {!r ? (
        <div
          role="status"
          aria-label="Memuat ringkasan usaha"
          className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4"
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl border border-[#e2e8df] bg-white motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
          <StatCard
            dark
            label="Total kas usaha"
            value={formatRupiah(r.totalKas)}
            catatan={`Tersebar di ${r.jumlahKantong} kantong`}
          />

          <StatCard
            label="Penjualan panen tercatat"
            value={formatRupiah(r.penjualan)}
            catatan="Pendapatan, belum laba bersih"
          />

          <StatCard
            label="Total hasil panen"
            value={angka.format(r.totalKg)}
            unit="kg"
            catatan={`${r.jumlahPanen} catatan panen`}
          />

          <StatCard
            label="Stok pelet tersedia"
            value={angka.format(r.stokPelet)}
            unit="sak"
            catatan={`${r.jumlahJenisPakan} jenis pakan tersedia`}
          />
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <KolamRingkas />
        <AlokasiUang />
      </div>

      <AksesCepat />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <KolamRingkas />
        <AlokasiUang />
      </div>

      <AktivitasTerbaru />
    </div>
  );
}
