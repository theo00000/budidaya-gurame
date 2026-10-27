export interface Aktivitas {
    id: string;
    tanggal: string; // ISO datetime
    tipe: 'panen' | 'transaksi' | 'pakan' | 'sampling' | 'kolam';
    deskripsi: string;
    refId?: string;
}
