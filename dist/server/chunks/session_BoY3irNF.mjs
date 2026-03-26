import { nanoid } from 'nanoid';

const oneYear = 60 * 60 * 24 * 365;
function ensureSessionId(cookieHeader) {
  const current = parseCookie(cookieHeader, "chat_session");
  return {
    sessionId: current ?? nanoid(12),
    isNew: !current
  };
}
function parseCookie(header, key) {
  if (!header) {
    return null;
  }
  const cookies = header.split(";").map((part) => part.trim());
  const match = cookies.find((cookie) => cookie.startsWith(`${key}=`));
  return match ? decodeURIComponent(match.slice(key.length + 1)) : null;
}
function sessionCookie(sessionId) {
  return `chat_session=${encodeURIComponent(sessionId)}; Path=/; Max-Age=${oneYear}; HttpOnly; SameSite=Lax`;
}
function nicknameCookie(nickname) {
  return `chat_nickname=${encodeURIComponent(nickname)}; Path=/; Max-Age=${oneYear}; SameSite=Lax`;
}

export { ensureSessionId as e, nicknameCookie as n, parseCookie as p, sessionCookie as s };
