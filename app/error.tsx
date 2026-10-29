"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border bg-white p-8">
      <h1 className="text-xl font-semibold">Data belum dapat dimuat</h1>
      <p className="my-4 text-sm">
        Pastikan database berjalan dan migrasi terbaru sudah diterapkan. Detail
        kegagalan tersedia di terminal server.
      </p>
      <button
        className="rounded-xl bg-emerald-800 px-4 py-2 text-white"
        onClick={reset}
      >
        Coba lagi
      </button>
    </div>
  );
}
