"use client";

import { useEffect, useState } from "react";
import { seedIfEmpty } from "@/db/seed";

export default function DbProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<"memuat" | "siap" | "gagal">("memuat");

  useEffect(() => {
    let aktif = true;

    async function siapkanDatabase() {
      try {
        await seedIfEmpty();

        if (aktif) setStatus("siap");
      } catch (error) {
        console.error("Gagal menyiapkan database:", error);

        if (aktif) setStatus("gagal");
      }
    }

    void siapkanDatabase();

    return () => {
      aktif = false;
    };
  }, []);

  return (
    <>
      {status === "memuat" && (
        <div role="status" className="p-4 text-sm text-gray-500">
          Menyiapkan data…
        </div>
      )}

      {status === "gagal" && (
        <div role="alert" className="p-4 text-sm text-red-600">
          Gagal menyiapkan data. Coba muat ulang halaman.
        </div>
      )}

      {children}
    </>
  );
}
