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
2. Add an entry to `src/content/works.ts`. The first piece leads the home page.

The name, headline and About text are in `src/content/site.ts`.

## Look

Colours and type sizes are in `src/theme/viewportTheme.ts`. Run `npm run theme`
after changing it. `src/gallery.css` holds the page layout.

## Comments

`src/lib/comments.ts` keeps comments in the visitor's own browser. To share them
between visitors, write a `CommentStore` that talks to a server and export it as
`commentStore`.
