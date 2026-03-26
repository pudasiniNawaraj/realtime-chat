import { nanoid } from "nanoid";

const oneYear = 60 * 60 * 24 * 365;

export function ensureSessionId(cookieHeader: string | null) {
  const current = parseCookie(cookieHeader, "chat_session");

  return {
    sessionId: current ?? nanoid(12),
    isNew: !current
  };
}

export function parseCookie(header: string | null, key: string) {
  if (!header) {
    return null;
  }

  const cookies = header.split(";").map((part) => part.trim());
  const match = cookies.find((cookie) => cookie.startsWith(`${key}=`));
  return match ? decodeURIComponent(match.slice(key.length + 1)) : null;
}

export function sessionCookie(sessionId: string) {
  return `chat_session=${encodeURIComponent(sessionId)}; Path=/; Max-Age=${oneYear}; HttpOnly; SameSite=Lax`;
}

export function nicknameCookie(nickname: string) {
  return `chat_nickname=${encodeURIComponent(nickname)}; Path=/; Max-Age=${oneYear}; SameSite=Lax`;
}
