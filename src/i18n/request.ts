import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

type Dict = Record<string, unknown>;

/**
 * Copy is split by owner so several people (or agents) can edit it without
 * touching the same file:
 *
 *   messages/<locale>.json            shared copy (nav, meta, work, projects…)
 *   messages/<locale>/manifest.json   hero + featured-case manifest
 *   messages/<locale>/lower.json      about, credentials, ledger, FAQ, contact
 *   messages/<locale>/case.json       the case pages
 *
 * Each extra file adds its own top-level namespaces; nothing is overwritten.
 */
const EXTRA = ['manifest', 'lower', 'case'] as const;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  const base = (await import(`../../messages/${locale}.json`)).default as Dict;
  const parts = await Promise.all(
    EXTRA.map((name) =>
      import(`../../messages/${locale}/${name}.json`)
        .then((m) => m.default as Dict)
        .catch(() => ({}) as Dict),
    ),
  );

  return {
    locale,
    messages: Object.assign({}, base, ...parts) as Dict,
  };
});
