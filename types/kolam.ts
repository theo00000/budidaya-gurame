export type StatusKolam = 'siap' | 'pemeliharaan' | 'panen' | 'kosong';

export interface Kolam {
    id: string;
    nama: string;
    status: StatusKolam;
    jumlahEkor: number;
    jumlahEstimasi: boolean;
    beratRataGram?: number;
    tanggalTebar?: string;
    targetPanenMulai?: string; // "2026-12"
    targetPanenSelesai?: string;
    catatan?: string;
}
