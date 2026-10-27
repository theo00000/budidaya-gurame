"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";
import type { Kolam } from "@/types";

type Props = {
  kolam: Kolam;
  onSimpan: (beratGram: number) => Promise<unknown>;
  onBatal: () => void;
};

export default function SamplingForm({ kolam, onSimpan, onBatal }: Props) {
  const inputId = useId();
  const [berat, setBerat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (menyimpan) return;

    const nilai = Number(berat);

    if (!Number.isFinite(nilai) || nilai <= 0) {
      setError("Masukkan berat rata-rata lebih dari 0 gram.");
      return;
    }

    setMenyimpan(true);
    setError("");

    try {
      await onSimpan(nilai);
    } catch {
      setError("Gagal menyimpan sampling. Coba lagi.");
      setMenyimpan(false);
      return;
    }

    setMenyimpan(false);
    onBatal();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-gray-500">
        Catat hasil sampling untuk {kolam.nama}.
      </p>

      <div>
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium">
          Berat rata-rata (gram/ekor)
        </label>

        <input
          id={inputId}
          type="number"
          min="0.01"
          step="0.01"
          required
          value={berat}
          onChange={(event) => setBerat(event.target.value)}
          disabled={menyimpan}
          className="w-full rounded-xl border border-gray-200 px-3 py-2"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onBatal}
          disabled={menyimpan}
          className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={menyimpan}
          className="rounded-lg bg-emerald-800 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {menyimpan ? "Menyimpan…" : "Simpan"}
        </button>
      </div>
    </form>
  );
}
