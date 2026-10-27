import Dexie, { type Table } from 'dexie';
import type { Kolam, Panen, Transaksi, Alokasi, StokPakan, PemakaianPakan, Aktivitas } from '@/types';

class GurameDB extends Dexie {
    kolam!: Table<Kolam, string>;
    panen!: Table<Panen, string>;
    transaksi!: Table<Transaksi, string>;
    alokasi!: Table<Alokasi, string>;
    stokPakan!: Table<StokPakan, string>;
    pemakaianPakan!: Table<PemakaianPakan, string>;
    aktivitas!: Table<Aktivitas, string>;

    constructor() {
        super('gurame');
        this.version(1).stores({
            kolam: 'id, status',
            panen: 'id, kolamId, tanggal',
            transaksi: 'id, tanggal, jenis, kategori, kolamId',
            alokasi: 'id',
            stokPakan: 'id',
            pemakaianPakan: 'id, pakanId, kolamId, tanggal',
            aktivitas: 'id, tanggal, tipe',
        });
    }
}

// IndexedDB hanya ada di browser
export const db = (typeof window !== 'undefined' ? new GurameDB() : null) as unknown as GurameDB;
