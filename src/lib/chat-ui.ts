import type { StoredMessage, RoomWithStats } from "./db";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function slugifyRoomName(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit"
  }).format(timestamp);
}

export function renderMessage(message: StoredMessage, currentSessionId?: string | null) {
  const isOwn = Boolean(currentSessionId && message.userSessionId === currentSessionId);
  const isSystem = message.kind === "system";
  const wrapperClass = isSystem
    ? "mx-auto max-w-md rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-center text-xs text-sky-100/80"
    : isOwn
      ? "ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-cyan-300/90 px-4 py-3 text-slate-950 shadow-lg shadow-cyan-950/20"
      : "mr-auto max-w-[85%] rounded-3xl rounded-bl-md bg-white/8 px-4 py-3 text-slate-100";

  const author = isSystem ? "" : `<div class="mb-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] ${isOwn ? "text-slate-700/70" : "text-cyan-200/70"}">
      <span>${escapeHtml(message.nickname)}</span>
      <span class="text-[10px] tracking-normal">${formatTime(message.createdAt)}</span>
    </div>`;

  const body = isSystem
    ? escapeHtml(message.body)
    : `<p class="whitespace-pre-wrap break-words text-sm leading-6">${escapeHtml(message.body)}</p>`;

  return `<article id="message-${message.id}" class="message-item" data-message-id="${message.id}">
    <div class="${wrapperClass}">
      ${author}
      ${body}
    </div>
  </article>`;
}

export function renderMessages(messages: StoredMessage[], currentSessionId?: string | null) {
  return messages.map((message) => renderMessage(message, currentSessionId)).join("");
}

export function renderPresence(members: Array<{ nickname: string }>) {
  const count = members.length;
  const items = members
    .map(
      (member) => `<li class="flex items-center gap-2 rounded-2xl border border-white/8 bg-white/5 px-3 py-2 text-sm text-slate-100">
        <span class="h-2.5 w-2.5 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(131,247,191,0.8)]"></span>
        <span class="truncate">${escapeHtml(member.nickname)}</span>
      </li>`
    )
    .join("");

  return `<div>
    <div class="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.25em] text-slate-400">
      <span>Online now</span>
      <span>${count}</span>
    </div>
    <ul class="space-y-2">${items || '<li class="rounded-2xl border border-dashed border-white/10 px-3 py-4 text-sm text-slate-400">No one here yet.</li>'}</ul>
  </div>`;
}

export function renderTyping(names: string[]) {
  const text =
    names.length === 0
      ? "&nbsp;"
      : names.length === 1
        ? `${escapeHtml(names[0])} is typing...`
        : names.length === 2
          ? `${escapeHtml(names[0])} and ${escapeHtml(names[1])} are typing...`
          : `${escapeHtml(names[0])} and ${names.length - 1} others are typing...`;

  return `<div class="min-h-6 text-sm text-cyan-100/80">${text}</div>`;
}

export function renderRoomList(rooms: RoomWithStats[], activeSlug: string) {
  return rooms
    .map((room) => {
      const isActive = room.slug === activeSlug;
      return `<a
        href="/chat/${room.slug}"
        class="flex items-center justify-between rounded-2xl border px-3 py-3 text-sm transition ${
          isActive
            ? "border-cyan-300/40 bg-cyan-300/12 text-cyan-50 shadow-[0_10px_30px_rgba(37,196,240,0.12)]"
            : "border-white/8 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10"
        }"
      >
        <span class="truncate font-medium">${escapeHtml(room.name)}</span>
        <span class="rounded-full border border-white/10 px-2 py-1 text-[11px] text-slate-300">${room.messageCount ?? 0}</span>
      </a>`;
    })
    .join("");
}
