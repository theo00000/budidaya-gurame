export type KategoriTransaksi = 'penjualan' | 'pakan' | 'bibit' | 'operasional' | 'lainnya';

export interface Transaksi {
    id: string;
    tanggal: string;
    jenis: 'masuk' | 'keluar';
    kategori: KategoriTransaksi;
    kolamId?: string;
    nominal: number;
    keterangan?: string;
}

export interface Alokasi {
    id: string;
    nama: string;
    nominal: number;
    target: number;
    mode: 'manual' | 'otomatis';
}
