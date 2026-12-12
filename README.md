# PyFlow

PyFlow (formerly Python in Plain Sight) is a personal Python study website built with Next.js App Router and TypeScript. The English and Russian lessons, reference notes, and guided projects are bundled with the site.

## What is inside

- **Watch it run** (`#watch/<id>`, and inside the matching lessons): 11 animated walkthroughs with play, speed, scrubber and arrow-key controls.
- **Step through** next to Run in every editor: traces your own code line by line, up to 800 steps. It is off for programs that import NumPy, pandas or SQLite.
- **Practice** (`#practice/<id>`): 23 exercises checked by hidden tests in the browser, with a 5-second limit.
- **Handwritten notes** (`#notes/<id>`): runnable cards, including star patterns, string methods and list methods. They also print cleanly.

The site was renamed from Python in Plain Sight. The browser storage keys keep the old name so existing study history still loads.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Use `npm run build` followed by `npm start` to run the production build.

The browser editor loads Pyodide into a Web Worker on the first run. The runtime CDN and Harvard’s tutorial players require internet access. Written lessons, notes, and example source remain available if a player cannot load.

The EN / RU switch remembers your choice in the browser. Both languages share the same lesson links and study history, including bookmarks, code drafts, and personal notes. Export or import it from the footer. Keep exported study files outside the repository.

The list illustration loads WebGL when it comes into view. If WebGL is unavailable, an HTML diagram keeps the labels and controls available.

## Verify the course

Use Node.js 22.6 or newer for the TypeScript content checks, and make sure `python3` is on your path. The Playwright suite uses desktop Chromium and WebKit with an iPhone 11 profile. Its real Pyodide run needs internet access.

The following commands passed for this update:

```sh
npm run check:content
npm run test:lessons
npm run test:projects
npm run build
npx playwright install chromium webkit
npm run test:browser
```

The browser tests start and stop a production server on port 3210. They use isolated browser storage and a sample note and draft.

On Windows, one validation test is skipped unless you may create symlinks.

`test:lessons` runs every walkthrough, note card and exercise solution with `python3` and compares the result with what the site shows.

## Add a walkthrough

1. Create `content/walkthroughs/<name>.ts` and export a `Walkthrough`. Copy `any-all.ts` for a short example. The types are in `types.ts`.
2. Set `lesson` to an existing lesson ID, `code` to the program, and `output` to exactly what Python prints.
3. Write one frame per step: the active `line`, the `scene` to draw, and a `caption` in English and Russian. Give a cell an `id` to animate it between frames, and set `result` on a box to make that cell pop out of it.
4. Add it to the list in `content/walkthroughs.ts`, and add at least two exercises under the same ID in `content/exercises.ts`.
5. Run `npm run check:content` and `npm run test:lessons`.

To add note cards, edit a file in `content/notes/` and register new pages in `content/note-cards.ts`.

### Data lessons and capstone

NumPy, pandas, and SQLite examples use the site’s Python worker. The first run downloads the required packages. The capstone notebook and plotting script run locally from their download folder.

To reproduce the local data and notebook checks:

```sh
python3 -m venv /tmp/pips-data-lab
/tmp/pips-data-lab/bin/python -m pip install -r public/projects/capstone/requirements.txt
PIPS_DATA_PYTHON=/tmp/pips-data-lab/bin/python npm run test:data
/tmp/pips-data-lab/bin/python tests/verify_capstone.py
```

The data checks compare actual library output with the lessons. The capstone check runs both downloaded scripts and notebooks, then checks the cleaned data, chronological holdout, errors, chart, and recommendation.
