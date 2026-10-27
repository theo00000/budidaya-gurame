"use client";

import { useActionState, useId } from "react";
import { simpanSampling } from "./samplingAction";

export default function SamplingDatabaseForm({
  siklusId,
}: {
  siklusId: string;
}) {
  const inputId = useId();

  const [state, action, pending] = useActionState(simpanSampling, {
    sukses: false,
    pesan: "",
  });

  return (
    <form
      action={action}
      className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4"
    >
      <input type="hidden" name="siklusId" value={siklusId} />

      <label
        htmlFor={inputId}
        className="block text-sm font-semibold text-emerald-950"
      >
        Catat sampling
      </label>

      <p className="mt-1 text-xs leading-5 text-gray-500">
        Masukkan berat rata-rata per ikan dari hasil pengukuran.
      </p>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center rounded-xl border border-emerald-200 bg-white px-3 focus-within:ring-2 focus-within:ring-emerald-600">
          <input
            id={inputId}
            name="beratRataGram"
            type="number"
            inputMode="decimal"
            min="0.01"
            max="99999999.99"
            step="0.01"
            required
            disabled={pending}
            aria-describedby={`${inputId}-pesan`}
            className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
          />
          <span className="shrink-0 text-xs text-gray-500">g/ekor</span>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-emerald-800 px-4 py-3 text-sm font-medium text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Menyimpan…" : "Simpan sampling"}
        </button>
      </div>

      <p
        id={`${inputId}-pesan`}
        role="status"
        className={`mt-2 text-xs ${
          state.sukses ? "text-emerald-700" : "text-red-600"
        }`}
      >
        {state.pesan}
      </p>
    </form>
  );
}
