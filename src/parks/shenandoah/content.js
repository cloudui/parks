// Everything the Shenandoah page says. docs/facts/shenandoah.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 17: named places from the USGS names database, cameras from each photograph's own position.

/** Where a visitor stands: see the Yosemite page for the fields. `before` is where the view moves to while the old range stands, because from today's ridge you would be deep inside it. */
export const VIEWS = {
  crescent: {
    name: 'Crescent Rock', at: [727963, 4271300], near: 20, eye: 1079.3, yaw: 237.12, pitch: 1.95, roll: -0.01, vfov: 46.98, photo: 'crescent-rock', size: [1280, 960], split: 0.5,
    before: { at: [718500, 4279500], eye: 6400, yaw: 128, slim: 128, pitch: -17, roll: 0, vfov: 38 },
    say: 'At Crescent Rock Overlook on Skyline Drive, looking southwest to Hawksbill.',
  },
  stonyman: {
    name: 'Stony Man', at: [728713, 4275495], near: 20, eye: 1210.8, yaw: 294.6, pitch: -7.37, roll: 0.64, vfov: 45.7, photo: 'stony-man', size: [1280, 960], split: 0.5,
    before: { at: [719500, 4282500], eye: 6400, yaw: 132, slim: 132, pitch: -17, roll: 0, vfov: 38 },
    say: 'On the cliffs of Stony Man, looking west over Page Valley to Massanutten Mountain.',
  },
  above: { name: 'From above', orbit: { target: [722500, 4276000, 400], radius: 22000, az: 325, el: 28, round: true }, say: 'Not a place you can stand. Drag to turn the land.' },
};

/** The five moments. u is the place on the slider; state is what the drawing shows there (see history.js). `years` before today. */
export const MOMENTS = [
  { u: 0, years: 570e6, state: { old: 1, lava: 1, sea: 0, peaks: 0 }, label: 'About 570 million years ago', tick: '570 million', title: 'Lava floods the land',
    text: 'The continent is pulling apart. Lava wells up through long cracks and spreads in sheets over thousands of square miles. Flow piles on flow, each 150 to 270 feet thick in this part of the park.',
    why: 'The land it covered was already old: low hills of granite, the worn-down roots of a mountain range from a billion years ago. The lava filled the valleys first and then buried the hills. Dating puts the eruptions roughly 570 to 555 million years ago. That lava is now the gray-green rock of the highest peaks.' },
  { u: 0.24, years: 520e6, state: { old: 1, lava: 0, sea: 1, peaks: 0 }, label: 'About 520 million years ago', tick: '520 million', title: 'A shallow sea',
    text: 'The rift has widened into an ocean, and this is its edge. Rivers, then lagoons, then beaches spread sand over the lava. Later, and for tens of millions of years, a warm, shallow sea covers it all, and lime settles on the floor.',
    why: 'The beach sand became quartzite, the hard white rock of the park’s western foothills. It holds thin vertical tubes, most likely the burrows of worms, which are among the oldest fossils in the Appalachians. The lime became limestone, more than 2 miles thick, which now floors the valley.' },
  { u: 0.5, years: 300e6, state: { old: 1, lava: 0, sea: 0, peaks: 1 }, label: 'About 300 million years ago', tick: '300 million', title: 'Continents collide',
    text: 'Africa has run into North America. The collision folds these rocks and shoves them tens of miles to the northwest, up and over younger rock. A high mountain range stands here.',
    why: 'Nobody knows how high. The top is gone, so the height has to be worked out from the sand and mud the range shed. One calculation gives mountains like the central Andes. Other geologists compare them to the Rockies or the Himalaya. The range in this picture is invented, to give the idea.' },
  { u: 0.74, years: 200e6, state: { old: 1, lava: 0, sea: 0, peaks: 0.62 }, label: 'About 200 million years ago', tick: '200 million', title: 'The continents part',
    text: 'The pushing has stopped. Africa is pulling away again, and the Atlantic Ocean is opening to the east. With nothing building them up, the mountains only wear down.',
    why: 'Rain, rivers and frost have been at it ever since. By one estimate about 4 miles of rock has come off the top. The rock you stand on today was once deep inside the range.' },
  { u: 1, years: 0, state: { old: 0, lava: 0, sea: 0, peaks: 0 }, label: 'Today', tick: 'Today', title: 'Shenandoah',
    text: 'What is left is one long ridge, the Blue Ridge, with a wide valley beside it. The old lava caps its highest peaks.',
    why: 'It is still wearing down, by about an inch every 2,000 years. As rock comes off the top, the crust under it probably floats a little higher, which helps explain why there are still mountains here after so long.' },
];

/** What to look at. `at` is where the label's line touches the land; views lists where it can be seen from. */
export const LANDMARKS = [
  { id: 'hawksbill', name: 'Hawksbill', at: [726994, 4270658], up: 0, r: 500, views: ['crescent', 'above'], photo: 'hawksbill',
    ask: 'What is the highest peak made of?',
    what: 'The highest point in the park, 4,050 feet.',
    why: 'It is built of old lava flows lying nearly flat, one on another. Heat and pressure during the mountain building later turned the black lava into a gray-green rock called greenstone.',
    look: 'The gray cliffs high on its face. They are lava, cracked into columns as it cooled.',
    facts: [['Height', '4,050 feet'], ['Rock', 'greenstone, once dark lava']] },
  { id: 'stonyman', name: 'Stony Man', at: [728751, 4275458], up: 0, r: 420, views: ['above'], photo: 'stony-man-face',
    ask: 'What is the Stony Man’s face made of?',
    what: 'The second highest peak in the park, 4,011 feet. Seen from the north, its cliffs look like a face.',
    why: 'The face is lava: the cut edges of a stack of flows. One guide to the park’s geology counts five of them here.',
    look: 'The bands of cliff, one above another, where the flows end in the air.',
    facts: [['Height', '4,011 feet']] },
  { id: 'oldrag', name: 'Old Rag', at: [733888, 4270447], up: 0, r: 600, views: ['above'], photo: 'old-rag',
    ask: 'Why does Old Rag look so different?',
    what: 'A bare, rocky summit about 3,300 feet high, standing apart from the main ridge, about 4 miles east of Hawksbill.',
    why: 'It is not lava. It is granite a little over a billion years old, which cooled slowly, many miles down, under a far older mountain range. This is the kind of rock the lava later poured over.',
    look: 'Rounded boulders on top. The granite cracked into blocks as the weight above it wore away, and weather took the corners off.',
    facts: [['Age of the granite', 'about 1,060 million years'], ['Height', 'about 3,300 feet']] },
  { id: 'darkhollow', name: 'Dark Hollow Falls', at: [724637, 4266550], up: 0, r: 200, views: ['above'], photo: 'dark-hollow',
    ask: 'Why do the waterfalls come in steps?',
    what: 'A waterfall just below Big Meadows, where the stream drops over a series of ledges.',
    why: 'The lava flows lie in layers, and the tougher ones stand out as benches and cliffs. Here the water steps down over one of them. Most of the park’s big waterfalls are where streams cross such layers.',
    look: 'Rounded, pillow-like lumps in the rock near the falls. Lava takes that shape when it runs into water.',
    facts: [['Rock', 'greenstone']] },
  { id: 'bigmeadows', name: 'Big Meadows', at: [723817, 4266404], up: 0, r: 500, views: ['above'], photo: 'big-meadows',
    ask: 'Why are there no trees on Big Meadows?',
    what: 'An open meadow about 3,500 feet up, on the flat top of the pile of lava flows. Much of it is wetland.',
    why: 'Nobody is sure how it began: the Park Service says the reasons it exists remain unclear. It stays open today because the park burns part of it, which keeps shrubs and small trees from taking over. Under it are at least ten lava flows, stacked well over 1,000 feet deep.',
    look: 'How level it is, on a ridge where almost nothing else is.',
    facts: [['Height', 'about 3,500 feet']] },
  { id: 'massanutten', name: 'Massanutten Mountain', at: [711264, 4282814], up: 0, r: 2500, views: ['stonyman', 'above'], photo: 'massanutten',
    ask: 'Why is there a second ridge in the valley?',
    what: 'The long, level ridge across the valley, about 50 miles from end to end.',
    why: 'Its rock layers are bent down into a trough. A cap of sandstone that resists the weather lies in the trough and holds the ridge up, with softer shale under it.',
    look: 'How straight and even its crest is, next to the lumpy front of the Blue Ridge. The notch in it is New Market Gap.',
    facts: [['Length', 'about 50 miles'], ['New Market Gap', 'about 1,800 feet']] },
  { id: 'valley', name: 'Page Valley', at: [721039, 4282709], up: 0, r: 1500, views: ['stonyman', 'above'],
    what: 'The farmland between the Blue Ridge and Massanutten Mountain, about 3,200 feet below Stony Man. The town is Luray.',
    why: 'Its floor is limestone and a related rock, dolomite, laid down in the old sea. Rainwater dissolves them. Geologists have mapped more than 500 sinkholes in the valley rocks west of the Blue Ridge, the largest near Luray, and Luray Caverns is hollowed out of the same rock.',
    look: 'The South Fork of the Shenandoah River, winding along the valley floor.',
    facts: [['Mapped sinkholes west of the Blue Ridge', 'more than 500']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find on the ridge and from it, and how each came to be there.', list: ['hawksbill', 'stonyman', 'oldrag', 'darkhollow', 'bigmeadows', 'massanutten'] };

/** The questions under the picture. */
export const QUESTIONS = [
  { id: 'blue', q: 'Why is the Blue Ridge blue?', photo: 'blue-haze',
    a: ['Mostly, the trees do it. Leaves give off gases, mostly one called isoprene, which react in the air and form tiny particles. The particles hang over the forest as a thin natural haze, and the haze makes distant ridges look blue.',
      'Not all of today’s haze is natural. Vehicles, power plants and industry add particles of their own, and those shorten the view. It is worst on hot, humid, still summer days, when even the nearest mountains and the valley floor can be hard to make out.'] },
  { id: 'round', q: 'Why are these mountains low and rounded?', photo: 'blue-ridge-crest',
    a: ['Mostly because no collision has pushed them up for a very long time. The last one was about 300 million years ago, and they have been wearing down since. The Rockies were raised far more recently. What stands here is the root of a range whose top is gone.',
      'No glacier ever carved them, either. Soil and forest cover nearly everything here: bare rock is only 2 percent of the park.'] },
  { id: 'ice', q: 'Were there glaciers here?', photo: 'blackrock',
    a: ['No. The great ice sheets stopped in central Pennsylvania. But the cold reached this far. In the coldest times the high ground was probably above the tree line, with patches of frozen soil and plants like those of the tundra.',
      'Frost did what ice did not. Water froze in cracks and pried the cliffs apart, and the blocks crept downhill. Most of the fields of broken rock on these mountains, like this one at Blackrock Summit in the south of the park, are left over from that time.'] },
  { id: 'columns', q: 'What are the six-sided columns?', photo: 'columns',
    a: ['Cooling cracks. As a lava flow cools it shrinks, and the shrinking breaks it into columns, most of them six-sided.',
      'These are at Compton Peak, in the north of the park, seen from below. There are others at Little Stony Man, along the Limberlost Trail and in the cliffs of Hawksbill.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'How do we know the green rock was lava?',
    a: ['It still carries the marks. There are gas bubbles frozen in place, many now filled with white, green or pink minerals. There are six-sided cooling columns. And there are the cracks the lava most likely came up through, now filled with dark rock, cutting the granite underneath.',
      'The green came later. Heat and pressure during the mountain building changed the lava’s minerals into green ones. Geologists call the result greenstone.'] },
  { q: 'How do we know how old the lava is?',
    a: ['The usual clock for old rock is a mineral called zircon. It traps uranium, which decays to lead at a known rate. Dark lava of this kind, called basalt, has almost no zircon. An early date, 570 million years, came from another method, which later heating can disturb, and it was uncertain by 36 million years either way.',
      'But farther north, from northern Virginia into Pennsylvania, the same pile holds a few layers and dikes of a paler lava, rhyolite, that do hold zircon. Those give dates of roughly 570 to 555 million years.'] },
  { q: 'How high were the mountains?',
    a: ['Nobody has a measurement, because the top is gone. You will read that they rivaled the Himalaya, at more than 20,000 feet. The park’s own geology report takes that from a popular book.',
      'The one calculation we found works from how far the weight of the range bent the crust down, which the pile of sand and mud to its west records. It gives mountains like the central Andes, standing on average 11,500 to 14,800 feet above the land around them. Its authors say it rests on so many assumptions that it still needs testing. A U.S. Geological Survey booklet says only that they were more like the Rockies of today.'] },
  { q: 'Does hard rock really make the ridge?',
    a: ['That is the classic explanation: tough rock stands and weak rock wears low. It is partly right. Limestone dissolves, and the valley is cut into it.',
      'But a study published in 2015 measured how fast this land is wearing down, by counting rare atoms that cosmic rays make in quartz near the surface. Of four kinds of rock, only the quartzite (slower) and the granite (faster) could be told apart, and the ridge’s rate fell inside the range of older estimates for the limestone valley. Here in the middle of the park the toughest rock, the quartzite, is not on the crest. It makes the lower foothills, most likely because that is where the faults left it. How the rocks were folded and stacked matters at least as much as how tough they are.'] },
];

/** The slice to squeeze and wear down: see ridge.js. */
export const RIDGE_WORDS = {
  ridgeIntro: 'This is a slice through the rock, from west to east. Push the layers together, as the collision did, and then wear them down. Watch where the oldest rock ends up.',
  ridgeNote: 'A drawing of the idea, not to scale. Real maps show many folds and faults, not one of each. By the best estimates, the ridge and the valley are now wearing down at broadly similar slow rates: see the deep end.',
};

const FAMARTIN = { by: 'Famartin', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0' }, FILE = 'https://commons.wikimedia.org/wiki/File:';
export const PHOTOS = {
  'crescent-rock': { alt: 'A wooded mountain in fall color with gray cliffs under its rounded top, against a deep blue sky', ...FAMARTIN, date: 'October 2016', source: `${FILE}2016-10-25_10_58_45_View_southwest_towards_Hawksbill_Mountain_from_the_Crescent_Rock_Overlook_along_Shenandoah_National_Park%27s_Skyline_Drive_in_Page_County,_Virginia.jpg` },
  'stony-man': { alt: 'A bare spring forest dropping away to a wide valley of green fields, with a long level ridge beyond it under a blue sky', ...FAMARTIN, date: 'April 2018', source: `${FILE}2018-04-28_12_46_08_View_west_from_the_cliffs_just_northwest_of_the_summit_of_Stony_Man_Mountain_in_Page_County,_within_Shenandoah_National_Park,_Virginia.jpg` },
  hawksbill: { alt: 'Hawksbill, a rounded wooded peak with a band of gray cliff near the top, seen over fall trees and a spruce', caption: 'Hawksbill from Crescent Rock.', ...FAMARTIN, date: 'October 2016', source: `${FILE}2016-10-25_11_00_46_View_southwest_from_the_Crescent_Rock_Overlook_along_Shenandoah_National_Park%27s_Skyline_Drive_in_Page_County,_Virginia.jpg` },
  'stony-man-face': { alt: 'A road running toward a mountain banded with dark cliffs, its trees white with frost', caption: 'Stony Man from the north, in March.', by: 'Acroterion', date: 'March 2018', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: `${FILE}Stony_Man_from_Hughes_River_Gap_SNP_VA1.jpg` },
  'old-rag': { alt: 'A wooded mountain standing alone, with bare gray rock along its top, and hazy low country behind it', caption: 'Old Rag from Skyline Drive.', by: 'Acroterion', date: 'September 2026', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: `${FILE}Old_Rag_from_Skyline_Drive_VA1.jpg` },
  'dark-hollow': { alt: 'A waterfall stepping down over mossy ledges of dark rock into a pool, in a foggy wood', by: 'N. Lewis, National Park Service', date: 'November 2015', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: `${FILE}Dark_Hollow_Falls_(44754564805).jpg` },
  'big-meadows': { alt: 'A wide, level meadow of red and brown grass with two small trees in the middle and forest along its far edge', ...FAMARTIN, date: 'October 2016', source: `${FILE}2016-10-25_10_31_28_View_south_across_Big_Meadows_from_Shenandoah_National_Park%27s_Skyline_Drive_in_Madison_County,_Virginia.jpg` },
  massanutten: { alt: 'A hazy valley of fields and a town, and beyond it a long blue ridge with a notch in it', caption: 'Massanutten Mountain and New Market Gap, across Page Valley.', by: 'Arbogastlw', date: '2007 or earlier', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: `${FILE}Massanutten_Mountain-Page_Valley.jpg` },
  'blue-haze': { alt: 'Wooded ridges one behind another, each paler and bluer than the one in front', by: 'National Park Service', date: 'July 2012', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: `${FILE}Mountain_Layers_Turks_Gap_Overlook_(12365222774).jpg` },
  'blue-ridge-crest': { alt: 'Rounded, wooded ridges running to the horizon under a clear sky, with broken gray rock in the foreground', caption: 'South along the crest from Stony Man.', ...FAMARTIN, date: 'April 2018', source: `${FILE}2018-04-28_12_46_05_View_south_from_the_cliffs_just_northwest_of_the_summit_of_Stony_Man_Mountain_in_Page_County,_within_Shenandoah_National_Park,_Virginia.jpg` },
  blackrock: { alt: 'A heap of broken gray blocks of rock on a summit, with wooded ridges beyond under a cloudy sky', caption: 'Blackrock Summit.', by: 'Fredlyfish4', date: 'November 2020', license: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0', source: `${FILE}Blackrock_Summit_Shenandoah.jpg` },
  columns: { alt: 'The underside of a rock outcrop made of tightly packed many-sided columns, each about as wide as a tree trunk', by: 'N. Lewis, National Park Service', date: 'September 2016', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: `${FILE}Columnar_Jointing_(44711780392).jpg` },
};
