import { db } from './database';

export async function exportBackup() {
    const tanggal = new Date().toISOString();
    const data = {
        versi: 1,
        tanggal,
        kolam: await db.kolam.toArray(),
        panen: await db.panen.toArray(),
        transaksi: await db.transaksi.toArray(),
        alokasi: await db.alokasi.toArray(),
        stokPakan: await db.stokPakan.toArray(),
        pemakaianPakan: await db.pemakaianPakan.toArray(),
        aktivitas: await db.aktivitas.toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cadangan-gurame-${tanggal.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
}

export async function importBackup(file: File) {
    const data = JSON.parse(await file.text());
    if (data?.versi !== 1 || !Array.isArray(data.kolam)) {
        throw new Error('File cadangan tidak valid.');
    }
    await db.transaction('rw', db.tables, async () => {
        await Promise.all(db.tables.map((t) => t.clear()));
        await db.kolam.bulkAdd(data.kolam ?? []);
        await db.panen.bulkAdd(data.panen ?? []);
        await db.transaksi.bulkAdd(data.transaksi ?? []);
        await db.alokasi.bulkAdd(data.alokasi ?? []);
        await db.stokPakan.bulkAdd(data.stokPakan ?? []);
        await db.pemakaianPakan.bulkAdd(data.pemakaianPakan ?? []);
        await db.aktivitas.bulkAdd(data.aktivitas ?? []);
    });
}
