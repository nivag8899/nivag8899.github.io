# Decisions

## D1. Astro 7 with static output

The site is an Astro 7 project that builds to plain HTML and CSS. Content lives in JSON files under `src/content/` and is validated against Zod schemas at build time. A missing or misspelt field fails the build instead of producing a broken page.

Alternatives considered:

- **Plain HTML with no build step.** Simplest, and the Pages setting would stay as it is. There would be no schema check and no step that runs tests before publishing.
- **A Jekyll theme such as al-folio.** Quick to fill in, but harder to customise and upgrade. The system Ruby on the development machine (2.6) is too old to preview it locally.

## D2. Deployment through GitHub Actions

`.github/workflows/deploy.yml` follows Astro's official GitHub Pages workflow (`withastro/action`, `actions/deploy-pages`) and runs on every push. The build job runs `npm run ci`, which type-checks, builds and tests the site. The deploy job runs only for `refs/heads/main`, so pushing any other branch never changes the live site.

## D3. One-time switch from branch publishing

Until the switch, Pages publishes the raw files on `main` (source: branch `main`, folder `/`). If the Astro sources reached `main` before the source setting changed, Pages would publish unbuilt source files. The switch therefore runs in this order:

1. Confirm that the latest CI run on `rebuild` passed. Confirm that every commit in `origin/main..rebuild` uses the `nivag8899` identity.
2. Set the Pages source to GitHub Actions: `gh api -X PUT repos/nivag8899/nivag8899.github.io/pages -f build_type=workflow`.
3. Right after that, merge `rebuild` into `main` with `--no-ff`, push, and follow the run with `gh run watch`.
4. Check the live site: the home page returns HTTP 200 and shows the expected headings, the live HTML passes the privacy scan, and an unknown path shows the 404 page.

Rollback: set the source back to branch publishing (`build_type=legacy`, branch `main`, path `/`) and run `git revert -m 1 <merge commit>`. The previous site is preserved at tag `legacy-site-2026-08`.

## D4. Content model

There are four collections, each loaded from one JSON file with Astro's `file()` loader: `profile`, `experience`, `education` and `projects`. Page components only render data. They contain no facts of their own.

## D5. Privacy checks

`tests/privacy.test.ts` scans the build output and every tracked source file for:

- phone numbers;
- email addresses other than the public contact address;
- student-ID patterns;
- PDF files, links to PDFs, and `tel:` links.

The whole of `dist/`, the published output, is scanned. Among tracked source files two are excluded: `package-lock.json`, whose integrity hashes contain long digit runs that would trip the phone pattern, and the `tests/` directory, which defines the patterns and example strings the scanner looks for and would otherwise match itself.

A local denylist of literal strings adds checks for private details. Its path comes from the `SITE_DENYLIST` environment variable. The default is `../nivag8899-site-notes/denylist.txt`, which is outside the repository. When the file is absent, as on CI, these checks are skipped with a notice.

## D6. No third-party requests

Fonts (Inter, Instrument Serif) are self-hosted through Fontsource packages and bundled at build time. There is no analytics. The site loads no external scripts, styles, fonts or images. A test fails if the build output loads a resource from another origin. Ordinary links to other sites are allowed.

The only client-side JavaScript is a small, same-origin lightbox for photos. Without JavaScript, every photo is a plain link to its large version.

## D7. Design

English only. A dark, editorial look that lets the photographs stand out: a serif display face for headings, a sans-serif for text, a full-bleed photo behind the introduction, cards for projects, and masonry galleries. Layouts are mobile first. Scroll-in animations use CSS scroll-driven animations where supported and are disabled under `prefers-reduced-motion`.

## D9. Photographs

Photos live in `src/assets/photos`. Before they are committed, each one is rotated upright, capped at 2400 px on the long edge, and stripped of all metadata, including GPS. Astro's image service then generates AVIF, WebP and JPEG variants without metadata. The album list and captions are in `src/data/photos.ts`. Photos that show identifiable people are left out.

## D8. Commit identity

All commits use the `nivag8899` GitHub identity. The repository sets `user.name` and `user.email` in its local config. On the development machine, a global `includeIf "hasconfig:remote.*.url:..."` rule applies the same identity to every repository with a github.com remote. A repository without a remote falls back to the global default. Before pushing, check the authors and committers with `git log --format='%an <%ae> | %cn <%ce>' origin/main..HEAD`.
