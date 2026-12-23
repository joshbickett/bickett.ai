# Josh Bickett

The public site uses React to generate complete HTML at build time. The reading list, TODOs and domains page still use the interactive React bundle.

## Publish a blog post

Create a file in `public/blog` with a permanent filename such as `computer-use-notes.md`. Keep the existing filename when updating a post. Use lowercase letters, numbers, hyphens and underscores.

```md
---
title: "Notes on computer use"
date: "2026-12-21"
---

Your Markdown goes here.
```

The date is a calendar day. The next build generates the article at `/blog/computer-use-notes`, the blog archive, homepage links, sitemap and RSS feed. The homepage features the most recent post and lists the five newest. All Markdown in this directory is public when deployed, including future-dated entries. Keep drafts outside it.

## Add an experiment

Use an existing file in `experiments` as a template. Include a title, date, short description, source link, local image path and alt text. For a video, provide its URL, duration in seconds and first publication time in UTC, for example `uploadDate: "2023-11-27T14:17:09Z"`. Keep `date` as the calendar day shown on the page. Animated images only need the `animation` URL in place of the video fields.

Save the cover under `public/demos`. Use original media with appropriate rights and verify each recording plays. The site creates a page under `/demos` using the filename. The project history keeps its dedicated `/computer-use` address. The two most recent experiments appear on the homepage.

## Build and review

Use Node 24 and npm. Run `npm ci` then `npm test` to build and check the site, including a disposable publishing test. Run `npm run preview` after the build to generate a standalone `review.html` outside the deploy directory. Open that file locally. The review uses hash navigation and omits analytics. Video, animation and external images need a network connection.

For local development, `npm start` builds and serves the site. Rebuild after changes. The production build uses `npm run build` and the existing Heroku postbuild hook. The Procfile serves the build directory using clean URLs. Avoid an SPA fallback because missing posts must return a real 404.

The portraits come from the existing site. Experiment covers are frames from the recordings linked in each experiment. DM Sans and Newsreader are distributed with their font licenses.
