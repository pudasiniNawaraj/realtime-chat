import type { APIRoute } from "astro";

import { nicknameCookie, sessionCookie, ensureSessionId } from "@/lib/session";

export const POST: APIRoute = async ({ request, redirect }) => {
  const formData = await request.formData();
  const nickname = String(formData.get("nickname") ?? "").trim().slice(0, 24);

  if (!nickname) {
    return redirect("/");
  }

  const { sessionId } = ensureSessionId(request.headers.get("cookie"));
  const headers = new Headers({
    Location: "/chat/lobby"
  });
  headers.append("Set-Cookie", sessionCookie(sessionId));
  headers.append("Set-Cookie", nicknameCookie(nickname));

  return new Response(null, {
    status: 303,
    headers
  });
};
