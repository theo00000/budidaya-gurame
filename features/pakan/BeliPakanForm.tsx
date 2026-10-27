"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Field, inputCls } from "@/components/ui/Field";
import { hariIni } from "@/lib/format";
import type { StokPakan } from "@/types";
import type { InputBeli } from "./usePakan";

export default function BeliPakanForm({
  stok,
  onSimpan,
  onBatal,
}: {
  stok: StokPakan[];
  onSimpan: (i: InputBeli) => Promise<unknown>;
  onBatal: () => void;
}) {
  const [nama, setNama] = useState("Pelet");
  const [satuan, setSatuan] = useState<"sak" | "kg">("sak");
  const [jumlah, setJumlah] = useState("");
  const [total, setTotal] = useState("");
  const [tanggal, setTanggal] = useState(hariIni());

  const ada = stok.find(
    (s) => s.nama.toLowerCase() === nama.trim().toLowerCase(),
  );

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSimpan({
          nama,
          satuan,
          jumlah: Number(jumlah),
          totalHarga: Number(total) || 0,
          tanggal,
        });
        onBatal();
      }}
      className="space-y-3"
    >
      <Field label="Jenis pakan">
        <input
          className={inputCls}
          list="jenis-pakan"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          required
        />
        <datalist id="jenis-pakan">
          {stok.map((s) => (
            <option key={s.id} value={s.nama} />
          ))}
        </datalist>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Jumlah">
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
        <Field label="Satuan">
          <select
            className={inputCls}
            value={ada?.satuan ?? satuan}
            disabled={!!ada}
            onChange={(e) => setSatuan(e.target.value as "sak" | "kg")}
          >
            <option value="sak">sak</option>
            <option value="kg">kg</option>
          </select>
        </Field>
      </div>
      <Field label="Total harga (Rp) — masuk ke pengeluaran kas">
        <input
          className={inputCls}
          type="number"
          min={0}
          value={total}
          onChange={(e) => setTotal(e.target.value)}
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
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onBatal}>
          Batal
        </Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}
