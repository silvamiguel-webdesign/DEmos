import { exportUserData } from "@/modules/account/export";
import { currentUser } from "@/modules/auth/session";

export async function GET() {
  const user = await currentUser();
  if (!user) return new Response("Sessão terminada", { status: 401 });
  return new Response(JSON.stringify(await exportUserData(user), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="careerup-os-meus-dados.json"',
      "Cache-Control": "private, no-store",
    },
  });
}
