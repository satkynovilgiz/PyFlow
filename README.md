# PyFlow

Learn Python by watching it run. Each lesson plays a short program one step at a time, then lets you edit and run it in the browser. There is no backend: Python runs in a Web Worker with Pyodide, and progress is saved in localStorage.

## Setup

You need Node.js 22 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:5173. `npm run build` type-checks the code and writes the site to `dist/`.

The first time you press Run, Pyodide is downloaded from jsDelivr, so that needs an internet connection. The host must serve `index.html` for unknown paths, because pages like `/lesson/list-comprehensions` are handled in the browser.

## Add a lesson

1. Create `src/lessons/<name>.ts` and export a `Lesson`. The types, with notes on each field, are in `src/lessons/types.ts`, and `list-comprehensions.ts` is a full example.
2. Write `steps`, one object per moment in the animation: the code `line` to highlight (starting at 1), the `rows` of boxes, and a `caption`. `expressions`, `vars`, `printed` and `markers` are optional.
3. Add the lesson to the list in `src/lessons/index.ts`. The home page and the `/lesson/<id>` page pick it up from there.

How steps animate:

- A box keeps its place while its `id` stays the same. A new `id` fades in.
- A new box with state `kept` flies out of the last expression when that expression is also `kept`.
- A box with `from` flies out of the box with that id instead.
- `heading` is the large expression at the top, and `columns` draws rows as pairs with a yellow frame around the active one.
- Expressions are drawn above the last row, so put the result row last.
- The panel reserves room for the largest step, so it does not change size while playing.

## Add an exercise or a note

Exercises are part of their lesson, in `exercises`. Each one needs an id that no other exercise uses, and its page is `/practice/<id>`. Both sides of a test are Python expressions that are compared with `==`. All the tests run in order against one run of the learner's code.

Notes are in `src/notes/`, one file per topic. Add new topics to the list in `src/notes/index.ts`. Cards are shown two to a page.

## Check your changes

```sh
npm run check         # runs every lesson, solution and note with real Python (3.9 or newer)
npm test              # unit tests
npx playwright install chromium webkit
npm run test:browser  # every page in desktop Chromium and iPhone WebKit
```

The browser tests build the site first. They need an internet connection, because Python is loaded from jsDelivr.

## Deploy

`vercel.json` and `public/_redirects` set up Vercel and Netlify, so links such as `/lesson/slicing` open directly. On another host, serve `dist/` and send unknown paths to `index.html`.
