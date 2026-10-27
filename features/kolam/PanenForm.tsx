"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Field, inputCls } from "@/components/ui/Field";
import { formatRupiah, hariIni } from "@/lib/format";
import type { Kolam } from "@/types";
import type { InputPanen } from "./useKolam";

export default function PanenForm({
  kolam,
  onSimpan,
  onBatal,
}: {
  kolam: Kolam;
  onSimpan: (i: InputPanen) => Promise<unknown>;
  onBatal: () => void;
}) {
  const [tanggal, setTanggal] = useState(hariIni());
  const [kg, setKg] = useState("");
  const [harga, setHarga] = useState("");
  const [ekor, setEkor] = useState("");
  const [error, setError] = useState("");

  const total = (Number(kg) || 0) * (Number(harga) || 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSimpan({
        kolamId: kolam.id,
        tanggal,
        beratKg: Number(kg),
        hargaPerKg: Number(harga),
        ekorDipanen: ekor ? Number(ekor) : undefined,
      });
      onBatal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-sm text-gray-600">
        Panen dari <b>{kolam.nama}</b> otomatis masuk ke kas dan riwayat
        aktivitas.
      </p>
      <Field label="Tanggal">
        <input
          className={inputCls}
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
          required
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Berat (kg)">
          <input
            className={inputCls}
            type="number"
            step="0.1"
            min={0.1}
            value={kg}
            onChange={(e) => setKg(e.target.value)}
            required
          />
        </Field>
        <Field label="Harga per kg (Rp)">
          <input
            className={inputCls}
            type="number"
            min={0}
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
            required
          />
        </Field>
      </div>
      <Field label="Jumlah ekor dipanen (opsional)">
        <input
          className={inputCls}
          type="number"
          min={0}
          max={kolam.jumlahEkor}
          value={ekor}
          onChange={(e) => setEkor(e.target.value)}
        />
      </Field>
      <div className="rounded-md bg-emerald-50 px-3 py-2 text-sm">
        Total: <b>{formatRupiah(total)}</b>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onBatal}>
          Batal
        </Button>
        <Button type="submit">Catat panen</Button>
      </div>
    </form>
  );
}
