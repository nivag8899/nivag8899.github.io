import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { distHtmlFiles } from './helpers';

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
  });
});
