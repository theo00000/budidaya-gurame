export class InputError extends Error { }
export function text(v: unknown, label: string, max = 200) {
    if (typeof v !== "string" || !v.trim() || v.trim().length > max)
        throw new InputError(`${label} wajib diisi (maksimal ${max} karakter).`);
    return v.trim();
}
export function numberText(v: unknown, label: string, scale = 2, zero = false) {
    const s = String(v ?? "")
        .trim()
        .replace(",", ".");
    if (
        !new RegExp(`^\\d{1,10}(\\.\\d{1,${scale}})?$`).test(s) ||
        (!zero && Number(s) <= 0)
    )
        throw new InputError(
            `${label} harus ${zero ? "nol atau " : ""}positif, maksimal ${scale} desimal.`,
        );
    return s;
}
export function integer(v: unknown, label: string) {
    const s = String(v ?? "");
    if (!/^\d+$/.test(s) || Number(s) < 1 || Number(s) > 2147483647)
        throw new InputError(`${label} harus bilangan bulat positif.`);
    return Number(s);
}
export function date(v: unknown) {
    const s = text(v, "Tanggal", 10);
    const d = new Date(`${s}T00:00:00Z`);
    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(s) ||
        !Number.isFinite(d.getTime()) ||
        d.toISOString().slice(0, 10) !== s
    )
        throw new InputError("Tanggal tidak valid.");
    if (
        s >
        new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Jakarta",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date())
    )
        throw new InputError("Tanggal tidak boleh di masa depan.");
    return d;
}
export function month(v: unknown) {
    if (v == null || v === "") return null;
    if (typeof v !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(v))
        throw new InputError("Target panen harus YYYY-MM.");
    return v;
}
