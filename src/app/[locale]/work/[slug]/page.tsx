import Image from 'next/image';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { routing, type Locale } from '@/i18n/routing';
import { site, whatsappHref } from '@/content/site';
import { featuredProjects, getFeatured, getSiblings } from '@/content/projects';
import { absolute, alternates } from '@/lib/seo';
import { Link } from '@/i18n/navigation';

import Header from '@/components/Header';
import DockedActions from '@/components/DockedActions';
import { CaseJsonLd } from '@/components/JsonLd';
import TitleBlock from '@/components/TitleBlock';
import Stamp from '@/components/manifest/Stamp';
import CaseMotion from '@/components/case/CaseMotion';
import SmoothScroll from "@/components/manifest/SmoothScroll";
import RouteRail from "@/components/manifest/RouteRail";
import SiteReel from '@/components/SiteReel';
import { ArrowRight, ArrowLeft, ArrowOut, WhatsApp } from '@/components/Icons';

const stackKey = (name: string) => name.toLowerCase().replace(/[^a-z]/g, '');
const pad = (n: number) => String(n).padStart(2, '0');
const ROTATIONS = [-7, -4, -8, -3];

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    featuredProjects.map((project) => ({ locale, slug: project.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || !getFeatured(slug)) return {};
  const t = await getTranslations({ locale, namespace: `work.${slug}` });
  const path = `/work/${slug}`;

  return {
    metadataBase: new URL(site.url),
    title: `${t('name')}: ${t('type')}`,
    description: t('summary'),
    alternates: alternates(locale as Locale, path),
    openGraph: {
      type: 'article',
      siteName: site.name,
      title: `${t('name')}: ${t('type')} | ${site.name}`,
      description: t('summary'),
      url: absolute(locale as Locale, path),
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
  };
}

export default async function CasePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const project = getFeatured(slug);
  if (!project) notFound();

  const t = await getTranslations(`work.${slug}`);
  const c = await getTranslations('common');
  const s = await getTranslations('sheet');
  const tw = await getTranslations('work');
  const nav = await getTranslations('nav');
  const hm = await getTranslations('home');
  const contact = await getTranslations('contact');
  const mc = await getTranslations('manifest.cases');
  const mh = await getTranslations('manifest');
  const k = await getTranslations('case');
  const { previous, next } = getSiblings(slug);

  const index = featuredProjects.findIndex((p) => p.slug === slug) + 1;
  const total = featuredProjects.length;
  const code = `${pad(index)} / ${pad(total)}`;
  const wa = whatsappHref(contact('whatsappMessage'));

  const stations = [
    { id: 'top', name: s('stationOverview') },
    { id: 'context', name: s('stationContext') },
    { id: 'stack', name: s('stationStack') },
    { id: 'delivered', name: s('stationDelivered') },
    { id: 'result', name: s('stationResult') },
  ];

  const delivered = ['d1', 'd2', 'd3', 'd4'] as const;
  const siblingIndex = (sl: string) => pad(featuredProjects.findIndex((p) => p.slug === sl) + 1);

  return (
    <>
      <CaseJsonLd
        locale={locale as Locale}
        name={t('name')}
        description={t('summary')}
        path={`/work/${slug}`}
        liveUrl={project.url}
        homeLabel={nav('start')}
      />
      <a href="#main" className="u-skip u-label">
        {c('skipToContent')}
      </a>
      <RouteRail stations={stations} />
      <Header stations={stations} />

      <SmoothScroll>
      <main id="main">
        <CaseMotion>
          {/* FIRST VIEWPORT: the manifest header ------------------------- */}
          <section id="top" aria-labelledby="case-name" className="relative scroll-mt-28">
            <div className="sheet pb-14 pt-8 md:pb-20 md:pt-12">
              <div data-hero-rise className="flex flex-wrap items-center justify-between gap-4">
                <Link href="/#work" className="mf-ghost">
                  <ArrowLeft size={14} />
                  {k('back')}
                </Link>
                <p className="mf-code">
                  <span className="text-[var(--stamp-ink)]">{mc('consignment')}</span> {code}
                </p>
              </div>

              <div className="mt-10 grid gap-x-12 gap-y-10 md:mt-14 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <h1 id="case-name">
                    <span data-case-name className="mf-display block text-[clamp(3rem,1.6rem+7vw,7.5rem)]">
                      {t('name')}
                    </span>
                  </h1>
                  <p data-hero-rise className="mt-4 font-medium text-[var(--stamp-ink)]">
                    {t('type')}
                  </p>
                  <p data-hero-rise className="u-lead mt-6 max-w-[56ch]">
                    {t('summary')}
                  </p>
                  <div data-hero-rise className="mt-9 flex flex-wrap gap-3">
                    <a href={project.url} target="_blank" rel="noreferrer noopener" className="mf-dispatch">
                      {mc('visit')}
                      <ArrowOut size={16} />
                    </a>
                    <a href={wa} target="_blank" rel="noreferrer noopener" className="mf-ghost">
                      <WhatsApp size={16} />
                      {mh('dispatch')}
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <dl data-hero-rise className="relative border-t border-[var(--rule-strong)]">
                    <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
                      <dt className="mf-code">{mc('destination')}</dt>
                      <dd className="min-w-0">
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="u-num inline-block break-all py-2 text-sm text-[var(--ink)] underline decoration-[var(--rule-strong)] hover:decoration-[var(--stamp)]"
                        >
                          {project.domain}
                        </a>
                      </dd>
                    </div>
                    <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
                      <dt className="mf-code">{k('status')}</dt>
                      <dd className="text-sm text-[var(--ink)]">{k('statusLive')}</dd>
                    </div>
                    <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
                      <dt className="mf-code">{mc('cargo')}</dt>
                      <dd className="text-sm text-[var(--ink)]">{project.stack.join(' / ')}</dd>
                    </div>
                    <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
                      <dt className="mf-code">{k('author')}</dt>
                      <dd className="text-sm text-[var(--ink-2)]">{mc('author')}</dd>
                    </div>
                    <Stamp
                      label={mc('liveStamp')}
                      sub={project.domain}
                      rotate={-6}
                      strike="pending"
                      className="data-hero-stamp absolute -top-5 right-0 bg-[var(--sheet)]"
                    />
                  </dl>
                </div>
              </div>

              <figure data-case-sheet className="mf-shot mt-14 md:mt-16">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--rule-strong)] bg-[var(--sheet)] px-4 py-2.5">
                  <span className="mf-code truncate">{project.domain}</span>
                  <span className="mf-code">{code}</span>
                </div>
                <div className="relative">
                <Image
                  src={project.shot}
                  alt={t('shotAlt')}
                  width={1600}
                  height={1000}
                  priority
                  sizes="(min-width: 1280px) 1200px, 100vw"
                />
                <SiteReel slug={project.slug} />
                </div>
                <figcaption className="mf-code border-t border-[var(--rule-strong)] bg-[var(--sheet)] px-4 py-2.5 normal-case tracking-[0.04em]">
                  {k('shotCaption')}
                </figcaption>
              </figure>
            </div>
          </section>

          <div className="mf-perf" aria-hidden />

          {/* CONTEXT + CHALLENGE: calm reading column ------------------- */}
          <section id="context" aria-labelledby="context-heading" className="mf-section">
            <div data-rise-group className="sheet grid gap-x-12 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 data-rise id="context-heading" className="mf-h2">
                  {s('headingContext')}
                </h2>
              </div>
              <div className="max-w-[68ch] lg:col-span-8">
                <p data-rise className="u-body text-[1.0625rem] leading-relaxed">
                  {t('context')}
                </p>
                <div data-rise className="mt-12 border-t border-[var(--rule-strong)] pt-8">
                  <h3 className="mf-code text-[var(--ink)]">{s('headingChallenge')}</h3>
                  <p className="u-body mt-4 text-[1.0625rem] leading-relaxed">{t('challenge')}</p>
                </div>
              </div>
            </div>
          </section>

          {/* CARGO: ruled table ----------------------------------------- */}
          <section id="stack" aria-labelledby="stack-heading" className="mf-section mf-wipe tone-contrast">
            <div data-rise-group className="sheet">
              <h2 data-rise id="stack-heading" className="mf-h2">
                {s('headingStack')}
              </h2>
              <table data-rise className="mt-10 w-full border-collapse text-left">
                <caption className="sr-only">{s('stackCaption')}</caption>
                <thead>
                  <tr className="border-b border-[var(--rule-strong)]">
                    <th scope="col" className="mf-code w-14 py-3 font-normal">{c('item')}</th>
                    <th scope="col" className="mf-code py-3 pr-4 font-normal">{s('component')}</th>
                    <th scope="col" className="mf-code py-3 font-normal">{s('role')}</th>
                  </tr>
                </thead>
                <tbody>
                  {project.stack.map((item, i) => (
                    <tr
                      key={item}
                      className="border-b border-[var(--rule)] transition-[border-color,transform] duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[var(--stamp)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <td className="mf-code py-5 align-baseline">{pad(i + 1)}</td>
                      <td className="py-5 pr-4 align-baseline text-[clamp(1.15rem,1rem+0.8vw,1.6rem)] font-bold tracking-[-0.02em] text-[var(--ink)]">
                        {item}
                      </td>
                      <td className="py-5 align-baseline text-[0.9375rem] text-[var(--ink-2)]">
                        {c(`stackRole.${stackKey(item)}`)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* DELIVERED: stamped checkpoints ----------------------------- */}
          <section id="delivered" aria-labelledby="delivered-heading" className="mf-section border-t border-[var(--rule-strong)]">
            <div data-rise-group className="sheet grid gap-x-12 gap-y-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 data-rise id="delivered-heading" className="mf-h2">
                  {s('headingDelivered')}
                </h2>
                <p data-rise className="u-body mt-6 max-w-[36ch]">{k('deliveredNote')}</p>
              </div>
              <ol data-rise className="border-t border-[var(--rule-strong)] lg:col-span-8">
                {delivered.map((key, i) => (
                  <li
                    key={key}
                    data-interactive
                    className="mf-row grid-cols-[2.5rem_minmax(0,1fr)] items-center py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]"
                  >
                    <span className="mf-code self-baseline">{pad(i + 1)}</span>
                    <p className="u-body max-w-[60ch] text-[var(--ink)]">
                      {t(`delivered.${key}`)}
                      <span className="sr-only">: {mh('stamp')}</span>
                    </p>
                    <span className="col-start-2 sm:col-start-auto">
                      <Stamp
                        label={mh('stamp')}
                        sub={mh('stampBy')}
                        rotate={ROTATIONS[i % ROTATIONS.length]}
                        strike="pending"
                        className="data-cp-stamp"
                      />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <div className="mf-perf" aria-hidden />

          {/* RESULT: a large quiet statement ---------------------------- */}
          <section id="result" aria-labelledby="result-heading" className="mf-section">
            <div data-rise-group className="sheet">
              <h2 data-rise id="result-heading" className="sr-only">
                {s('headingResult')}
              </h2>
              {project.result === 'qualitative' ? (
                <p
                  data-rise
                  className="mt-6 max-w-[34ch] text-[clamp(1.35rem,1rem+1.6vw,2.25rem)] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--ink)]"
                >
                  {t('result')}
                </p>
              ) : (
                <div data-rise className="mt-6 max-w-[60ch] border border-dashed border-[var(--rule-strong)] p-6">
                  <p className="mf-code text-[var(--stamp-ink)]">{s('pendingTag')}</p>
                  <p className="mt-3 text-xl font-bold text-[var(--ink)]">{s('pendingTitle')}</p>
                  <p className="u-body mt-3">{s('pendingBody')}</p>
                </div>
              )}
            </div>
          </section>

          {/* SIBLINGS ---------------------------------------------------- */}
          <nav aria-label={s('otherSheets')} className="border-t border-[var(--rule-strong)]">
            <div className="sheet grid sm:grid-cols-2">
              {previous ? (
                <Link
                  href={`/work/${previous.slug}`}
                  className="mf-row group grid-cols-[auto_minmax(0,1fr)] items-center border-b-0 py-8 no-underline hover:border-[var(--stamp)]"
                  data-interactive
                >
                  <ArrowLeft size={17} className="text-[var(--ink-3)] group-hover:text-[var(--stamp-ink)]" />
                  <span className="min-w-0">
                    <span className="mf-code block">
                      {k('previous')} {siblingIndex(previous.slug)}
                    </span>
                    <span className="mt-2 block truncate text-xl font-bold text-[var(--ink)]">
                      {tw(`${previous.slug}.name`)}
                    </span>
                  </span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next ? (
                <Link
                  href={`/work/${next.slug}`}
                  className="mf-row group grid-cols-[minmax(0,1fr)_auto] items-center border-b-0 border-t border-[var(--rule)] py-8 text-right no-underline sm:border-t-0"
                  data-interactive
                >
                  <span className="min-w-0">
                    <span className="mf-code block">
                      {k('next')} {siblingIndex(next.slug)}
                    </span>
                    <span className="mt-2 block truncate text-xl font-bold text-[var(--ink)]">
                      {tw(`${next.slug}.name`)}
                    </span>
                  </span>
                  <ArrowRight size={17} className="text-[var(--ink-3)] group-hover:text-[var(--stamp-ink)]" />
                </Link>
              ) : null}
            </div>
          </nav>

          {/* CLOSING DISPATCH ------------------------------------------- */}
          <section aria-labelledby="dispatch-heading" className="mf-section mf-wipe tone-cobalt">
            <div data-rise-group className="sheet">
              <h2 data-rise id="dispatch-heading" className="mf-h2 max-w-[18ch]">
                {k('closeHeading')}
              </h2>
              <p data-rise className="u-lead mt-6 max-w-[52ch]">{k('closeLead')}</p>
              <div data-rise className="mt-9 flex flex-wrap gap-3">
                <a href={wa} target="_blank" rel="noreferrer noopener" className="mf-dispatch">
                  <WhatsApp size={18} />
                  {mh('dispatch')}
                  <ArrowRight size={16} />
                </a>
                <a href={`mailto:${site.email}`} className="mf-ghost">
                  {k('email')}
                  <span className="hidden text-[var(--ink-3)] sm:inline">{site.email}</span>
                </a>
              </div>
            </div>
          </section>
        </CaseMotion>
      </main>

      <TitleBlock />
      </SmoothScroll>

      <DockedActions
        email={site.email}
        whatsappHref={wa}
        status={hm('meta.statusShort')}
        cta={hm('cta')}
        whatsappLabel="WhatsApp"
      />
    </>
  );
}
