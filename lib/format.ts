import type { ChatSummary, User } from '@/types';

// Backend sends real dates ("2026-08-21T14:03:00.000Z").
// The screen wants short, human text. This is where that happens.

// Telegram shows the name, and falls back to the username when there isn't one.
export function displayName(user: Pick<User, 'username' | 'firstName' | 'lastName'>): string {
  const full = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return full || user.username;
}

// Direct chats are named after the other person; groups/channels carry their own title.
export function chatDisplayName(chat: Pick<ChatSummary, 'type' | 'user' | 'title'>): string {
  if (chat.type === 'direct') return chat.user ? displayName(chat.user) : '';
  return chat.title ?? '';
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Sidebar: today shows the time, older shows the date
export function formatChatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDay) return formatTime(iso);

  return date.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit' });
}
