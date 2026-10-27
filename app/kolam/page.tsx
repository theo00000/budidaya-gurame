import { Suspense } from "react";
import KolamDatabaseView from "@/features/kolam/KolamDatabaseView";

export default function KolamPage() {
  return (
    <Suspense fallback={<p>Memuat data kolam…</p>}>
      <KolamDatabaseView />
    </Suspense>
  );
}
