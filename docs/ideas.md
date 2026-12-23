# Ideas and open questions

From the owner's brief, unless marked (agent).

**The larger plan.** Two ways in, linked both ways: *Explore a place* (parks) and *Explore the Earth* (processes: glaciers, plates, volcanoes, minerals, deep time). The parks lead the front page now.

**Parks page (owner, 2026-12-21).** Built as the front page: all 64 parks in photographs, grouped by what shaped them, with search, pins and a map. The owner chose this look from three mockups (https://claude.ai/artifact/Wea19vCJVkBxrSQ33Bi5NT) and wants it to be a pretty experience, unlike the usual park site. Fonts and colors may still change. The Yosemite and about pages got the same look on 2026-12-22. The front and Yosemite pages these replaced are in `scripts/scratch/` (`front-before`, `yosemite-before`). Next for it, all (agent):
- The opening picture takes turns among eight parks (owner, 2026-12-22), using the wide photographs already made for the groups. The owner wants "the most beautiful images" there: not yet looked for. Grand Teton's (moored boats) and Wind Cave's (pale at the top, behind the site's name) are the weakest.
- Opening a guide could grow the park's photograph from its place in the list to fill the screen, before the drawing wipes in: the guide opens on the same photograph. The owner asked about a "melting" entrance (2026-12-22); the agent's view is that a distortion would compete with the wipe, and a plain grow would not. Browsers can do it between pages in CSS (view transitions). Not built.
- Pinning a park could save its page for use without signal.
- "Near me", and parks along a route.

**Two depths (owner, 2026-12-21).** Park pages are for the normal person, and that is the part being built now. Minerals, Bowen's reaction series, crystal structures and the like get their own more technical pages later, under *Explore the Earth*, with diagrams and proper drawings. Park pages may link to them and must not depend on them.

**What each side is for (owner, 2026-12-22).** The parks are the face: the part most people will find useful. Minerals and the rest are the companion to Cosmodex: things the owner finds interesting, for their own sake, with no need to connect to a park. Same site, later (since then the owner has leaned toward a site of its own, named Geodex). Also mentioned for that side: seismographs, tsunamis, volcanoes.

**A page for each famous place (agent, 2026-12-22; the owner said not now).** "How was El Capitan formed?" as its own page, so that a search can land on it. Today that answer is only in a card on the Yosemite page, with no address of its own.

For those technical pages, not started:
- Bowen's reaction series: why minerals form in order, and so why quartz-rich rock is the last to freeze.
- Crystal structures and minerals. 3D you can turn is fair here (`docs/design.md`).
- A real rock to turn in the hand: granite beside diorite, with the crystals named. (agent)

**Next places to weigh** (agent). Pick a contrast with Yosemite: Zion or the Grand Canyon (layers, a river cutting down), Death Valley (stretching crust). Crater Lake was built on 2026-12-22; Shenandoah, Bryce Canyon, Death Valley, the Everglades, Biscayne and Carlsbad Caverns on 2026-12-23 (owner).

**Shenandoah and Bryce Canyon, built 2026-12-23 (owner), not done**
- A geologist's eye on both, and on the cross-section diagram most of all: it shows one fault and one fold where real maps show many. (agent)
- Bryce: nobody from the Southern Paiute tribes has read the two sentences about them. Their account of the hoodoos is named and deliberately not retold. (agent)
- Bryce: the oldest scene is drawn as lakes and mudflats, which is the Park Service's telling. The state survey reads most of the pink rock as river plain and old soil. The words give both; the drawing could show more river and less lake. (agent)
- Bryce: the hoodoos are only a few times wider than the 2.5 m ground data, so they show mostly as shading. The Park Service has 1 m lidar. (agent)
- Bryce: the rim "perhaps 100,000 years ago" is today's rim moved east by the Park Service's wearing rate. It is our guess, and the page says so. (agent)
- Shenandoah: at the moments between two times, flat-topped dashes can show on the far horizon, where the edge of the map is drawn out. (agent)
- Shenandoah's south and north districts are outside the detailed ground; only the central district is drawn. (agent)

**Death Valley, the Everglades, Biscayne and Carlsbad Caverns, built 2026-12-23 (owner), not done**
- The opening pictures and the front page's thumbnails for these still look a bit off: the owner means to refine them (owner, 2026-12-23).
- A geologist's eye on all four diagrams. Each is a drawing of an idea with its guesses named beside it. (agent)
- Death Valley: a jagged dark line can show on the far horizon from above, and the badlands at Zabriskie Point are plain. The lake of 25,000 years ago is drawn at the deeper of two readings. (agent)
- Everglades and Biscayne are too flat to match to a photograph from the ground, so each opens straight down. The drawn "today" of the Everglades is paler than its aerial photograph. (agent)
- Everglades: nobody from the Miccosukee or Seminole tribes has read the paragraph about them. Three sources the second reviewer cited would not open for us; the ledger lists them. (agent)
- Biscayne: the sea is laid over today's floor at every moment, and the sea-level line joins Florida's own evidence to a worldwide average. USGS cores from the park's patch reefs (Open-File Report 2009-1246) were not read. (agent)
- Carlsbad: the land carries only the ridge and the plain, and its desert is plain to look at. The cave is in the diagram and the photographs. Rooms in the diagram are placed for clearness, not from the survey; a real profile of the cave (the Park Service has one) would be better. (agent)
- Carlsbad: the Natural Entrance could be a viewpoint if the ground there were finer than 10 m. A photograph from the amphitheater was found and set aside. (agent)

**Crater Lake, not done**
- The Old Man of the Lake, a 30-foot log that has floated upright since at least 1896. A good small story, left out to keep the page short. (agent)

**Yosemite, not done**
- El Capitan's great rock avalanche, about 3,600 years ago. Source found: Stock and Uhrhammer 2010.
- Tested on a real phone, in sunlight. So far only a phone-sized browser on a Mac.
- A geologist's eye.

**The name.** Wayside (owner, 2026-12-22), after the panels at park overlooks that explain the view. Short, real words beat blends and phrases: the owner turned down Lay of the Land, The Long View and Landmade. Planned address: wayside.earth, not bought yet. A quick search found no parks or travel product of that name; no trademark search has been done. Geodex is kept for the minerals side.

**Publishing.** Every push to `main` of github.com/cloudui/parks deploys to GitHub Pages (`.github/workflows/deploy.yml`), so pushing is publishing. No address of its own yet: Cosmodex has one.
