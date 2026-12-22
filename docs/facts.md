# How facts get onto a page

The aim is close to right, never plainly wrong, and open about the difference.

## Rules for a claim

- **Open the source.** Memory, yours or a model's, is where the confident mistakes come from. If a source refuses automated access, use another copy or another source; don't keep asking.
- **Prefer** peer-reviewed papers and USGS or National Park Service pages. A guidebook is fine for shapes and places. A newer study beats an older one, but one new paper does not beat a consensus: say both.
- **Know what the number means.** A height above the sea, above the valley floor and above the foot of a cliff are three numbers. Depth of cutting in one canyon is not the depth of the valley.
- **Match precision to certainty.** "About 700 feet", "most likely 4 to 5 million years".
- **Causes are claims too.** "Because" needs a source as much as a date does.
- **Shapes are claims too.** Ice in the wrong place is a wrong statement. Check drawn levels against published ones (`scripts/check.mjs` does the known ones).
- When it is unsettled, say so in one sentence, and say what the sides are.

## The path

1. **Research.** Put each claim in `docs/facts/<place>.md` with its source key and status. Add the source to `src/record/sources.js`, saying how it was read (in full, abstract, page).
2. **Write** it in `content.js`.
3. **Review** by a fresh agent, or the other model (Codex reviews Claude's facts, and the reverse). Give it the page's text and this brief:
   > Your job is to find what is wrong, not to confirm it. Check each claim in sources you open. For each problem give the sentence, what the source says with its link, and a corrected sentence. Rank: plainly wrong; misleading; more precise than the evidence; minor. List what you could not check.
   Point it at the claims you trust least. Do not give it your conclusions.
4. **Judge** each finding yourself. A reviewer can be wrong too: open its source.
5. **Correct** the page and the ledger, and log it.

## Logging a correction

Add to the top of `src/record/corrections.js`: `{ date, where, was, now, why }`. `was` and `now` are what a reader would have seen. `why` names the source. Log errors in drawings as well as in words. A rewording that changes no meaning is not a correction.

## Status words in the ledger

- **confirmed**: read in the source, and a second reviewer agreed
- **sourced**: read in the source, not independently reviewed
- **loose**: sources disagree, or the evidence is thin. The page must sound like it
- **ours**: measured or worked out by this project from the elevation data
