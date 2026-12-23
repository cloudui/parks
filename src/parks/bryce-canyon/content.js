// Everything the Bryce Canyon page says. docs/facts/bryce-canyon.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 12: named places from the USGS names database, cameras from each photograph's own position.

/** Where a visitor stands: see the Yosemite page for the fields. `before` is where the view moves to while the rim stands farther east, because from today's rim you would be inside the rock. */
export const VIEWS = {
  sunset: {
    name: 'Sunset Point', at: [397095, 4164684], near: 12, eye: 2440.3, yaw: 58.25, pitch: -10.44, roll: -1.98, vfov: 36.01, photo: 'sunset-point', size: [1280, 853], split: 0.5,
    before: { at: [396250, 4164250], eye: 2900, yaw: 62, slim: 62, pitch: -19, roll: 0, vfov: 40 },
    say: 'On the rim just north of Sunset Point, looking northeast to Boat Mesa and the Table Cliff Plateau.',
  },
  inspiration: {
    name: 'Inspiration Point', at: [396839, 4163589], near: 12, eye: 2535.6, yaw: 37.59, pitch: -15.07, roll: -0.92, vfov: 59.35, photo: 'inspiration-point', size: [1280, 854], split: 0.5,
    before: { at: [396000, 4163000], eye: 3000, yaw: 45, slim: 45, pitch: -20, roll: 0, vfov: 45 },
    say: 'At the upper overlook, looking north over the Silent City.',
  },
  above: { name: 'From above', orbit: { target: [397700, 4164700, 2350], radius: 5200, az: 290, el: 30, round: true }, say: 'Not a place you can stand. Drag to turn the land.' },
};

/** The four moments. u is the place on the slider; state is what the drawing shows there (see history.js). `years` before today. */
export const MOMENTS = [
  { u: 0, years: 50e6, state: { old: 1, lake: 1, dry: 0, back: 1 }, label: 'About 50 million years ago', tick: '50 million', title: 'A basin of rivers and lakes',
    text: 'This is low country, ringed by higher ground. Streams wander across it into shallow lakes and leave mud, sand and lime behind. In time that becomes the rock of the hoodoos, the spires this park is known for.',
    why: 'Rivers and lakes came and went for millions of years. Between times, roots and burrowing animals churned the mud into soil. Geologists call the rock the Claron Formation: mostly limestone, the rock that lime hardens into, and hardened mud. Its lower, pink part is poorly dated and may be more than 60 million years old. The lakes were gone by about 38 million years ago.' },
  { u: 0.3, years: 6e6, state: { old: 1, lake: 1, dry: 1, back: 1 }, label: 'About 6 million years ago', tick: '6 million', title: 'A high plain',
    text: 'The lake mud is now stone, and the whole region has risen thousands of feet. A few miles east of here a great break, the Paunsaugunt fault, has probably cut through it by now. From that side the Paria River is starting to dig in.',
    why: 'Geologists still argue about when the land rose. One reading of the evidence has about half the height gained by 40 million years ago. The Park Service says most of it came in the last several million years. The state survey says that erosion across the region sped up within the past 6 million years, once the Colorado River reached the sea.' },
  { u: 0.68, years: 100000, state: { old: 0, lake: 0, dry: 0, back: 1 }, label: 'Perhaps 100,000 years ago', tick: '100,000', title: 'The edge stands farther east',
    text: 'The river’s side streams have eaten into the plateau and left a cliff. Frost and rain carve it into walls and spires. The edge is nearly half a mile east of where it stands today.',
    why: 'This picture is a guess. It is today’s rim and today’s hoodoos, moved east. The Park Service says the rim wears back 1 to 4 feet a century, and we ran that backward. The hoodoos of that time are gone. They stood in rock that has since crumbled and washed away.' },
  { u: 1, years: 0, state: { old: 0, lake: 0, dry: 0, back: 0 }, label: 'Today', tick: 'Today', title: 'Bryce Canyon',
    text: 'It is not a canyon. It is the crumbling east edge of a plateau, a high tableland, scooped into bowls called amphitheaters. No river runs through it.',
    why: 'The edge is still moving west. In 2016 a well-known hoodoo called the Sentinel fell. The Park Service expects that in perhaps 3 million years the rim will reach the East Fork of the Sevier River, which runs along the top of the plateau, and a river canyon will take the place of the hoodoos.' },
];

/** What to look at. `at` is where the label's line touches the land; views lists where it can be seen from. */
export const LANDMARKS = [
  { id: 'thor', name: 'Thor’s Hammer', at: [397295, 4164445], up: 0, r: 90, views: ['above'], photo: 'thors-hammer',
    ask: 'What keeps Thor’s Hammer standing?',
    what: 'The park’s best-known hoodoo: a thin neck of rock with a heavy block on top, just below Sunset Point.',
    why: 'The Park Service’s geology report says the block is dolomite, a kind of limestone with magnesium in it. Rain is slightly acidic and dissolves ordinary limestone, but dolomite resists it better. So the cap works like an umbrella for the softer rock underneath.',
    look: 'The narrow neck under the cap: softer rock, cut in below harder.',
    facts: [['Cap', 'dolomite']] },
  { id: 'silent', name: 'Silent City', at: [396876, 4164296], up: 0, r: 260, views: ['inspiration', 'above'], photo: 'silent-city',
    ask: 'Why do the hoodoos stand in rows?',
    what: 'Fins and hoodoos packed in dense rows, between Sunset Point and Inspiration Point.',
    why: 'Long before there were hoodoos, the rock cracked. The cracks, called joints, run in sets that cross at right angles. Water widens them into gullies and leaves walls of rock between. The walls then break up into hoodoos, so the hoodoos line up the way the cracks did.',
    look: 'Straight lanes between the rows, like streets seen from a tower.',
    facts: [['A wall of rock', 'is called a fin']] },
  { id: 'wall', name: 'Wall Street', at: [397242, 4164106], up: 0, r: 110, views: ['above'], photo: 'wall-street',
    ask: 'How narrow can a gap between fins get?',
    what: 'A slot between two fins on the Navajo Loop trail, so narrow that the sun reaches its floor only around midday.',
    why: 'It began as a crack. Summer cloudbursts washed the loosened rock out of it, and the walls on either side are still standing. Rock still comes down. A fall in May 2006 closed the trail for 14 months.',
    look: 'People on the switchbacks, small between the walls.',
    facts: [['A big rockfall', 'May 23, 2006']] },
  { id: 'tree', name: 'Sunrise Point', at: [397354, 4165245], up: 0, r: 110, views: ['above'], photo: 'rim-tree',
    ask: 'Why are these roots in the air?',
    what: 'Along the rim, pines stand on roots that hang out over the edge. One of them, a limber pine, is at Sunrise Point.',
    why: 'The tree did not climb out of the ground. The ground left. The rim wears back 1 to 4 feet a century, and some pines here live far longer than that, so the edge can move under a living tree.',
    look: 'How much root is bare. That much ground has gone since those roots grew.',
    facts: [['Oldest known bristlecone pine in the park', 'estimated at over 1,600 years']] },
  { id: 'boat', name: 'Boat Mesa', at: [398932, 4166711], up: 0, r: 420, views: ['sunset', 'inspiration', 'above'], photo: 'boat-mesa',
    ask: 'Why is Boat Mesa flat on top?',
    what: 'A flat-topped hill a little under 2 miles northeast of Sunset Point, about as high as the rim.',
    why: 'It wears a cap of old river gravel, hardened into a rock called conglomerate. Rivers spread that gravel over the dried lake beds, no earlier than about 38 million years ago.',
    look: 'The level top. The same gravel layer is underfoot at Bryce Point.',
    facts: [['Height', 'about 8,070 feet']] },
  { id: 'ship', name: 'Sinking Ship', at: [401480, 4166483], up: 0, r: 380, views: ['sunset', 'inspiration', 'above'],
    what: 'A block of rock about 3 miles east-northeast of Sunset Point, with its layers tilted like the deck of a ship going down.',
    why: 'It stands beside the Paunsaugunt fault, the great break in the crust that runs along the foot of the plateau. Here rocks of two ages and two very different colors meet across the fault.',
    look: 'Tilted stripes, where the layers around it lie nearly flat.',
    facts: [['Tilt', 'roughly 30 degrees']] },
  { id: 'valley', name: 'Paria Valley', at: [403500, 4167500], up: 0, r: 1500, views: ['sunset', 'inspiration', 'above'],
    what: 'The low country beyond the hoodoos. The town of Tropic, in the valley, is about 2,000 feet lower than Bryce Point.',
    why: 'Its floor is soft gray shale, which is hardened mud, and sandstone, older than the hoodoos and laid down in and beside a sea. The Paria River and its side streams stripped that rock away and left the tougher pink rock standing as a plateau.',
    look: 'Gray ground, where everything nearer is pink.',
    facts: [['Rim to river', 'about 2,000 feet down in 4 miles']] },
  { id: 'table', name: 'Table Cliff Plateau', at: [420515, 4171483], up: 0, r: 1800, views: ['sunset', 'inspiration'], photo: 'powell-point',
    ask: 'Why is the same rock higher over there?',
    what: 'The pink cliffs on the skyline, about 15 miles away. They are the same rock as the hoodoos, about 2,000 feet higher.',
    why: 'The Paunsaugunt fault runs between here and there. The ground on this side slid down along it, by about 1,500 feet near Bryce on the state survey’s measure, which accounts for most of the difference. Then the Paria River dug out the soft rock in between and left two lines of pink cliffs facing each other.',
    look: 'A white cap over pink cliffs: the same two layers as at Bryce, in the same order.',
    facts: [['Powell Point, its tip', 'about 10,200 feet'], ['From Sunset Point', 'about 15 miles']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find from the rim, and how each came to be there.', list: ['thor', 'silent', 'wall', 'tree', 'boat', 'table'] };

/** The questions under the picture. */
export const QUESTIONS = [
  { id: 'color', q: 'Why is the rock pink, orange and white?', photo: 'hoodoo-colors',
    a: ['Iron. The mud of the old lakes held a little of it. Joined with oxygen, as in rust, it colors the rock red, orange and yellow. Traces of manganese add patches of pink and purple.',
      'The white layers are purer limestone, with little iron in them. They lie on top of the pink ones, so look for white caps on orange stems.'] },
  { id: 'bridge', q: 'Is Natural Bridge a bridge?', photo: 'natural-bridge',
    a: ['Geologists would call it an arch. A natural bridge is cut by a stream running under it, and here frost did most of the work.',
      'It began as a fin. Frost opened a hole in the fin under a harder cap, as it opens windows all over the park, and the hole grew. The gully below it is now more than 125 feet down. It stands beside the park road, about 8 miles southwest of Sunset Point in a straight line.'] },
  { id: 'name', q: 'Who was Bryce?', photo: 'bryce-cabin',
    a: ['Ebenezer Bryce was a Scottish immigrant and Mormon settler who came to the valley below with his family in about 1875. He helped dig an irrigation ditch and built a road up to the timber. The road ended in an amphitheater of pink cliffs, and the neighbors called it Bryce’s Canyon. The family left for Arizona around 1880, and the name stayed.',
      'He is said to have called it “a hell of a place to lose a cow”, though nobody can point to where he said it. People knew this place long before him. Archaeologists place Southern Paiute people on the plateau, hunting and gathering, from about 1200. Their account of the hoodoos is a sacred story that, by custom, is told only in winter, so it is not retold here.'] },
  { id: 'last', q: 'How long will the hoodoos last?', photo: 'bryce-amphitheater',
    a: ['Each one, not long. The Sentinel, a well-known hoodoo, was seen changing shape from 1980 on and fell in 2016. But as the rim wears back, frost keeps making new ones.',
      'That is what may change. The park’s weather record once showed about 220 days a year that froze and thawed, and about 170 in 2020. With less frost, fewer new hoodoos would form, and those that do may come out rounder, shaped more by rain than by ice. Nobody knows yet.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'How do we know there were lakes?',
    a: ['From the rock. Some of it is limestone that settled in fresh water, with sandstone and gravel where stream channels ran through. More of it, the state survey says, is river mud and sand that old soils turned limy. Fossils are scarce, but they are freshwater snails and clams, not sea shells.',
      'Those old soils lie one on top of another, each reworked by roots and burrowing animals. High in the pink rock there are even fossil nests of ants, wasps and bees. The Park Service tells the story as a lake. The state survey reads most of the pink rock as the work of rivers.'] },
  { q: 'Is frost really what carves them?',
    a: ['Probably. The usual account is that water seeps into cracks, freezes, swells by about 9 percent and pries the rock apart, on something like 170 to 200 nights a year. Rain then dissolves and rounds what is left.',
      'Geologists have named frost here since at least 1951. The one thorough study, a doctoral dissertation from 1980, found that it was perhaps the most effective process at work. But that study was never published, and in 2022 the park’s own physical scientist said that no published, peer-reviewed study had tested the idea. The rate at which the rim wears back seems to come from the same dissertation.'] },
  { q: 'How old is the rock?',
    a: ['Nobody can say closely, and the Park Service’s own pages do not agree with each other. The rock holds very few fossils and no volcanic ash, the two things geologists most often date layers by.',
      'The top is better known. Fossil mammals in the same white layers farther west, and volcanic ash above them that is about 36 million years old, put the end of the lakes at roughly 36 to 38 million years ago. The bottom could be as old as about 66 million years.'] },
  { q: 'Why is Bryce high ground, if its side of the fault dropped?',
    a: ['Along the Paunsaugunt fault the ground on the Bryce side went down, by about 1,500 feet near here. That should have left the east side standing higher.',
      'But the fault set soft gray shale and sandstone on the east side against the tougher pink rock on the Bryce side, and the Paria River wore the soft rock away far faster. The side that dropped became the high ground.'] },
];

/** The fin that comes apart: see hoodoo.js. */
export const HOODOO_WORDS = {
  hoodooIntro: 'Start with a wall of rock, cracked from top to bottom, and add winters. Ice widens the cracks, holes open through the wall, and their tops fall in. What is left is a row of hoodoos. Then soften the top layer and see what a hard cap is worth.',
  hoodooNote: 'A drawing of the idea, not a measurement. Frost doing most of the work is the usual account. No published study has tested it.',
};

export const PHOTOS = {
  'sunset-point': { alt: 'Rows of orange and white rock spires filling a wide bowl below the rim, with a flat-topped mesa and distant pink cliffs on the skyline', by: 'rob Stoeltje', date: 'May 2014', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Bryce_(14146497019).jpg' },
  'inspiration-point': { alt: 'A wide bowl crowded with red rock fins and spires below a pale rim, with forest in the valley and a high plateau on the far skyline', by: 'King of Hearts', date: 'November 2018', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Inspiration_Point_Bryce_Canyon_November_2018_002.jpg' },
  'thors-hammer': { alt: 'A tall orange spire with a thin neck and a block of rock balanced on top, standing in front of a wall of red rock', by: 'Krzysztof Ziarnek, Kenraiz', date: 'September 2016', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Bryce_Canyon_kz06.jpg' },
  'silent-city': { alt: 'Hundreds of orange rock spires in long parallel rows, seen from above', caption: 'The Silent City from Inspiration Point.', by: 'Pavel Špindler', date: 'June 2009', license: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0', source: 'https://commons.wikimedia.org/wiki/File:Bryce_Canyon_-_Inspiration_Point,_Utah_-_panoramio.jpg' },
  'wall-street': { alt: 'A trail zigzagging down between two sheer orange walls, with hikers who look tiny beside them', by: 'Supercarwaar', date: 'July 2015', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Wall_Street,_Bryce_Canyon.jpg' },
  'rim-tree': { alt: 'A pine at the edge of the rim standing on thick bare roots that spread over the eroded ground, with red cliffs behind', caption: 'A pine on bared roots, somewhere along the rim.', by: 'Don Graham', date: 'September 2009', license: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:Hanging_On,_Bryce_Canyon,_UT_2009_(26595401581).jpg' },
  'boat-mesa': { alt: 'A long flat-topped mesa with pale cliffs along its top edge, above slopes of orange rock and pine forest', caption: 'Boat Mesa from Sunrise Point.', by: 'Tuxyso / Wikimedia Commons', date: 'September 2013', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Bryce_Canyon_from_Sunrise_Point_02_2013.jpg' },
  'powell-point': { alt: 'A cliff edge of white rock over pink and orange cliffs, with forest on top and low country far below', caption: 'The Pink Cliffs at Powell Point, on the Table Cliff Plateau.', by: 'U.S. Forest Service, Intermountain Region', date: 'August 2011', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Powell_Point_(21419395406).jpg' },
  'hoodoo-colors': { alt: 'Orange rock spires with white tops on a slope of orange gravel, lit by low sun', by: 'rob Stoeltje', date: 'May 2014', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Bryce_(14310011556).jpg' },
  'natural-bridge': { alt: 'A thick arch of orange rock with dark forest showing through the opening under it', by: 'Andrew Smith', date: 'July 2012', license: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:Natural_Bridge,_Bryce_Canyon_(7625786258).jpg' },
  'bryce-cabin': { alt: 'A small log cabin with a sagging shingle roof, in dry brush, in a black and white photograph', caption: 'The Bryce family’s cabin near Tropic, photographed in 1929.', by: 'George A. Grant, National Park Service', date: 'September 1929', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Early_home_of_Ebenezer_Bryce_for_whom_Bryce_Canyon_was_named._Two_miles_south_of_Tropic,_Utah,_on_the_east_side_of..._-_NARA_-_520232.jpg' },
  'bryce-amphitheater': { alt: 'A broad bowl of orange cliffs and spires under a sky of small clouds, with pines on the near slope and plateaus on the horizon', caption: 'The Bryce Amphitheater from Sunset Point.', by: 'Krzysztof Ziarnek, Kenraiz', date: 'September 2016', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Bryce_Canyon_kz01.jpg' },
};
