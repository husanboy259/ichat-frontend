'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n/LanguageProvider';
import type { TranslationKey } from '@/lib/i18n/translations';



export default function Footer() {
  const { t } = useT();

  const columns: { title: TranslationKey; links: { label: TranslationKey; href: string }[] }[] = [
    {
      title: 'footer.product',
      links: [
        { label: 'nav.features', href: '/#xususiyatlar' },
        { label: 'nav.demo', href: '/#demo' },
        { label: 'footer.pricing', href: '#' },
      ],
    },
    {
      title: 'footer.company',
      links: [
        { label: 'footer.about', href: '#' },
        { label: 'footer.career', href: '#' },
        { label: 'footer.contact', href: '#' },
      ],
    },
    {
      title: 'footer.legal',
      links: [
        { label: 'footer.privacy', href: '#' },
        { label: 'footer.terms', href: '#' },
      ],
    },
  ];

  return (
    <footer className="border-t border-dark/5 bg-dark text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-display text-sm font-bold text-white">
              iC
            </span>
            <span className="font-display text-lg font-semibold">iChat</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-white/60">
            {t('footer.tagline')}
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="font-display text-sm font-semibold text-white/90">
              {t(col.title)}
            </h4>
            <ul className="mt-4 space-y-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/60 transition hover:text-secondary"
                  >
                    {t(link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        © {new Date().getFullYear()} iChat. {t('footer.rights')}
      </div>
    </footer>
  );
}
