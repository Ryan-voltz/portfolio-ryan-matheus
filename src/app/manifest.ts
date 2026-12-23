import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}, ${site.headline}`,
    short_name: site.name,
    description:
      'Custom websites, online stores and business systems, with video and images produced with AI.',
    start_url: '/',
    display: 'standalone',
    background_color: '#eff1f2',
    theme_color: '#eff1f2',
    icons: [
      { src: '/icon', sizes: '64x64', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  };
}
