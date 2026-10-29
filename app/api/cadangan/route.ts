import { auth } from "@/auth";
import { snapshot } from "@/lib/server/snapshot";
export async function GET() {
    const session = await auth();
    if (!session?.user?.id)
        return Response.json({ message: "Silakan login." }, { status: 401 });
    const data = await snapshot(session.user.id);
    return Response.json(
        { ...data, dieksporPada: new Date().toISOString() },
        {
            headers: {
                "Cache-Control": "no-store",
                "Content-Disposition":
                    'attachment; filename="cadangan-gurame-server.json"',
            },
        },
    );
}
