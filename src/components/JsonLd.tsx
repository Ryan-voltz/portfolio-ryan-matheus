import { site } from '@/content/site';
import { localeTags, locales, type Locale } from '@/i18n/routing';
import { absolute } from '@/lib/seo';

/**
 * Structured data, built only from facts already on the page.
 *
 * Nothing here is a claim the visible site does not make: the same name, role,
 * channels, languages and technologies, in the vocabulary a search engine and
 * an AI assistant can read. No ratings, no counts, no employer or client
 * relationships beyond the ones Ryan states himself.
 */

const escape = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

function person(locale: Locale, role: string = site.headline) {
  return {
    '@type': 'Person',
    '@id': `${site.url}/#ryan`,
    name: site.name,
    url: absolute(locale),
    email: `mailto:${site.email}`,
    image: `${site.url}/profile/ryan-matheus-portrait.webp`,
    jobTitle: role,
    sameAs: [site.links.linkedin, site.links.github],
    worksFor: {
      '@type': 'Organization',
      name: 'Voltz Agency',
    },
    knowsLanguage: locales.map((l) => localeTags[l]),
    knowsAbout: [
      'Full stack web development',
      'Website and landing page development',
      'E-commerce development',
      'Custom CRM development',
      'ERP development',
      'AI video and image production',
      'React',
      'Vite',
      'Supabase',
      'Next.js',
      'TypeScript',
      'SQL',
      'PHP',
      'Laravel',
      'Firebird',
    ],
  };
}

export function HomeJsonLd({
  locale,
  title,
  role,
  description,
  projects,
  services,
  faqs,
}: {
  locale: Locale;
  title: string;
  role: string;
  description: string;
  projects: { name: string; type: string; href: string; shot: string }[];
  services: { name: string; description: string }[];
  faqs: { q: string; a: string }[];
}) {
  const url = absolute(locale);
  const inLanguage = localeTags[locale];
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      person(locale, role),
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        url,
        name: site.name,
        description,
        inLanguage,
        publisher: { '@id': `${site.url}/#ryan` },
      },
      {
        '@type': 'ProfilePage',
        url,
        name: title,
        description,
        inLanguage,
        mainEntity: { '@id': `${site.url}/#ryan` },
        isPartOf: { '@id': `${site.url}/#website` },
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${site.url}/#service`,
        name: `${site.name}, ${role}`,
        url,
        description,
        image: `${site.url}/profile/ryan-matheus-portrait.webp`,
        telephone: `+${site.links.whatsapp}`,
        email: `mailto:${site.email}`,
        founder: { '@id': `${site.url}/#ryan` },
        areaServed: { '@type': 'Country', name: 'Brazil' },
        makesOffer: services.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.name, description: s.description },
        })),
      },
      {
        '@type': 'ItemList',
        itemListElement: projects.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'CreativeWork',
            name: p.name,
            description: p.type,
            url: p.href,
            image: `${site.url}${p.shot}`,
            creator: { '@id': `${site.url}/#ryan` },
          },
        })),
      },
      {
        '@type': 'FAQPage',
        inLanguage,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: escape(data) }}
    />
  );
}

export function CaseJsonLd({
  locale,
  name,
  description,
  path,
  liveUrl,
  homeLabel,
}: {
  locale: Locale;
  name: string;
  description: string;
  path: string;
  liveUrl: string;
  homeLabel: string;
}) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      person(locale),
      {
        '@type': 'CreativeWork',
        name,
        description,
        url: absolute(locale, path),
        inLanguage: localeTags[locale],
        author: { '@id': `${site.url}/#ryan` },
        creator: { '@id': `${site.url}/#ryan` },
        about: { '@type': 'WebSite', name, url: liveUrl },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: homeLabel,
            item: absolute(locale),
          },
          { '@type': 'ListItem', position: 2, name },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: escape(data) }}
    />
  );
}
