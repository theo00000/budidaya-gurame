import { auth } from "@/auth";
import { mutate } from "@/lib/server/manage";
import { InputError } from "@/lib/server/validation";
import { Prisma } from "@/generated/prisma/client";
export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id)
        return Response.json({ message: "Silakan login." }, { status: 401 });
    if (
        !process.env.AUTH_URL ||
        request.headers.get("origin") !== new URL(process.env.AUTH_URL).origin
    )
        return Response.json(
            { message: "Asal permintaan tidak valid." },
            { status: 403 },
        );
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
        return Response.json({ message: "Gunakan JSON." }, { status: 415 });
    try {
        const raw = await request.text();
        if (raw.length > 20000)
            return Response.json(
                { message: "Permintaan terlalu besar." },
                { status: 413 },
            );
        const body: unknown = JSON.parse(raw);
        if (!body || typeof body !== "object" || Array.isArray(body))
            throw new InputError("Data tidak valid.");
        return Response.json(
            await mutate(session.user.id, body as Record<string, unknown>),
        );
    } catch (e) {
        if (e instanceof InputError || e instanceof SyntaxError)
            return Response.json({ message: e.message }, { status: 400 });
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
            return Response.json(
                { message: "Nama atau siklus aktif sudah ada." },
                { status: 409 },
            );
        console.error("[manage]", e);
        return Response.json(
            { message: "Gagal menyimpan. Periksa koneksi database dan coba lagi." },
            { status: 500 },
        );
    }
}
