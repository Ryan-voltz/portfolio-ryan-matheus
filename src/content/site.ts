/**
 * Brand constants. Every fact here was supplied by Ryan; nothing is inferred.
 * Change a value once and it updates the header, the title block, the contact
 * block, the metadata and the sitemap.
 */

export const site = {
  name: 'Ryan Matheus',
  /** Role in English, for metadata that has no language. The visible, translated role is `meta.role`. */
  headline: 'Full Stack Developer',
  email: 'ryan.voltzagency@gmail.com',
  /**
   * The address search engines are told is the official one. It must be a
   * domain that opens: after registering ryanmatheus.com.br, change both.
   */
  domain: 'portfolio-ryan-matheus.vercel.app',
  url: 'https://portfolio-ryan-matheus.vercel.app',

  /** Drawing metadata rendered in the cartouche and the title block. */
  drawingNumber: 'RM-2026',
  revision: '2026.09',
  sheetCount: 4,

  links: {
    linkedin: 'https://www.linkedin.com/in/ryan-matheus-7955b2231/',
    github: 'https://github.com/Ryan-voltz',
    /** E.164 without the +, for wa.me. */
    whatsapp: '5571992506752',
    whatsappDisplay: '+55 71 99250-6752',
  },
} as const;

export const whatsappHref = (message: string) =>
  `https://wa.me/${site.links.whatsapp}?text=${encodeURIComponent(message)}`;
