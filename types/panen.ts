export interface Panen {
    id: string;
    kolamId: string;
    tanggal: string;
    beratKg: number;
    hargaPerKg: number;
    total: number;
    ekorDipanen?: number;
}
