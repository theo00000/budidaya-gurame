import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { formatBulan } from "@/lib/format";
import type { Kolam, StatusKolam } from "@/types";

export const labelStatus: Record<
  StatusKolam,
  { teks: string; nada: "hijau" | "kuning" | "abu" | "biru" }
> = {
  siap: { teks: "Siap disiapkan", nada: "kuning" },
  pemeliharaan: { teks: "Pemeliharaan", nada: "hijau" },
  panen: { teks: "Panen", nada: "biru" },
  kosong: { teks: "Kosong", nada: "abu" },
};

export default function KolamCard({
  kolam,
  onPanen,
  onSampling,
  onUbah,
  onHapus,
}: {
  kolam: Kolam;
  onPanen: () => void;
  onSampling: () => void;
  onUbah: () => void;
  onHapus: () => void;
}) {
  const s = labelStatus[kolam.status];
  const target = kolam.targetPanenMulai
    ? `${formatBulan(kolam.targetPanenMulai)}${kolam.targetPanenSelesai ? ` – ${formatBulan(kolam.targetPanenSelesai)}` : ""}`
    : "Belum ditentukan";

  return (
    <Card>
      <div className="flex items-start justify-between">
        <h3 className="font-semibold text-emerald-950">{kolam.nama}</h3>
        <Badge nada={s.nada}>{s.teks}</Badge>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <div className="text-2xl font-bold">
          {kolam.jumlahEkor}{" "}
          <span className="text-xs font-normal text-gray-500">
            ekor{kolam.jumlahEstimasi && "*"}
          </span>
        </div>
        <div className="text-xs text-gray-500">
          {kolam.beratRataGram
            ? `${kolam.beratRataGram} g/ekor`
            : "Belum diukur"}
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-500">Target: {target}</p>
      {kolam.catatan && (
        <p className="mt-1 text-xs text-gray-500">{kolam.catatan}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={onPanen} disabled={kolam.jumlahEkor === 0}>
          Catat panen
        </Button>
        <Button variant="ghost" onClick={onSampling}>
          Sampling
        </Button>
        <Button variant="ghost" onClick={onUbah}>
          Ubah
        </Button>
        <Button variant="danger" onClick={onHapus}>
          Hapus
        </Button>
      </div>
    </Card>
  );
}
