# Requirements

Confirmed requirements for the rebuilt site. Open questions are in [pending.md](pending.md). Design choices and the reasons for them are in [decisions.md](decisions.md).

## What the site is

An English personal homepage at <https://nivag8899.github.io>. A visitor should be able to tell, in about 30 seconds, who Xi Gao is, what he works on, and what he has built.

## Content

| Section | Content |
|---|---|
| Header | Name, a one-line description, email address, GitHub profile link |
| About | Two or three sentences |
| Experience | Xiaomi Automobile (full-time) and Xiaomi Corporation (internship): company, title, dates, location, and a summary of one or two sentences |
| Education | Huazhong University of Science and Technology and UC Berkeley: institution, program, dates, location |
| Projects | A database course project, without a link; five HUST course projects and `portage`, each linked to its GitHub repository |
| Photography | A selection on the home page and a full gallery at `/photography`, grouped by place |
| Footer | Copyright line and camera credit |

Content rules:

- Every fact on the site comes from a source document: the resume, a project repository, or the official transcript. The site may shorten or summarise a source. It does not change numbers or add claims.
- Work summaries contain no metrics and no internal system names.
- Project links point only to public repositories under `github.com/nivag8899`.
- Not on the site: CV download, phone number, photo, grades.
- Some content rules refer to private material. They are kept in notes outside this repository.

## Technical

- Static HTML and CSS, plus a small same-origin script for the photo lightbox. No analytics and no third-party fonts, scripts, styles or images.
- GitHub Actions builds and tests every push. The live site changes only when `main` changes.
- Readable at 390 px and 1280 px viewport widths. Semantic HTML, visible keyboard focus, and no serious or critical issues in an axe accessibility scan.
- Every commit uses the `nivag8899` GitHub identity.
