import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { site, whatsappHref } from '@/content/site';
import HomeLink from '@/components/HomeLink';
import ThemeToggle from '@/components/ThemeToggle';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import SheetNav, { type Station } from '@/components/SheetNav';
import { WhatsApp } from '@/components/Icons';

export default async function Header({ stations }: { stations: Station[] }) {
  const t = await getTranslations('nav');
  const c = await getTranslations('contact');

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--rule)] bg-[var(--sheet)] transition-colors duration-200">
      <div className="sheet">
        <div className="flex h-[var(--bar-h)] items-center justify-between gap-4">
          <HomeLink
            className="group flex items-center gap-3 no-underline"
            ariaLabel={t('home')}
          >
            {/* Desktop / Tablet: Official Horizontal Logo */}
            <div className="hidden sm:flex items-center">
              <Image
                src="/brand/logo-horizontal-dark.png"
                alt="Ryan Matheus"
                width={240}
                height={48}
                className="brand-logo-light h-10 md:h-11 w-auto transition-transform duration-200 group-hover:scale-[1.03]"
                priority
              />
              <Image
                src="/brand/logo-horizontal-white.png"
                alt="Ryan Matheus"
                width={240}
                height={48}
                className="brand-logo-dark h-10 md:h-11 w-auto transition-transform duration-200 group-hover:scale-[1.03]"
                priority
              />
            </div>

            {/* Mobile: Official Horizontal Logo */}
            <div className="flex sm:hidden items-center">
              <Image
                src="/brand/logo-horizontal-dark.png"
                alt="Ryan Matheus"
                width={190}
                height={38}
                className="brand-logo-light h-8 xs:h-8.5 w-auto transition-transform duration-200 group-hover:scale-105"
                priority
              />
              <Image
                src="/brand/logo-horizontal-white.png"
                alt="Ryan Matheus"
                width={190}
                height={38}
                className="brand-logo-dark h-8 xs:h-8.5 w-auto transition-transform duration-200 group-hover:scale-105"
                priority
              />
            </div>

          </HomeLink>

          <div className="flex items-center gap-2.5 sm:gap-3 md:gap-4">
            <nav aria-label={t('sections')} className="hidden lg:block">
              <ul className="flex items-center gap-3.5 xl:gap-6">
                {stations
                  .filter((s) => s.id !== 'top')
                  .map((station) => (
                    <li key={station.id}>
                      <a
                        href={`#${station.id}`}
                        className="u-label whitespace-nowrap text-[0.6875rem] font-medium tracking-[0.04em] xl:tracking-[0.14em] text-[var(--ink-2)] transition-colors duration-150 hover:text-[var(--ink)]"
                      >
                        {station.name}
                      </a>
                    </li>
                  ))}
              </ul>
            </nav>

            <LocaleSwitcher label={t('language')} className="hidden sm:block" />

            <ThemeToggle />

            {/* The one action, in the manifest's dispatch style */}
            <a
              href={whatsappHref(c('whatsappMessage'))}
              target="_blank"
              rel="noreferrer noopener"
              className="mf-dispatch hidden min-h-0 px-3.5 py-2 text-sm sm:inline-flex"
            >
              <WhatsApp size={16} />
              <span>{t('write')}</span>
            </a>

            <SheetNav stations={stations.filter((s) => s.id !== 'top')} label={t('sections')} closeLabel={t('close')}>
              <LocaleSwitcher label={t('language')} />
            </SheetNav>
          </div>
        </div>
      </div>
    </header>
  );
}
