import type { ChatSummary } from '@/types';
import { chatDisplayName } from '@/lib/format';
import { useT } from '@/lib/i18n/LanguageProvider';

interface RightPanelProps {
  chat: ChatSummary;
  onClose: () => void;
}

export default function RightPanel({ chat, onClose }: RightPanelProps) {
  const { t } = useT();
  const name = chatDisplayName(chat);
  const isDirect = chat.type === 'direct';

  return (
    <aside className="flex h-full w-full max-w-xs flex-col border-l border-dark/5 bg-white">
      <div className="flex items-center justify-between border-b border-dark/5 px-5 py-4">
        <h3 className="font-display text-sm font-semibold text-dark">{t('chat.info')}</h3>
        <button
          onClick={onClose}
          aria-label={t('chat.close')}
          className="flex h-8 w-8 items-center justify-center rounded-full text-dark/40 transition hover:bg-light hover:text-dark"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col items-center px-6 py-8 text-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full font-display text-2xl font-semibold text-white"
          style={{ backgroundColor: chat.avatarColor ?? '#0EA5E9' }}
        >
          {name.charAt(0).toUpperCase()}
        </div>
        <p className="mt-4 font-display text-lg font-semibold text-dark">{name}</p>

        {isDirect && chat.user && (
          <>
            <p className="mt-1 text-sm text-dark/40">@{chat.user.username}</p>
            {chat.user.bio && (
              <p className="mt-3 text-sm leading-relaxed text-dark/60">{chat.user.bio}</p>
            )}
            <span
              className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold ${
                chat.user.status === 'online'
                  ? 'bg-secondary/10 text-secondary'
                  : chat.user.status === 'typing'
                    ? 'bg-accent/10 text-accent'
                    : 'bg-dark/5 text-dark/40'
              }`}
            >
              {chat.user.status === 'online'
                ? t('chat.online')
                : chat.user.status === 'typing'
                  ? t('chat.typing')
                  : t('chat.offline')}
            </span>
          </>
        )}

        {!isDirect && (
          <span className="mt-3 rounded-full bg-dark/5 px-3 py-1 text-xs font-semibold text-dark/50">
            {(chat.type === 'channel' ? t('channel.subtitle') : t('group.subtitle')).replace(
              '{count}',
              String(chat.memberCount)
            )}
          </span>
        )}
      </div>

      <div className="space-y-1 border-t border-dark/5 px-3 py-3">
        {(isDirect
          ? [
              { label: 'Bildirishnomalarni o‘chirish', icon: '🔕' },
              { label: 'Suhbatni izlash', icon: '🔍' },
              { label: 'Umumiy fayllar', icon: '📎' },
              { label: 'Foydalanuvchini bloklash', icon: '🚫' },
            ]
          : [
              { label: t('group.viewMembers'), icon: '👥' },
              { label: 'Bildirishnomalarni o‘chirish', icon: '🔕' },
              { label: 'Umumiy fayllar', icon: '📎' },
              { label: t('group.leave'), icon: '🚪' },
            ]
        ).map((item) => (
          <button
            key={item.label}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-dark/70 transition hover:bg-light"
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
    </aside>
  );
}
