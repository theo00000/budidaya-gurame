import EmptyState from "@/components/ui/EmptyCard";
import { formatRupiah } from "@/lib/format";
import type { StokPakan } from "@/types";

export default function StokPakanTable({ data }: { data: StokPakan[] }) {
  if (!data.length) return <EmptyState>Belum ada stok pakan.</EmptyState>;
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-xs text-gray-500">
        <tr>
          <th className="py-2">Pakan</th>
          <th className="text-right">Stok</th>
          <th className="text-right">Harga/satuan</th>
        </tr>
      </thead>
      <tbody>
        {data.map((s) => (
          <tr key={s.id} className="border-t">
            <td className="py-2">{s.nama}</td>
            <td
              className={`text-right font-medium ${s.jumlah <= 0 ? "text-red-600" : ""}`}
            >
              {s.jumlah} {s.satuan}
            </td>
            <td className="text-right text-gray-600">
              {s.hargaPerSatuan ? formatRupiah(s.hargaPerSatuan) : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
