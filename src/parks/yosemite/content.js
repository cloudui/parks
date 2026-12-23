// Everything the Yosemite page says. docs/facts/yosemite.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 11, read off the elevation data at the highest ground near each published position.
// Heights that come from the elevation data are given to the nearest 10 ft or so; published heights are given as published.

/** Where a visitor stands. narrow: how far right of the middle to look on a phone, where only part of the picture fits. high: how far up to look, to leave the foot of the picture for the headline. Photo cameras were solved by matching the photo's skyline to the land: see scripts/match-photo.mjs. */
export const VIEWS = {
  tunnel: {
    name: 'Tunnel View', at: [264040, 4177640], eye: 1345, yaw: 76.77, pitch: 6.13, roll: 0.96, vfov: 36.62, photo: 'tunnel-view', size: [1280, 960], split: 0.46, high: 0.027, narrow: -0.05,
    say: 'The classic first look: the whole valley from its west end, on the road from Wawona.',
  },
  glacier: {
    name: 'Glacier Point', at: [273200, 4179010], near: 150, narrow: 0.2, eye: 2202.4, yaw: 51.39, pitch: -2, roll: 0.09, vfov: 44.85, photo: 'glacier-point', size: [1280, 877], split: 0.42,
    say: 'More than 3,000 feet straight above the valley floor, looking into Tenaya Canyon.',
  },
  above: { name: 'From above', orbit: { target: [270600, 4179500, 1500], radius: 14350, az: 90, el: 26 }, say: 'Not a place you can stand. Drag to turn the valley.' },
};

/** The six moments. u is the place on the slider; state is what the drawing shows there (see history.js). `years` before today. */
export const MOMENTS = [
  { u: 0, years: 10e6, state: { old: 2, big: 0, last: 0, lake: 0 }, label: 'About 10 million years ago', tick: '10 million', title: 'A wide, shallow valley',
    text: 'The granite here is already 80 to 95 million years old. By one well-known reconstruction, the Merced River winds between low hills, some 2,700 feet above today’s valley floor.',
    why: 'On gentle ground a river has little power to cut down. Pieces of this old surface survive on the uplands: the rolling country around Sentinel Dome is one.' },
  { u: 0.2, years: 2.5e6, state: { old: 1, big: 0, last: 0, lake: 0 }, label: 'About 2 to 3 million years ago', tick: '2–3 million', title: 'The river cuts a canyon',
    text: 'The Merced now runs in a steep canyon shaped like a V. Helium locked in the rock of Tenaya Canyon, a branch of the valley, shows that branch was cut fast, most likely starting 4 to 5 million years ago.',
    why: 'The usual explanation is that the whole range tilted west, which steepened the Merced. Its side streams run north and south, across the tilt, so they gained little and were left behind, high on the walls. How much the range rose, and when, is still argued over.' },
  { u: 0.42, years: 8e5, state: { old: 0, big: 1, last: 0, lake: 0 }, label: 'Probably more than 760,000 years ago', tick: '~800,000', title: 'Ice fills the valley to the brim',
    text: 'The largest of many glaciers buries Glacier Point under 500 to 700 feet of ice. The tops of El Capitan, Sentinel Dome and Half Dome stay clear.',
    why: 'Ice grinds the whole width of a valley, not only the bottom, and pulls away blocks already loosened by cracks. That turns a V into a U with steep sides. It also dug far below today’s floor.' },
  { u: 0.64, years: 2e4, state: { old: 0, big: 0, last: 1, lake: 0 }, label: 'About 20,000 years ago', tick: '20,000', title: 'The last glacier, a much smaller one',
    text: 'It fills only a third to a half of the valley’s depth and stops near Bridalveil Meadow, just below Tunnel View. It cleaned up the valley more than it carved it.',
    why: 'Above this ice, frost kept prying at cliffs that no glacier had scraped for a very long time. That is one reason the high spires and jagged walls look rougher than the smooth rock near the floor.' },
  { u: 0.82, years: 1.5e4, state: { old: 0, big: 0, last: 0, lake: 1 }, label: 'Between about 20,000 and 15,000 years ago', tick: '15,000', title: 'Meltwater ponds behind a ridge of rubble',
    text: 'As the ice melts back it leaves a low ridge of debris near El Capitan. Water ponds behind it. The traditional account is one long lake, drawn here. Newer dating hints at smaller ponds.',
    why: 'Sand and silt filled the water in, which is why the floor is so flat. That was only the top layer. Older glaciers had dug far deeper, and in places up to 2,000 feet of sediment now lies between your feet and solid rock.' },
  { u: 1, years: 0, state: { old: 0, big: 0, last: 0, lake: 0 }, label: 'Today', tick: 'Today', title: 'Yosemite Valley',
    text: 'A river canyon, widened and deepened by glaciers, with a flat floor made of old lake beds. The cliffs are granite that hardened miles underground.',
    why: 'It is still changing. Over 40 years of measurements, rockfalls wore El Capitan’s face back by about a millimeter a year, and Middle Brother’s by nearly two.' },
];

/** What to look at. `at` is where the label's line touches the land; views lists where it can be seen from. */
export const LANDMARKS = [
  { id: 'elcap', name: 'El Capitan', at: [267590, 4179290], up: 0, r: 620, views: ['tunnel', 'above'], photo: 'el-capitan-wall',
    ask: 'Why is El Capitan one sheer wall?',
    what: 'A single wall of granite more than 3,000 feet high.',
    why: 'Granite breaks along cracks, and El Capitan has very few. Glaciers pushed past it again and again and found almost nothing to pull loose. The small pile of fallen rock at its foot, for so tall a cliff, tells the same story.',
    look: 'A dark patch on the southeast face, the right-hand side from the valley. It is roughly the shape of North America. It is diorite, a darker rock that pushed into the granite as melt.',
    facts: [['Rock', 'El Capitan Granite, with paler Taft Granite at the top'], ['Age', '106 to 103 million years'], ['Largest ice', 'reached near the brow, not over it']] },
  { id: 'rockslides', name: 'The Rockslides', at: [265900, 4178960], up: 0, r: 520, views: ['tunnel', 'above'],
    what: 'The broken slope to the left of El Capitan, streaked with loose rock.',
    why: 'Same valley, same glaciers, different rock. This is mostly diorite, the most closely cracked rock in the valley. It comes apart in small pieces, so instead of a cliff it makes a ramp of rubble.',
    look: 'Compare it with El Capitan next door. The boundary between ramp and wall is close to the boundary between the two rocks.',
    facts: [['Rock', 'diorite of the Rockslides'], ['Age', 'about 103 million years, close to El Capitan’s']] },
  { id: 'bridalveil', name: 'Bridalveil Fall', at: [266732, 4177680], up: -60, r: 330, views: ['tunnel', 'above'],
    what: 'Bridalveil Creek stepping off the edge of its own valley, 620 feet up.',
    why: 'Helped by cracks in the rock, this creek had cut its gulch nearly down to the Merced. Then glaciers deepened and widened the main valley, sliced off the end of the gulch, and left the creek hanging. Geologists call this a hanging valley.',
    look: 'The notch above the fall: that is what remains of the gulch, seen end-on. The spray has also eaten a hollow into the cliff behind the water.',
    facts: [['Drop', '620 feet'], ['Flows', 'all year, most in May']] },
  { id: 'cathedral', name: 'Cathedral Rocks', at: [267605, 4177415], up: 0, r: 420, views: ['tunnel', 'above'], photo: 'cathedral-rocks',
    ask: 'Why is the valley so narrow at Cathedral Rocks?',
    what: 'Three blunt summits standing across the valley from El Capitan.',
    why: 'Between them the valley is at its narrowest, probably because both sides are strong rock with few cracks. The gaps between the summits follow the cracks there are. The largest ice went right over the top, with a few hundred feet to spare.',
    look: 'The slope that slants down behind Bridalveil Fall. It follows one set of tilted cracks.',
    facts: [['Highest summit', 'about 6,630 feet above the sea'], ['Rock below the floor', 'almost 1,000 feet down here']] },
  { id: 'sentineldome', name: 'Sentinel Dome', at: [272241, 4178242], up: 0, r: 420, views: ['tunnel', 'above'], photo: 'sentinel-dome',
    ask: 'What rounded Sentinel Dome?',
    what: 'A smooth granite dome on the skyline, 8,122 feet above the sea.',
    why: 'Ice did not round it: even the largest glacier went around this summit, not over it. Domes round themselves. Deep granite is squeezed; when the rock above wears away it expands and splits into curved sheets, like the layers of an onion.',
    look: 'The gentle uplands around it. They are what is left of the valley’s first landscape. Drag the time slider to the far left to see it.',
    facts: [['Never covered by ice', 'in any known glaciation']] },
  { id: 'halfdome', name: 'Half Dome', at: [276819, 4180665], up: 0, r: 700, views: ['tunnel', 'glacier', 'above'], photo: 'half-dome',
    ask: 'Where is the other half of Half Dome?',
    what: 'A dome with one side sheared flat, almost 5,000 feet above the valley floor.',
    why: 'There was probably never another half: the National Park Service says more than half of the dome is still there. The flat face follows a zone of nearly upright cracks. Ice probably pulled away the thin slabs there, and frost has kept peeling the wall back since. The rounded back split into curved sheets, as other domes do.',
    look: 'The flat face against the round back. The top 500 to 700 feet stood above even the largest ice.',
    facts: [['Rock', 'Half Dome Granodiorite'], ['Age', 'roughly 90 million years, among the youngest granite in the valley'], ['Summit', 'about 8,840 feet above the sea']] },
  { id: 'cloudsrest', name: 'Clouds Rest', at: [280747, 4182980], up: 0, r: 900, views: ['tunnel', 'glacier', 'above'],
    what: 'The long pale ridge behind Half Dome, almost 10,000 feet high.',
    why: 'It looks white because so much of it is bare granite, split into smooth sheets that give soil little to hold on to.',
    look: 'During the last ice age the summit stuck out of the ice like an island. Geologists call such a peak a nunatak.',
    facts: [['Summit', 'about 9,930 feet above the sea']] },
  { id: 'tenaya', name: 'Tenaya Canyon', at: [278000, 4182650], up: 40, r: 650, views: ['glacier', 'above'],
    what: 'The deep trough between the domes and Half Dome.',
    why: 'One of the two glaciers that met to fill Yosemite Valley came down here. The other came down the Merced, behind Half Dome.',
    look: 'This canyon gave the best date we have for the valley. Helium builds up in crystals once rock cools, and rock cools as the ground above it is cut away. The helium says the canyon deepened by roughly 2,000 to 4,000 feet, mostly in the last 5 million years.',
    facts: [['Deepened', '0.6 to 1.2 kilometers'], ['When', 'began 10 to 4 million years ago; 5 to 4 is most likely']] },
  { id: 'northdome', name: 'North Dome', at: [274484, 4181912], up: 0, r: 420, views: ['glacier', 'above'],
    what: 'A round dome, with Basket Dome behind it.',
    why: 'These are made of Half Dome’s rock, which has few cracks of its own. With no corners to break off, it splits in curved sheets that follow the surface, and rounds itself.',
    look: 'Unlike Half Dome, this one was buried by the largest glaciers. It stayed a dome anyway.',
    facts: [['Summit', 'about 7,540 feet above the sea']] },
  { id: 'arches', name: 'Royal Arches', at: [273900, 4181330], up: 0, r: 420, views: ['glacier', 'above'], photo: 'royal-arches',
    what: 'Giant arches in the cliff below North Dome.',
    why: 'You are looking at the onion layers from the side. The last glacier pulled away the lower part of several curved sheets, and the upper parts held up as arches.',
    look: 'Dark streaks where water runs down. They are mostly alive: lichens that grow where the rock stays damp.',
    facts: [['Largest arch', 'about 1,000 feet high and 1,800 wide'], ['Sheets', 'mostly 10 to 80 feet thick, up to 200']] },
  { id: 'brothers', name: 'Three Brothers', at: [269620, 4180852], up: 0, r: 480, views: ['above'], photo: 'three-brothers',
    ask: 'Why do the Three Brothers match?',
    what: 'Three peaks with matching slanted roofs.',
    why: 'One set of cracks here tilts about 45 degrees to the west. Rock slid off along those cracks, so each peak has the same slope.',
    look: 'How the three slopes line up. In 1987 a large rockfall came off Middle Brother. It was reported for decades as 600,000 cubic meters. A 2020 study compared old photographs with laser scans and measured about 20,000.',
    facts: [['Highest', 'Eagle Peak, never covered by ice']] },
  { id: 'yosfalls', name: 'Yosemite Falls', at: [271267, 4182008], up: 0, r: 420, views: ['above'], photo: 'yosemite-falls',
    ask: 'Why does Yosemite Falls start so high up?',
    what: '2,425 feet from top to bottom, in three parts.',
    why: 'Another hanging valley, but much higher than Bridalveil’s. This creek was already left behind when the Merced cut its canyon, before any ice. The upper cliff follows an upright crack that runs east to west. The ledge in the middle follows a flat one.',
    look: 'The three parts, one above the other. Come early: the creek is fed by snow, peaks in May, and is often dry by late summer.',
    facts: [['Upper fall', '1,430 feet'], ['Middle cascades', '675 feet'], ['Lower fall', '320 feet']] },
  { id: 'glacierpoint', name: 'Glacier Point', at: [273210, 4179032], up: 0, r: 380, views: ['above'],
    what: 'The overlook, 7,214 feet above the sea.',
    why: 'It is on the rim of the U that the ice left. The largest glacier covered this spot by 500 to 700 feet.',
    look: 'In July 1996 about 30,000 cubic meters of rock fell from near here. The blast of air it pushed ahead of it knocked down about 1,000 trees and killed one person at Happy Isles.',
    facts: [['Above the valley floor', 'about 3,200 feet']] },
  { id: 'meadow', name: 'Where the last glacier ended', at: [265700, 4177850], up: 0, r: 420, views: ['tunnel', 'above'], when: 'last',
    what: 'Bridalveil Meadow, the farthest point the last glacier reached.',
    why: 'A glacier ends where ice melts as fast as it arrives. Here it dropped the rock it carried in a low ridge, called a moraine.',
    look: 'François Matthes of the U.S. Geological Survey put the end of the last glacier here in 1930. A 1962 guide moved it miles up, to just above Nevada Fall. Later mapping came back to this spot.',
    facts: [['When', 'more than 20,000 years ago, by recent dating']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find in and above the valley, and how each came to look that way.', list: ['elcap', 'halfdome', 'yosfalls', 'cathedral', 'sentineldome', 'brothers'] };

/** Water, drawn where it falls. Tops and feet from the elevation data; published drops agree to within about 30 feet. */
export const FALLS = [
  { top: [266732, 4177680, 1458], foot: [266618, 4177641, 1269], w: 13 },
  { top: [271267, 4182008, 2008], foot: [271244, 4181945, 1567], w: 13 },
  { top: [271170, 4181420, 1350], foot: [271187, 4181390, 1252], w: 13 },
  { top: [276724, 4178344, 1804], foot: [276626, 4178355, 1632], w: 16 },
];

/** The questions under the picture. Each opens in place. */
export const QUESTIONS = [
  { id: 'pale', q: 'Why is some rock pale and some dark?', photo: 'royal-arches',
    a: ['Three different things make rock look dark here, and you can tell them apart by shape.',
      '<b>Patches with sharp edges</b> are a different rock. Granite is mostly quartz and feldspar, which are pale. Diorite has little quartz and a lot of dark minerals.',
      '<b>Streaks that run straight down</b> are mostly alive: chiefly lichens, on the damp paths where water drains.',
      '<b>Pale scars</b> are the reverse: places where rock fell recently and nothing has grown yet. The paler the scar, the fresher the fall.'] },
  { id: 'trees', q: 'Why do trees cover one slope and not the next?', photo: 'el-capitan',
    a: ['Trees need soil and water, and both collect in cracks. A wall with few cracks stays bare. A slope of broken rock holds both, so the Rockslides are green where El Capitan is not.',
      'Ice matters too. Where glaciers passed, they scraped away soil that had taken a very long time to form, and left bare rock. Above the ice, the old soil and its forest stayed.',
      'Look at any cliff for a line of trees with nothing above or below. It is almost always a ledge, and a ledge is a crack.'] },
  { id: 'falls', q: 'Why do the waterfalls start so high up?', photo: 'bridalveil',
    a: ['Because the main valley was deepened faster than the valleys that feed it. The Merced had the steeper slope and the most water. Later it carried the thickest ice.',
      'When the ice melted, the side streams found their old valley floors ending in midair. Bridalveil, Yosemite, Sentinel and Ribbon Falls all drop from hanging valleys.',
      'Vernal and Nevada Falls are different. They are on the Merced itself, at giant steps in its bed.'] },
  { id: 'polish', q: 'Why does some granite shine?', photo: 'polish',
    a: ['Ice polished it. A glacier drags sand and stones along its bed, and over time that works like sandpaper. The shine is a thin skin, and it flakes away as the rock weathers.',
      'Look for patches that catch a low sun, and for fine parallel scratches in them. The scratches point the way the ice moved. There is some at the Silver Apron, above Vernal Fall, and much more in the high country around Tuolumne Meadows, where this photograph was taken.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'Where did the granite come from?',
    a: ['From about 120 to 85 million years ago, an ocean plate was sliding under the edge of North America. Rock above it partly melted. The melt rose, stalled a few miles down and cooled slowly, over and over, in separate bodies called plutons. Dozens of them make up the park.',
      'Slow cooling gives crystals time to grow, which is why you can see the separate grains in granite. The same melt, cooled quickly at the surface, would be a fine-grained volcanic rock.',
      'The plutons were not single great balls of liquid. Dates from the face of El Capitan suggest it was built in batches over about 3 million years.'] },
  { q: 'Why does diorite crack more than granite?',
    a: ['Nobody has a complete answer. The pattern is clear, though: in Yosemite, rocks with more quartz have cracks that are farther apart, and rocks with less, such as diorite, have cracks close together. Grain size and how each body cooled probably matter too.'] },
  { q: 'Why does rock split into curved sheets?',
    a: ['The old explanation is relief: granite formed under miles of rock, and as that weight wears away the granite expands outward and splits parallel to its surface.',
      'That is probably not all of it. A newer idea is that sideways squeezing, still present in the crust, pushes on a curved surface and lifts it apart. Both may be at work. Summer heat then helps to open the cracks: one slab in Yosemite was measured moving out and back by nearly half an inch a day as the sun warmed it.'] },
  { q: 'Did rivers or glaciers make the valley?',
    a: ['Both, and the argument is as old as the park. In the 1860s the state geologist, Josiah Whitney, thought the floor had simply dropped. John Muir argued for ice. François Matthes, in 1930, worked out a river canyon later remade by glaciers, and that outline has held up.',
      'What is unsettled is the timing. One view holds that the Sierra was already high tens of millions of years ago and has mostly worn down since. Another holds that it rose again in the last 5 to 10 million years. The helium study favors fast, recent cutting in Tenaya Canyon, but it measured that canyon, not the main valley, where the bedrock floor is buried.'] },
];

/** What to look for along the Merced between Happy Isles and Nevada Fall. s is meters along river-profile.js, going downstream. */
export const WALK = {
  title: 'What should I look for on the walk to Vernal and Nevada Falls?',
  intro: 'This is the Merced River’s own bed from Little Yosemite Valley to Happy Isles, measured from the air. The trail climbs beside it. Drag along the river, or pick a stop.',
  links: [['Trail conditions and safety, from the National Park Service', 'https://www.nps.gov/yose/planyourvisit/vernalnevadatrail.htm']],
  stops: [
    { s: 5450, name: 'Happy Isles', text: 'The Merced leaves its canyon and reaches the flat valley floor. Look up to the south for a pale scar below Glacier Point: in 1996 about 30,000 cubic meters of rock fell from there. A hummocky ridge of rubble nearby was probably left at the front of a glacier.' },
    { s: 4250, name: 'The steep stretch', text: 'The river drops through boulders. The granite around you is Half Dome’s: look for shiny black flakes (biotite) and black rods (hornblende).' },
    { s: 3330, name: 'Vernal Fall', photo: 'vernal', text: 'A clean step, 317 feet high, all the way across the canyon. It follows an upright crack that runs northwest. Ice pulled away the broken rock on the downstream side and left the cliff.' },
    { s: 3130, name: 'Emerald Pool and the Silver Apron', text: 'Granite with almost no cracks, so ice could only scour and polish it. Some of the polish is still here. The river has barely cut into this rock since the ice left.' },
    { s: 2200, name: 'Nevada Fall', photo: 'nevada', text: 'The second step, 594 feet. This one probably follows a different crack, running northeast, the same direction as the face of Half Dome. The blunt dome beside it, Liberty Cap, was overrun by the larger glaciers.' },
    { s: 700, name: 'Little Yosemite Valley', text: 'Above the steps the river is nearly level again. From here down to Happy Isles it drops about 2,000 feet, most of it at two cliffs.' },
  ],
};

export const PHOTOS = {
  'el-capitan-wall': { alt: 'The pale southeast face of El Capitan from below, with a large dark patch high on the right', caption: 'The dark patch on the right is the diorite.', by: 'Meros Felsenmaus', date: 'September 2009', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:El_Capitan,_%27Wall_of_Early_Morning_Light%27,_Yosemite_Valley,_California.JPG' },
  'half-dome': { alt: 'Half Dome above pine trees, its flat face on the left and its rounded back on the right', by: 'EF5', date: 'June 2025', license: 'CC0 (public domain)', url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:Half-dome,_seen_from_the_Curry_Village_area_02.jpg' },
  'yosemite-falls': { alt: 'Yosemite Falls from high across the valley: a long upper fall, a steep stretch of rapids and a shorter lower fall', caption: 'All three parts, from Glacier Point.', by: 'Richard Wood', date: 'June 2011', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Glacier_Point_view_north_to_Yosemite_Falls_over_Yosemite_Valley_-_panoramio.jpg' },
  'cathedral-rocks': { alt: 'Two blunt granite towers with a deep gap between them, above a line of pines, and a thin spire at the far left', caption: 'Two of the three. The highest is hidden behind the big one.', by: 'Supercarwaar', date: 'July 2015', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Cathedral_Rocks,_Yosemite.jpg' },
  'sentinel-dome': { alt: 'The bare, rounded top of Sentinel Dome behind a few pines', by: 'Dawn Endico', date: 'July 2005', license: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:Sentinel_Dome.jpg' },
  'tunnel-view': { alt: 'Yosemite Valley from Tunnel View, with El Capitan on the left, Half Dome in the distance and Bridalveil Fall on the right', by: 'EF5', date: 'June 2025', license: 'CC0 (public domain)', url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:%E2%80%9CTunnel_View%E2%80%9D_overlook_showing_famous_rock_formations_in_Yosemite_Valley_01.jpg' },
  'glacier-point': { alt: 'Half Dome and Tenaya Canyon from Glacier Point under gray cloud', by: 'Andy Witchger', date: 'November 2017', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Half_Dome_-_Glacier_Point_-_Yosemite_-_National_Park_(38364307752).jpg' },
  bridalveil: { alt: 'Bridalveil Fall dropping down a cliff from a notch high in the valley wall, with forest below', caption: 'Bridalveil Fall, cut out of the picture from Tunnel View. The notch above it is the end of its valley.', by: 'EF5', date: 'June 2025', license: 'CC0 (public domain)', url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:%E2%80%9CTunnel_View%E2%80%9D_overlook_showing_famous_rock_formations_in_Yosemite_Valley_01.jpg' },
  'el-capitan': { alt: 'El Capitan in afternoon sun, with the broken, brushy slope of the Rockslides in front of it', caption: 'El Capitan, with the Rockslides in front.', by: 'EF5', date: 'June 2025', license: 'CC0 (public domain)', url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:El_Capitan,_seen_from_the_%E2%80%9CTunnel_View%E2%80%9D_overlook_01.jpg' },
  'royal-arches': { alt: 'Concentric arches in a pale granite cliff, streaked black where water runs', caption: 'Royal Arches. The black streaks are mostly lichen.', by: 'James St. John', date: 'July 2010', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Royal_Arches_(Yosemite_Valley,_Sierra_Nevada_Mountains,_California,_USA)_2.jpg' },
  'three-brothers': { alt: 'Three granite peaks whose left sides all slope at the same angle', caption: 'The Three Brothers, with their matching slopes.', by: 'Glenn Scofield Williams', date: 'May 2007', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Three_Brothers_Yosemite.jpg' },
  polish: { alt: 'Shiny, light-colored patches of glacial polish on rough granite', caption: 'Glacial polish at Polly Dome, near Tuolumne Meadows.', by: 'James St. John', date: 'July 2010', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Crusts_of_glacial_polish_(Polly_Dome,_Yosemite_National_Park,_California,_USA)_1.jpg' },
  nevada: { alt: 'Nevada Fall beside the rounded dome of Liberty Cap, with the back of Half Dome behind', caption: 'Nevada Fall, with Liberty Cap beside it and the back of Half Dome behind.', by: 'Arian Zwegers', date: 'May 2012', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Yosemite_National_Park,_Half_Dome,_Liberty_Cap,_and_Nevada_Fall_(7882026452).jpg' },
  vernal: { alt: 'Vernal Fall dropping over a straight granite cliff', caption: 'Vernal Fall.', by: 'Cam Adams', date: 'September 2015', license: 'CC0 (public domain)', url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:Vernal_Fall,_Yosemite_Valley,_United_States_(Unsplash).jpg' },
};
