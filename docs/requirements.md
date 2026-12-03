# Requirements

Confirmed requirements for the rebuilt site. Open questions are in [pending.md](pending.md). Design choices and the reasons for them are in [decisions.md](decisions.md).

## What the site is

An English personal homepage at <https://nivag8899.github.io>. A visitor should be able to tell, in about 30 seconds, who Xi Gao is, what he works on, and what he has built.

## Content

| Section | Content |
|---|---|
| Header | Name, a one-line description, email address, GitHub profile link |
| About | Two or three sentences and a portrait |
| Experience | Xiaomi Automobile (full-time) and Xiaomi Corporation (internship): company, title, dates, location, and a summary of one or two sentences. Each company name links to an English website: Xiaomi Auto for the full-time role, Xiaomi Group for the internship |
| Education | Huazhong University of Science and Technology (Exemplary Engineer Education), UC Berkeley, a gap year with a one-line note, and The High School Affiliated to Renmin University of China: institution, program, dates, location. Each institution links to its English website |
| Projects | On a separate `/projects` page, not on the home page: a database course project, without a link; five HUST course projects and `portage`, each linked to its GitHub repository. Three of them have interactive demos. The page presents them as coursework plus one side project; only the database project is also on the résumé |
| Photography | A selection on the home page and a full gallery at `/photography`, grouped by place |
| Footer | Copyright line and camera credit |

Content rules:

- Every fact on the site comes from a source document: the resume, a project repository, or the official transcript. The site may shorten or summarise a source. It does not change numbers or add claims.
- Work summaries contain no metrics and no internal system names.
- Project links point only to public repositories under `github.com/nivag8899`.
- Not on the site: CV download, phone number, grades.
- Some content rules refer to private material. They are kept in notes outside this repository.

## Technical

- Static HTML and CSS, plus a small same-origin script for the photo lightbox. No analytics and no third-party fonts, scripts, styles or images.
- GitHub Actions builds and tests every push. The live site changes only when `main` changes.
- Readable at 390 px and 1280 px viewport widths. Semantic HTML, visible keyboard focus, and no serious or critical issues in an axe accessibility scan.
- Every commit uses the `nivag8899` GitHub identity.
