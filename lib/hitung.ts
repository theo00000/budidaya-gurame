import { db } from '@/db/database';

export async function ringkasan() {
    const [panen, transaksi, stok, alokasi] = await Promise.all([
        db.panen.toArray(),
        db.transaksi.toArray(),
        db.stokPakan.toArray(),
        db.alokasi.toArray(),
    ]);

    const penjualan = panen.reduce((s, p) => s + p.total, 0);
    const totalKg = panen.reduce((s, p) => s + p.beratKg, 0);
    const totalKas = transaksi.reduce((s, t) => s + (t.jenis === 'masuk' ? t.nominal : -t.nominal), 0);
    const stokPelet = stok
        .filter((s) => s.nama.toLowerCase().includes('pelet'))
        .reduce((s, p) => s + p.jumlah, 0);

    return {
        totalKas,
        penjualan,
        totalKg: +totalKg.toFixed(1),
        jumlahPanen: panen.length,
        stokPelet,
        jumlahKantong: alokasi.length,
        jumlahJenisPakan: stok.length,
    };
}

// FCR = pakan (kg) / pertambahan bobot (kg)
export const hitungFCR = (pakanKg: number, pertambahanKg: number) =>
    pertambahanKg > 0 ? +(pakanKg / pertambahanKg).toFixed(2) : null;

// Biomassa estimasi (kg)
export const biomassaKg = (ekor: number, beratRataGram: number) => (ekor * beratRataGram) / 1000;
