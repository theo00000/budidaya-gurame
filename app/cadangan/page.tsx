import { Suspense } from "react";
import ServerPage from "@/features/server/ServerPage";

export default function Page() {
  return (
    <Suspense fallback={<p>Memuat data cadangan…</p>}>
      <ServerPage tab="cadangan" />
    </Suspense>
  );
}
