# nivag8899.github.io

Personal homepage, served at <https://nivag8899.github.io>.

Built with [Astro](https://astro.build/) as static HTML and CSS, deployed to GitHub Pages by GitHub Actions.

## Commands

| Command | Action |
|---|---|
| `npm run dev` | Start the dev server at `localhost:4321` |
| `npm run build` | Build the static site to `dist/` |
| `npm run preview` | Preview the built site locally |
| `npm run check` | Type-check with `astro check` |
| `npm test` | Run the tests (needs a build first) |
| `npm run ci` | `astro check` + `astro build` + tests; what CI runs |

Requires Node `>=22.23.4`.

## Deployment

`.github/workflows/deploy.yml` builds and tests on every push. It deploys only when `main` changes. See [docs/decisions.md](docs/decisions.md) for the stack, the deployment setup and the one-time switch from branch publishing.

## Tests

- `tests/dist.test.ts` checks the built pages: `lang="en"`, a non-empty title, exactly one `<h1>`, and no third-party resources.
- `tests/privacy.test.ts` scans the build output and tracked source for phone numbers, unexpected email addresses, student-ID patterns and PDF references. An optional denylist of literal strings, kept outside the repository, adds more checks; its path comes from `SITE_DENYLIST` and the checks are skipped when the file is absent.

## Documentation

- [docs/requirements.md](docs/requirements.md)
- [docs/decisions.md](docs/decisions.md)
- [docs/pending.md](docs/pending.md)
