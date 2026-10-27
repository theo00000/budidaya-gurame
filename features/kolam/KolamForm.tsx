"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Field, inputCls } from "@/components/ui/Field";
import type { Kolam, StatusKolam } from "@/types";

type Data = Omit<Kolam, "id">;

export default function KolamForm({
  awal,
  onSimpan,
  onBatal,
}: {
  awal?: Kolam;
  onSimpan: (d: Data) => Promise<unknown>;
  onBatal: () => void;
}) {
  const [nama, setNama] = useState(awal?.nama ?? "");
  const [status, setStatus] = useState<StatusKolam>(awal?.status ?? "siap");
  const [ekor, setEkor] = useState(String(awal?.jumlahEkor ?? 0));
  const [estimasi, setEstimasi] = useState(awal?.jumlahEstimasi ?? false);
  const [mulai, setMulai] = useState(awal?.targetPanenMulai ?? "");
  const [selesai, setSelesai] = useState(awal?.targetPanenSelesai ?? "");
  const [catatan, setCatatan] = useState(awal?.catatan ?? "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSimpan({
      ...awal,
      nama: nama.trim(),
      status,
      jumlahEkor: Number(ekor) || 0,
      jumlahEstimasi: estimasi,
      targetPanenMulai: mulai || undefined,
      targetPanenSelesai: selesai || undefined,
      catatan: catatan || undefined,
    });
    onBatal();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Nama kolam">
        <input
          className={inputCls}
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          required
        />
      </Field>
      <Field label="Status">
        <select
          className={inputCls}
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusKolam)}
        >
          <option value="siap">Siap disiapkan</option>
          <option value="pemeliharaan">Pemeliharaan</option>
          <option value="panen">Panen</option>
          <option value="kosong">Kosong</option>
        </select>
      </Field>
      <Field label="Jumlah ekor">
        <input
          className={inputCls}
          type="number"
          min={0}
          value={ekor}
          onChange={(e) => setEkor(e.target.value)}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input
          type="checkbox"
          checked={estimasi}
          onChange={(e) => setEstimasi(e.target.checked)}
        />
        Jumlah ini masih estimasi
      </label>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Target panen mulai">
          <input
            className={inputCls}
            type="month"
            value={mulai}
            onChange={(e) => setMulai(e.target.value)}
          />
        </Field>
        <Field label="Target panen selesai">
          <input
            className={inputCls}
            type="month"
            value={selesai}
            onChange={(e) => setSelesai(e.target.value)}
          />
        </Field>
      </div>
      <Field label="Catatan">
        <textarea
          className={inputCls}
          rows={2}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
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
