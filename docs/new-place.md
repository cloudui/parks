# Adding a place

1. **Ask the ladder's questions about it first.** What do people stand and look at? What do they ask? If the answer needs no landscape through time, it may be a process page instead.
2. **Pick one or two overlooks** where people really stand, with an openly licensed photograph that has a clear skyline.
3. **Research** into `docs/facts/<place>.md` until every moment on the time slider has a source. Three well-founded moments beat eight guessed ones.
4. **Terrain**: fetch it as in `docs/engine.md`. Write `scripts/terrain/<place>.mjs` with that place's history, on top of `scripts/lib/terrain.mjs`.
5. **`src/parks/<place>/`**: `content.js` (all the words), `history.js` (how the ground changed), a short `main.js`, a small css file for the colors of the slider. Copy the shape of Crater Lake's, the simpler of the two. Add the place to `PARK_PAGES` in `src/parks/html.js`.
6. **One diagram that carries the idea.** Yosemite's is cracks, Crater Lake's a mountain falling into the space under it. Do not reuse one unless the place is about cracks.
7. **What should you look for?** Pick about six landmarks for `SIGHTS` in `content.js`. Each needs `photo`, and `ask`: a question a visitor would type into a search box. The rest of the words come from its card, so `look` must read well after "Look for".
8. Page file, entry in `site.js`, the guide's name on the park in `src/front/content.js`, checks in `scripts/check.mjs`.
9. Second review, then both screen sizes.
