import type { ChatSummary } from '@/types';
import { chatDisplayName } from '@/lib/format';
import { useT } from '@/lib/i18n/LanguageProvider';

interface ChatHeaderProps {
  chat: ChatSummary;
  onToggleInfo: () => void;
}

export default function ChatHeader({ chat, onToggleInfo }: ChatHeaderProps) {
  const { t } = useT();
  const name = chatDisplayName(chat);

  const subtitle =
    chat.type === 'direct'
      ? chat.user?.status === 'online'
        ? t('chat.online')
        : chat.user?.status === 'typing'
          ? t('chat.typing')
          : t('chat.lastSeen')
      : chat.type === 'channel'
        ? t('channel.subtitle').replace('{count}', String(chat.memberCount))
        : t('group.subtitle').replace('{count}', String(chat.memberCount));

  return (
    <div className="flex items-center gap-3 border-b border-dark/5 bg-white px-6 py-3.5">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-semibold text-white"
        style={{ backgroundColor: chat.avatarColor ?? '#0EA5E9' }}
      >
        {name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-dark">{name}</p>
        <p
          className={`text-xs ${
            chat.type === 'direct' && chat.user?.status === 'typing'
              ? 'font-medium text-accent'
              : chat.type === 'direct' && chat.user?.status === 'online'
                ? 'text-secondary'
                : 'text-dark/40'
          }`}
        >
          {subtitle}
        </p>
      </div>

      <button
        onClick={onToggleInfo}
        aria-label={t('chat.info')}
        className="ml-auto flex h-9 w-9 items-center justify-center rounded-full text-dark/40 transition hover:bg-light hover:text-dark"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 11v5.5M12 8v.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
