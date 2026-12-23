import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { routing, type Locale } from '@/i18n/routing';
import { featuredProjects, otherProjects } from '@/content/projects';
import { site, whatsappHref } from '@/content/site';
import { alternates } from '@/lib/seo';

import Header from '@/components/Header';
import DockedActions from '@/components/DockedActions';
import { HomeJsonLd } from '@/components/JsonLd';
import TitleBlock from '@/components/TitleBlock';
import HeroManifest from '@/components/manifest/HeroManifest';
import CasesManifest from '@/components/manifest/CasesManifest';
import RouteRail from '@/components/manifest/RouteRail';
import SmoothScroll from "@/components/manifest/SmoothScroll";
import Services from '@/components/lower/Services';
import LowerSections from '@/components/lower/LowerSections';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  // Everything else (Open Graph, Twitter, robots) comes from the layout. A
  // partial openGraph here would replace the layout's one and lose its title.
  return { title: { absolute: t('title') }, description: t('description'), alternates: alternates(locale as Locale) };
}

/** Order of the hero deck: the strongest, most different screens first. */
const DECK = [
  'xtreme-suplementos', 'dellas-bolsas', 'volare', 'blumen-arquitetura', 'seu-puto-store', 'fipec',
  'blumenns', 'grupo-educare', 'voltz-hub', 'g7-comercio', 'overall-cla',
];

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
  const low = await getTranslations('lower');

  const stations = [
    { id: 'top', name: nav('start') },
    { id: 'services', name: nav('services') },
    { id: 'work', name: nav('work') },
    { id: 'projects', name: nav('projects') },
    { id: 'about', name: nav('about') },
    { id: 'credentials', name: nav('credentials') },
    { id: 'contact', name: nav('contact') },
  ];

  const w = await getTranslations('work');
  const pr = await getTranslations('projects');
  const deck = DECK.flatMap((slug) => {
    const f = featuredProjects.find((x) => x.slug === slug);
    const o = otherProjects.find((x) => x.slug === slug);
    const src = f ?? o;
    if (!src) return [];
    const t = f ? w : pr;
    return [{ slug, name: t(`${slug}.name`), type: t(`${slug}.type`), domain: src.domain, href: src.url, shot: src.shot }];
  });

  const dispatchHref = whatsappHref(contact('whatsappMessage'));

  return (
    <>
      <HomeJsonLd
        locale={locale as Locale}
        title={meta('title')}
        role={meta('role')}
        description={meta('description')}
        projects={deck}
        services={(['s1', 's2', 's3'] as const).map((k) => ({ name: low(`services.${k}.title`), description: low(`services.${k}.body`) }))}
        faqs={(['q3', 'q1', 'q2', 'q6', 'q5', 'q4'] as const).map((k) => ({ q: low(`faq.${k}.q`), a: low(`faq.${k}.a`) }))}
      />
      <a href="#main" className="u-skip u-label">
        {c('skipToContent')}
      </a>
      <RouteRail stations={stations} />
      <Header stations={stations} />

      <SmoothScroll>
      <main id="main">
        <HeroManifest
          name={site.name}
          headline={meta('role')}
          offer={m('offer')}
          dispatch={m('dispatch')}
          dispatchHref={dispatchHref}
          openLine={m('openLine')}
          seeWork={m('seeWork')}
          email={site.email}
          copyEmail={m('copyEmail')}
          copied={m('copied')}
          facts={[m('facts.live'), m('facts.years'), m('facts.languages')]}
          deck={{ items: deck, label: m('deck.label'), live: m('cases.liveStamp'), pause: m('deck.pause'), play: m('deck.play'), next: m('deck.next') }}
        />

        <Services />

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
