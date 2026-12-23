import { getTranslations } from 'next-intl/server';
import { whatsappHref } from '@/content/site';
import { ArrowRight } from '@/components/Icons';
import LowerMotion from './LowerMotion';
import ServiceVideo from './ServiceVideo';

/** Where each service is proven on this same page. */
const links: Partial<Record<Service, string>> = { s1: '#projects', s2: '#work' };
const services = ['s1', 's2', 's3'] as const;
type Service = (typeof services)[number];

const video = { src: '/video/voltz-erp.mp4', loop: '/video/voltz-erp-loop.mp4', poster: '/video/voltz-erp.webp' };

/**
 * What can be hired, right after the hero: a visitor who needs a site or a
 * store must find it before the system cases. The video sample sits in its
 * own row: a short silent loop, and the full video on click.
 */
export default async function Services() {
  const t = await getTranslations('lower.services');
  const c = await getTranslations('contact');
  return (
    <section id="services" aria-labelledby="services-heading" className="mf-section mf-wipe tone-contrast">
      <LowerMotion className="sheet">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="services-heading" className="mf-h2 lg:col-span-7">{t('heading')}</h2>
          <p className="u-lead lg:col-span-5">{t('lead')}</p>
        </div>

        <ul className="mt-14 border-t border-[var(--rule-strong)]">
          {services.map((k) => (
            <li key={k} data-rise className="grid gap-x-12 gap-y-4 border-b border-[var(--rule-strong)] py-8 md:py-10 lg:grid-cols-12">
              <h3 className="text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--ink)] lg:col-span-5">
                {t(`${k}.title`)}
              </h3>
              <div className="lg:col-span-7">
                <p className="u-body max-w-[58ch] text-[1.05rem]">{t(`${k}.body`)}</p>
                {links[k] && (
                  <a href={links[k]} className="mt-3 inline-flex min-h-[44px] items-center gap-2 font-semibold text-[var(--stamp-ink)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-[var(--stamp)]">
                    {t(`${k as 's1' | 's2'}.link`)} <ArrowRight size={14} />
                  </a>
                )}
                {k === 's3' && (
                  <figure className="mt-6">
                    <ServiceVideo {...video} label={t('videoLabel')} play={t('videoPlay')} />
                    <figcaption className="mt-3 text-sm text-[var(--ink-2)]">{t('videoCaption')}</figcaption>
                  </figure>
                )}
              </div>
            </li>
          ))}
        </ul>

        <a href={whatsappHref(c('whatsappMessage'))} target="_blank" rel="noreferrer noopener" className="mf-dispatch mt-10">
          {t('ask')}
          <ArrowRight size={16} />
        </a>
      </LowerMotion>
    </section>
  );
}
