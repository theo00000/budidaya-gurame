"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Field, inputCls } from "@/components/ui/Field";
import { biomassaKg } from "@/lib/hitung";
import type { Kolam } from "@/types";

export default function SamplingForm({
  kolam,
  onSimpan,
  onBatal,
}: {
  kolam: Kolam;
  onSimpan: (gram: number) => Promise<unknown>;
  onBatal: () => void;
}) {
  const [gram, setGram] = useState(String(kolam.beratRataGram ?? ""));
  const g = Number(gram) || 0;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSimpan(g);
        onBatal();
      }}
      className="space-y-3"
    >
      <Field label={`Berat rata-rata ikan di ${kolam.nama} (gram)`}>
        <input
          className={inputCls}
          type="number"
          min={1}
          value={gram}
          onChange={(e) => setGram(e.target.value)}
          required
        />
      </Field>
      {g > 0 && kolam.jumlahEkor > 0 && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm">
          Estimasi biomassa:{" "}
          <b>{biomassaKg(kolam.jumlahEkor, g).toFixed(1)} kg</b>
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onBatal}>
          Batal
        </Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}
