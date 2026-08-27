'use client';

import { useState } from 'react';
import type { Folder } from '@/types';
import { useT } from '@/lib/i18n/LanguageProvider';

interface FolderBarProps {
  folders: Folder[];
  activeFolderId: string | null; // null = "All Chats"
  onSelect: (folderId: string | null) => void;
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (folderId: string) => void;
}

// A row of tabs above the chat list — "All Chats" plus whatever folders the
// user has made, like Telegram's chat folders.
export default function FolderBar({
  folders,
  activeFolderId,
  onSelect,
  onCreateFolder,
  onDeleteFolder,
}: FolderBarProps) {
  const { t } = useT();
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');

  function submitCreate() {
    const clean = name.trim();
    if (!clean) return;
    onCreateFolder(clean);
    setName('');
    setIsCreating(false);
  }

  return (
    <div className="border-b border-dark/5 px-3 py-2">
      <div className="scroll-thin flex items-center gap-1.5 overflow-x-auto">
        <button
          onClick={() => onSelect(null)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            activeFolderId === null
              ? 'bg-primary text-white'
              : 'bg-light text-dark/60 hover:bg-dark/5'
          }`}
        >
          {t('folder.all')}
        </button>

        {folders.map((folder) => (
          <button
            key={folder.id}
            onClick={() => onSelect(folder.id)}
            onContextMenu={(e) => {
              e.preventDefault();
              if (window.confirm(`${t('folder.delete')} "${folder.name}"?`)) {
                onDeleteFolder(folder.id);
              }
            }}
            title={folder.name}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              activeFolderId === folder.id
                ? 'bg-primary text-white'
                : 'bg-light text-dark/60 hover:bg-dark/5'
            }`}
          >
            {folder.name}
          </button>
        ))}

        {isCreating ? (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={submitCreate}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitCreate();
              if (e.key === 'Escape') {
                setName('');
                setIsCreating(false);
              }
            }}
            placeholder={t('folder.namePlaceholder')}
            className="w-28 shrink-0 rounded-full border border-dark/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-primary"
          />
        ) : (
          <button
            onClick={() => setIsCreating(true)}
            title={t('folder.new')}
            aria-label={t('folder.new')}
            className="flex shrink-0 h-7 w-7 items-center justify-center rounded-full bg-light text-dark/40 transition hover:bg-dark/5 hover:text-dark"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
