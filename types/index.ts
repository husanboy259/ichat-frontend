export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  bio: string;
  phone: string | null;
  avatarColor: string;
  status: 'online' | 'offline' | 'typing';
}

export interface ProfileUpdate {
  username?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatarColor?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
  isRead: boolean;
}

export type ChatType = 'direct' | 'group' | 'channel';
export type ChatRole = 'owner' | 'admin' | 'member';

export interface ChatSummary {
  id: string;
  type: ChatType;
  user: User | null; // set for direct chats, null for group/channel
  title: string | null; // set for group/channel, null for direct
  avatarColor: string | null;
  memberCount: number;
  myRole: ChatRole;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface ChatMember {
  role: ChatRole;
  joinedAt: string;
  user: User;
}

export interface Folder {
  id: string;
  name: string;
  position: number;
  chatIds: string[];
}
