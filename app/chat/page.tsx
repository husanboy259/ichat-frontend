'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/chat/Sidebar';
import ChatHeader from '@/components/chat/ChatHeader';
import MessageList from '@/components/chat/MessageList';
import ChatInput from '@/components/chat/ChatInput';
import RightPanel from '@/components/chat/RightPanel';
import AddMemberModal from '@/components/chat/AddMemberModal';
import CreateGroupModal from '@/components/chat/CreateGroupModal';
import CreateChannelModal from '@/components/chat/CreateChannelModal';
import {
  addChatToFolder,
  createFolder,
  deleteFolder,
  getChats,
  getFolders,
  getMe,
  getMessages,
  removeChatFromFolder,
  sendMessage,
} from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useT } from '@/lib/i18n/LanguageProvider';
import type { ChatSummary, Folder, Message, User } from '@/types';

export default function ChatPage() {
  const { t } = useT();
  const [me, setMe] = useState<User | null>(null);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messagesByChat, setMessagesByChat] = useState<Record<string, Message[]>>({});

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [showAddMember, setShowAddMember] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [showSidebarMobile, setShowSidebarMobile] = useState(true);

  const [folders, setFolders] = useState<Folder[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);

  // 1 — kim men va qanday suhbatlarim bor
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [meData, chatList, folderList] = await Promise.all([getMe(), getChats(), getFolders()]);
        if (cancelled) return;

        setMe(meData);
        setChats(chatList);
        setFolders(folderList);
        setActiveChatId((current) => current ?? chatList[0]?.id ?? null);
      } catch {
        // 401 bo'lsa api.ts o'zi /login ga yuboradi — bu yerga faqat boshqa xatolar keladi
        if (!cancelled) setLoadError(t('chat.loadError'));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // 2 — socket: yangi xabarlarni tinglash
  useEffect(() => {
    const socket = getSocket();
    if (!socket.connected) socket.connect();

    function handleNewMessage(message: Message) {
      setMessagesByChat((prev) => {
        const list = prev[message.chatId] ?? [];
        // Bir xil xabar ikki marta qo'shilmasin
        if (list.some((m) => m.id === message.id)) return prev;
        return { ...prev, [message.chatId]: [...list, message] };
      });

      // Chap paneldagi "oxirgi xabar"ni yangilash
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === message.chatId
            ? { ...chat, lastMessage: message.text, lastMessageAt: message.createdAt }
            : chat
        )
      );
    }

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, []);

  // 3 — suhbat almashganda: xonaga kirish + xabarlarni yuklash
  useEffect(() => {
    if (!activeChatId) return;
    let cancelled = false;

    getSocket().emit('join_chat', activeChatId);

    getMessages(activeChatId)
      .then((messages) => {
        if (!cancelled) {
          setMessagesByChat((prev) => ({ ...prev, [activeChatId]: messages }));
        }
      })
      .catch(() => {});

    // Ochdik — demak o'qildi
    setChats((prev) =>
      prev.map((chat) => (chat.id === activeChatId ? { ...chat, unreadCount: 0 } : chat))
    );

    return () => {
      cancelled = true;
    };
  }, [activeChatId]);

  async function handleSend(text: string) {
    if (!activeChatId) return;

    const socket = getSocket();
    if (socket.connected) {
      // Server xabarni saqlaydi va hammaga qaytaradi — shu sabab bu yerda qo'shmaymiz
      socket.emit('message:send', { chatId: activeChatId, text });
      return;
    }

    // Socket uzilgan bo'lsa — oddiy HTTP orqali
    try {
      const message = await sendMessage(activeChatId, text);
      setMessagesByChat((prev) => ({
        ...prev,
        [activeChatId]: [...(prev[activeChatId] ?? []), message],
      }));
    } catch {
      // jim qolamiz — foydalanuvchi qayta yuborishi mumkin
    }
  }

  function handleSelectChat(chatId: string) {
    setActiveChatId(chatId);
    setShowSidebarMobile(false);
  }

  function handleChatCreated(chat: ChatSummary) {
    setChats((prev) => (prev.some((c) => c.id === chat.id) ? prev : [chat, ...prev]));
    setActiveChatId(chat.id);
    setShowAddMember(false);
    setShowNewGroup(false);
    setShowNewChannel(false);
    setShowSidebarMobile(false);
  }

  async function handleCreateFolder(name: string) {
    try {
      const folder = await createFolder(name);
      setFolders((prev) => [...prev, folder]);
    } catch {
      // jim qolamiz — foydalanuvchi qayta urinishi mumkin
    }
  }

  async function handleDeleteFolder(folderId: string) {
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    if (activeFolderId === folderId) setActiveFolderId(null);
    try {
      await deleteFolder(folderId);
    } catch {
      // server bilan sinxronizatsiya keyingi getFolders() da to'g'rilanadi
    }
  }

  async function handleToggleChatInFolder(folderId: string, chatId: string, isInFolder: boolean) {
    setFolders((prev) =>
      prev.map((f) =>
        f.id === folderId
          ? {
              ...f,
              chatIds: isInFolder ? f.chatIds.filter((id) => id !== chatId) : [...f.chatIds, chatId],
            }
          : f
      )
    );
    try {
      if (isInFolder) {
        await removeChatFromFolder(folderId, chatId);
      } else {
        await addChatToFolder(folderId, chatId);
      }
    } catch {
      // jim qolamiz — server bilan sinxronizatsiya keyingi getFolders() da to'g'rilanadi
    }
  }

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const activeMessages = activeChatId ? messagesByChat[activeChatId] ?? [] : [];

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-light">
        <p className="text-sm text-dark/40">{t('chat.loading')}</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-light px-6 text-center">
        <p className="text-sm font-medium text-red-600">{loadError}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
        >
          {t('chat.retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-light">
      {/* Chap panel */}
      <div
        className={`${
          showSidebarMobile ? 'flex' : 'hidden'
        } h-full w-full md:flex md:w-auto`}
      >
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewDirect={() => setShowAddMember(true)}
          onNewGroup={() => setShowNewGroup(true)}
          onNewChannel={() => setShowNewChannel(true)}
          me={me}
          folders={folders}
          activeFolderId={activeFolderId}
          onSelectFolder={setActiveFolderId}
          onCreateFolder={handleCreateFolder}
          onDeleteFolder={handleDeleteFolder}
          onToggleChatInFolder={handleToggleChatInFolder}
        />
      </div>

      {/* Markaziy panel */}
      <div
        className={`${
          showSidebarMobile ? 'hidden' : 'flex'
        } h-full flex-1 flex-col md:flex`}
      >
        <div className="flex items-center gap-2 border-b border-dark/5 bg-white px-3 py-2 md:hidden">
          <button
            onClick={() => setShowSidebarMobile(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-dark/50 hover:bg-light"
            aria-label={t('chat.backToChats')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M15 5 8 12l7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <Link href="/" className="text-sm font-semibold text-dark/60">
            iChat
          </Link>
        </div>

        {activeChat && me ? (
          <>
            <ChatHeader
              chat={activeChat}
              onToggleInfo={() => setShowRightPanel((v) => !v)}
            />
            <MessageList
              messages={activeMessages}
              currentUserId={me.id}
              chat={activeChat}
            />
            <ChatInput onSend={handleSend} />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-sm text-dark/40">{t('chat.noChatSelected')}</p>
            <button
              onClick={() => setShowAddMember(true)}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
            >
              {t('chat.addMember')}
            </button>
          </div>
        )}
      </div>

      {/* O'ng panel */}
      {showRightPanel && activeChat && (
        <div className="hidden h-full lg:flex">
          <RightPanel chat={activeChat} onClose={() => setShowRightPanel(false)} />
        </div>
      )}

      {showAddMember && (
        <AddMemberModal
          onClose={() => setShowAddMember(false)}
          onChatCreated={handleChatCreated}
        />
      )}

      {showNewGroup && (
        <CreateGroupModal
          onClose={() => setShowNewGroup(false)}
          onCreated={handleChatCreated}
        />
      )}

      {showNewChannel && (
        <CreateChannelModal
          onClose={() => setShowNewChannel(false)}
          onCreated={handleChatCreated}
        />
      )}
    </div>
  );
}
