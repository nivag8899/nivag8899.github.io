import { readFileSync } from 'node:fs';
import { parse } from 'node-html-parser';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIST, ROOT } from './helpers';

interface Project {
  id: string;
  name: string;
  description: string[];
  tech?: string[];
  repo?: string;
}

const projects: Project[] = JSON.parse(
  readFileSync(path.join(ROOT, 'src/content/projects.json'), 'utf8'),
);

// Repositories that must never be linked from the site.
const FORBIDDEN_REPOS = ['CS186-RookieDBMS', 'final_proj'];
const REPO_URL = /^https:\/\/github\.com\/nivag8899\/[A-Za-z0-9._-]+$/;

describe('content: projects', () => {
  it('has projects', () => {
    expect(projects.length).toBeGreaterThan(0);
  });

  it('every link is a public repo under github.com/nivag8899', () => {
    for (const p of projects) {
      if (!p.repo) continue;
      expect(p.repo, `${p.id} repo URL shape`).toMatch(REPO_URL);
      const name = p.repo.split('/').pop()!;
      expect(FORBIDDEN_REPOS, `${p.id} links a forbidden repo`).not.toContain(name);
    }
  });

  it('each description is one or two sentences', () => {
    for (const p of projects) {
      expect(p.description.length, `${p.id} description length`).toBeGreaterThanOrEqual(1);
      expect(p.description.length, `${p.id} description length`).toBeLessThanOrEqual(2);
    }
  });

  it('the built page renders every project', () => {
    const html = readFileSync(path.join(DIST, 'index.html'), 'utf8');
    const rendered = parse(html).querySelectorAll('article.project').length;
    expect(rendered).toBe(projects.length);
    for (const p of projects) {
      expect(html, `missing project: ${p.name}`).toContain(p.name);
    }
  });
});
