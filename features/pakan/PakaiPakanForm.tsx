"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/database";
import Button from "@/components/ui/Button";
import { Field, inputCls } from "@/components/ui/Field";
import { hariIni } from "@/lib/format";
import type { StokPakan } from "@/types";
import type { InputPakai } from "./usePakan";

export default function PakaiPakanForm({
  stok,
  onSimpan,
  onBatal,
}: {
  stok: StokPakan[];
  onSimpan: (i: InputPakai) => Promise<unknown>;
  onBatal: () => void;
}) {
  const kolam = useLiveQuery(() => db.kolam.toArray(), []);
  const [pakanId, setPakanId] = useState(stok[0]?.id ?? "");
  const [kolamId, setKolamId] = useState("");
  const [jumlah, setJumlah] = useState("");
  const [tanggal, setTanggal] = useState(hariIni());
  const [error, setError] = useState("");

  const item = stok.find((s) => s.id === pakanId);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          const target = kolamId || kolam?.[0]?.id;
          if (!target) throw new Error("Belum ada kolam.");
          await onSimpan({
            pakanId,
            kolamId: target,
            jumlah: Number(jumlah),
            tanggal,
          });
          onBatal();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Gagal menyimpan.");
        }
      }}
      className="space-y-3"
    >
      <Field label="Pakan">
        <select
          className={inputCls}
          value={pakanId}
          onChange={(e) => setPakanId(e.target.value)}
        >
          {stok.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nama} (sisa {s.jumlah} {s.satuan})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Untuk kolam">
        <select
          className={inputCls}
          value={kolamId}
          onChange={(e) => setKolamId(e.target.value)}
        >
          {kolam?.map((k) => (
            <option key={k.id} value={k.id}>
              {k.nama}
            </option>
          ))}
        </select>
      </Field>
      <Field label={`Jumlah dipakai (${item?.satuan ?? ""})`}>
        <input
          className={inputCls}
          type="number"
          min={0.1}
          step="0.1"
          value={jumlah}
          onChange={(e) => setJumlah(e.target.value)}
          required
        />
      </Field>
      <Field label="Tanggal">
        <input
          className={inputCls}
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
          required
        />
      </Field>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onBatal}>
          Batal
        </Button>
        <Button type="submit" disabled={!stok.length}>
          Simpan
        </Button>
      </div>
    </form>
  );
}
