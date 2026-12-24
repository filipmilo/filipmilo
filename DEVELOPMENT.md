# Development

filipmilo.dev is built using [Astro](https://astro.build).

## Running locally

```sh
npm install
npm run dev
npm run build
```

## Content

- `src/content/posts` holds one Markdown file per blog post, served at `/<filename>/`
- `src/content/projects` holds one Markdown file per project, sorted by `order`, each with an optional 9x9 pixel `glyph`
- `src/data/now.ts` holds the Now section and its last updated date
- `public/cv.pdf` is the PDF export of the CV Google Doc

Pushing to `main` builds the site and publishes it to the `gh-pages` branch.
