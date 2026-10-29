import { Suspense } from "react";
import ServerPage from "@/features/server/ServerPage";
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role="status" className="rounded-2xl bg-white p-8">
          Memuat data usaha…
        </p>
      }
    >
      <ServerPage tab="ringkasan" />
    </Suspense>
  );
}
