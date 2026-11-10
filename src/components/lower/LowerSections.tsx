import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { otherProjects } from '@/content/projects';
import { site, whatsappHref } from '@/content/site';
import Stamp from '@/components/manifest/Stamp';
import { ArrowOut, ArrowRight, WhatsApp } from '@/components/Icons';
import LowerMotion from './LowerMotion';
import Marquee from './Marquee';
import CopyEmail from './CopyEmail';

/** Facts of the issued documents (same data as CredentialsSection). */
const diploma = {
  pdf: '/docs/diploma-analise-desenvolvimento-sistemas.pdf',
  image: '/certificates/diploma-ads.jpg',
  register: '128020',
  book: '65',
  validator: '671.671.a2aaccd3f06d',
  validatorUrl: 'https://diplomas.cogna.com.br/diploma-digital/validador/documento/academico/',
};

const certificates = [
  { id: 'ux-architecture', hours: 3, date: '20/04/2026', code: 'HRF4H6UJ', image: '/certificates/fundamento-arquitetura.jpg', pdf: '/docs/certificado-fundamentos-ux-arquitetura.pdf' },
  { id: 'dbms', hours: 2, date: '21/12/2024', code: 'CA9BH1BY', image: '/certificates/sistema-gerenciamento.jpg', pdf: '/docs/certificado-sistema-gerenciamento-banco-dados.pdf' },
  { id: 'php-oop', hours: 3, date: '20/11/2024', code: 'GAODHZYS', image: '/certificates/php.jpg', pdf: '/docs/certificado-php-orientacao-objetos.pdf' },
  { id: 'git-github', hours: 2, date: '19/09/2024', code: 'IMWAHERL', image: '/certificates/git-github.jpg', pdf: '/docs/certificado-git-github.pdf' },
] as const;

const stack = ['React', 'Next.js', 'JavaScript (ES6+)', 'TypeScript', 'Python', 'Node.js', 'PHP / Laravel', 'PostgreSQL', 'Supabase', 'Three.js', 'Tailwind CSS', 'Framer Motion'];

const legs = ['l1', 'l2', 'l3'] as const;
// q6 (open to a full-time role) leads: recruiters arrive here from LinkedIn.
const faqs = ['q6', 'q1', 'q2', 'q3', 'q4', 'q5'] as const;

const pad = (n: number) => String(n).padStart(2, '0');

/* ---------------------------------------------------------------- About */
async function About() {
  const t = await getTranslations('lower.about');
  return (
    <section id="about" aria-labelledby="about-heading" className="mf-section mf-wipe tone-contrast">
      <LowerMotion className="sheet">
        {/* Heading across the full measure, the person beside the lead at ID-photo size */}
        <h2 id="about-heading" className="mf-h2 max-w-[16ch] text-[clamp(2.4rem,1.2rem+5vw,6rem)]">
          {t('heading')}
        </h2>

        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
          <figure data-rise className="w-28 shrink-0 sm:w-36">
            <Image
              data-speed="1.08"
              src="/profile/ryan-matheus-portrait.webp"
              alt={t('portraitAlt')}
              width={288}
              height={360}
              sizes="9rem"
              className="aspect-[4/5] w-full border border-[var(--rule-strong)] object-cover"
            />
            <figcaption className="mt-2 text-xs leading-snug text-[var(--ink-3)]">{t('portraitCaption')}</figcaption>
          </figure>
          <p className="u-lead max-w-[46rem] text-[clamp(1.15rem,1rem+0.6vw,1.45rem)]">{t('lead')}</p>
        </div>

        {/* The route: three legs side by side on desktop, a line joining them */}
        <ol className="mt-16 grid gap-px border border-[var(--rule-strong)] bg-[var(--rule-strong)] md:grid-cols-3">
          {legs.map((k, i) => (
            <li key={k} data-rise className="flex flex-col bg-[var(--sheet)] p-6 md:p-8">
              <span data-speed={String(1.04 + i * 0.04)} className="mf-display inline-block text-[clamp(2.5rem,1.5rem+3vw,4rem)] text-[var(--stamp-ink)]">{pad(i + 1)}</span>
              <h3 className="mt-6 text-xl font-bold tracking-tight text-[var(--ink)]">{t(`${k}.title`)}</h3>
              <p className="u-body mt-2">{t(`${k}.body`)}</p>
            </li>
          ))}
        </ol>

      </LowerMotion>

      {/* The stack as a running belt, full bleed. It speeds up and turns with
          the scroll. The first copy is the readable list; the second only
          closes the loop and is hidden from assistive tech. */}
      <div className="mt-16 border-y border-[var(--rule-strong)] py-6 md:py-8">
        <h3 className="sheet mf-code mb-4 text-[var(--ink-2)]">{t('stackHeading')}</h3>
        <Marquee items={stack} />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- Credentials */
async function Credentials() {
  const t = await getTranslations('lower.credentials');
  return (
    <section id="credentials" aria-labelledby="credentials-heading" className="mf-section mf-wipe mf-sheet">
      <LowerMotion className="sheet">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 id="credentials-heading" className="mf-h2">{t('heading')}</h2>
          </div>
          <p className="u-lead lg:col-span-4">{t('lead')}</p>
        </div>

        {/* The degree: one issued document, large */}
        <article data-rise className="mt-14 grid border border-[var(--rule-strong)] lg:grid-cols-12">
          <a
            href={diploma.pdf}
            target="_blank"
            rel="noreferrer noopener"
            className="relative block border-b border-[var(--rule-strong)] bg-[var(--field)] lg:col-span-5 lg:border-b-0 lg:border-r"
          >
            <Image
              src={diploma.image}
              alt={t('degreeAlt')}
              width={1414}
              height={1000}
              unoptimized
              className="aspect-[1.414/1] h-auto w-full object-cover object-top"
            />
            <Stamp label={t('registered')} sub={`Nº ${diploma.register}`} rotate={-8} strike="pending" className="absolute bottom-4 right-4 bg-[var(--sheet)]" />
          </a>
          <div className="p-5 sm:p-8 lg:col-span-7">
            <h3 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">{t('degreeTitle')}</h3>
            <p className="mt-2 font-medium text-[var(--stamp-ink)]">Universidade Anhanguera - Uniderp</p>
            <dl className="mt-6 border-t border-[var(--rule-strong)]">
              {[
                [t('fDegree'), t('vDegree')],
                [t('fConferred'), t('vConferred')],
                [t('fRegister'), `Nº ${diploma.register} / ${t('book')} ${diploma.book}`],
                [t('fValidator'), diploma.validator],
              ].map(([k, v]) => (
                <div key={k} className="mf-row grid-cols-1 gap-1 sm:grid-cols-[11rem_minmax(0,1fr)]">
                  <dt className="mf-code">{k}</dt>
                  <dd className="break-all font-mono text-sm text-[var(--ink)]">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={diploma.pdf} target="_blank" rel="noreferrer noopener" className="mf-ghost">
                {t('openDiploma')} <ArrowOut size={14} />
              </a>
              <a href={diploma.validatorUrl} target="_blank" rel="noreferrer noopener" className="mf-ghost">
                {t('validate')} <ArrowOut size={14} />
              </a>
            </div>
          </div>
        </article>

        {/* DIO certificates: a register of issued documents */}
        <h3 className="mf-code mt-16 text-[var(--ink-2)]">{t('certHeading')}</h3>
        <ul className="mt-4 border-t border-[var(--rule-strong)]">
          {certificates.map((c) => (
            <li key={c.id} data-rise>
              <a
                href={c.pdf}
                target="_blank"
                rel="noreferrer noopener"
                className="mf-row grid-cols-[5.5rem_minmax(0,1fr)] items-center sm:grid-cols-[8rem_minmax(0,1fr)_auto] md:grid-cols-[8rem_minmax(0,1fr)_9rem_7rem_auto]"
              >
                <Image src={c.image} alt="" width={320} height={200} unoptimized className="aspect-[16/10] w-full border border-[var(--rule)] object-cover" />
                <span>
                  <span className="block font-semibold leading-snug text-[var(--ink)]">{t(`certs.${c.id}`)}</span>
                  <span className="mf-code mt-1.5 block">DIO / {t('hours', { count: c.hours })}</span>
                </span>
                <span className="mf-code col-start-2 sm:col-start-auto md:block">{t('issued')} {c.date}</span>
                <span className="mf-code col-start-2 sm:col-start-auto hidden md:block">{c.code}</span>
                <span className="col-start-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--stamp-ink)] sm:col-start-auto">
                  PDF <ArrowOut size={13} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </LowerMotion>
    </section>
  );
}

/* --------------------------------------------------------------- Ledger */
async function Ledger() {
  const t = await getTranslations('lower.projects');
  const p = await getTranslations('projects');
  return (
    <section id="projects" aria-labelledby="projects-heading" className="mf-section mf-wipe tone-ink">
      <LowerMotion className="sheet">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 id="projects-heading" className="mf-h2">{t('heading')}</h2>
          </div>
          <p className="u-lead lg:col-span-4">{t('lead')}</p>
        </div>

        <div className="mt-14 hidden grid-cols-[3rem_minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_2rem] gap-4 border-b border-[var(--rule-strong)] pb-3 md:grid">
          <span className="mf-code">{t('colNo')}</span>
          <span className="mf-code">{t('colName')}</span>
          <span className="mf-code">{t('colType')}</span>
          <span className="mf-code">{t('colDest')}</span>
        </div>
        <ul className="mt-14 border-t border-[var(--rule-strong)] md:mt-0 md:border-t-0">
          {otherProjects.map((proj, i) => (
            <li key={proj.slug} data-rise className="group relative">
              <a
                href={proj.url}
                target="_blank"
                rel="noreferrer noopener"
                className="mf-row grid-cols-[2.5rem_minmax(0,1fr)] md:grid-cols-[3rem_minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_2rem] md:py-7"
              >
                <span className="mf-code">{pad(i + 1)}</span>
                <span className="text-xl font-bold tracking-tight text-[var(--ink)] md:text-2xl">{p(`${proj.slug}.name`)}</span>
                <span className="u-body col-start-2 md:col-start-auto">{p(`${proj.slug}.type`)}</span>
                <span className="col-start-2 break-all font-mono text-[0.8rem] text-[var(--ink-2)] md:col-start-auto">{proj.domain}</span>
                <span className="sr-only">{t('opens')}</span>
                <span aria-hidden className="hidden text-[var(--stamp-ink)] md:block md:justify-self-end">
                  <ArrowOut size={16} />
                </span>
              </a>
              <div
                aria-hidden
                className="pointer-events-none absolute right-12 top-1/2 z-10 hidden w-[22rem] -translate-y-1/2 border border-[var(--rule-strong)] bg-[var(--sheet)] opacity-0 transition-opacity duration-[var(--dur-micro)] group-hover:opacity-100 lg:block"
              >
                <Image src={proj.shot} alt="" width={1600} height={1000} sizes="22rem" className="h-auto w-full" />
              </div>
            </li>
          ))}
        </ul>
      </LowerMotion>
    </section>
  );
}

/* ------------------------------------------------------------------ FAQ */
async function Faq() {
  const t = await getTranslations('lower.faq');
  return (
    <section id="faq" aria-labelledby="faq-heading" className="mf-section mf-wipe tone-contrast">
      <LowerMotion className="sheet grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="faq-heading" className="mf-h2">{t('heading')}</h2>
        </div>
        <div className="border-t border-[var(--rule-strong)] lg:col-span-8">
          {faqs.map((k, i) => (
            <details key={k} data-rise className="group border-b border-[var(--rule)]">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-baseline gap-4 py-5 [&::-webkit-details-marker]:hidden">
                <span className="mf-code w-8 shrink-0">{pad(i + 1)}</span>
                <span className="flex-1 text-lg font-semibold text-[var(--ink)]">{t(`${k}.q`)}</span>
                <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="shrink-0 translate-y-0.5 text-[var(--stamp-ink)] transition-transform duration-[var(--dur-ui)] group-open:rotate-45"><path d="M8 2v12M2 8h12" /></svg>
              </summary>
              <p className="u-body pb-6 pl-12 pr-4">{t(`${k}.a`)}</p>
            </details>
          ))}
        </div>
      </LowerMotion>
    </section>
  );
}

/* -------------------------------------------------------------- Contact */
async function Contact() {
  const t = await getTranslations('lower.contact');
  const c = await getTranslations('contact');
  const m = await getTranslations('manifest');
  return (
    <section id="contact" aria-labelledby="contact-heading" className="mf-section mf-wipe tone-cobalt">
      <LowerMotion className="sheet">
        <div data-rise className="relative">
          <h2 id="contact-heading" className="mf-display text-[clamp(2.5rem,1rem+6vw,6.5rem)]">{t('heading')}</h2>
          <p className="u-lead mt-6 max-w-[40rem]">{t('lead')}</p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={whatsappHref(c('whatsappMessage'))} target="_blank" rel="noreferrer noopener" className="mf-dispatch">
              <WhatsApp size={18} />
              {t('whatsapp')}
            </a>
            <a href={whatsappHref(m('hireMessage'))} target="_blank" rel="noreferrer noopener" className="mf-ghost">
              {t('hire')}
              <ArrowRight size={14} />
            </a>
            <CopyEmail email={site.email} label={t('copy')} done={t('copied')} />
          </div>

          <dl className="mt-10 border-t border-[var(--rule-strong)]">
            <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
              <dt className="mf-code">WhatsApp</dt>
              <dd className="font-mono text-sm text-[var(--ink)]">{site.links.whatsappDisplay}</dd>
            </div>
            <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
              <dt className="mf-code">LinkedIn</dt>
              <dd><a href={site.links.linkedin} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-[var(--ink)] underline decoration-[var(--rule-strong)] hover:decoration-[var(--stamp)]">ryan-matheus <ArrowOut size={13} /></a></dd>
            </div>
            <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
              <dt className="mf-code">GitHub</dt>
              <dd><a href={site.links.github} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-[var(--ink)] underline decoration-[var(--rule-strong)] hover:decoration-[var(--stamp)]">Ryan-voltz <ArrowOut size={13} /></a></dd>
            </div>
            <div className="mf-row grid-cols-[7rem_minmax(0,1fr)]">
              <dt className="mf-code">{t('langLabel')}</dt>
              <dd className="text-sm text-[var(--ink-2)]">{t('langs')}</dd>
            </div>
          </dl>
        </div>
      </LowerMotion>
    </section>
  );
}

export default async function LowerSections() {
  return (
    <>
      <About />
      <Credentials />
      <Ledger />
      <Faq />
      <Contact />
    </>
  );
}
