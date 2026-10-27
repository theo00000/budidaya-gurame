import EmptyState from "@/components/ui/EmptyCard";
import { formatRupiah, formatTanggal } from "@/lib/format";
import type { Transaksi } from "@/types";

export default function TransaksiTable({
  data,
  onHapus,
}: {
  data: Transaksi[];
  onHapus: (id: string) => void;
}) {
  if (data.length === 0) return <EmptyState>Belum ada transaksi.</EmptyState>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-gray-500">
          <tr>
            <th className="py-2">Tanggal</th>
            <th>Kategori</th>
            <th>Keterangan</th>
            <th className="text-right">Nominal</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {data.map((t) => (
            <tr key={t.id} className="border-t">
              <td className="py-2">{formatTanggal(t.tanggal)}</td>
              <td className="capitalize">{t.kategori}</td>
              <td className="text-gray-600">{t.keterangan ?? "—"}</td>
              <td
                className={`text-right font-medium ${t.jenis === "masuk" ? "text-emerald-700" : "text-red-600"}`}
              >
                {t.jenis === "masuk" ? "+" : "−"}
                {formatRupiah(t.nominal)}
              </td>
              <td className="text-right">
                <button
                  className="text-xs text-gray-400 hover:text-red-600"
                  onClick={() =>
                    confirm("Hapus transaksi ini?") && onHapus(t.id)
                  }
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
