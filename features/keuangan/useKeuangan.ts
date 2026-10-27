'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/database';
import { newId } from '@/lib/id';
import { catat } from '@/lib/aktivitas';
import { formatRupiah } from '@/lib/format';
import type { Alokasi, Transaksi } from '@/types';

export function useKeuangan() {
    const transaksi = useLiveQuery(() => db.transaksi.orderBy('tanggal').reverse().toArray(), []);
    const alokasi = useLiveQuery(() => db.alokasi.toArray(), []);

    const tambahTransaksi = (t: Omit<Transaksi, 'id'>) =>
        db.transaction('rw', db.transaksi, db.aktivitas, async () => {
            const id = newId();
            await db.transaksi.add({ ...t, id });
            await catat('transaksi', `${t.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran'} ${formatRupiah(t.nominal)} (${t.kategori})`, id);
        });

    const hapusTransaksi = (id: string) => db.transaksi.delete(id);

    const tambahAlokasi = (a: Omit<Alokasi, 'id' | 'mode'>) =>
        db.alokasi.add({ ...a, id: newId(), mode: 'manual' });

    const hapusAlokasi = (id: string) => db.alokasi.delete(id);

    const saldo = transaksi?.reduce((s, t) => s + (t.jenis === 'masuk' ? t.nominal : -t.nominal), 0) ?? 0;

    return { transaksi, alokasi, saldo, tambahTransaksi, hapusTransaksi, tambahAlokasi, hapusAlokasi };
}
