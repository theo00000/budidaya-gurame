import Link from "next/link";

const tindakan = [
  {
    nomor: "01",
    judul: "Kolam & panen",
    deskripsi: "Perbarui kondisi ikan dan catat hasil panen.",
    href: "/kolam",
    warna: "bg-emerald-50 text-emerald-800",
  },
  {
    nomor: "02",
    judul: "Catat keuangan",
    deskripsi: "Kelola pemasukan, pengeluaran, dan kantong.",
    href: "/keuangan",
    warna: "bg-amber-50 text-amber-800",
  },
  {
    nomor: "03",
    judul: "Kelola pelet",
    deskripsi: "Catat pembelian dan pemakaian pakan.",
    href: "/pakan",
    warna: "bg-sky-50 text-sky-800",
  },
  {
    nomor: "04",
    judul: "Cadangkan data",
    deskripsi: "Simpan salinan catatan usaha di perangkatmu.",
    href: "/cadangan",
    warna: "bg-violet-50 text-violet-800",
  },
];

export default function AksesCepat() {
  return (
    <section aria-labelledby="akses-cepat-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Pencatatan harian
          </p>

          <h2
            id="akses-cepat-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-emerald-950"
          >
            Mau mencatat apa hari ini?
          </h2>
        </div>

        <span className="text-xs text-slate-500">Pilih menu untuk mulai</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tindakan.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex min-w-0 flex-col rounded-2xl border border-[#e2e8df] bg-white p-5 transition-colors hover:border-[#a9c39c] hover:bg-[#fafcf7] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
          >
            <div className="mb-5 flex items-center justify-between">
              <span
                aria-hidden="true"
                className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-semibold tabular-nums ${item.warna}`}
              >
                {item.nomor}
              </span>

              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-slate-400 transition-colors group-hover:text-emerald-800"
              >
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </div>

            <h3 className="text-sm font-semibold text-emerald-950">
              {item.judul}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {item.deskripsi}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
