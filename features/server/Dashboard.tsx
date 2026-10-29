"use client";
import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import type { ClientSnapshot } from "@/lib/server/snapshot";
import ActionForm, { type Field } from "./ActionForm";
import BackupPanel from "./BackupPanel";
const rupiah = (v: number | string) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 2,
  }).format(Number(v));
const num = (v: number | string) =>
  Number(v).toLocaleString("id-ID", { maximumFractionDigits: 3 });
const day = (v: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(v));
const names: Record<string, string> = {
  ringkasan: "Tumbuh baik, tercatat rapi.",
  kolam: "Kolam & panen",
  keuangan: "Keuangan usaha",
  pakan: "Inventaris pakan",
  cadangan: "Cadangan & migrasi",
};
function Card({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-emerald-100 bg-white p-5 sm:p-6">
      {children}
    </section>
  );
}
function Table({ heads, rows }: { heads: string[]; rows: ReactNode[][] }) {
  return rows.length ? (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead>
          <tr>
            {heads.map((h) => (
              <th
                key={h}
                className="border-b px-3 py-3 text-xs font-medium text-gray-500"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j} className="border-b border-gray-100 px-3 py-3">
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="py-5 text-sm text-gray-500">Belum ada catatan.</p>
  );
}
export default function Dashboard({
  data,
  tab,
  today,
  userName,
}: {
  data: ClientSnapshot;
  tab: string;
  today: string;
  userName: string;
}) {
  const [selected, setSelected] = useState(data.usaha[0]?.id ?? "");
  const usahaId = data.usaha.some((u) => u.id === selected)
    ? selected
    : (data.usaha[0]?.id ?? "");
  const usaha = data.usaha.find((u) => u.id === usahaId);
  const kolam = data.kolam.filter(
    (k) => k.usahaId === usahaId && !k.diarsipkanPada,
  );
  const siklus = kolam.flatMap((k) =>
    k.siklus
      .filter((s) => s.status === "AKTIF")
      .map((s) => ({ ...s, kolam: k.nama })),
  );
  const semuaSiklus = data.kolam
    .filter((k) => k.usahaId === usahaId)
    .flatMap((k) => k.siklus.map((s) => ({ ...s, kolam: k.nama })));
  const kas = data.kas.filter((k) => k.usahaId === usahaId),
    pakan = data.pakan.filter((p) => p.usahaId === usahaId),
    alokasi = data.anggaran.filter((a) => a.usahaId === usahaId);
  const panen = data.panen.filter((p) =>
    semuaSiklus.some((s) => s.id === p.siklusId),
  );
  const saldo = kas.reduce((a, k) => a + Number(k.nominal), 0),
    allocated = alokasi.reduce((a, k) => a + Number(k.nominal), 0);
  const operasi = data.operasi.filter((o) => o.usahaId === usahaId),
    arsip = data.arsip.find((a) => a.usahaId === usahaId);
  const tanggal: Field = {
    name: "tanggal",
    label: "Tanggal",
    type: "date",
    value: today,
    max: today,
  };
  const amount = (name: string, label: string, step = "0.01"): Field => ({
    name,
    label,
    type: "number",
    min: step,
    step,
  });
  const nama: Field = { name: "nama", label: "Nama" };
  const selectCycle: Field = {
    name: "siklusId",
    label: "Kolam / siklus aktif",
    options: siklus.map((s) => ({
      value: s.id,
      label: `${s.kolam} — ${num(s.jumlahTerkini)} ekor`,
    })),
  };
  const selectFeed: Field = {
    name: "pakanId",
    label: "Pakan",
    options: pakan.map((p) => ({
      value: p.id,
      label: `${p.nama} (${num(p.jumlah)} ${p.satuan})`,
    })),
  };
  function form(
    title: string,
    tipe: string,
    fields: Field[],
    extra: Record<string, unknown> = {},
    description?: string,
  ) {
    return (
      <ActionForm
        key={usahaId + tipe + String(extra.siklusId ?? extra.kolamId ?? "")}
        {...{ title, usahaId, tipe, fields, extra, description }}
      />
    );
  }
  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-emerald-950 p-6 text-white sm:p-8">
        <p className="text-xs uppercase tracking-[.2em] text-emerald-200">
          Ruang budidaya
        </p>
        <h1 className="mt-3 text-3xl font-semibold">{names[tab]}</h1>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-emerald-100">
            {userName} · Catatan usaha dalam satu tempat.
          </p>
          <Link
            prefetch={false}
            href="/api/auth/signout"
            className="rounded-lg border border-emerald-700 px-3 py-2 text-xs"
          >
            Keluar
          </Link>
        </div>
      </header>
      {data.usaha.length > 0 && (
        <label className="block max-w-md text-sm font-medium">
          Usaha
          <select
            value={usahaId}
            onChange={(e) => setSelected(e.target.value)}
            className="mt-2 block w-full rounded-xl border border-emerald-100 bg-white p-3"
          >
            {data.usaha.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nama}
              </option>
            ))}
          </select>
        </label>
      )}
      {!usaha ? (
        <ActionForm
          title="Buat usaha pertama"
          usahaId=""
          tipe="usaha"
          fields={[nama]}
          endpoint="/api/usaha"
        />
      ) : (
        <>
          {tab === "ringkasan" && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Kas tersedia", rupiah(saldo)],
                  [
                    "Penjualan tercatat",
                    rupiah(
                      kas
                        .filter((k) => k.kategori === "penjualan")
                        .reduce((a, k) => a + Number(k.nominal), 0),
                    ),
                  ],
                  [
                    "Ikan dalam pemeliharaan",
                    `${num(siklus.reduce((a, s) => a + s.jumlahTerkini, 0))} ekor${siklus.some((s) => s.jumlahEstimasi) ? " (estimasi)" : ""}`,
                  ],
                  [
                    "Panen di aplikasi",
                    `${num(panen.reduce((a, p) => a + Number(p.beratKg), 0))} kg`,
                  ],
                ].map(([label, value]) => (
                  <Card key={label}>
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="mt-3 break-words text-2xl font-semibold">
                      {value}
                    </p>
                  </Card>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                Penjualan bukan laba bersih. Riwayat panen sebelum migrasi
                tersedia di arsip cadangan; tidak ditambahkan lagi ke kas.
              </p>
              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <h2 className="mb-4 font-semibold">Kondisi kolam</h2>
                  {kolam.map((k) => (
                    <div
                      key={k.id}
                      className="flex justify-between border-b border-gray-100 py-3 text-sm"
                    >
                      <span>{k.nama}</span>
                      <span>
                        {k.siklus.find((s) => s.status === "AKTIF")
                          ? `${num(k.siklus.find((s) => s.status === "AKTIF")!.jumlahTerkini)} ekor`
                          : "Tanpa siklus aktif"}
                      </span>
                    </div>
                  ))}
                  <Link
                    prefetch={false}
                    className="mt-4 inline-block text-sm underline"
                    href="/kolam"
                  >
                    Kelola kolam →
                  </Link>
                </Card>
                <Card>
                  <h2 className="mb-4 font-semibold">Stok pakan</h2>
                  {pakan.map((p) => (
                    <div
                      key={p.id}
                      className="flex justify-between border-b border-gray-100 py-3 text-sm"
                    >
                      <span>{p.nama}</span>
                      <span
                        className={Number(p.jumlah) === 0 ? "text-red-700" : ""}
                      >
                        {num(p.jumlah)} {p.satuan}
                      </span>
                    </div>
                  ))}
                  {!pakan.length && (
                    <p className="text-sm text-gray-500">
                      Belum ada jenis pakan.
                    </p>
                  )}
                  <Link
                    prefetch={false}
                    className="mt-4 inline-block text-sm underline"
                    href="/pakan"
                  >
                    Kelola pakan →
                  </Link>
                </Card>
              </div>
              <Card>
                <h2 className="mb-3 font-semibold">Aktivitas terbaru</h2>
                <Table
                  heads={["Waktu", "Catatan"]}
                  rows={operasi
                    .slice(0, 15)
                    .map((o) => [day(o.createdAt), o.keterangan])}
                />
              </Card>
            </>
          )}
          {tab === "kolam" && (
            <>
              {form("+ Tambah kolam", "kolam", [nama])}
              <div className="grid gap-4 xl:grid-cols-2">
                {kolam.map((k) => {
                  const s = k.siklus.find((s) => s.status === "AKTIF");
                  return (
                    <Card key={k.id}>
                      <div className="flex justify-between gap-2">
                        <h2 className="text-xl font-semibold">{k.nama}</h2>
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs">
                          {s ? "Pemeliharaan" : "Tanpa siklus aktif"}
                        </span>
                      </div>
                      {s ? (
                        <div className="mt-5 space-y-4">
                          <div className="rounded-2xl bg-emerald-50 p-5">
                            <p className="text-xs">
                              {s.jumlahEstimasi
                                ? "Estimasi ikan"
                                : "Ikan tercatat"}
                            </p>
                            <p className="mt-2 text-3xl font-semibold">
                              {num(s.jumlahTerkini)}{" "}
                              <small className="text-sm font-normal">
                                ekor
                              </small>
                            </p>
                          </div>
                          <p className="text-sm">
                            Berat rata-rata:{" "}
                            {s.beratRataGram
                              ? `${num(s.beratRataGram)} g/ekor`
                              : "Belum diukur"}
                          </p>
                          <p className="text-sm">
                            Target panen:{" "}
                            {s.targetPanenMulai ?? "Belum ditentukan"}{" "}
                            {s.targetPanenSelesai
                              ? `— ${s.targetPanenSelesai}`
                              : ""}
                          </p>
                          {form(
                            "Catat sampling",
                            "sampling",
                            [amount("berat", "Berat rata-rata (g/ekor)")],
                            { siklusId: s.id },
                            "Gunakan hasil pengukuran nyata. Berat terbaru menggantikan nilai sebelumnya; perubahan tercatat di aktivitas.",
                          )}
                          {form(
                            "Catat panen",
                            "panen",
                            [
                              tanggal,
                              amount("ekor", "Jumlah ekor dipanen", "1"),
                              amount("beratKg", "Berat panen (kg)", "0.001"),
                              amount("hargaPerKg", "Harga jual per kg (Rp)"),
                            ],
                            { siklusId: s.id },
                            "Penjualan ini dianggap sudah dibayar lunas. Ikan berkurang dan kas masuk otomatis. Jangan catat pemasukan yang sama lagi di Keuangan. Panen seluruh ikan menutup siklus.",
                          )}
                          {form(
                            "Catat ikan mati",
                            "mortalitas",
                            [
                              tanggal,
                              amount("ekor", "Jumlah ikan mati", "1"),
                              { name: "catatan", label: "Catatan penyebab" },
                            ],
                            { siklusId: s.id },
                            "Mengurangi ikan tanpa menambah kas. Jika ikan habis, siklus selesai.",
                          )}
                        </div>
                      ) : (
                        <div className="mt-5 space-y-4">
                          <p className="text-sm text-gray-500">
                            Siap untuk memulai siklus budidaya.
                          </p>
                          {form(
                            "Mulai siklus",
                            "siklus",
                            [
                              { ...nama, label: "Nama siklus" },
                              amount("jumlah", "Jumlah ikan awal", "1"),
                              {
                                ...tanggal,
                                required: false,
                                value: undefined,
                                label:
                                  "Tanggal mulai (kosongkan jika tidak diketahui)",
                              },
                              {
                                name: "estimasi",
                                label: "Jumlah ikan merupakan estimasi",
                                type: "checkbox",
                              },
                              {
                                name: "targetMulai",
                                label: "Target panen mulai",
                                type: "month",
                                required: false,
                              },
                              {
                                name: "targetSelesai",
                                label: "Target panen selesai",
                                type: "month",
                                required: false,
                              },
                              {
                                name: "catatan",
                                label: "Catatan",
                                required: false,
                              },
                            ],
                            { kolamId: k.id },
                          )}
                          {form(
                            "Arsipkan kolam",
                            "arsip",
                            [],
                            { kolamId: k.id },
                            "Kolam disembunyikan dari daftar aktif. Riwayatnya tetap tersimpan.",
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
              <Card>
                <h2 className="mb-3 font-semibold">Riwayat panen server</h2>
                <Table
                  heads={[
                    "Tanggal",
                    "Kolam",
                    "Ekor",
                    "Berat",
                    "Harga/kg",
                    "Total",
                  ]}
                  rows={panen.map((p) => [
                    day(p.tanggal),
                    semuaSiklus.find((s) => s.id === p.siklusId)?.kolam ?? "—",
                    num(p.ekor),
                    `${num(p.beratKg)} kg`,
                    rupiah(p.hargaPerKg),
                    rupiah(p.total),
                  ])}
                />
              </Card>
            </>
          )}
          {tab === "keuangan" && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["Kas tersedia", saldo],
                  ["Rencana alokasi", allocated],
                  ["Belum dialokasikan", saldo - allocated],
                ].map(([k, v]) => (
                  <Card key={String(k)}>
                    <p className="text-xs text-gray-500">{k}</p>
                    <p className="mt-2 text-2xl font-semibold">{rupiah(v)}</p>
                  </Card>
                ))}
              </div>
              {allocated > saldo && (
                <p
                  role="alert"
                  className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
                >
                  Kas berkurang sejak alokasi dibuat. Sesuaikan rencana alokasi
                  agar tidak melebihi kas tersedia.
                </p>
              )}
              <div className="grid gap-4 lg:grid-cols-2">
                {form(
                  "Catat kas masuk / keluar",
                  "kas",
                  [
                    tanggal,
                    {
                      name: "jenis",
                      label: "Jenis",
                      options: [
                        { value: "masuk", label: "Masuk" },
                        { value: "keluar", label: "Keluar" },
                      ],
                    },
                    amount("nominal", "Nominal (Rp)"),
                    {
                      name: "kategori",
                      label: "Kategori",
                      options: ["modal", "operasional", "bibit", "lainnya"].map(
                        (v) => ({ value: v, label: v }),
                      ),
                    },
                    { name: "catatan", label: "Keterangan" },
                  ],
                  {},
                  "Panen dan pembelian pakan dicatat melalui form masing-masing. Untuk saldo awal, pilih masuk / modal dan tulis Saldo awal.",
                )}
                {form(
                  "Atur alokasi uang",
                  "anggaran",
                  [
                    { ...nama, label: "Nama alokasi" },
                    { ...amount("nominal", "Nominal alokasi (Rp)"), min: "0" },
                  ],
                  {},
                  "Alokasi adalah rencana penggunaan kas, bukan pengeluaran. Nama yang sama memperbarui alokasi. Isi 0 untuk mengosongkan.",
                )}
              </div>
              <Card>
                <h2 className="mb-3 font-semibold">Alokasi uang</h2>
                <Table
                  heads={["Tujuan", "Nominal"]}
                  rows={alokasi.map((a) => [a.nama, rupiah(a.nominal)])}
                />
              </Card>
              <Card>
                <h2 className="mb-3 font-semibold">Buku kas</h2>
                <Table
                  heads={[
                    "Tanggal",
                    "Kategori",
                    "Keterangan",
                    "Masuk / keluar",
                  ]}
                  rows={kas.map((k) => [
                    day(k.tanggal),
                    k.kategori,
                    k.keterangan,
                    <span
                      key={k.id}
                      className={
                        Number(k.nominal) < 0
                          ? "text-red-700"
                          : "text-emerald-700"
                      }
                    >
                      {rupiah(k.nominal)}
                    </span>,
                  ])}
                />
              </Card>
            </>
          )}
          {tab === "pakan" && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pakan.map((p) => (
                  <Card key={p.id}>
                    <p className="text-sm">{p.nama}</p>
                    <p className="mt-2 text-3xl font-semibold">
                      {num(p.jumlah)}{" "}
                      <small className="text-sm font-normal">{p.satuan}</small>
                    </p>
                    {Number(p.jumlah) === 0 && (
                      <p className="mt-2 text-xs text-red-700">Stok habis</p>
                    )}
                  </Card>
                ))}
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {form(
                  "Tambah jenis pakan",
                  "pakan",
                  [
                    nama,
                    {
                      name: "satuan",
                      label: "Satuan pencatatan",
                      options: [
                        { value: "sak", label: "Sak" },
                        { value: "kg", label: "Kilogram" },
                      ],
                    },
                  ],
                  {},
                  "Gunakan satuan yang konsisten. Jumlah dalam sak tidak otomatis dikonversi ke kg.",
                )}
                {pakan.length > 0 && (
                  <>
                    {form(
                      "Catat pembelian pakan",
                      "beliPakan",
                      [
                        tanggal,
                        selectFeed,
                        amount("jumlah", "Jumlah sesuai satuan pakan", "0.001"),
                        amount("biaya", "Total biaya yang dibayar (Rp)"),
                      ],
                      {},
                      "Menambah stok sekaligus mengurangi kas. Biaya adalah total pembayaran, bukan harga per satuan.",
                    )}
                    {siklus.length > 0 &&
                      form("Catat pemakaian pakan", "pakaiPakan", [
                        tanggal,
                        selectFeed,
                        selectCycle,
                        amount("jumlah", "Jumlah sesuai satuan pakan", "0.001"),
                      ])}
                    {form(
                      "Isi saldo stok awal",
                      "saldoPakan",
                      [
                        tanggal,
                        selectFeed,
                        amount("jumlah", "Stok awal sesuai satuan", "0.001"),
                      ],
                      {},
                      "Hanya sebelum ada mutasi pada jenis pakan ini. Tidak membuat pengeluaran karena stok sudah dimiliki sebelumnya.",
                    )}
                  </>
                )}
              </div>
              <Card>
                <h2 className="mb-3 font-semibold">Riwayat stok</h2>
                <Table
                  heads={["Tanggal", "Pakan", "Perubahan", "Keterangan"]}
                  rows={data.mutasi
                    .filter((m) => pakan.some((p) => p.id === m.pakanId))
                    .map((m) => {
                      const p = pakan.find((p) => p.id === m.pakanId)!;
                      return [
                        day(m.tanggal),
                        p.nama,
                        `${num(m.jumlah)} ${p.satuan}`,
                        m.keterangan,
                      ];
                    })}
                />
              </Card>
            </>
          )}
          {tab === "cadangan" && (
            <BackupPanel
              key={usahaId}
              usahaId={usahaId}
              archived={Boolean(arsip)}
            />
          )}
        </>
      )}
    </div>
  );
}
