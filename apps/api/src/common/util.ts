import { BadRequestException } from '@nestjs/common';
import sanitizeHtml from 'sanitize-html';

export const LOCALES = ['en', 'fr', 'pt'] as const;
export type LocaleCode = (typeof LOCALES)[number];

export function parseLocale(v?: string, fallback: LocaleCode | undefined = 'en'): LocaleCode | undefined {
  if (!v) return fallback;
  if (!(LOCALES as readonly string[]).includes(v)) throw new BadRequestException(`locale must be one of ${LOCALES.join(', ')}`);
  return v as LocaleCode;
}

export function slugify(s: string): string {
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
}

const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'figure', 'figcaption', 'iframe', 'h1', 'h2', 'span', 'u', 'video', 'source']),
  allowedAttributes: {
    '*': ['class', 'style', 'id'],
    a: ['href', 'name', 'target', 'rel'],
    img: ['src', 'srcset', 'alt', 'width', 'height', 'loading'],
    iframe: ['src', 'width', 'height', 'allowfullscreen', 'frameborder', 'title'],
    video: ['src', 'controls', 'poster', 'width', 'height'],
    source: ['src', 'type'],
    td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan'],
  },
  allowedStyles: { '*': { 'text-align': [/^(left|right|center|justify)$/], 'font-weight': [/.*/], 'font-style': [/.*/], 'text-decoration': [/.*/] } },
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
};
export const cleanHtml = (h: string) => sanitizeHtml(h, SANITIZE);

const decodeEntities = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&');

/** Plain-text fields: strip any markup but do NOT html-escape (clients render these as text, so "&" must stay "&"). */
export const cleanText = (t: string) => decodeEntities(sanitizeHtml(t, { allowedTags: [], allowedAttributes: {} })).trim();

const RICH_FIELDS = ['body'];
const TEXT_FIELDS = ['excerpt', 'description', 'summary', 'highlights'];

/** Sanitize rich-text fields (HTML) and plain-text fields on write. */
export function sanitizeData(data: Record<string, any>) {
  for (const k of RICH_FIELDS) {
    const v = data[k];
    if (typeof v === 'string') data[k] = cleanHtml(v);
    else if (v && typeof v === 'object' && v.format === 'html' && typeof v.content === 'string') data[k] = { ...v, content: cleanHtml(v.content) };
  }
  for (const k of TEXT_FIELDS) if (typeof data[k] === 'string') data[k] = cleanText(data[k]);
  return data;
}
