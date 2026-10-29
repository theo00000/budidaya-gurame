"use client";
import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
export type Field = {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  min?: string;
  max?: string;
  step?: string;
  value?: string;
  hint?: string;
};
export default function ActionForm({
  title,
  usahaId,
  tipe,
  fields,
  extra = {},
  endpoint = "/api/manage",
  description,
}: {
  title: string;
  usahaId: string;
  tipe: string;
  fields: Field[];
  extra?: Record<string, unknown>;
  endpoint?: string;
  description?: string;
}) {
  const id = useId(),
    router = useRouter();
  const token = useRef<string | null>(null);
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [success, setSuccess] = useState(false);
  return (
    <details className="rounded-2xl border border-emerald-100 bg-white p-5">
      <summary className="cursor-pointer font-semibold text-emerald-950">
        {title}
      </summary>
      {description && (
        <p className="mt-3 text-sm leading-6 text-gray-500">{description}</p>
      )}
      <form
        className="mt-4 space-y-3"
        onChange={() => {
          if (!busyRef.current) token.current = null;
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (busyRef.current) return;
          busyRef.current = true;
          setBusy(true);
          setMessage("");
          setSuccess(false);
          const form = e.currentTarget,
            data = new FormData(form);
          const values: Record<string, unknown> = {};
          for (const f of fields)
            values[f.name] =
              f.type === "checkbox"
                ? data.get(f.name) === "on"
                : data.get(f.name);
          token.current ??= crypto.randomUUID();
          try {
            const r = await fetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...values,
                ...extra,
                tipe,
                usahaId,
                requestId: token.current,
              }),
            });
            const result = await r.json();
            if (!r.ok) {
              if (r.status < 500) token.current = null;
              throw new Error(result.message ?? "Gagal menyimpan.");
            }
            setMessage(result.message ?? "Berhasil disimpan.");
            setSuccess(true);
            token.current = null;
            form.reset();
            router.refresh();
          } catch (err) {
            setMessage(
              err instanceof Error ? err.message : "Koneksi gagal. Coba lagi.",
            );
          } finally {
            busyRef.current = false;
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy} className="space-y-3 disabled:opacity-60">
          {fields.map((f) => (
            <div key={f.name}>
              <label
                htmlFor={id + f.name}
                className="mb-1 block text-sm font-medium"
              >
                {f.label}
              </label>
              {f.options ? (
                <select
                  id={id + f.name}
                  name={f.name}
                  required={f.required !== false}
                  defaultValue={f.value ?? ""}
                  className="w-full rounded-xl border border-gray-200 bg-white p-3"
                >
                  <option value="" disabled>
                    Pilih…
                  </option>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={id + f.name}
                  name={f.name}
                  type={f.type ?? "text"}
                  required={
                    f.type === "checkbox" ? false : f.required !== false
                  }
                  defaultValue={f.value}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  maxLength={f.type === "text" || !f.type ? 500 : undefined}
                  className={
                    f.type === "checkbox"
                      ? "h-5 w-5 accent-emerald-800"
                      : "w-full rounded-xl border border-gray-200 bg-white p-3"
                  }
                />
              )}
              {f.hint && <p className="mt-1 text-xs text-gray-500">{f.hint}</p>}
            </div>
          ))}
          <button
            className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white"
            type="submit"
          >
            {busy ? "Menyimpan…" : "Simpan"}
          </button>
        </fieldset>
        <p
          role="status"
          className={`text-sm ${success ? "text-emerald-700" : "text-red-700"}`}
        >
          {message}
        </p>
      </form>
    </details>
  );
}
