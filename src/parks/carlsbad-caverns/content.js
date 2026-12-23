// Everything the Carlsbad Caverns page says. docs/facts/carlsbad-caverns.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 13. Surface places are from the Park Service, the USGS names database, OpenStreetMap or a photograph's own position.
// Places underground are the point on the surface above them, scaled off a small published plan of the cave: good to a few hundred feet, no better. The ledger says how.

/** Where a visitor stands. Each fixed camera was set against its photograph: `at` is where it was taken, eye is meters above the sea.
 *  high: how far up to look, so that the mountain front at the top of the photograph stays in the frame.
 *  `before` is where the view moves to for the sea and the plain that buried the reef, because on the ground you would be under one or the other. */
export const VIEWS = {
  visitor: {
    name: 'Visitor center', at: [552398, 3560016], near: 12, eye: 1348.6, yaw: 173, pitch: -2.5, roll: 0, vfov: 35.3, photo: 'carlsbad-visitor-center-view', size: [1920, 1440], split: 0.5,
    say: 'On the ridge top by the visitor center, looking out over the desert plain. The cave is under your feet.',
    before: { at: [548500, 3565500], eye: 3400, yaw: 150, slim: 150, pitch: -20, roll: 0, vfov: 45 },
  },
  plain: {
    name: 'The plain below', at: [547303, 3550097], near: 12, eye: 1160, yaw: 320.54, pitch: -13.86, roll: 0.06, vfov: 41.32, photo: 'guadalupe-escarpment-plain', size: [1920, 1280], split: 0.5, high: 0.3,
    say: 'Out on the desert about 7 miles south-southwest of the visitor center, looking back at the mountain front.',
    before: { at: [553500, 3543500], eye: 3200, yaw: 322, slim: 322, pitch: -18, roll: 0, vfov: 45 },
  },
  above: { name: 'From above', orbit: { target: [550000, 3558000, 1300], radius: 24000, az: 320, el: 28, round: true }, say: 'Not a place you can stand. Drag to turn the land.' },
};

/** The four moments. u is the place on the slider; state is what the drawing shows there (see history.js). `years` before today. */
export const MOMENTS = [
  // Draw: a sea filling the low ground south and east of the ridge, its surface a little above today's ridge top; shallow water over the high ground to the north and west; no canyons.
  // Known: the reef, its builders, the depth of the basin (1,800 to 2,000 feet), the reef top a few to a few tens of meters under water, a lagoon under 100 feet deep behind it.
  // Guessed: that today's ridge and cliff line can stand in for the reef. Sources call the escarpment the old reef front dug out again, but the block has since been tilted and cut by canyons, and at the cavern the reef's seaward slope is still partly buried.
  { u: 0, years: 260e6, state: { fill: 0, cut: 0 }, label: 'About 260 million years ago', tick: '260 million', title: 'A reef on the rim of a deep sea',
    text: 'Where the desert plain lies today there is a sea nearly 2,000 feet deep. A reef grows along its rim, with its top a little below the waves. Behind the reef, where the park road runs now, are shoals, low islands and a warm, shallow lagoon.',
    why: 'Corals did not build this reef. Sponges and algae made its frame, and lime, the stuff of seashells and of limestone, hardened straight out of the seawater and cemented it solid. It ran for some 400 miles around the Delaware Basin, an arm of the ocean over what is now west Texas and southeastern New Mexico. Geologists call the rock it left the Capitan Limestone. The drawing uses today’s ridge to stand for the reef. That is roughly right, because the line of cliffs here is the old reef front, uncovered again.' },
  // Draw: no sea. A level plain at about the height of the ridge top or above it, covering the basin and the reef alike.
  // Known: the basin was cut off and filled with gypsum and salt, which covered the reef; the fill was once more than 1,700 feet thick in the basin. The date is the end of the Permian Period, loosely.
  // Guessed: how flat the land was, how high it stood, and everything about its surface for the next 200 million years. One source has a shallow sea crossing the area about 135 to 95 million years ago, and uplift after it.
  { u: 0.33, years: 250e6, state: { fill: 1, cut: 0 }, label: 'By about 250 million years ago', tick: '250 million', title: 'The sea dries up and buries its reef',
    text: 'The basin has been cut off from the ocean. Its water dried up again and again, and each time it left a layer of gypsum or salt, until the basin was full to the brim and the reef was buried. For a very long time after this, little happens here that leaves a mark on the reef. The land stays low, and at least once a shallow sea comes back over it.',
    why: 'The fill is still there. South of the mountain front the desert is called the Gypsum Plain, and the pale rock under it is the old basin fill, the Castile Formation. The burial matters to the story twice. It kept the reef whole. And much later, most geologists think, the same buried gypsum supplied the sulfur that cut the caves.' },
  // Draw: the ridge standing above a plain that is still higher than today's, with the canyons begun. In the cross-section, groundwater at the Big Room level.
  // Known: minerals made by the acid date the Big Room level to 4.0 to 3.9 million years ago, at about 3,600 to 3,700 feet above the sea; the land has risen and tilted to the northeast; the gypsum has been stripped off the reef front since.
  // Guessed: how much of the basin fill was gone by then, and how deep the canyons were. One constraint is ours: groundwater cannot stand above the ground, so the plain cannot have been lower than the Big Room level, which is about where the plain at Whites City is today.
  { u: 0.7, years: 4e6, state: { fill: 1, cut: 0.7 }, label: 'About 4 million years ago', tick: '4 million', title: 'Acid cuts the rooms',
    text: 'By now the land stands high and is tilted. Rain and streams are stripping the soft gypsum out of the basin, and the buried reef is starting to stand out as a line of cliffs. Inside it, at the level where the groundwater stands, sulfuric acid is hollowing out the Big Room.',
    why: 'The acid began as hydrogen sulfide, the gas that smells of rotten eggs. It forms where oil and natural gas meet buried gypsum. Water carried it into the reef, and where it met oxygen it became sulfuric acid, which eats limestone and leaves gypsum behind. Minerals made by the acid date the Big Room level to about 4 million years ago, and a higher level of the cave to about 6 million. How much of the plain had been stripped away by then is our guess.' },
  // Draw: today's land. In the cross-section, the water table below the lowest passage.
  // Known: heights, depths and counts as given. Guessed: nothing.
  { u: 1, years: 0, state: { fill: 1, cut: 1 }, label: 'Today', tick: 'Today', title: 'Carlsbad Caverns',
    text: 'A limestone ridge stands about 700 feet above the desert, with 120 known caves in the park around it. The rooms are empty now. The acid is gone, and the water that carried it stands deeper than the lowest passage.',
    why: 'Once a level drained, rainwater took over. Seeping down through the limestone, it left the stone the cave is known for, mostly in times wetter than ours: stalactites hanging from the ceilings, stalagmites standing on the floors, and columns where the two have met. Under today’s desert only a few still grow. The lowest known point of Carlsbad Cavern is a little over 1,000 feet below the entrance, and the rock is full of water from somewhere between 100 and 200 feet below that.' },
];

/** What to look at. `at` is where the label's line touches the land; for a place underground it is the surface above. views lists where it can be seen from: first guesses, to be checked when the cameras are set. */
export const LANDMARKS = [
  { id: 'entrance', name: 'Natural Entrance', at: [552696, 3560201], up: 0, r: 60, views: ['visitor', 'above'], photo: 'carlsbad-natural-entrance',
    ask: 'Why is there a hole in the hillside?',
    what: 'The one large natural way into Carlsbad Cavern, in a hollow a short walk east of the visitor center. The paved trail starts here and drops about 750 feet in a mile and a quarter.',
    why: 'The acid that made the cave did not need a door. The rooms were cut from below, in rock full of water, and the opening came later, when the hillside wore down and part of the roof fell in. The Park Service’s own pages put that anywhere from the last million years to the last few million. Another idea is that it began as an outlet where water once left the cave.',
    look: 'Cave swallows circling in the mouth by day. From late spring into October, the bats leave by the same opening at dusk.',
    facts: [['Trail drops', 'about 750 feet'], ['Air inside', '56°F all year']] },
  { id: 'bigroom', name: 'The Big Room', at: [552251, 3559718], up: 0, r: 250, views: ['visitor', 'above'], photo: 'carlsbad-big-room',
    ask: 'How big is the Big Room?',
    what: 'One chamber with a floor of 8.2 acres, about 750 feet below the visitor center. The Park Service calls it the largest single cave chamber by volume in North America. Its floor is about level with the desert at Whites City, at the foot of the mountain.',
    why: 'The biggest rooms formed where water carrying hydrogen sulfide came up to the water table, the level below which the rock is full of water, because that is where it met the most oxygen and made the most acid. The water table stood at this height about 4 million years ago. Published sizes for the room differ, since nobody agrees where one room of a cave ends: 8.2 acres or 14, and 255 feet high or 370.',
    look: 'What is missing. There is no channel where a river ran, because no river made this room.',
    facts: [['Floor', '8.2 acres'], ['Below the visitor center', 'about 750 feet'], ['Highest ceiling', 'about 255 feet']] },
  { id: 'giants', name: 'Hall of Giants', at: [552352, 3559820], up: 0, r: 60, views: ['above'], photo: 'giant-dome',
    ask: 'How does a stalagmite get this big?',
    what: 'The part of the Big Room where Giant Dome and the Twin Domes stand. Cavers call a stalagmite of this size a dome.',
    why: 'They came long after the acid. Rain soaks down through the limestone and dissolves a little of it. When a drop reaches the cave it loses carbon dioxide to the air and leaves a film of the mineral calcite. A dome needs a steady drip for a very long time. Dating of formations in these mountains’ caves points to two main times of growth, one around 600,000 years ago and one somewhere between about 170,000 and 70,000 years ago, though the published ranges differ.',
    look: 'Rock that is wet and shiny, the sign that a formation is still growing. Most of them here are dry and dull.',
    facts: [['Giant Dome', 'about 50 feet tall'], ['Below the visitor center', 'about 750 feet']] },
  { id: 'gypsum', name: 'The gypsum blocks', at: [552248, 3559536], up: 0, r: 80, views: ['above'], photo: 'carlsbad-gypsum',
    ask: 'What is this white rock doing here?',
    what: 'Blocks of soft, pale gypsum on the floor of the Big Room. The trail passes them at the far end of the room, beyond the Bottomless Pit.',
    why: 'They are what is left of the reaction that made the cave. When sulfuric acid meets limestone, the limestone dissolves and gypsum forms. Caves cut by rainwater do not have blocks like these. The sulfur in them is of an unusually light kind, the kind that microbes leave when they make hydrogen sulfide. That is how geologists traced the acid back to gas from the basin.',
    look: 'Straight, round holes bored down into the blocks by dripping water. Gypsum dissolves easily, so there was once far more of it.',
    facts: [['Mineral', 'gypsum, as in wallboard'], ['Tallest blocks in these mountains', 'about 30 feet'], ['Below the visitor center', 'about 750 feet']] },
  { id: 'lake', name: 'Lake of the Clouds', at: [553338, 3560104], up: 0, r: 80, views: ['above'], photo: 'lake-of-the-clouds',
    ask: 'What lies at the bottom of the cave?',
    what: 'A pool at the lowest known point of Carlsbad Cavern, a little over 1,000 feet below the entrance. It lies well east of the Big Room, off the lit trails.',
    why: 'The cave ends here, but the rock goes on down. The water table, the level below which every pore of the rock is full of water, is somewhere between 100 and 200 feet farther down, by different measurements. The lake is named for the rounded, cloud-like masses of calcite around it. They are thought to form just under water, and they are more than 350,000 years old.',
    look: 'Pale, pillowy lumps on the walls and ceiling above the water. Those are the clouds.',
    facts: [['Below the entrance', 'about 1,037 feet'], ['Above the water table', '100 to 200 feet']] },
  { id: 'lechuguilla', name: 'Lechuguilla Cave', at: [546818, 3561675], up: 0, r: 150, views: ['above'], photo: 'lechuguilla-chandelier',
    ask: 'What is in the cave nobody may visit?',
    what: 'A cave about 3.5 miles west-northwest of the visitor center, with more than 145 miles of mapped passages reaching 1,604 feet down. It is open only to researchers and survey teams.',
    why: 'Until 1986 it was a short, dead-end cave with wind coming up through the rubble on its floor. Cavers dug down, and on May 26 of that year they broke into one of the longest caves in the world. The same acid cut it, over the same span of time as Carlsbad Cavern: its dated levels are about 6, 5 and 4 million years old. The gypsum the acid left lies all through the cave.',
    look: 'Gypsum chandeliers: clusters of crystals as much as 20 feet long, hanging from the ceiling.',
    facts: [['Mapped', 'more than 145 miles'], ['Depth', '1,604 feet'], ['Breakthrough', 'May 26, 1986']] },
  { id: 'slaughter', name: 'Slaughter Canyon', at: [541107, 3552928], up: 0, r: 600, views: ['plain', 'above'], photo: 'slaughter-canyon',
    ask: 'Where can you see the reef from the side?',
    what: 'A deep notch in the mountain front about 8 miles southwest of the visitor center. Its walls cut straight across the old reef.',
    why: 'A canyon across a reef works like a slice through a cake. In the walls, level beds laid down behind the reef give way to the reef itself, a mass of rock with no layers. Beyond that come beds that slope steeply toward the basin. Those are the reef’s own rubble, which slid down its front into deep water. Slaughter Canyon Cave, in the south wall, is another sulfuric acid cave, and a block of gypsum still sits in it.',
    look: 'Slanting layers low on the walls near the canyon mouth. They slope at 25 to 35 degrees, much as they did on the seabed.',
    facts: [['Slope of the reef’s front', '25 to 35 degrees'], ['Slaughter Canyon Cave', '2.3 miles long']] },
  { id: 'walnut', name: 'Walnut Canyon', at: [558481, 3560049], up: 0, r: 500, views: ['above'], photo: 'walnut-canyon-mouth',
    ask: 'What is the park road driving through?',
    what: 'The canyon that the 7-mile park road follows from Whites City up to the visitor center.',
    why: 'The drive begins in the reef and ends in what lay behind it. At the canyon mouth the rock is the reef itself: sponges and algae, some still standing as they grew, bound in lime cement. Within a short walk it changes to thin, even beds laid down behind the reef, on shoals, tidal flats and low islands and in shallow lagoon water. The road stays in beds of that kind the rest of the way up. The cave’s entrance is in them too. The big rooms are lower, in the reef and the rubble just in front of it.',
    look: 'Even, level layers in the canyon walls, like a stack of boards. They were laid down in the shallows behind the reef.',
    facts: [['Road', '7 miles from Whites City'], ['Rock', 'reef at the mouth, beds from behind it above']] },
  { id: 'elcapitan', name: 'El Capitan', at: [513415, 3526868], up: 0, r: 1200, views: ['above'], photo: 'guadalupe-el-capitan',
    ask: 'Is that cliff in Texas the same reef?',
    what: 'A cliff about 1,000 feet high at the south tip of the Guadalupe Mountains, in Texas, about 32 miles southwest of the visitor center. It is in Guadalupe Mountains National Park.',
    why: 'Yes. It is the same Capitan reef, lifted far higher. The Guadalupe Mountains are a block of the crust that rose and tilted down toward the northeast. So the reef stands more than 8,000 feet above the sea at this end, and at the cavern its front is still half buried in the plain. The caves follow the tilt. The highest ones, toward this end of the range, are 11 to 12 million years old, and the Big Room level is about 4 million.',
    look: 'A pale, sheer face with no layering in it: reef rock, standing above slopes that are layered.',
    facts: [['Cliff', 'about 1,000 feet'], ['From the visitor center', 'about 32 miles']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find, above ground and below, and how each came to be there.', list: ['entrance', 'bigroom', 'giants', 'gypsum', 'lechuguilla', 'slaughter'] };

/** The questions under the picture. */
export const QUESTIONS = [
  { id: 'bats', q: 'Why do the bats pour out at dusk?', photo: 'carlsbad-bat-flight',
    a: ['To eat. Brazilian free-tailed bats spend the day on the ceiling of Bat Cave, a passage just inside the Natural Entrance, and leave together at dusk to hunt insects through the night. Each weighs about half an ounce. The Park Service counted about 400,000 of them in the summer of 2005, and nearly twice that while migrating bats were passing through.',
      'They arrive in spring, leave in October and winter in Mexico. The flights are largest in August and September, when the young born that summer join in. The bats are also how the cave was found: from a distance the evening cloud looked like smoke. Their droppings, called guano, were dug out of Bat Cave and sold as fertilizer in the early 1900s.'] },
  { id: 'reef', q: 'If this was a reef, where is the coral?', photo: 'carlsbad-fossils',
    a: ['There is very little. Reefs today are built mostly by corals, and this one was not. Its builders were sponges with hard skeletons, crusts of algae, and small colony animals called bryozoans. Lime cement that grew straight out of the seawater bound them together, and in places the cement is more than half the rock.',
      'The reef also sat deeper than a coral reef does. Its top probably lay tens of feet under water, below the breaking waves. You can find its residents in the walls along the cave trail and in Walnut Canyon: coiled shells of relatives of the squid, lamp shells, which look like clams but are not, snails and sponges. In the cave, later decoration has covered most of them.'] },
  { id: 'found', q: 'Who found the cave?', photo: 'jim-white-1924',
    a: ['Nobody knows who first saw the entrance. By the late 1800s plenty of local people knew it, and called it the Bat Cave. The person who made it famous was Jim White, a cowboy. As the Park Service tells it, he first climbed down in about 1898, at 16 or so, on a ladder of sticks and wire with a homemade lamp. He spent years exploring the cave, and many of its rooms still carry the names he gave them.',
      'Guano miners started on Bat Cave in the first years of the 1900s. In 1923 the cave became a national monument, and in 1924 an expedition backed by the National Geographic Society explored it with White’s help. The first visitors rode down in a guano bucket. A staircase replaced the bucket in 1925, the monument became a national park in 1930, and an elevator began running in January 1932.'] },
  { id: 'grow', q: 'Are the formations still growing?', photo: 'dolls-theater',
    a: ['A few are. Most of what you see is dry and has not grown for thousands of years. Formations need water dripping from above, and the desert overhead now lets very little through. They grew mainly in times wetter than ours.',
      'Where the rock is wet and shiny, it is still building. Crystal Spring Dome, on the Big Room trail, is one of the most active formations in the cave. Rain that falls on the ridge takes at least eight months to reach Mirror Lake, a pool in the Big Room. The air down there stays at 56°F all year.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'How do we know it was acid and not rainwater?',
    a: ['For most of the 1900s geologists took these for ordinary caves, cut by rainwater made weakly acid by carbon dioxide. But they did not fit. They do not follow the course of any stream. Their pits and big rooms end in blank rock, with no drain. And they hold thick gypsum, which ordinary caves lack. In the early 1970s several geologists proposed sulfuric acid. In 1979 Carol Hill had the sulfur in a block of Big Room gypsum measured. It was far lighter than the sulfur in the gypsum beds of the basin. So it had not simply washed in. It had passed through microbes and hydrogen sulfide on the way.',
      'There is more. The acid turned clay in the cave walls into minerals that form only in strong acid, among them one called alunite. Lumps of pure sulfur lie in some of the caves. And in southern Mexico a cave called Cueva de Villa Luz is being cut this way today. Almost all cave geologists now accept the acid. A few still ask how much of the hollowing it did, and whether some of the rooms were already there when it arrived.'] },
  { q: 'How do we know when the rooms were cut?',
    a: ['From a mineral the acid made. Alunite forms when sulfuric acid attacks clay, and it holds potassium. A small share of all potassium is radioactive and turns into argon gas at a steady, known rate. So the argon trapped in a crystal tells how long ago the crystal formed. In 1998 a team led by Victor Polyak dated alunite from five caves in these mountains.',
      'The ages run in order of height. Caves near the top of the range came out at about 11 million years, the upper level of Lechuguilla at about 6 million, and the Big Room level at about 4 million. That is the pattern a falling water table would leave. Measured against the rock, it dropped about 3,600 feet in 11 million years. Each level probably took only thousands to tens of thousands of years to cut.'] },
  { q: 'When did the mountains rise?',
    a: ['Geologists still argue. The older view, and the one the Park Service gives, is that the Guadalupe Mountains went up in the last 20 million years or so, as the crust of the West stretched and broke into blocks. In that view the cave levels record the water table falling as the block rose. The cave ages fit it well.',
      'A second view holds that the region was already high about 35 million years ago, as part of a broad swell, and that the water table began to fall only 12 to 14 million years ago, as faulting broke the swell up. A newer clue comes from crystals of calcite that grew from hot water deep in the rock. Those at the high end of the range are at least 28 million years old, and crystals in a fault along the edge of the range are 17 million. The geologists who dated them put the start of the rise between those two dates. This page says only that the land rose, and leaves the date loose.'] },
  { q: 'Where did the hydrogen sulfide come from?',
    a: ['From the oil and gas country next door, most geologists think, but the route is not settled. The Delaware Basin holds both petroleum and thick beds of gypsum. Where the two meet, microbes that live on the petroleum turn the sulfate in the gypsum into hydrogen sulfide. The light sulfur in the cave gypsum shows that microbes were part of it.',
      'The puzzle is how the gas reached the reef. One account brings it up out of the basin, dissolved in rising water. Another makes it nearer by, in oil-bearing rock just behind the reef, once fresh water had carried microbes in. A third points out that natural gas in this region holds little hydrogen sulfide, and that water in the reef flows the wrong way for the basin to be the source. Microbes may also have helped at the cave end, turning the gas into acid. There is no agreed answer yet.'] },
];

/** The cave in cross-section, with the water table to lower: see cave.js. */
/** The cave in cross-section. Depths are feet below the Natural Entrance; `high` is the entrance's height above the sea in feet. `say` is shown while the water table stands at that level.
 *  `at` and `wide` place and size each room in the drawing, as fractions of the slice of ridge it is drawn in: they are not measurements. */
export const CAVE = {
  high: 4350,
  levels: [
    { name: 'Bat Cave level', down: 200, at: .14, wide: .13, say: 'The acid is cutting the Bat Cave level, the highest of the four. It has not been dated.' },
    { name: 'New Section level', down: 390, at: .27, wide: .16, say: 'The acid is cutting the New Section level. Minerals it left there are about 6 million years old.' },
    { name: 'Big Room level', down: 750, at: .66, wide: .36, say: 'The acid is cutting the Big Room level, by far the largest. Minerals it left there are about 4 million years old.' },
    { name: 'Lower Cave level', down: 850, at: .60, wide: .14, say: 'The acid is cutting the Lower Cave level, just under the Big Room. It has not been dated.' },
  ],
  lake: { name: 'Lake of the Clouds', down: 1037, over: [100, 200], at: .98 },
  before: 'The rock is full of water, and none of the four levels has been cut yet.',
  between: 'The water table is between levels. Nobody knows how fast it fell from one to the next.',
  today: 'This is about where the water table stands today. Measurements put it 100 to 200 feet below the Lake of the Clouds, the lowest known point of the cave, and it is drawn at 100.',
  labels: { entrance: 'Natural Entrance', water: 'Water table', plain: 'Desert plain', gone: 'Ground since worn away', beds: 'Beds behind the reef', reef: 'Reef', rubble: 'Reef rubble', fill: 'Basin fill' },
};

export const CAVE_WORDS = {
  caveIntro: 'Cut the ridge open and the cave is a stack of levels. Each one formed at the water table, the level below which the rock is full of water. There, water carrying hydrogen sulfide met oxygen and made sulfuric acid. Over millions of years the water table dropped, most likely because the land was rising, and the acid went to work lower down. Lower the water and watch the rooms open from the top.',
  caveNote: 'A drawing of the idea, not a survey. The depths of the levels are measured, and two of the levels have been dated. The shapes of the rooms and of the rock around them are simplified, the water table is drawn level though under the plain it is not, and nobody knows how fast the water fell from one level to the next. The ground is today’s, measured along a line through the entrance. When the upper rooms were cut it stood higher, and the entrance had not opened. The dashed line shows only that the ground then stood above the water. How far above is not known.',
};

export const PHOTOS = {
  'carlsbad-visitor-center-view': { alt: 'Desert scrub and tall dry flower stalks on a ridge top, a low rounded spur to the right, and beyond it a flat brown plain running to the horizon under broken clouds', by: 'Ken Lund', date: 'March 2004', license: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:View_from_Visitors_Center,_Carlsbad_Caverns_National_Park,_Near_Carlsbad,_New_Mexico.jpg' },
  'guadalupe-escarpment-plain': { alt: 'A flat plain of grass, stones and yellow wildflowers, and across the horizon a long level-topped wall of gray mountains under a cloudy sky', caption: 'The mountain front from the plain to the south, near Slaughter Canyon Draw.', by: 'Patrick Alexander', date: 'October 2015', license: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Near_the_Yeso_Hills_-_Flickr_-_aspidoscelis.jpg' },
  'carlsbad-natural-entrance': { alt: 'A paved path switchbacking down into a wide, dark cave mouth under an overhang of tan limestone, with a few walkers on it', by: 'National Park Service / Eymard Bangcoro', date: 'July 2018', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Natural_Entrance,_Carlsbad_Cavern_(51202707938).jpg' },
  'carlsbad-big-room': { alt: 'A huge lit cavern with a ceiling thick with stalactites, a tall banded column, pale rounded stalagmites, and a railed path crossing the floor', by: 'National Park Service / Michael Larson', date: 'March 2017', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Big_Room,_Carlsbad_Cavern_(51234085016).jpg' },
  'giant-dome': { alt: 'Two massive stalagmites rising toward a dark cave ceiling, the nearer one ribbed with bands of rippled stone', caption: 'In the Hall of Giants.', by: 'National Park Service / Daniel Leifheit', date: 'February 2017', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Hall_of_Giants,_Big_Room,_Carlsbad_Cavern_(51203534655).jpg' },
  'carlsbad-gypsum': { alt: 'Ragged pale blocks with sharp fluted tops standing in a dark cavern, with a banded column in the shadows behind them', caption: 'Gypsum in the Big Room, with the column called the Rock of Ages behind.', by: 'National Park Service / Daniel Leifheit', date: 'October 2017', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Gypsum_and_Rock_of_Ages,_Big_Room,_Carlsbad_Cavern_(51203537085).jpg' },
  'lake-of-the-clouds': { alt: 'A still green pool in a low cave chamber, with rounded, lumpy masses of pale rock bulging from the ceiling and standing at the water’s edge', by: 'National Park Service / Dan Pawlak', date: 'November 2019', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Lake_of_the_Clouds_(51232508470).jpg' },
  'lechuguilla-chandelier': { alt: 'Great white branching crystal clusters hanging from a cave ceiling, several times the height of the caver standing among boulders below them', caption: 'The Chandelier Ballroom in Lechuguilla Cave.', by: 'Dave Bunnell / Under Earth Images', date: 'by November 2006', license: 'CC BY-SA 2.5', url: 'https://creativecommons.org/licenses/by-sa/2.5', source: 'https://commons.wikimedia.org/wiki/File:Lechuguilla_Chandelier_Ballroom.jpg' },
  'slaughter-canyon': { alt: 'A broad desert canyon between steep mountain walls, with a gravel wash on its floor and a bare gray cliff standing out high on the right', by: 'JYB Devot', date: 'July 2009', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Slaughter_Canyon_2104-2106mod.jpg' },
  'walnut-canyon-mouth': { alt: 'A shallow desert canyon between low hills ledged with layered rock, its floor green with yucca, cactus and brush under a clear sky', caption: 'Looking up Walnut Canyon from Whites City.', by: 'JYB Devot', date: 'July 2009', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Walnut_Canyon_P1011709mod.jpg' },
  'guadalupe-el-capitan': { alt: 'A sheer pale cliff standing like a ship’s prow at the end of a mountain range, above long slopes of layered rock and desert', caption: 'El Capitan from the highway in Texas.', by: 'Adavyd', date: 'March 2014', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:El_Capitan_from_US_Route_62_DSC_5490_ed_ad.jpg' },
  'carlsbad-bat-flight': { alt: 'Looking up and out through a cave mouth at an evening sky scattered with flying bats, with a walled path curving down in the foreground', by: 'National Park Service / Peter Jones', date: 'July 2006', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Bat_Flight_from_inside_Natural_Entrance_(51337179183).jpg' },
  'carlsbad-fossils': { alt: 'Two close views of cave rock: on the left a small coiled shell with ribs like a wheel, on the right a smooth two-lobed shell, each in a block of pale rock set in gray mortar', caption: 'A coiled shell and a lamp shell, in blocks of cave rock set into a display wall in the Big Room.', by: 'Kenneth Carpenter', date: 'March 2022', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Fossils_in_Carlsbad_Cavern.jpg' },
  'jim-white-1924': { alt: 'Two men in hats and work clothes among stalactites and stalagmites, one reaching up to touch a formation, in a black and white photograph', caption: 'Jim White and Willis T. Lee in the King’s Palace, 1924.', by: 'Unknown photographer, National Park Service collection', date: '1924', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Jim_White_and_Willis_Lee_in_King%27s_Palace._(dd42e5dc-2756-41f7-9f29-7220882b590b).jpg' },
  'dolls-theater': { alt: 'A small lit alcove in a dark cave, crowded with hundreds of thin stalactites and slender columns', caption: 'The Doll’s Theater, in the Big Room.', by: 'National Park Service / Daniel Leifheit', date: 'December 2017', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Doll%27s_Theater,_Big_Room,_Carlsbad_Cavern_(51203251934).jpg' },
};
