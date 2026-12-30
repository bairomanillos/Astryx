# Gallery website

A gallery of architectural renderings and animations with a page and a comment
section for each project. Built with React, Vite and the Astryx design system.

Requires Node.js 22.13 or later.

    npm install
    npm run dev

`npm run build` makes the production site in `dist/`.

## Adding a work

1. Put the picture in `public/works/`. For an animation, add an MP4 and a still.
   Keep each file under 25 MB.
2. Add an entry to `src/content/works.ts`. The gallery keeps that order.

The name, headline, About and Contact text are in `src/content/site.ts`.

## Look

Colours and type sizes are in `src/theme/viewportTheme.ts`. Run `npm run theme`
after changing it. `src/gallery.css` holds the page layout.

## Comments

`src/lib/comments.ts` sends comments to the site's own server. A build made with
`npm run build:preview` has no server and keeps them in the visitor's browser.

## Contact form

Messages from the contact form are saved in the site's database and listed at
`/#moderate`, with the comments. They are never shown to visitors, and no email
is sent when one arrives. A preview build does not send them.

## Going online with Cloudflare

`wrangler.jsonc` describes the site for Cloudflare Workers. `worker/index.ts` is
the server for comments and messages. Its database is created on the first
deploy, and its tables on the first visit.

New comments wait until you approve them at `/#moderate`. That page opens with
the password stored in Cloudflare as a secret named `MODERATION_KEY`. Without
that secret nobody can open it.

To try everything on your own computer, put `MODERATION_KEY=anything` in a file
called `.dev.vars` and run `npm start`.
