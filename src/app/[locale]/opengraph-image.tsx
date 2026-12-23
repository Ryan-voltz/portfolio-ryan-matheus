import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from '@/i18n/routing';
import { site } from '@/content/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = `${site.name}, ${site.headline}`;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Google serves a TTF when no browser UA is sent, which is what satori reads. */
async function loadArchivo(weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Archivo:wght@${weight}`).then((r) => r.text());
    const url = css.match(/src:\s*url\((https:[^)]+)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

const shot = async (slug: string) => {
  const file = await readFile(path.join(process.cwd(), 'public', 'shots', `${slug}.webp`));
  const jpg = await sharp(file).resize({ width: 900 }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${jpg.toString('base64')}`;
};

/** The link preview is the hero: name, role and the deck of live sites. */
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const [t, m] = await Promise.all([getTranslations({ locale: l, namespace: 'meta' }), getTranslations({ locale: l, namespace: 'manifest' })]);
  const [bold, regular, ...shots] = await Promise.all([
    loadArchivo(800),
    loadArchivo(500),
    shot('xtreme-suplementos'),
    shot('dellas-bolsas'),
    shot('volare'),
  ] as const);

  const fonts = [
    ...(bold ? [{ name: 'Archivo', data: bold, weight: 800 as const, style: 'normal' as const }] : []),
    ...(regular ? [{ name: 'Archivo', data: regular, weight: 500 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0a1120', color: '#f8fafc', fontFamily: fonts.length ? 'Archivo' : 'sans-serif' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 560, paddingLeft: 64 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 104, fontWeight: 800, letterSpacing: -5, lineHeight: 0.95 }}>
            <span>Ryan</span>
            <span>Matheus</span>
          </div>
          <div style={{ display: 'flex', marginTop: 30, fontSize: 38, fontWeight: 800, letterSpacing: -1 }}>{t('role')}</div>
          <div style={{ display: 'flex', marginTop: 34, alignSelf: 'flex-start', background: '#2563eb', padding: '14px 24px', fontSize: 26, fontWeight: 500 }}>
            {m('facts.live')}
          </div>
        </div>
        <div style={{ display: 'flex', position: 'relative', flex: 1 }}>
          {[2, 1, 0].map((d) => (
            <img key={d} alt="" src={shots[d]} width={600} height={375} style={{ position: 'absolute', left: 40 + d * 60, top: 160 - d * 56, border: '2px solid #334155' }} />
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
