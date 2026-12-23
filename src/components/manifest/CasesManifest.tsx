import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { featuredProjects } from '@/content/projects';
import Stamp from './Stamp';
import SiteReel from '@/components/SiteReel';
import CasesMotion from './CasesMotion';
import LowerMotion from '@/components/lower/LowerMotion';
import { ArrowRight, ArrowOut } from '@/components/Icons';

/**
 * The three featured consignments. Each one is a full manifest sheet: the
 * index number set large, the consignment name, its real destination URL, the
 * stack it carried, what was delivered, and the LIVE stamp, which is true
 * because the URL is in production.
 */
export default async function CasesManifest() {
  const t = await getTranslations('manifest.cases');
  const w = await getTranslations('work');

  return (
    <section id="work" aria-labelledby="work-heading" className="mf-section mf-wipe tone-field relative lg:pb-0">
      <LowerMotion className="sheet">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 id="work-heading" className="mf-h2">
              {t('heading')}
            </h2>
          </div>
          <p className="u-lead lg:col-span-4">{t('lead')}</p>
        </div>
      </LowerMotion>

      <CasesMotion>
        {/* ≥1024px: a viewport-tall window over one horizontal track of three
            sheets, pinned and scrubbed sideways. Below that, a plain stack. */}
        <div data-cases-viewport className="@container relative mt-14 md:mt-20 lg:h-[calc(100svh-var(--bar-h))] lg:overflow-hidden">
          <div data-cases-track className="lg:flex lg:h-full lg:w-max">
          {featuredProjects.map((project, i) => (
            <article
              key={project.slug}
              data-case
              aria-labelledby={`case-${project.slug}`}
              className="border-t border-[var(--rule)] bg-[var(--sheet)] lg:h-full lg:w-[100cqw] lg:shrink-0 lg:border-l lg:border-t-0"
            >
              <div className="sheet grid gap-x-12 gap-y-10 py-12 lg:h-full lg:grid-cols-12 lg:items-center lg:py-10">
                {/* Manifest column */}
                <div className="relative lg:col-span-5">
                  <h3 id={`case-${project.slug}`} data-case-row className="mf-h2 text-[clamp(2.2rem,1.4rem+3vw,4rem)]">
                    {w(`${project.slug}.name`)}
                  </h3>
                  <p data-case-row className="mt-2 font-medium text-[var(--stamp-ink)]">
                    {w(`${project.slug}.type`)}
                  </p>
                  <p data-case-row className="u-body mt-5">
                    {w(`${project.slug}.summary`)}
                  </p>

                  <dl className="mt-8 border-t border-[var(--rule-strong)]">
                    <div data-case-row className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
                      <dt className="mf-code">{t('destination')}</dt>
                      <dd>
                        <a href={project.url} target="_blank" rel="noreferrer noopener" className="u-num text-sm text-[var(--ink)] underline decoration-[var(--rule-strong)] hover:decoration-[var(--stamp)]">
                          {project.domain}
                        </a>
                      </dd>
                    </div>
                    <div data-case-row className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
                      <dt className="mf-code">{t('cargo')}</dt>
                      <dd className="text-sm text-[var(--ink)]">{project.stack.join(' / ')}</dd>
                    </div>
                    <div data-case-row className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
                      <dt className="mf-code">{t('delivered')}</dt>
                      <dd className="text-sm text-[var(--ink-2)]">{t('author')}</dd>
                    </div>
                  </dl>

                  <div data-case-row className="mt-8 flex flex-wrap gap-3">
                    <Link href={`/work/${project.slug}`} data-flip-link className="mf-dispatch">
                      {t('openManifest')}
                      <ArrowRight size={16} />
                    </Link>
                    <a href={project.url} target="_blank" rel="noreferrer noopener" className="mf-ghost">
                      {t('visit')}
                      <ArrowOut size={14} />
                    </a>
                  </div>
                </div>

                {/* The live sheet */}
                <div className="relative lg:col-span-7">
                  <figure data-case-sheet className="mf-shot">
                    <div className="flex items-center justify-between gap-3 border-b border-[var(--rule-strong)] bg-[var(--sheet)] px-4 py-2.5">
                      <span className="mf-code truncate">{project.domain}</span>
                      <span className="mf-code">{project.stack[0]}</span>
                    </div>
                    <Link
                      href={`/work/${project.slug}`}
                      data-flip-link
                      data-cursor="view"
                      data-cursor-label={t('openManifest')}
                      tabIndex={-1}
                      aria-hidden
                      className="block overflow-hidden"
                    >
                      <div data-case-drift className="relative origin-center">
                      <Image
                        data-case-shot
                        src={project.shot}
                        alt={w(`${project.slug}.shotAlt`)}
                        width={1600}
                        height={1000}
                        sizes="(min-width: 1024px) 56vw, 100vw"
                      />
                      <SiteReel slug={project.slug} />
                      </div>
                    </Link>
                  </figure>
                  <Stamp
                    label={t('liveStamp')}
                    sub={project.domain}
                    rotate={i % 2 ? 5 : -7}
                    strike="pending"
                    className="absolute bottom-5 right-5 bg-[var(--sheet)] text-[0.8rem] md:bottom-8 md:right-8"
                  />
                </div>
              </div>
            </article>
          ))}
          </div>
          {/* Track progress, one hairline under the window (desktop only) */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[3px] bg-[var(--rule)] lg:block">
            <div data-cases-progress className="h-full origin-left scale-x-0 bg-[var(--stamp)]" />
          </div>
        </div>
      </CasesMotion>
    </section>
  );
}
