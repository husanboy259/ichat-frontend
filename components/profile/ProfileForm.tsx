'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { logout, updateMe } from '@/lib/api';
import { useT } from '@/lib/i18n/LanguageProvider';
import { LANGUAGES } from '@/lib/i18n/translations';
import type { User } from '@/types';

// Same palette as the landing page
const COLORS = [
  '#0EA5E9',
  '#10B981',
  '#F97316',
  '#8B5CF6',
  '#EC4899',
  '#EF4444',
  '#F59E0B',
  '#0F172A',
];

interface ProfileFormProps {
  user: User;
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const { t, lang, setLang } = useT();

  const [values, setValues] = useState({
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    bio: user.bio,
    avatarColor: user.avatarColor,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function set(field: keyof typeof values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setError(null);
    setSaved(false);
  }

  const initial = (values.firstName || values.username || '?').charAt(0).toUpperCase();
  const fullName = [values.firstName, values.lastName].filter(Boolean).join(' ');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      await updateMe(values);
      setSaved(true);
      router.refresh();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? t('settings.saveError'));
    } finally {
      setIsSaving(false);
    }
  }

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar preview */}
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-light px-6 py-6">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full font-display text-2xl font-semibold text-white transition-colors"
          style={{ backgroundColor: values.avatarColor }}
        >
          {initial}
        </div>
        <div className="text-center">
          <p className="font-display text-base font-semibold text-dark">
            {fullName || values.username}
          </p>
          <p className="text-sm text-dark/40">@{values.username}</p>
        </div>

        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => set('avatarColor', color)}
              aria-label={`Rang ${color}`}
              style={{ backgroundColor: color }}
              className={`h-7 w-7 rounded-full transition ${
                values.avatarColor === color
                  ? 'ring-2 ring-dark/40 ring-offset-2'
                  : 'hover:scale-110'
              }`}
            />
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
          {error}
        </div>
      )}
      {saved && (
        <div className="rounded-xl bg-secondary/10 px-4 py-2.5 text-sm font-medium text-secondary">
          {t('settings.saved')}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="firstName"
          label={t('settings.firstName')}
          value={values.firstName}
          onChange={(v) => set('firstName', v)}
          placeholder="Ali"
        />
        <Field
          id="lastName"
          label={t('settings.lastName')}
          value={values.lastName}
          onChange={(v) => set('lastName', v)}
          placeholder="Valiev"
        />
      </div>

      <div>
        <Field
          id="username"
          label={t('settings.username')}
          value={values.username}
          onChange={(v) => set('username', v)}
          placeholder="ali_valiev"
          prefix="@"
        />
        <p className="mt-1.5 text-xs text-dark/40">{t('settings.usernameHint')}</p>
      </div>

      {/* Til tanlash — faqat brauzerda saqlanadi, backend kerak emas */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-dark/70">
          {t('settings.language')}
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {LANGUAGES.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => setLang(option.code)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                lang === option.code
                  ? 'border-primary bg-primary/5 font-semibold text-primary'
                  : 'border-dark/10 bg-light text-dark/70 hover:border-dark/20'
              }`}
            >
              <span aria-hidden="true">{option.flag}</span>
              <span className="truncate">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="bio" className="mb-1.5 block text-sm font-medium text-dark/70">
          {t('settings.bio')}
        </label>
        <textarea
          id="bio"
          rows={3}
          maxLength={200}
          value={values.bio}
          onChange={(e) => set('bio', e.target.value)}
          placeholder={t('settings.bioPlaceholder')}
          className="w-full resize-none rounded-xl border border-dark/10 bg-light px-4 py-2.5 text-sm outline-none transition placeholder:text-dark/30 focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <p className="mt-1 text-right text-xs text-dark/30">{values.bio.length}/200</p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-dark/70">
          {t('settings.phone')}
        </label>
        <div className="rounded-xl border border-dark/10 bg-dark/5 px-4 py-2.5 text-sm text-dark/40">
          {user.phone ?? t('settings.phoneHidden')}
        </div>
        <p className="mt-1.5 text-xs text-dark/40">{t('settings.phoneHint')}</p>
      </div>

      <div className="flex flex-col gap-3 border-t border-dark/5 pt-5 sm:flex-row-reverse">
        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-8"
        >
          {isSaving ? t('settings.saving') : t('settings.save')}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:w-auto sm:px-8"
        >
          {t('settings.logout')}
        </button>
      </div>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  prefix?: string;
}

function Field({ id, label, value, onChange, placeholder, prefix }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-dark/70">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-dark/30">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-xl border border-dark/10 bg-light py-2.5 pr-4 text-sm outline-none transition placeholder:text-dark/30 focus:border-primary focus:ring-2 focus:ring-primary/20 ${
            prefix ? 'pl-8' : 'pl-4'
          }`}
        />
      </div>
    </div>
  );
}
