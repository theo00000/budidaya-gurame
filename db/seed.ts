import { db } from './database';

export async function seedIfEmpty() {
    if ((await db.kolam.count()) > 0) return;
    await db.kolam.bulkAdd([
        { id: 'kolam-1', nama: 'Kolam 1', status: 'siap', jumlahEkor: 0, jumlahEstimasi: false },
        {
            id: 'kolam-2', nama: 'Kolam 2', status: 'pemeliharaan',
            jumlahEkor: 750, jumlahEstimasi: true,
            targetPanenMulai: '2026-12', targetPanenSelesai: '2027-02',
        },
    ]);
    await db.stokPakan.add({ id: 'pelet', nama: 'Pelet', satuan: 'sak', jumlah: 0 });
}
