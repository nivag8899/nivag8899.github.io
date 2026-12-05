import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { DIST, distHtmlFiles } from './helpers';

const SITE = 'https://nivag8899.github.io';

describe('dist: built pages', () => {
  const pages = distHtmlFiles();

  it('produced an index page', () => {
    expect(pages.map((p) => p.rel)).toContain('dist/index.html');
  });

  it('produced a 404 page', () => {
    expect(pages.map((p) => p.rel)).toContain('dist/404.html');
  });

  for (const page of pages) {
    describe(page.rel, () => {
      const root = parse(page.content);

      it('declares lang="en"', () => {
        expect(root.querySelector('html')?.getAttribute('lang')).toBe('en');
      });

      it('has a non-empty <title>', () => {
        expect((root.querySelector('title')?.text ?? '').trim().length).toBeGreaterThan(0);
      });

      it('has exactly one <h1>', () => {
        expect(root.querySelectorAll('h1').length).toBe(1);
      });

      it('has a meta description', () => {
        const desc = root.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
        expect(desc.trim().length).toBeGreaterThan(0);
      });

      it('has a canonical link on this origin', () => {
        const href = root.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
        expect(href.startsWith(SITE)).toBe(true);
      });

      it('references a same-origin SVG favicon', () => {
        const href = root.querySelector('link[rel="icon"]')?.getAttribute('href') ?? '';
        expect(href).toBe('/favicon.svg');
      });

      it('loads no third-party resources', () => {
        const urls: string[] = [];
        for (const el of root.querySelectorAll('script[src], link[href], img[src], source[src]')) {
          const u = el.getAttribute('src') ?? el.getAttribute('href') ?? '';
          if (/^https?:\/\//i.test(u) && !u.startsWith(SITE)) urls.push(u);
        }
        expect(urls, `third-party resources: ${urls.join(', ')}`).toEqual([]);
      });
    });
  }

  describe('dist/index.html Open Graph', () => {
    const index = pages.find((p) => p.rel === 'dist/index.html')!;
    const root = parse(index.content);
    const og = (p: string) =>
      root.querySelector(`meta[property="og:${p}"]`)?.getAttribute('content') ?? '';

    it('has og:title, og:type and og:url', () => {
      expect(og('title').length).toBeGreaterThan(0);
      expect(og('type')).toBe('website');
      expect(og('url').startsWith(SITE)).toBe(true);
    });
    it('has a same-origin 1200×630 preview image and a large-image card', () => {
      const url = og('image');
      expect(url.startsWith(`${SITE}/`), url).toBe(true);
      const file = path.join(process.cwd(), 'dist', new URL(url).pathname);
      const [w, h] = jpegSize(readFileSync(file));
      expect([w, h]).toEqual([1200, 630]);
      expect(og('image:width')).toBe('1200');
      expect(og('image:height')).toBe('630');
      expect(og('image:alt').length).toBeGreaterThan(0);
      expect(root.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe('summary_large_image');
    });
    it('shows the surname-first name with the Chinese name in the hero', () => {
      const h1 = root.querySelector('h1');
      expect(h1?.text.replace(/\s+/g, ' ').trim()).toBe('Gao, Xi 高僖');
      expect(h1?.querySelector('span[lang="zh-Hans"]')?.text).toBe('高僖');
      expect(root.querySelector('title')?.text).toBe('Gao, Xi');
    });
    it('includes valid Person JSON-LD structured data', () => {
      const ld = root.querySelector('script[type="application/ld+json"]')?.text ?? '';
      const parsed = JSON.parse(ld);
      expect(parsed['@type']).toBe('Person');
      expect(parsed.name).toBe('Xi Gao');
      expect(parsed.alternateName).toEqual(['高僖']);
      expect(parsed.url).toBe(SITE);
    });
  });

  describe('dist: sitemap and robots', () => {
    it('produced robots.txt and sitemap.xml', () => {
      expect(existsSync(path.join(DIST, 'robots.txt'))).toBe(true);
      const sitemap = readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
      expect(sitemap).toContain(`${SITE}/projects`);
      expect(sitemap).toContain(`${SITE}/photography`);
    });
  });
});

/** Width and height from a JPEG's start-of-frame segment. */
function jpegSize(buf: Buffer): [number, number] {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    }
    i += 2 + len;
  }
  throw new Error('no SOF marker');
}
