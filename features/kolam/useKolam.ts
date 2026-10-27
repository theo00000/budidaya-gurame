'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { newId } from '@/lib/id';
import { catat } from '@/lib/aktivitas';
import { formatKg } from '@/lib/format';
import type { Kolam } from '@/types';

export interface InputPanen {
    kolamId: string;
    tanggal: string;
    beratKg: number;
    hargaPerKg: number;
    ekorDipanen?: number;
}

export function useKolam() {
    const daftar = useLiveQuery(async () => {
        const kolam = await db.kolam.toArray();

        return kolam.sort((a, b) =>
            a.nama.localeCompare(b.nama, 'id', { numeric: true })
        );
    }, []);

    const tambah = (data: Omit<Kolam, 'id'>) =>
        db.transaction('rw', db.kolam, db.aktivitas, async () => {
            const id = newId();
            await db.kolam.add({ ...data, id });
            await catat('kolam', `${data.nama} ditambahkan`, id);
        });

    const ubah = (id: string, data: Partial<Kolam>) =>
        db.transaction('rw', db.kolam, db.aktivitas, async () => {
            await db.kolam.update(id, data);
            await catat('kolam', `${data.nama ?? 'Kolam'} diperbarui`, id);
        });

    const hapus = (k: Kolam) =>
        db.transaction('rw', db.kolam, db.aktivitas, async () => {
            await db.kolam.delete(k.id);
            await catat('kolam', `${k.nama} dihapus`, k.id);
        });

    // Satu aksi: simpan panen + tambah kas masuk + kurangi ekor + catat aktivitas
    const catatPanen = (i: InputPanen) =>
        db.transaction('rw', db.kolam, db.panen, db.transaksi, db.aktivitas, async () => {
            const kolam = await db.kolam.get(i.kolamId);
            if (!kolam) throw new Error('Kolam tidak ditemukan.');

            const total = Math.round(i.beratKg * i.hargaPerKg);
            const panenId = newId();

            await db.panen.add({ id: panenId, ...i, total });
            await db.transaksi.add({
                id: newId(),
                tanggal: i.tanggal,
                jenis: 'masuk',
                kategori: 'penjualan',
                kolamId: i.kolamId,
                nominal: total,
                keterangan: `Panen ${kolam.nama} (${formatKg(i.beratKg)})`,
            });

            if (i.ekorDipanen && i.ekorDipanen > 0) {
                const sisa = Math.max(0, kolam.jumlahEkor - i.ekorDipanen);
                await db.kolam.update(kolam.id, {
                    jumlahEkor: sisa,
                    status: sisa === 0 ? 'kosong' : kolam.status,
                });
            }
            await catat('panen', `Panen ${kolam.nama}: ${formatKg(i.beratKg)}`, panenId);
        });

    const catatSampling = (kolam: Kolam, beratRataGram: number) =>
        db.transaction('rw', db.kolam, db.aktivitas, async () => {
            await db.kolam.update(kolam.id, { beratRataGram });
            await catat('sampling', `Sampling ${kolam.nama}: rata-rata ${beratRataGram} g/ekor`, kolam.id);
        });

    return { daftar, memuat: daftar === undefined, tambah, ubah, hapus, catatPanen, catatSampling };
}
