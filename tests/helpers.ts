import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(__dirname, '..');
export const DIST = path.join(ROOT, 'dist');

const TEXT_EXT = new Set([
  '.html', '.css', '.js', '.mjs', '.cjs', '.json', '.xml', '.txt', '.svg', '.webmanifest',
]);

// Binary assets are never read as text (reading them as UTF-8 would be garbage
// and could both miss real data and raise false positives).
const BINARY_EXT = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.gif', '.ico', '.bmp', '.pdf',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
]);

export interface ScanFile {
  /** Path relative to the repository root, using forward slashes. */
  rel: string;
  content: string;
}

function walk(dir: string, acc: string[]): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

/** Built HTML pages in dist/. Throws if the site has not been built yet. */
export function distHtmlFiles(): ScanFile[] {
  if (!existsSync(DIST)) {
    throw new Error('dist/ not found. Run `astro build` before the tests (the `ci` script does this).');
  }
  return walk(DIST, [])
    .filter((f) => f.endsWith('.html'))
    .map((f) => ({ rel: path.relative(ROOT, f).split(path.sep).join('/'), content: readFileSync(f, 'utf8') }));
}

/**
 * Everything the privacy scan must stay clean: every built text file in dist/
 * (the published output), plus every git-tracked source file except:
 *   - package-lock.json, whose integrity hashes contain long digit runs that
 *     would trip the phone pattern;
 *   - the tests/ directory, which defines the patterns and example strings the
 *     scanner looks for and would otherwise match itself.
 * dist/ is scanned in full, so the actual site output has no such exemption.
 */
export function privacyScanFiles(): ScanFile[] {
  const files: ScanFile[] = [];

  if (existsSync(DIST)) {
    for (const f of walk(DIST, [])) {
      if (TEXT_EXT.has(path.extname(f))) {
        files.push({ rel: path.relative(ROOT, f).split(path.sep).join('/'), content: readFileSync(f, 'utf8') });
      }
    }
  }

  const tracked = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((rel) => rel !== 'package-lock.json' && !rel.startsWith('tests/'))
    .filter((rel) => !BINARY_EXT.has(path.extname(rel).toLowerCase()));
  for (const rel of tracked) {
    const full = path.join(ROOT, rel);
    if (existsSync(full) && statSync(full).isFile()) {
      files.push({ rel, content: readFileSync(full, 'utf8') });
    }
  }
  return files;
}

/** Literal strings that must never appear, from a file outside the repository. */
export function loadDenylist(): { path: string; entries: string[] } | null {
  const p = process.env.SITE_DENYLIST
    ? path.resolve(ROOT, process.env.SITE_DENYLIST)
    : path.resolve(ROOT, '..', 'nivag8899-site-notes', 'denylist.txt');
  if (!existsSync(p)) return null;
  const entries = readFileSync(p, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  return { path: p, entries };
}
