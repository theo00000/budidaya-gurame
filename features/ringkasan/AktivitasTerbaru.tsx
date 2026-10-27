"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/database";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyCard";
import { formatTanggal } from "@/lib/format";

export default function AktivitasTerbaru() {
  const data = useLiveQuery(
    () => db.aktivitas.orderBy("tanggal").reverse().limit(5).toArray(),
    [],
  );
  if (!data) return null;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-emerald-950">Aktivitas terbaru</h2>
        <Link href="/keuangan">
          <Button variant="ghost">Lihat keuangan →</Button>
        </Link>
      </div>
      {data.length === 0 ? (
        <EmptyState>Belum ada aktivitas.</EmptyState>
      ) : (
        <ul className="divide-y text-sm">
          {data.map((a) => (
            <li key={a.id} className="flex justify-between py-2">
              <span>{a.deskripsi}</span>
              <span className="text-xs text-gray-500">
                {formatTanggal(a.tanggal)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
