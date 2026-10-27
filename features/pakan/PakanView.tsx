"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/database";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyCard";
import Modal from "@/components/ui/Modal";
import { formatTanggal } from "@/lib/format";
import BeliPakanForm from "./BeliPakanForm";
import PakaiPakanForm from "./PakaiPakanForm";
import StokPakanTable from "./StokPakanTable";
import { usePakan } from "./usePakan";

export default function PakanView() {
  const { stok, pemakaian, beli, pakai } = usePakan();
  const kolam = useLiveQuery(() => db.kolam.toArray(), []);
  const [dialog, setDialog] = useState<"beli" | "pakai" | null>(null);
  const tutup = () => setDialog(null);

  if (!stok || !pemakaian) return null;
  const nama = (id: string, list?: { id: string; nama: string }[]) =>
    list?.find((x) => x.id === id)?.nama ?? "—";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-emerald-950">
          Inventaris Pakan
        </h1>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => setDialog("pakai")}
            disabled={!stok.length}
          >
            Catat pemakaian
          </Button>
          <Button onClick={() => setDialog("beli")}>+ Beli pakan</Button>
        </div>
      </div>

      <Card>
        <h2 className="mb-3 font-semibold text-emerald-950">Stok saat ini</h2>
        <StokPakanTable data={stok} />
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold text-emerald-950">
          Pemakaian terbaru
        </h2>
        {!pemakaian.length ? (
          <EmptyState>Belum ada pemakaian pakan.</EmptyState>
        ) : (
          <ul className="divide-y text-sm">
            {pemakaian.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>
                  {formatTanggal(p.tanggal)} · {nama(p.kolamId, kolam)}
                </span>
                <span className="font-medium">
                  {p.jumlah} {stok.find((s) => s.id === p.pakanId)?.satuan}{" "}
                  {nama(p.pakanId, stok)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={dialog === "beli"} onClose={tutup} judul="Beli pakan">
        {dialog === "beli" && (
          <BeliPakanForm stok={stok} onSimpan={beli} onBatal={tutup} />
        )}
      </Modal>
      <Modal
        open={dialog === "pakai"}
        onClose={tutup}
        judul="Catat pemakaian pakan"
      >
        {dialog === "pakai" && (
          <PakaiPakanForm stok={stok} onSimpan={pakai} onBatal={tutup} />
        )}
      </Modal>
    </div>
  );
}
