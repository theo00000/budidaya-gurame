"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
function download(data: unknown, name: string) {
  const u = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
export default function BackupPanel({
  usahaId,
  archived,
}: {
  usahaId: string;
  archived: boolean;
}) {
  const router = useRouter();
  const [data, setData] = useState<unknown>(null),
    [preview, setPreview] = useState<Record<string, unknown> | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState("");
  async function send(commit: boolean) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/migrasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usahaId, data, commit, konfirmasi: confirm }),
      });
      const result = await r.json();
      if (!r.ok) throw new Error(result.message);
      if (commit) {
        setData(null);
        setPreview(null);
        setMessage(result.message);
        router.refresh();
      } else setPreview(result.preview);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Gagal memproses.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-white p-6 border border-emerald-100">
        <h2 className="font-semibold">Cadangan server</h2>
        <p className="my-3 text-sm leading-6 text-gray-500">
          Ekspor seluruh usaha milik akunmu, termasuk kas, stok, panen dan arsip
          migrasi. Simpan file ini di tempat pribadi.
        </p>
        <a
          className="inline-block rounded-xl bg-emerald-800 px-4 py-3 text-sm text-white"
          href="/api/cadangan"
        >
          Unduh cadangan PostgreSQL (.json)
        </a>
        <p className="mt-3 text-xs text-gray-500">
          Pemulihan penuh database menggunakan pg_dump/pg_restore dijelaskan di
          README. JSON ini untuk arsip dan audit; bukan tombol untuk menimpa
          data server.
        </p>
      </section>
      <section className="rounded-2xl bg-white p-6 border border-emerald-100">
        <h2 className="font-semibold">Data lama di browser</h2>
        <p className="my-3 text-sm leading-6 text-gray-500">
          Unduh data Dexie dari browser dan alamat aplikasi yang sama dengan
          versi lama. Proses ini tidak menghapus data.
        </p>
        <button
          disabled={busy}
          className="rounded-xl border px-4 py-3 text-sm"
          onClick={async () => {
            setBusy(true);
            try {
              const { db } = await import("@/db/database");
              const result: Record<string, unknown> = {
                versi: 1,
                tanggal: new Date().toISOString(),
              };
              for (const t of db.tables) result[t.name] = await t.toArray();
              download(result, "cadangan-gurame-dexie.json");
              setMessage("Cadangan browser diunduh.");
            } catch {
              setMessage("Data browser tidak dapat dibaca.");
            } finally {
              setBusy(false);
            }
          }}
        >
          Unduh data browser lama
        </button>
      </section>
      <section className="rounded-2xl bg-white p-6 border border-emerald-100">
        <h2 className="font-semibold">Migrasi ke usaha terpilih</h2>
        <p className="my-3 text-sm leading-6 text-gray-500">
          Impor transaksi kas, alokasi, dan saldo stok satu kali, sebelum
          keuangan/pakan server diisi. Riwayat panen dan kolam lama disimpan
          sebagai arsip. Kolam dan siklus aktif server tetap digunakan; jumlah
          ikan tidak ditambahkan lagi. Pemasukan panen lama hanya diambil dari
          transaksi, bukan dijumlahkan ulang dari riwayat panen.
        </p>
        {archived ? (
          <p className="text-emerald-700">
            Migrasi untuk usaha ini sudah selesai.
          </p>
        ) : (
          <>
            <input
              aria-label="File cadangan Dexie"
              type="file"
              accept=".json,application/json"
              disabled={busy}
              onChange={async (e) => {
                setPreview(null);
                setData(null);
                setMessage("");
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  if (f.size > 5000000) throw new Error("Maksimal 5 MB.");
                  setData(JSON.parse(await f.text()));
                } catch {
                  setMessage("File tidak valid atau terlalu besar.");
                }
              }}
            />
            <button
              disabled={busy || !data}
              onClick={() => send(false)}
              className="mt-3 block rounded-xl border px-4 py-3 disabled:opacity-40"
            >
              Periksa sebelum impor
            </button>
            {preview && (
              <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                <h3 className="font-semibold">Pratinjau</h3>
                <dl className="my-3 space-y-1 text-sm">
                  {Object.entries(preview).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt>{k}</dt>
                      <dd>{String(v)}</dd>
                    </div>
                  ))}
                </dl>
                <label className="text-sm">
                  Ketik MIGRASI untuk menyetujui hasil di atas
                  <input
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className="my-2 block w-full rounded-lg border bg-white p-2"
                  />
                </label>
                <button
                  disabled={busy || confirm !== "MIGRASI"}
                  onClick={() => send(true)}
                  className="rounded-xl bg-emerald-800 px-4 py-3 text-white disabled:opacity-40"
                >
                  {busy ? "Memproses…" : "Impor satu kali"}
                </button>
              </div>
            )}
          </>
        )}
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      </section>
    </div>
  );
}
