'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n/LanguageProvider';

interface NewChatMenuProps {
  onClose: () => void;
  onNewDirect: () => void;
  onNewGroup: () => void;
  onNewChannel: () => void;
}

// The dropdown that opens from the "+" button — same shape as Telegram's own
// sidebar menu (New Group / New Channel / Contacts / Calls / Saved Messages / Settings).
export default function NewChatMenu({ onClose, onNewDirect, onNewGroup, onNewChannel }: NewChatMenuProps) {
  const { t } = useT();

  const items: { label: string; icon: string; onClick?: () => void; href?: string; soon?: boolean }[] = [
    { label: t('menu.newGroup'), icon: '👥', onClick: onNewGroup },
    { label: t('menu.newChannel'), icon: '📣', onClick: onNewChannel },
    { label: t('menu.newDirect'), icon: '✏️', onClick: onNewDirect },
  ];

  const secondary: typeof items = [
    { label: t('menu.contacts'), icon: '👤', soon: true },
    { label: t('menu.calls'), icon: '📞', soon: true },
    { label: t('menu.savedMessages'), icon: '🔖', soon: true },
    { label: t('menu.settings'), icon: '⚙️', href: '/settings' },
    { label: t('menu.nightMode'), icon: '🌙', soon: true },
  ];

  return (
    <>
      {/* Transparent click-catcher so clicking anywhere else closes the menu */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-5 top-16 z-50 w-64 overflow-hidden rounded-2xl border border-dark/5 bg-white py-2 shadow-2xl">
        {items.map((item) => (
          <button
            key={item.label}
            onClick={() => {
              item.onClick?.();
              onClose();
            }}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-dark transition hover:bg-light"
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </button>
        ))}

        <div className="my-1.5 border-t border-dark/5" />

        {secondary.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              onClick={onClose}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-dark transition hover:bg-light"
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ) : (
            <button
              key={item.label}
              disabled={item.soon}
              onClick={() => {
                item.onClick?.();
                if (!item.soon) onClose();
              }}
              className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium text-dark/70 transition hover:bg-light disabled:cursor-default disabled:hover:bg-transparent"
            >
              <span className="flex items-center gap-3">
                <span className="text-base">{item.icon}</span>
                {item.label}
              </span>
              {item.soon && (
                <span className="rounded-full bg-dark/5 px-2 py-0.5 text-[10px] font-semibold text-dark/40">
                  {t('menu.comingSoon')}
                </span>
              )}
            </button>
          )
        )}
      </div>
    </>
  );
}
