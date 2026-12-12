# PyFlow

PyFlow (formerly Python in Plain Sight) is a personal Python study website built with Next.js App Router and TypeScript. The English and Russian lessons, reference notes, and guided projects are bundled with the site.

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

Use Node.js 22.18 or newer for the TypeScript content checks, and make sure `python3` is on your path. The Playwright suite uses desktop Chromium and WebKit with an iPhone 11 profile. Its real Pyodide run needs internet access.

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
