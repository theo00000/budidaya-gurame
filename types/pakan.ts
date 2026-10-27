export interface StokPakan {
    id: string;
    nama: string;
    satuan: 'sak' | 'kg';
    jumlah: number;
    hargaPerSatuan?: number;
}

export interface PemakaianPakan {
    id: string;
    pakanId: string;
    kolamId: string;
    tanggal: string;
    jumlah: number;
}
