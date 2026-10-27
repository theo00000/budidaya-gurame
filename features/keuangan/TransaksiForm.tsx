"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Field, inputCls } from "@/components/ui/Field";
import { hariIni } from "@/lib/format";
import type { KategoriTransaksi, Transaksi } from "@/types";

export default function TransaksiForm({
  onSimpan,
  onBatal,
}: {
  onSimpan: (t: Omit<Transaksi, "id">) => Promise<unknown>;
  onBatal: () => void;
}) {
  const [jenis, setJenis] = useState<"masuk" | "keluar">("keluar");
  const [kategori, setKategori] = useState<KategoriTransaksi>("operasional");
  const [tanggal, setTanggal] = useState(hariIni());
  const [nominal, setNominal] = useState("");
  const [ket, setKet] = useState("");

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSimpan({
          jenis,
          kategori,
          tanggal,
          nominal: Number(nominal),
          keterangan: ket || undefined,
        });
        onBatal();
      }}
      className="space-y-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Jenis">
          <select
            className={inputCls}
            value={jenis}
            onChange={(e) => setJenis(e.target.value as "masuk" | "keluar")}
          >
            <option value="keluar">Pengeluaran</option>
            <option value="masuk">Pemasukan</option>
          </select>
        </Field>
        <Field label="Kategori">
          <select
            className={inputCls}
            value={kategori}
            onChange={(e) => setKategori(e.target.value as KategoriTransaksi)}
          >
            <option value="penjualan">Penjualan</option>
            <option value="pakan">Pakan</option>
            <option value="bibit">Bibit</option>
            <option value="operasional">Operasional</option>
            <option value="lainnya">Lainnya</option>
          </select>
        </Field>
      </div>
      <Field label="Tanggal">
        <input
          className={inputCls}
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
          required
        />
      </Field>
      <Field label="Nominal (Rp)">
        <input
          className={inputCls}
          type="number"
          min={1}
          value={nominal}
          onChange={(e) => setNominal(e.target.value)}
          required
        />
      </Field>
      <Field label="Keterangan">
        <input
          className={inputCls}
          value={ket}
          onChange={(e) => setKet(e.target.value)}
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
