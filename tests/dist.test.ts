import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { distHtmlFiles } from './helpers';

const SITE_ORIGIN = 'https://nivag8899.github.io';

describe('dist: built pages', () => {
  const pages = distHtmlFiles();

  it('produced an index page', () => {
    expect(pages.map((p) => p.rel)).toContain('dist/index.html');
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

      it('loads no third-party resources', () => {
        const urls: string[] = [];
        for (const el of root.querySelectorAll('script[src], link[href], img[src], source[src]')) {
          const u = el.getAttribute('src') ?? el.getAttribute('href') ?? '';
          if (/^https?:\/\//i.test(u) && !u.startsWith(SITE_ORIGIN)) urls.push(u);
        }
        expect(urls, `third-party resources: ${urls.join(', ')}`).toEqual([]);
      });
    });
  }
});
