import axios from 'axios';
import type { ChatMember, ChatSummary, Folder, Message, ProfileUpdate, User } from '@/types';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Har bir so'rovga token'ni qo'shib yuborish
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('ichat_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// 401 kelsa — tokenni tozalab, login sahifasiga qaytarish
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('ichat_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface RegisterPayload {
  username: string;
  phone: string;
  password: string;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    phone: string;
  };
}

export async function registerUser(payload: RegisterPayload) {
  const { data } = await api.post<AuthResponse>('/auth/register', payload);
  return data;
}

export async function loginUser(payload: LoginPayload) {
  const { data } = await api.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function googleAuth(idToken: string) {
  const { data } = await api.post<AuthResponse>('/auth/google', { idToken });
  return data;
}

// ---------- Foydalanuvchilar ----------

// Kim men? (token kimga tegishli)
export async function getMe() {
  const { data } = await api.get<User>('/users/me');
  return data;
}

// Profilni o'zgartirish — faqat o'zgargan maydonlarni yuboring
export async function updateMe(changes: ProfileUpdate) {
  const { data } = await api.patch<User>('/users/me', changes);
  return data;
}

// Chiqish — token ikkala joydan ham o'chiriladi
export function logout() {
  localStorage.removeItem('ichat_token');
  document.cookie = 'ichat_token=; path=/; max-age=0';
}

// Username bo'yicha odam qidirish — "A'zo qo'shish" oynasi uchun
export async function searchUsers(query: string) {
  const { data } = await api.get<User[]>('/users/search', {
    params: { q: query },
  });
  return data;
}

// ---------- Suhbatlar ----------

export async function getChats() {
  const { data } = await api.get<ChatSummary[]>('/chats');
  // Faqat buzilgan direct suhbatlarni yashiramiz — group/channelda user har doim null
  return data.filter((chat) => chat.type !== 'direct' || chat.user !== null);
}

// Suhbat boshlash. Agar allaqachon bo'lsa, o'sha suhbat qaytadi.
export async function startChat(username: string) {
  const { data } = await api.post<ChatSummary>('/chats', { username });
  return data;
}

export async function getMessages(chatId: string) {
  const { data } = await api.get<Message[]>(`/chats/${chatId}/messages`);
  return data;
}

// Socket ishlamayotgan bo'lsa — zaxira yo'l
export async function sendMessage(chatId: string, text: string) {
  const { data } = await api.post<Message>(`/chats/${chatId}/messages`, { text });
  return data;
}

// ---------- Guruhlar va kanallar ----------

export async function createGroup(title: string, memberIds: string[]) {
  const { data } = await api.post<ChatSummary>('/chats/groups', { title, memberIds });
  return data;
}

export async function createChannel(title: string, description: string, memberIds: string[]) {
  const { data } = await api.post<ChatSummary>('/chats/channels', { title, description, memberIds });
  return data;
}

export async function updateChatInfo(
  chatId: string,
  changes: { title?: string; description?: string; avatarColor?: string }
) {
  const { data } = await api.patch<ChatSummary>(`/chats/${chatId}`, changes);
  return data;
}

export async function getChatMembers(chatId: string) {
  const { data } = await api.get<ChatMember[]>(`/chats/${chatId}/members`);
  return data;
}

export async function addChatMember(chatId: string, userId: string) {
  await api.post(`/chats/${chatId}/members`, { userId });
}

export async function removeChatMember(chatId: string, userId: string) {
  await api.delete(`/chats/${chatId}/members/${userId}`);
}

// ---------- Papkalar (folders) ----------

export async function getFolders() {
  const { data } = await api.get<Folder[]>('/folders');
  return data;
}

export async function createFolder(name: string) {
  const { data } = await api.post<Folder>('/folders', { name });
  return data;
}

export async function renameFolder(id: string, name: string) {
  const { data } = await api.patch<Folder>(`/folders/${id}`, { name });
  return data;
}

export async function deleteFolder(id: string) {
  await api.delete(`/folders/${id}`);
}

export async function addChatToFolder(folderId: string, chatId: string) {
  await api.post(`/folders/${folderId}/chats`, { chatId });
}

export async function removeChatFromFolder(folderId: string, chatId: string) {
  await api.delete(`/folders/${folderId}/chats/${chatId}`);
}
