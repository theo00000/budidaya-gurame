"use client";

import { useRef } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useBackup } from "./useBackup";

export default function CadanganView() {
  const { pesan, unduh, pulihkan } = useBackup();
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-emerald-950">Cadangan Data</h1>

      <Card>
        <h2 className="font-semibold">Unduh cadangan</h2>
        <p className="mb-3 mt-1 text-sm text-gray-600">
          Semua data tersimpan di browser ini. Unduh cadangan secara berkala
          agar aman jika data browser terhapus.
        </p>
        <Button onClick={unduh}>Unduh file cadangan (.json)</Button>
      </Card>

      <Card>
        <h2 className="font-semibold">Pulihkan dari cadangan</h2>
        <p className="mb-3 mt-1 text-sm text-gray-600">
          Peringatan: ini akan <b>menimpa semua data</b> yang ada sekarang.
        </p>
        <input
          ref={input}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && confirm("Timpa semua data dengan file ini?")) pulihkan(f);
            e.target.value = "";
          }}
        />
        <Button variant="danger" onClick={() => input.current?.click()}>
          Pilih file cadangan
        </Button>
      </Card>

      {pesan && (
        <p
          className={`text-sm ${pesan.tipe === "ok" ? "text-emerald-700" : "text-red-600"}`}
        >
          {pesan.teks}
        </p>
      )}
    </div>
  );
}
