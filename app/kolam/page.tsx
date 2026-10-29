import { Suspense } from "react";
import ServerPage from "@/features/server/ServerPage";

export default function KolamPage() {
  return (
    <Suspense fallback={<p>Memuat data kolam…</p>}>
      <ServerPage tab="kolam" />
    </Suspense>
  );
}
