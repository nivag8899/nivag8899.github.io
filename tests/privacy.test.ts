import { describe, expect, it } from 'vitest';
import { loadDenylist, privacyScanFiles, type ScanFile } from './helpers';

// The only contact address the site is allowed to show.
const ALLOWED_EMAILS = new Set(['isgavin.gao@gmail.com']);

const GENERAL: { name: string; rx: RegExp }[] = [
  // Mainland mobile number, with or without +86 and with space/dash groupings.
  { name: 'phone number', rx: /(?<![\d+])(?:\+?86[\s-]?)?1[3-9]\d(?:[\s-]?\d{4}){2}(?!\d)/ },
  // HUST student-ID shape.
  { name: 'student id', rx: /(?<![A-Za-z0-9])U20\d{7}(?!\d)/i },
  // Links to or embeds of PDF files.
  { name: 'pdf reference', rx: /\.pdf(?![A-Za-z0-9])/i },
  // tel: links.
  { name: 'tel link', rx: /href\s*=\s*["']?\s*tel:/i },
];

const EMAIL_RX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

/** Build a denylist matcher with word-ish boundaries that tolerate collapsed whitespace. */
function denyRegex(entry: string): RegExp {
  const e = entry.replace(/\s+/g, ' ');
  const body = e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
  let pre = '';
  let post = '';
  if (/^[A-Za-z0-9]/.test(e)) pre += '(?<![A-Za-z0-9])';
  if (/[A-Za-z0-9]$/.test(e)) post += '(?![A-Za-z0-9])';
  if (/^\d/.test(e)) pre += '(?<!\\d[.,])'; // don't fire inside a larger number
  if (/\d$/.test(e)) post += '(?![.,]\\d)';
  return new RegExp(pre + body + post, 'i');
}

/** Visible text of an HTML page: drop style/script blocks and tags. */
function visibleText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}

function findEmails(content: string): string[] {
  return (content.match(EMAIL_RX) ?? []).filter((m) => !ALLOWED_EMAILS.has(m.toLowerCase()));
}

describe('privacy: general rules', () => {
  const files = privacyScanFiles();

  it('has files to scan', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  for (const { name, rx } of GENERAL) {
    it(`no ${name}`, () => {
      const hits = files
        .filter((f) => new RegExp(rx.source, rx.flags).test(f.content))
        .map((f) => f.rel);
      expect(hits, `${name} found in: ${hits.join(', ')}`).toEqual([]);
    });
  }

  it('no email other than the public contact address', () => {
    const hits: string[] = [];
    for (const f of files) for (const e of findEmails(f.content)) hits.push(`${e} (${f.rel})`);
    expect(hits, `unexpected emails: ${hits.join(', ')}`).toEqual([]);
  });
});

describe('privacy: denylist', () => {
  const deny = loadDenylist();
  const files: ScanFile[] = privacyScanFiles();

  it.runIf(deny)(`matches nothing (${deny?.entries.length ?? 0} entries from ${deny?.path ?? 'n/a'})`, () => {
    const hits: string[] = [];
    for (const entry of deny!.entries) {
      const rx = denyRegex(entry);
      // Numeric entries (metrics such as "35%") collide with ordinary CSS values,
      // so they are checked only where prose lives: the visible text of built
      // pages, content JSON and Markdown. Letter entries are checked everywhere.
      const numeric = /^[\d~]/.test(entry);
      for (const f of files) {
        let text = f.content;
        if (numeric) {
          if (f.rel.endsWith('.html')) text = visibleText(f.content);
          else if (!/\.(json|md)$/.test(f.rel)) continue;
        }
        if (rx.test(text)) hits.push(`"${entry}" in ${f.rel}`);
      }
    }
    expect(hits, `denylisted strings found:\n${hits.join('\n')}`).toEqual([]);
  });

  it.skipIf(deny)('denylist file is absent, denylist checks skipped', () => {
    expect(deny).toBeNull();
  });
});

describe('privacy: matcher self-test', () => {
  // Values are assembled at runtime so this file contains no real secrets.
  const phone = `+86 1${'85'} 1847 2108`;
  const sid = `U20${'2115285'}`;

  it('flags a phone number', () => {
    expect(GENERAL[0].rx.test(phone)).toBe(true);
  });
  it('flags a student id', () => {
    expect(GENERAL[1].rx.test(sid)).toBe(true);
  });
  it('ignores percentages that merely contain two digits', () => {
    expect(GENERAL[0].rx.test('improved by 4.35% and 6.82%')).toBe(false);
  });
  it('denylist respects numeric boundaries', () => {
    expect(denyRegex('35%').test('latency cut by 35%')).toBe(true);
    expect(denyRegex('35%').test('improved by 4.35%')).toBe(false);
  });
  it('denylist respects word boundaries', () => {
    expect(denyRegex('iccc').test('an iccc service')).toBe(true);
    expect(denyRegex('iccc').test('icccx service')).toBe(false);
  });
});
