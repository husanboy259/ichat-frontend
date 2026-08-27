'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { ChatSummary, Folder, User } from '@/types';
import { chatDisplayName, displayName, formatChatTime } from '@/lib/format';
import { useT } from '@/lib/i18n/LanguageProvider';
import NewChatMenu from './NewChatMenu';
import FolderBar from './FolderBar';

interface SidebarProps {
  chats: ChatSummary[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewDirect: () => void;
  onNewGroup: () => void;
  onNewChannel: () => void;
  me: User | null;

  folders: Folder[];
  activeFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onToggleChatInFolder: (folderId: string, chatId: string, isInFolder: boolean) => void;
}

function statusDotColor(status: string) {
  if (status === 'online') return 'bg-secondary';
  if (status === 'typing') return 'bg-accent';
  return 'bg-dark/20';
}

// Group/channel avatars get a little icon badge instead of an online/offline dot.
function ChatTypeBadge({ type }: { type: ChatSummary['type'] }) {
  if (type === 'direct') return null;
  return (
    <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-primary text-[8px] text-white">
      {type === 'channel' ? '📣' : '👥'}
    </span>
  );
}

export default function Sidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewDirect,
  onNewGroup,
  onNewChannel,
  me,
  folders,
  activeFolderId,
  onSelectFolder,
  onCreateFolder,
  onDeleteFolder,
  onToggleChatInFolder,
}: SidebarProps) {
  const { t } = useT();
  const [query, setQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [folderMenuChatId, setFolderMenuChatId] = useState<string | null>(null);

  const inActiveFolder = (chat: ChatSummary) =>
    activeFolderId === null ||
    folders.find((f) => f.id === activeFolderId)?.chatIds.includes(chat.id);

  const filteredChats = chats
    .filter(inActiveFolder)
    .filter((chat) => chatDisplayName(chat).toLowerCase().includes(query.toLowerCase()));

  return (
    <aside className="relative flex h-full w-full max-w-xs flex-col border-r border-dark/5 bg-white">
      <div className="border-b border-dark/5 px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-dark">{t('chat.title')}</h2>
          <button
            onClick={() => setShowMenu((v) => !v)}
            aria-label={t('chat.addMember')}
            title={t('chat.addMember')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white transition hover:bg-sky-600"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="relative mt-3">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/30"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.7" />
            <path d="m20 20-3-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('chat.search')}
            className="w-full rounded-xl border border-dark/10 bg-light py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-dark/30 focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {showMenu && (
        <NewChatMenu
          onClose={() => setShowMenu(false)}
          onNewDirect={onNewDirect}
          onNewGroup={onNewGroup}
          onNewChannel={onNewChannel}
        />
      )}

      <FolderBar
        folders={folders}
        activeFolderId={activeFolderId}
        onSelect={onSelectFolder}
        onCreateFolder={onCreateFolder}
        onDeleteFolder={onDeleteFolder}
      />

      <ul className="scroll-thin flex-1 overflow-y-auto">
        {filteredChats.map((chat) => {
          const isActive = chat.id === activeChatId;
          const name = chatDisplayName(chat);
          const avatarColor =
            chat.type === 'direct' ? chat.user?.avatarColor ?? '#0EA5E9' : chat.avatarColor ?? '#0EA5E9';

          return (
            <li key={chat.id} className="group relative">
              <button
                onClick={() => onSelectChat(chat.id)}
                className={`flex w-full items-center gap-3 border-l-2 px-5 py-3.5 text-left transition ${
                  isActive ? 'border-primary bg-primary/5' : 'border-transparent hover:bg-light'
                }`}
              >
                <div className="relative shrink-0">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-semibold text-white"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {name.charAt(0).toUpperCase()}
                  </div>
                  {chat.type === 'direct' && chat.user ? (
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${statusDotColor(
                        chat.user.status
                      )}`}
                    />
                  ) : (
                    <ChatTypeBadge type={chat.type} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-dark">{name}</span>
                    <span className="shrink-0 text-xs text-dark/40">
                      {formatChatTime(chat.lastMessageAt)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-dark/50">
                      {chat.type === 'direct' && chat.user?.status === 'typing' ? (
                        <span className="font-medium text-accent">{t('chat.typing')}</span>
                      ) : (
                        chat.lastMessage
                      )}
                    </span>
                    {chat.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>

              {folders.length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFolderMenuChatId((id) => (id === chat.id ? null : chat.id));
                  }}
                  aria-label={t('folder.addToFolder')}
                  title={t('folder.addToFolder')}
                  className="absolute right-2 top-1/2 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-dark/30 shadow-sm transition hover:text-dark group-hover:flex"
                >
                  📁
                </button>
              )}

              {folderMenuChatId === chat.id && (
                <ChatFolderMenu
                  chatId={chat.id}
                  folders={folders}
                  onToggle={onToggleChatInFolder}
                  onClose={() => setFolderMenuChatId(null)}
                />
              )}
            </li>
          );
        })}

        {filteredChats.length === 0 && (
          <li className="px-5 py-10 text-center text-sm text-dark/40">
            {chats.length === 0 ? (
              <>
                {t('chat.noChats')}
                <button
                  onClick={onNewDirect}
                  className="mt-2 block w-full font-semibold text-primary hover:underline"
                >
                  {t('chat.addMember')}
                </button>
              </>
            ) : (
              t('chat.nothingFound')
            )}
          </li>
        )}
      </ul>

      {me && (
        <Link
          href="/settings"
          className="flex items-center gap-3 border-t border-dark/5 px-5 py-3.5 transition hover:bg-light"
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold text-white"
            style={{ backgroundColor: me.avatarColor }}
          >
            {displayName(me).charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-dark">{displayName(me)}</p>
            <p className="truncate text-xs text-dark/40">@{me.username}</p>
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-dark/30">
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
            <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      )}
    </aside>
  );
}

// Small popover for putting a chat into (or out of) one or more folders.
function ChatFolderMenu({
  chatId,
  folders,
  onToggle,
  onClose,
}: {
  chatId: string;
  folders: Folder[];
  onToggle: (folderId: string, chatId: string, isInFolder: boolean) => void;
  onClose: () => void;
}) {
  const { t } = useT();
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-10 top-1/2 z-50 w-48 -translate-y-1/2 overflow-hidden rounded-xl border border-dark/5 bg-white py-1.5 shadow-2xl">
        {folders.map((folder) => {
          const isIn = folder.chatIds.includes(chatId);
          return (
            <button
              key={folder.id}
              onClick={() => {
                onToggle(folder.id, chatId, isIn);
                onClose();
              }}
              className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-dark transition hover:bg-light"
            >
              <span className="truncate">{folder.name}</span>
              {isIn && <span className="text-primary">✓</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}
