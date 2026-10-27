import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import SamplingDatabaseForm from "./SamplingDatabaseForm";

function bulan(value: string | null) {
  if (!value) return "Belum ditentukan";

  const [tahun, nomor] = value.split("-").map(Number);

  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(tahun, nomor - 1, 1)));
}

export default async function KolamDatabaseView() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin?callbackUrl=%2Fkolam");
  }

  const daftar = await prisma.kolam.findMany({
    where: {
      diarsipkanPada: null,
      usaha: { pemilikId: session.user.id },
    },
    include: {
      usaha: {
        select: { nama: true },
      },
      siklus: {
        where: { status: "AKTIF" },
      },
    },
    orderBy: { nama: "asc" },
  });

  const totalIkan = daftar.reduce(
    (total, kolam) => total + (kolam.siklus[0]?.jumlahTerkini ?? 0),
    0,
  );

  const adaEstimasi = daftar.some((kolam) => kolam.siklus[0]?.jumlahEstimasi);

  const kolamAktif = daftar.filter((kolam) => kolam.siklus.length > 0).length;

  const statistik = [
    { label: "Total kolam", nilai: daftar.length },
    { label: "Kolam dengan siklus aktif", nilai: kolamAktif },
    {
      label: adaEstimasi ? "Estimasi ikan tercatat" : "Ikan tercatat",
      nilai: `${totalIkan.toLocaleString("id-ID")} ekor`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="rounded-3xl bg-emerald-950 p-6 text-white sm:p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">
          Ruang budidaya
        </p>
        <h1 className="mt-3 text-3xl font-semibold">Kolam & budidaya</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-100">
          Pantau jumlah ikan dan rencana panen di setiap kolam.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {statistik.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-emerald-100 bg-white p-5"
          >
            <p className="text-xs text-gray-500">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-950">
              {item.nilai}
            </p>
          </div>
        ))}
      </div>

      {daftar.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 p-10 text-center">
          <h2 className="font-semibold text-emerald-950">Belum ada kolam</h2>
          <p className="mt-2 text-sm text-gray-500">
            Kolam yang terhubung ke usahamu akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {daftar.map((kolam) => {
            const siklus = kolam.siklus[0];
            const berat = siklus?.beratRataGram;

            return (
              <article
                key={kolam.id}
                className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">{kolam.usaha.nama}</p>
                    <h2 className="mt-1 text-xl font-semibold text-emerald-950">
                      {kolam.nama}
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      siklus
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {siklus ? "Pemeliharaan" : "Tanpa siklus aktif"}
                  </span>
                </div>

                {siklus ? (
                  <>
                    <div className="my-6 rounded-2xl bg-emerald-50 p-5">
                      <p className="text-xs text-emerald-700">
                        {siklus.jumlahEstimasi
                          ? "Estimasi jumlah ikan"
                          : "Jumlah ikan tercatat"}
                      </p>
                      <p className="mt-2 text-4xl font-semibold text-emerald-950">
                        {siklus.jumlahTerkini.toLocaleString("id-ID")}
                        <span className="ml-2 text-sm font-normal">ekor</span>
                      </p>
                    </div>

                    <dl className="space-y-4 text-sm">
                      <SamplingDatabaseForm siklusId={siklus.id} />
                      <div>
                        <dt className="text-gray-500">Siklus</dt>
                        <dd className="mt-1 font-medium text-emerald-950">
                          {siklus.nama}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-gray-500">Berat rata-rata</dt>
                        <dd className="mt-1 font-medium text-emerald-950">
                          {berat != null
                            ? `${Number(berat).toLocaleString("id-ID")} g/ekor`
                            : "Belum dilakukan sampling"}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-gray-500">Target panen</dt>
                        <dd className="mt-1 font-medium text-emerald-950">
                          {bulan(siklus.targetPanenMulai)}
                          {siklus.targetPanenSelesai
                            ? ` – ${bulan(siklus.targetPanenSelesai)}`
                            : ""}
                        </dd>
                      </div>
                    </dl>

                    {siklus.catatan && (
                      <p className="mt-5 border-t border-gray-100 pt-4 text-xs leading-5 text-gray-500">
                        {siklus.catatan}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="mt-6 rounded-2xl bg-gray-50 p-5">
                    <p className="font-medium text-gray-700">
                      Belum ada pemeliharaan aktif
                    </p>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      Jumlah ikan dan target panen akan tampil setelah siklus
                      budidaya dicatat.
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
