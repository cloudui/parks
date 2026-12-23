# Wayside

A guide to the US national parks: real landscapes, explained from what you can see. Called Geodex until 2026-12-22; that name is kept for a later site on minerals and the like. Sibling of Cosmodex (`../stars`), which does this for the universe. The owner sets direction; AI agents (Claude, Codex) write the code and the words. This file is the shared brief for all of them. `CLAUDE.md` only imports it.

Keep this file short: it is loaded into every session. Detail goes in `docs/`, and is read when the work needs it.

| Read | Before |
| --- | --- |
| `docs/facts.md` | writing or changing any factual sentence, number, date or drawn shape |
| `docs/facts/<place>.md` (`parks.md` for the front page) | touching that place's page: every claim, its source, and how sure we are |
| `docs/design.md` | changing how anything looks, moves or responds |
| `docs/engine.md` | touching terrain data, shaders, cameras, photo matching or offline support |
| `docs/new-place.md` | starting another park |
| `docs/ideas.md` | choosing what to do next, or when the owner mentions a new idea |

## What a page is

A ladder of questions about one place. Every rung after the first is optional.

1. What am I looking at? One sentence and a picture.
2. How did it get like this? Scrub through time. This is the heart of the page.
3. How does the process work? Something to set and play with.
4. Why, exactly? The deep end. The page must make sense without it.

Readers are curious adults, many on a phone in sunlight, some with no signal. So: plain American English, terms defined where they first appear, headings that are questions, and the point in the first sentence. No trail conditions or safety advice: link to the National Park Service.

## Rules

1. **Close to right, never plainly wrong.** Check every fact in a source you opened, not from memory. Record it in `docs/facts/<place>.md` in the same change. Say on the page where the science is unsettled.
2. **A second reviewer looks for faults** before new facts ship: a fresh agent or the other model, told to disprove them. `docs/facts.md` has the brief.
3. **Every mistake is logged** in `src/record/corrections.js`, which the about page prints, even if nobody noticed it.
4. **Never pass a drawing off as real.** Realism comes from photographs, with credit. What we drew looks drawn. How sure we are, and what is guesswork, goes on the about page, linked once, at the foot of the front page (owner, 2026-12-22). A park page mentions doubt only where it is part of the story, as in "geologists still argue".
5. **Look before you say it works.** Open the page at 1440 px and 390 px, and read the screenshots. `scripts/drive.mjs` does this without a visible browser.
6. **One number in one place.** Text lives in `content.js`, sources in `src/record/sources.js`. Do not repeat a figure in a comment or a second file, except the facts ledger.
7. **Of the sibling folders, only look at `../stars`.**
8. **Commit, push or publish only when the owner says so.** A push to `main` publishes the site. Keep downloads in `data/raw/` (not in git). Fetch openly licensed photos and public data the work needs without asking (owner, 2026-12-22); say what was fetched.

## Run it

```
npm install
npm run dev        # the site, http://localhost:5173
npm run check      # fast checks on content, sources and heights: run before every commit
npm run build      # to dist/
npm run terrain    # rebuild public/terrain from data/raw (docs/engine.md says how to fetch that)
node scripts/drive.mjs steps.json    # screenshots, clicks, console errors; its header lists the steps
```

Vite and three.js, plain JavaScript modules, no framework, no TypeScript, no server. Ask before adding a dependency.

## Where things are

```
index.html about.html yosemite.html crater-lake.html    one file per page; site.js lists them and writes their shared head and top band
src/style.css                          shared colors and type
src/front/                             the front page: content.js (parks and groups), photos.js, html.js, front.js, front.css
src/land/                              the drawing engine: any place, no words. land.js is its interface
src/land/stage.js                      the top of a park's page: viewpoints, labels, time, photo wipe
src/parks/html.js page.js park.css     what every park page shares
src/parks/<place>/content.js           everything the page says, as data
src/parks/<place>/history.js           how its ground changed over time
src/parks/yosemite/joints.js river.js, crater-lake/collapse.js lake.js    the diagrams
src/record/                            sources and corrections, printed on the about page
src/offline.js public/sw.js            keeps visited pages working without signal
scripts/                               terrain, US map, park photos, photo matching, river, the icon, checks, browser driver; scratch/ holds experiments
docs/                                  see the table above
```

## Finishing a piece of work

`npm run check`, `npm run build`, then look at it on both sizes with no console errors. Update the facts ledger, the corrections log and `docs/ideas.md` if they changed. In the summary to the owner, say what you verified, and what you could not.
