import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { routing, type Locale } from '@/i18n/routing';
import { site, whatsappHref } from '@/content/site';
import { absolute, alternates } from '@/lib/seo';

import Header from '@/components/Header';
import DockedActions from '@/components/DockedActions';
import { HomeJsonLd } from '@/components/JsonLd';
import TitleBlock from '@/components/TitleBlock';
import HeroManifest from '@/components/manifest/HeroManifest';
import CasesManifest from '@/components/manifest/CasesManifest';
import RouteRail from '@/components/manifest/RouteRail';
import SmoothScroll from "@/components/manifest/SmoothScroll";
import LowerSections from '@/components/lower/LowerSections';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(site.url),
    title: `${site.name} — ${t('titleSuffix')}`,
    description: t('description'),
    alternates: alternates(locale as Locale),
    openGraph: { url: absolute(locale as Locale) },
  };
}

const CHECKPOINTS = ['c1', 'c2', 'c3', 'c4', 'c5'] as const;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const m = await getTranslations('manifest');
  const home = await getTranslations('home');
  const nav = await getTranslations('nav');
  const c = await getTranslations('common');
  const contact = await getTranslations('contact');
  const meta = await getTranslations('meta');

  const stations = [
    { id: 'top', name: nav('start') },
    { id: 'work', name: nav('work') },
    { id: 'about', name: nav('about') },
    { id: 'credentials', name: nav('credentials') },
    { id: 'projects', name: nav('projects') },
    { id: 'contact', name: nav('contact') },
  ];

  const dispatchHref = whatsappHref(contact('whatsappMessage'));

  return (
    <>
      <HomeJsonLd locale={locale as Locale} description={meta('description')} />
      <a href="#main" className="u-skip u-label">
        {c('skipToContent')}
      </a>
      <RouteRail stations={stations} />
      <Header stations={stations} />

      <SmoothScroll>
      <main id="main">
        <HeroManifest
          manifestCode={site.drawingNumber}
          kicker={m('kicker')}
          consignee={m('consignee')}
          name={site.name}
          headline={site.headline}
          offer={m('offer')}
          dispatch={m('dispatch')}
          dispatchHref={dispatchHref}
          openLine={m('openLine')}
          hire={m('hire')}
          hireHref={whatsappHref(m('hireMessage'))}
          email={site.email}
          copyEmail={m('copyEmail')}
          copied={m('copied')}
          facts={[m('facts.open'), m('facts.live'), m('facts.years'), m('facts.languages')]}
          checkpointsLabel={m('checkpointsLabel')}
          checkpointsNote={m('checkpointsNote')}
          stamp={m('stamp')}
          stampBy={m('stampBy')}
          checkpoints={CHECKPOINTS.map((k) => ({ name: m(`checkpoints.${k}.name`), detail: m(`checkpoints.${k}.detail`) }))}
        />

        <CasesManifest />

        <LowerSections />
      </main>

      <TitleBlock />
      </SmoothScroll>

      <DockedActions
        email={site.email}
        whatsappHref={dispatchHref}
        status={home('meta.statusShort')}
        cta={home('cta')}
        whatsappLabel="WhatsApp"
      />
    </>
  );
}
