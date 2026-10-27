"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Field, inputCls } from "@/components/ui/Field";

export default function AlokasiForm({
  onSimpan,
  onBatal,
}: {
  onSimpan: (a: {
    nama: string;
    nominal: number;
    target: number;
  }) => Promise<unknown>;
  onBatal: () => void;
}) {
  const [nama, setNama] = useState("");
  const [nominal, setNominal] = useState("");
  const [target, setTarget] = useState("");

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const n = Number(nominal);
        await onSimpan({
          nama: nama.trim(),
          nominal: n,
          target: Number(target) || n,
        });
        onBatal();
      }}
      className="space-y-3"
    >
      <Field label="Nama kantong (mis. Pakan Kolam 2)">
        <input
          className={inputCls}
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          required
        />
      </Field>
      <Field label="Dana dialokasikan (Rp)">
        <input
          className={inputCls}
          type="number"
          min={0}
          value={nominal}
          onChange={(e) => setNominal(e.target.value)}
          required
        />
      </Field>
      <Field label="Target (Rp, opsional)">
        <input
          className={inputCls}
          type="number"
          min={0}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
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
