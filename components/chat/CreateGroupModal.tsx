'use client';

import { useEffect, useState } from 'react';
import { createGroup, searchUsers } from '@/lib/api';
import type { ChatSummary, User } from '@/types';
import { displayName } from '@/lib/format';
import { useT } from '@/lib/i18n/LanguageProvider';

interface CreateGroupModalProps {
  onClose: () => void;
  onCreated: (chat: ChatSummary) => void;
}

export default function CreateGroupModal({ onClose, onCreated }: CreateGroupModalProps) {
  const { t } = useT();
  const [title, setTitle] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [selected, setSelected] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        setResults(await searchUsers(trimmed));
      } catch {
        // jim — natija bo'sh qoladi
      } finally {
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  function toggle(user: User) {
    setSelected((prev) =>
      prev.some((u) => u.id === user.id) ? prev.filter((u) => u.id !== user.id) : [...prev, user]
    );
  }

  async function handleCreate() {
    const cleanTitle = title.trim();
    if (!cleanTitle) return setError(t('group.nameRequired'));
    if (selected.length === 0) return setError(t('group.membersRequired'));

    setIsCreating(true);
    setError(null);
    try {
      const chat = await createGroup(cleanTitle, selected.map((u) => u.id));
      onCreated(chat);
    } catch {
      setError(t('group.createError'));
      setIsCreating(false);
    }
  }

  const visibleResults = results.filter((u) => !selected.some((s) => s.id === u.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-dark/40 px-4 pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-dark/5 px-5 py-4">
          <h3 className="font-display text-base font-semibold text-dark">{t('group.title')}</h3>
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

        <div className="px-5 py-4">
          <input
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('group.namePlaceholder')}
            className="w-full rounded-xl border border-dark/10 bg-light px-3 py-2.5 text-sm outline-none transition placeholder:text-dark/30 focus:border-primary focus:ring-2 focus:ring-primary/20"
          />

          {selected.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {selected.map((user) => (
                <button
                  key={user.id}
                  onClick={() => toggle(user)}
                  className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                >
                  {displayName(user)}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('addMember.placeholder')}
            className="mt-3 w-full rounded-xl border border-dark/10 bg-light px-3 py-2.5 text-sm outline-none transition placeholder:text-dark/30 focus:border-primary focus:ring-2 focus:ring-primary/20"
          />

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="scroll-thin mt-3 max-h-56 overflow-y-auto">
            {query.trim().length >= 2 && isSearching && (
              <p className="py-6 text-center text-sm text-dark/40">{t('addMember.searching')}</p>
            )}
            {query.trim().length >= 2 && !isSearching && visibleResults.length === 0 && (
              <p className="py-6 text-center text-sm text-dark/40">{t('addMember.notFound')}</p>
            )}
            <ul className="space-y-1">
              {visibleResults.map((user) => (
                <li key={user.id}>
                  <button
                    onClick={() => toggle(user)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-light"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold text-white"
                      style={{ backgroundColor: user.avatarColor }}
                    >
                      {displayName(user).charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-dark">{displayName(user)}</p>
                      <p className="truncate text-xs text-dark/40">@{user.username}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={handleCreate}
            disabled={isCreating}
            className="mt-4 w-full rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-50"
          >
            {t('group.create')}
          </button>
        </div>
      </div>
    </div>
  );
}
