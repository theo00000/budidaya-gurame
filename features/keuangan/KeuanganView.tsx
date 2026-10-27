"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyCard";
import Modal from "@/components/ui/Modal";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatRupiah } from "@/lib/format";
import AlokasiForm from "./AlokasiForm";
import TransaksiForm from "./TransaksiForm";
import TransaksiTable from "./TransaksiTable";
import { useKeuangan } from "./useKeuangan";

export default function KeuanganView() {
  const {
    transaksi,
    alokasi,
    saldo,
    tambahTransaksi,
    hapusTransaksi,
    tambahAlokasi,
    hapusAlokasi,
  } = useKeuangan();
  const [dialog, setDialog] = useState<"transaksi" | "alokasi" | null>(null);
  const tutup = () => setDialog(null);

  if (!transaksi || !alokasi) return null;
  const maks = Math.max(0, ...alokasi.map((a) => a.nominal));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">Keuangan</h1>
          <p className="text-sm text-gray-600">
            Saldo kas: <b>{formatRupiah(saldo)}</b>
          </p>
        </div>
        <Button onClick={() => setDialog("transaksi")}>
          + Catat transaksi
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <h2 className="mb-3 font-semibold text-emerald-950">Transaksi</h2>
          <TransaksiTable data={transaksi} onHapus={hapusTransaksi} />
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-emerald-950">Alokasi uang</h2>
            <Button variant="ghost" onClick={() => setDialog("alokasi")}>
              + Kantong
            </Button>
          </div>
          {alokasi.length === 0 ? (
            <EmptyState>Belum ada alokasi.</EmptyState>
          ) : (
            <ul className="space-y-4">
              {alokasi.map((a) => (
                <li key={a.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{a.nama}</span>
                    <span className="font-medium">
                      {formatRupiah(a.nominal)}
                    </span>
                  </div>
                  <ProgressBar value={a.nominal} max={maks} />
                  <button
                    className="mt-1 text-xs text-gray-400 hover:text-red-600"
                    onClick={() =>
                      confirm(`Hapus kantong ${a.nama}?`) && hapusAlokasi(a.id)
                    }
                  >
                    Hapus
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal
        open={dialog === "transaksi"}
        onClose={tutup}
        judul="Catat transaksi"
      >
        {dialog === "transaksi" && (
          <TransaksiForm onSimpan={tambahTransaksi} onBatal={tutup} />
        )}
      </Modal>
      <Modal
        open={dialog === "alokasi"}
        onClose={tutup}
        judul="Tambah kantong alokasi"
      >
        {dialog === "alokasi" && (
          <AlokasiForm onSimpan={tambahAlokasi} onBatal={tutup} />
        )}
      </Modal>
    </div>
  );
}
