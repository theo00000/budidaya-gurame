import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { snapshot, type ClientSnapshot } from "@/lib/server/snapshot";
import Dashboard from "./Dashboard";
export default async function ServerPage({ tab }: { tab: string }) {
  await connection();
  const session = await auth();
  if (!session?.user?.id) redirect("/api/auth/signin");
  const data = await snapshot(session.user.id);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return (
    <Dashboard
      tab={tab}
      today={today}
      userName={session.user.name ?? "Pengelola"}
      data={JSON.parse(JSON.stringify(data)) as ClientSnapshot}
    />
  );
}
