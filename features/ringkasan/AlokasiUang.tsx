"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/database";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyCard";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatRupiah } from "@/lib/format";

export default function AlokasiUang() {
  const data = useLiveQuery(() => db.alokasi.toArray(), []);
  if (!data) return null;
  const maks = Math.max(0, ...data.map((a) => a.nominal));

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-emerald-950">Alokasi uang</h2>
        <Badge nada="hijau">Manual</Badge>
      </div>
      {data.length === 0 ? (
        <EmptyState>Belum ada alokasi. Atur di menu Keuangan.</EmptyState>
      ) : (
        <ul className="space-y-4">
          {data.map((a) => (
            <li key={a.id}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{a.nama}</span>
                <span className="font-medium">{formatRupiah(a.nominal)}</span>
              </div>
              <ProgressBar value={a.nominal} max={maks} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
