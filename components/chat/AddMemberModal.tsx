'use client';

import { useEffect, useState } from 'react';
import { searchUsers, startChat } from '@/lib/api';
import type { ChatSummary, User } from '@/types';
import { displayName } from '@/lib/format';
import { useT } from '@/lib/i18n/LanguageProvider';

interface AddMemberModalProps {
  onClose: () => void;
  onChatCreated: (chat: ChatSummary) => void;
}

export default function AddMemberModal({ onClose, onChatCreated }: AddMemberModalProps) {
  const { t } = useT();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Har bir harfda so'rov yubormaslik uchun 300ms kutamiz (debounce)
  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        setResults(await searchUsers(trimmed));
        setError(null);
      } catch {
        setError(t('addMember.searchError'));
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  async function handleAdd(user: User) {
    setAddingId(user.id);
    try {
      const chat = await startChat(user.username);
      onChatCreated(chat);
    } catch {
      setError(t('addMember.chatError'));
      setAddingId(null);
    }
  }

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
          <h3 className="font-display text-base font-semibold text-dark">{t('addMember.title')}</h3>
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
          <div className="relative">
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
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('addMember.placeholder')}
              className="w-full rounded-xl border border-dark/10 bg-light py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-dark/30 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="scroll-thin mt-3 max-h-72 overflow-y-auto">
            {query.trim().length < 2 && (
              <p className="py-8 text-center text-sm text-dark/40">
                {t('addMember.minChars')}
              </p>
            )}

            {query.trim().length >= 2 && isSearching && (
              <p className="py-8 text-center text-sm text-dark/40">{t('addMember.searching')}</p>
            )}

            {query.trim().length >= 2 && !isSearching && results.length === 0 && (
              <p className="py-8 text-center text-sm text-dark/40">
                {t('addMember.notFound')}
              </p>
            )}

            <ul className="space-y-1">
              {results.map((user) => (
                <li key={user.id}>
                  <button
                    onClick={() => handleAdd(user)}
                    disabled={addingId !== null}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-light disabled:opacity-50"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold text-white"
                      style={{ backgroundColor: user.avatarColor }}
                    >
                      {displayName(user).charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-dark">
                        {displayName(user)}
                      </p>
                      <p className="truncate text-xs text-dark/40">@{user.username}</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-primary">
                      {addingId === user.id ? '...' : t('addMember.add')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
