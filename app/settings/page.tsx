'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProfileForm from '@/components/profile/ProfileForm';
import { getMe } from '@/lib/api';
import { useT } from '@/lib/i18n/LanguageProvider';
import type { User } from '@/types';

export default function SettingsPage() {
  const { t } = useT();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) setError(t('settings.loadError'));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-light py-10">
      <div className="mx-auto w-full max-w-xl px-5">
        <div className="mb-6 flex items-center gap-3">
          <Link
            href="/chat"
            aria-label={t('settings.back')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-dark/50 shadow-sm transition hover:text-dark"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15 5 8 12l7 7"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <h1 className="font-display text-xl font-semibold text-dark">{t('settings.title')}</h1>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          {!error && !user && <p className="py-10 text-center text-sm text-dark/40">{t('settings.loading')}</p>}

          {user && <ProfileForm user={user} />}
        </div>
      </div>
    </div>
  );
}
