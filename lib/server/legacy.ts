import { InputError, text, numberText } from "./validation";
export function legacyPlan(raw: unknown) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        throw new InputError("Cadangan tidak valid.");
    const data = raw as Record<string, unknown>;
    if (data.versi !== 1) throw new InputError("Pilih cadangan Dexie versi 1.");
    function rows(key: string) {
        const a = data[key];
        if (
            !Array.isArray(a) ||
            a.length > 20000 ||
            a.some((r) => !r || typeof r !== "object" || Array.isArray(r))
        )
            throw new InputError(`Bagian ${key} tidak valid.`);
        return a as Record<string, unknown>[];
    }
    const transaksi = rows("transaksi").map((r) => {
        const tanggal = text(r.tanggal, "Tanggal", 10);
        const d = new Date(tanggal + "T00:00:00Z");
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(tanggal) ||
            !Number.isFinite(d.getTime()) ||
            d.toISOString().slice(0, 10) !== tanggal
        )
            throw new InputError("Tanggal transaksi tidak valid.");
        if (!["masuk", "keluar"].includes(String(r.jenis)))
            throw new InputError("Jenis transaksi tidak valid.");
        return {
            tanggal,
            jenis: String(r.jenis),
            nominal: numberText(r.nominal, "Nominal"),
            kategori: text(r.kategori, "Kategori", 50),
            keterangan:
                typeof r.keterangan === "string"
                    ? r.keterangan.slice(0, 500)
                    : "Migrasi catatan lama",
        };
    });
    const pakan = rows("stokPakan").map((r) => {
        if (!["sak", "kg"].includes(String(r.satuan)))
            throw new InputError("Satuan stok lama tidak valid.");
        return {
            nama: text(r.nama, "Nama pakan", 100),
            satuan: String(r.satuan),
            jumlah: numberText(r.jumlah, "Stok", 3, true),
        };
    });
    const anggaran = rows("alokasi").map((r) => ({
        nama: text(r.nama, "Nama alokasi", 100),
        nominal: numberText(r.nominal, "Alokasi", 2, true),
    }));
    for (const entries of [pakan, anggaran])
        if (new Set(entries.map((e) => e.nama)).size !== entries.length)
            throw new InputError("Nama duplikat dalam cadangan.");
    // Historical fish/harvest data is retained verbatim as an archive; live ponds are not overwritten.
    const kolam = rows("kolam");
    const panen = rows("panen");
    rows("pemakaianPakan");
    rows("aktivitas");
    for (const p of panen) {
        numberText(p.beratKg, "Berat panen", 3);
        numberText(p.total, "Total panen");
    }
    return {
        transaksi,
        pakan,
        anggaran,
        kolamCount: kolam.length,
        panenCount: panen.length,
    };
}
