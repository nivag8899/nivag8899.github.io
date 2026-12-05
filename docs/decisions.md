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

Fonts (Inter, Instrument Serif) are self-hosted through Fontsource packages and bundled at build time. The Chinese name uses a two-character subset of Noto Serif SC (OFL), kept in `src/fonts/`. There is no analytics. The site loads no external scripts, styles, fonts or images. A test fails if the build output loads a resource from another origin. Ordinary links to other sites are allowed.

Client-side JavaScript is small, same-origin and optional: the photo lightbox and contact-sheet toggle, four interactive project demos (Portage session transfer, Olympus E-M1 III firmware container analysis, B+ tree lookups, a 5-stage pipeline), filmstrip step controls, one-click email copy, a ⌘K command menu, and a live Beijing clock in the hero. Without JavaScript the page still reads fully: photos are plain links, and the demo controls stay hidden.

## D7. Design

English only, apart from the Chinese name 高僖 next to the English one in the hero. Labels (hero, top bar, page titles, footer) show the name surname first as "Gao, Xi"; sentences, alt text and structured data keep "Xi Gao". The look comes from the photographs: a midnight-blue base, ice-cyan for interaction and a little sodium-amber for highlights. Headings use a serif display face, text a sans-serif, and dates, numbers and labels a monospace face. Structure is drawn with hairlines rather than heavy cards. The hero is framed like a camera viewfinder. Projects live on their own `/projects` page so the home page stays short (about, work, education, photographs); there, four flagship projects get hands-on demos and four course projects sit in a compact grid. The photo gallery uses justified rows so nothing is cropped or left with gaps. Motion is short and is disabled under `prefers-reduced-motion`.

## D8. Commit identity

All commits use the `nivag8899` GitHub identity. The repository sets `user.name` and `user.email` in its local config. On the development machine, a global `includeIf "hasconfig:remote.*.url:..."` rule applies the same identity to every repository with a github.com remote. A repository without a remote falls back to the global default. Before pushing, check the authors and committers with `git log --format='%an <%ae> | %cn <%ce>' origin/main..HEAD`.
