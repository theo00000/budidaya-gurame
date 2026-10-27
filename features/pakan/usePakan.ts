'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { newId } from '@/lib/id';
import { catat } from '@/lib/aktivitas';
import type { StokPakan } from '@/types';

export interface InputBeli {
    nama: string;
    satuan: StokPakan['satuan'];
    jumlah: number;
    totalHarga: number;
    tanggal: string;
}
export interface InputPakai {
    pakanId: string;
    kolamId: string;
    jumlah: number;
    tanggal: string;
}

export function usePakan() {
    const stok = useLiveQuery(() => db.stokPakan.toArray(), []);
    const pemakaian = useLiveQuery(() => db.pemakaianPakan.orderBy('tanggal').reverse().limit(20).toArray(), []);

    // Beli: tambah stok (atau buat jenis baru) + catat pengeluaran kas
    const beli = (i: InputBeli) =>
        db.transaction('rw', db.stokPakan, db.transaksi, db.aktivitas, async () => {
            const nama = i.nama.trim();
            const ada = (await db.stokPakan.toArray()).find((s) => s.nama.toLowerCase() === nama.toLowerCase());
            const hargaPerSatuan = i.totalHarga > 0 ? i.totalHarga / i.jumlah : ada?.hargaPerSatuan;
            const id = ada?.id ?? newId();
            const satuan = ada?.satuan ?? i.satuan;

            if (ada) await db.stokPakan.update(id, { jumlah: ada.jumlah + i.jumlah, hargaPerSatuan });
            else await db.stokPakan.add({ id, nama, satuan, jumlah: i.jumlah, hargaPerSatuan });

            if (i.totalHarga > 0) {
                await db.transaksi.add({
                    id: newId(), tanggal: i.tanggal, jenis: 'keluar', kategori: 'pakan',
                    nominal: i.totalHarga, keterangan: `Beli ${i.jumlah} ${satuan} ${nama}`,
                });
            }
            await catat('pakan', `Beli ${i.jumlah} ${satuan} ${nama}`, id);
        });

    // Pakai: kurangi stok, tolak jika stok tidak cukup
    const pakai = (i: InputPakai) =>
        db.transaction('rw', db.stokPakan, db.pemakaianPakan, db.kolam, db.aktivitas, async () => {
            const item = await db.stokPakan.get(i.pakanId);
            const kolam = await db.kolam.get(i.kolamId);
            if (!item || !kolam) throw new Error('Data pakan atau kolam tidak ditemukan.');
            if (item.jumlah < i.jumlah) throw new Error(`Stok ${item.nama} tidak cukup (sisa ${item.jumlah} ${item.satuan}).`);

            await db.stokPakan.update(item.id, { jumlah: +(item.jumlah - i.jumlah).toFixed(2) });
            await db.pemakaianPakan.add({ id: newId(), ...i });
            await catat('pakan', `${kolam.nama} memakai ${i.jumlah} ${item.satuan} ${item.nama}`, item.id);
        });

    return { stok, pemakaian, beli, pakai };
}
