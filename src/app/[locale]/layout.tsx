import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Archivo, Martian_Mono } from 'next/font/google';

import '../globals.css';
import '../../styles/manifest.css';
import { routing, localeTags, type Locale } from '@/i18n/routing';
import { site } from '@/content/site';
import { absolute, alternates } from '@/lib/seo';
import Cursor from '@/components/manifest/Cursor';

// `latin` alone covers every character these three languages set: Portuguese
// and Spanish diacritics all live in Latin-1 Supplement (U+00C0-00FF), so the
// `latin-ext` file was a whole font download nothing on the site rendered.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
  // The largest text on the page is set in this face, so it is the LCP font.
  preload: true,
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
  adjustFontFallback: true,
});

// Martian Mono only ever sets 11px labels, dimensions and codes — never the
// LCP text — so it is kept off the critical path. It swaps in a beat later
// against a metric-matched fallback instead of delaying first paint by ~88kB.
const martian = Martian_Mono({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-martian',
  display: 'swap',
  preload: false,
  // The generated fallback is Arial, far wider than this face: the header and
  // the hero jumped when it swapped. See 'Mono Fallback' in manifest.css.
  adjustFontFallback: false,
  fallback: ['Mono Fallback', 'ui-monospace', 'SFMono-Regular', 'monospace'],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The sheet frame and the docked issue bar reach the physical screen edges,
  // so the page has to own the area under the notch and the home indicator.
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eff1f2' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1315' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });

  return {
    metadataBase: new URL(site.url),
    title: {
      default: t('title'),
      template: `%s | ${site.name}`,
    },
    description: t('description'),
    applicationName: site.name,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    alternates: alternates(locale as Locale),
    openGraph: {
      type: 'website',
      siteName: site.name,
      title: t('title'),
      description: t('description'),
      url: absolute(locale as Locale),
      locale: localeTags[locale as Locale].replace('-', '_'),
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => localeTags[l].replace('-', '_')),
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
    },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    // The site already ships real, authored translations in EN/PT/ES with
    // correct hreflang alternates and a visible language switcher — Chrome's
    // "Translate this page?" prompt only offers a worse, machine-translated
    // copy of a page the visitor can already read natively. Opting out here
    // is the standard fix for a properly localized site.
    other: { google: 'notranslate' },
  };
}

const THEME_SCRIPT = `(function(){try{document.documentElement.classList.add('js-motion');var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={localeTags[locale as Locale]} className={`${archivo.variable} ${martian.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        {/* Without JavaScript the reveal observer never runs, so the rules would
            stay drawn to zero width. Text is never gated on it — only the rules. */}
        <noscript>
          <style>{'.draws{transform:none!important}.marks{transform:none!important}'}</style>
        </noscript>
        {/* No client component on this site calls `useTranslations` — the
            switcher needs only `useLocale`, and everything else takes its
            copy as props from a server component. Passing an empty message
            set keeps the whole locale dictionary (including every case-page
            paragraph) out of the HTML and the RSC payload of every route. */}
        <NextIntlClientProvider messages={{}}>{children}</NextIntlClientProvider>
        <Cursor />
      </body>
    </html>
  );
}

