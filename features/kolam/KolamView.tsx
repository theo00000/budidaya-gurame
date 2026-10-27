"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/database";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyCard";
import Modal from "@/components/ui/Modal";
import { formatKg, formatRupiah, formatTanggal } from "@/lib/format";
import type { Kolam } from "@/types";
import KolamCard from "./KolamCard";
import KolamForm from "./KolamForm";
import PanenForm from "./PanenForm";
import SamplingForm from "./SamplingForm";
import { useKolam } from "./useKolam";

type Dialog =
  | { tipe: "tambah" }
  | { tipe: "ubah" | "panen" | "sampling"; kolam: Kolam }
  | null;

export default function KolamView() {
  const { daftar, tambah, ubah, hapus, catatPanen, catatSampling } = useKolam();
  const riwayat = useLiveQuery(
    () => db.panen.orderBy("tanggal").reverse().toArray(),
    [],
  );
  const [dialog, setDialog] = useState<Dialog>(null);
  const tutup = () => setDialog(null);

  const namaKolam = (id: string) =>
    daftar?.find((k) => k.id === id)?.nama ?? "—";

  const konfirmasiHapus = (k: Kolam) => {
    if (
      confirm(
        `Hapus ${k.nama}? Riwayat panen dan transaksi tidak ikut terhapus.`,
      )
    )
      hapus(k);
  };

  if (!daftar) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-emerald-950">Kolam & Panen</h1>
        <Button onClick={() => setDialog({ tipe: "tambah" })}>
          + Tambah kolam
        </Button>
      </div>

      {daftar.length === 0 ? (
        <EmptyState>Belum ada kolam. Tambahkan kolam pertamamu.</EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {daftar.map((k) => (
            <KolamCard
              key={k.id}
              kolam={k}
              onPanen={() => setDialog({ tipe: "panen", kolam: k })}
              onSampling={() => setDialog({ tipe: "sampling", kolam: k })}
              onUbah={() => setDialog({ tipe: "ubah", kolam: k })}
              onHapus={() => konfirmasiHapus(k)}
            />
          ))}
        </div>
      )}

      <Card>
        <h2 className="mb-3 font-semibold text-emerald-950">Riwayat panen</h2>
        {!riwayat?.length ? (
          <EmptyState>Belum ada panen tercatat.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-gray-500">
                <tr>
                  <th className="py-2">Tanggal</th>
                  <th>Kolam</th>
                  <th className="text-right">Berat</th>
                  <th className="text-right">Harga/kg</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {riwayat.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="py-2">{formatTanggal(p.tanggal)}</td>
                    <td>{namaKolam(p.kolamId)}</td>
                    <td className="text-right">{formatKg(p.beratKg)}</td>
                    <td className="text-right">{formatRupiah(p.hargaPerKg)}</td>
                    <td className="text-right font-medium">
                      {formatRupiah(p.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={dialog?.tipe === "tambah"}
        onClose={tutup}
        judul="Tambah kolam"
      >
        {dialog?.tipe === "tambah" && (
          <KolamForm onSimpan={tambah} onBatal={tutup} />
        )}
      </Modal>
      <Modal open={dialog?.tipe === "ubah"} onClose={tutup} judul="Ubah kolam">
        {dialog?.tipe === "ubah" && (
          <KolamForm
            awal={dialog.kolam}
            onSimpan={(d) => ubah(dialog.kolam.id, d)}
            onBatal={tutup}
          />
        )}
      </Modal>
      <Modal
        open={dialog?.tipe === "panen"}
        onClose={tutup}
        judul="Catat panen"
      >
        {dialog?.tipe === "panen" && (
          <PanenForm
            kolam={dialog.kolam}
            onSimpan={catatPanen}
            onBatal={tutup}
          />
        )}
      </Modal>
      <Modal
        open={dialog?.tipe === "sampling"}
        onClose={tutup}
        judul="Sampling berat ikan"
      >
        {dialog?.tipe === "sampling" && (
          <SamplingForm
            kolam={dialog.kolam}
            onSimpan={(g) => catatSampling(dialog.kolam, g)}
            onBatal={tutup}
          />
        )}
      </Modal>
    </div>
  );
}
