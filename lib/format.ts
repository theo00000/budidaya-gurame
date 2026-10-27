const angka = new Intl.NumberFormat('id-ID');

export const formatRupiah = (n: number) => `Rp ${angka.format(Math.round(n))}`;
export const formatKg = (n: number) => `${angka.format(+n.toFixed(1))} kg`;
export const hariIni = () => new Date().toISOString().slice(0, 10);

export const formatTanggal = (iso: string) =>
    new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

// "2026-12" -> "Des 2026"
export const formatBulan = (ym?: string) => {
    if (!ym) return '';
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
};
