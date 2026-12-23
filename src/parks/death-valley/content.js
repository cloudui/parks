// Everything the Death Valley page says. docs/facts/death-valley.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 11: named places from the USGS names database, cameras from each photograph's own position.

/** Where a visitor stands: see the Yosemite page for the fields. Photo cameras were solved by matching each photo's skyline to the land (scripts/match-photo.mjs).
 *  `before` is where the view moves to for the country before the valley, because today's overlooks would hang in the air above it. */
export const VIEWS = {
  dantes: {
    name: 'Dante’s View', at: [524555, 4008424], near: 30, eye: 1669.6, yaw: 266.47, pitch: -7.16, roll: 0.44, vfov: 44.55, photo: 'dantes-view', size: [1920, 1181], split: 0.5,
    before: { at: [533000, 4009500], eye: 4600, yaw: 268, slim: 268, pitch: -17, roll: 0, vfov: 40 },
    say: 'On the crest of the Black Mountains, more than a mile above the salt, looking west to Telescope Peak.',
  },
  zabriskie: {
    name: 'Zabriskie Point', at: [516820, 4030559], near: 12, eye: 215.1, yaw: 280, pitch: -5.1, roll: -0.91, vfov: 25.17, photo: 'zabriskie-point', size: [1920, 1280], split: 0.5,
    before: { at: [527000, 4027500], eye: 4200, yaw: 287, slim: 287, pitch: -17, roll: 0, vfov: 40 },
    say: 'At the overlook above the bare yellow hills, looking west past Manly Beacon to the salt flats and the Panamint Range.',
  },
  above: { name: 'From above', orbit: { target: [510000, 4014000, 0], radius: 46000, az: 118, el: 26, round: true }, say: 'Not a place you can stand. Drag to turn the land.' },
};

/** The five moments. u is the place on the slider; state is what the drawing shows there (see history.js). `years` before today. */
export const MOMENTS = [
  // Draw: no deep trough. The valley floor stands much higher, as low rolling country between the ranges, with a shallow lake
  // or wet flat where Furnace Creek and Zabriskie Point are now. No salt pan.
  // Known: the beds at Zabriskie Point are fan gravel and lake mud from about 6 to 2.5 million years ago, and Death Valley
  // itself opened within the last 3 to 6 million years. Guessed: every shape in the picture, and where the lake lay.
  { u: 0, years: 6e6, state: { old: 1, lake: -90, wet: 0.5 }, label: 'About 6 million years ago', tick: '6 million', title: 'Before the valley',
    text: 'There is no deep valley here yet. The crust has been stretching for about 10 million years, and it has broken the country into ranges and basins. One basin, where Zabriskie Point is now, collects gravel from the hills and mud from lakes that come and go.',
    why: 'The shape of this land is a guess. The Park Service describes gently rolling hills here in the earlier time of the volcanoes. Nobody has mapped what 10 million years of stretching had made of them. What is known comes from the rock. The yellow hills at Zabriskie Point are that gravel and lake mud, laid down between about 6 and 2.5 million years ago.' },
  // Draw: today's land with water up to about 230 feet (70 m) above sea level, which floods the whole floor from Dante's View
  // and reaches the foot of the badlands. That makes the drawn lake about 500 feet deep over Badwater.
  // Known: a lake stood here from about 186,000 to 120,000 years ago (drill core). Its shoreline deposits are now 300 feet
  // (90 m) above sea level on the Black Mountains, which have risen since, and about 150 to 240 feet (46 to 72 m) on steadier ground.
  // Guessed: the exact level, and drawing it on today's land, whose floor has since dropped and filled.
  { u: 0.3, years: 150000, state: { old: 0, lake: 70, wet: 1 }, label: 'About 150,000 years ago', tick: '150,000', title: 'Lake Manly',
    text: 'The valley has dropped, and an ice-age lake fills it. The water is hundreds of feet deep and something like 90 miles long. Dante’s View looks down on a lake, not on salt.',
    why: 'Geologists call it Lake Manly. Mud in a drill core from the valley floor shows that a lake stood here from about 186,000 to 120,000 years ago, in a colder time. Its old shoreline is a crust of pale lime rock on the Black Mountains, about 300 feet above the sea. How deep the water was is not settled, because the ground has moved since. Estimates run from about 500 feet to 1,100.' },
  // Draw: a shallower lake, its surface near sea level or a little below, so the fans stand well clear of it.
  // Known: the drill core records a lake from about 35,000 to 10,000 years ago, shallower and shorter-lived than the first.
  // Argued: its depth. One study of the core says over 230 feet (70 m); shallower cores south of Badwater were read as small, shallow lakes.
  // Guessed: the level drawn.
  { u: 0.55, years: 25000, state: { old: 0, lake: 0, wet: 0.8 }, label: 'About 25,000 years ago', tick: '25,000', title: 'A smaller lake',
    text: 'The deep lake dried up, and for tens of thousands of years the floor was mud and salt. Now the last ice age has brought water back. This lake is shallower than the first, and it will not last as long.',
    why: 'The same drill core records a lake from about 35,000 to 10,000 years ago. One study makes it more than 230 feet deep at its deepest. Geologists who drilled shallower cores south of Badwater found only small, shallow lakes from this time. The picture shows the deeper reading, with the water near today’s sea level, and it is a guess.' },
  // Draw: a sheet of water about 30 feet deep over the salt pan, with its shoreline about 240 feet (73 m) below sea level.
  // Known: the shoreline was mapped by the U.S. Geological Survey and dated by archaeology, not in a laboratory, at about
  // 2,000 years. The Park Service says about 3,000. Guessed: nothing but the outline.
  { u: 0.8, years: 3000, state: { old: 0, lake: -73, wet: 0.1 }, label: 'A few thousand years ago', tick: '3,000', title: 'The last lake',
    text: 'The ice-age lakes are gone. They dried up about 10,000 years ago. Geologists who mapped the floor in the 1960s found the shoreline of a later lake, as much as 30 feet deep. They held that it left much of the salt that covers the floor today.',
    why: 'Its shoreline lies about 240 feet below sea level. The geologists who mapped it dated it by archaeology, from what people left near its shore, to between 2,000 and 5,000 years ago. The drill core does not show it: there, this whole time is mud and salt. The floor has tilted since then, and the old shoreline is now 20 feet lower on the east side of the valley than on the west. In the north of the park, Ubehebe Crater blew out about 2,100 years ago.' },
  // Draw: today's land, with the white salt pan on the floor.
  { u: 1, years: 0, state: { old: 0, lake: -90, wet: 0 }, label: 'Today', tick: 'Today', title: 'Death Valley',
    text: 'A long, narrow valley with a floor of salt, 282 feet below sea level at its lowest. The Black Mountains wall it in on the east. On the west the Panamint Range rises more than two miles above the floor.',
    why: 'The floor is still going down. It drops in large earthquakes on a fault, a break in the crust, at the foot of the Black Mountains, and gravel, mud and salt keep washing in on top. Only the dry climate keeps it from being a lake.' },
];

/** What to look at. `at` is where the label's line touches the land; views lists where it can be seen from. */
export const LANDMARKS = [
  { id: 'badwater', name: 'Badwater Basin', at: [515643, 4011717], up: 0, r: 2500, views: ['dantes', 'above'], photo: 'badwater-salt',
    ask: 'Why is the valley floor white?',
    what: 'The lowest ground in North America, 282 feet below sea level, in nearly 200 square miles of salt flats.',
    why: 'Rain that falls on about 9,000 square miles of desert drains toward this floor, carrying a little dissolved salt, and nothing drains out. The water evaporates and the salt stays. Most of it is table salt. The name comes from a small pool at the east edge, said to be so salty that a surveyor’s mule would not drink it.',
    look: 'Low ridges of salt that divide the crust into many-sided shapes. They grow where groundwater rises through cracks and dries.',
    facts: [['Lowest point', '282 feet below sea level'], ['Salt flats', 'nearly 200 square miles']] },
  { id: 'front', name: 'The Black Mountains wall', at: [520939, 4009448], up: 0, r: 500, views: ['dantes', 'above'], photo: 'black-mountains-front',
    ask: 'Why do the mountains rise straight from the salt?',
    what: 'The east wall of the valley at Badwater. It climbs more than a mile, from the salt to Dante’s View, with almost no foothills.',
    why: 'A fault runs along its foot. A fault is a break in the crust where one side slides past the other. Here the valley side goes down, a few feet at a time, in large earthquakes. Geologists who studied the fault about 12 miles south of here found that an earthquake there offsets the ground by about 8 feet, and that such earthquakes come 1,000 to 2,000 years apart.',
    look: 'The sign high on the cliff behind the parking area. It marks sea level.',
    facts: [['One earthquake', 'about 8 feet of drop'], ['Between earthquakes', '1,000 to 2,000 years']] },
  { id: 'fans', name: 'Hanaupah Canyon fan', at: [506074, 4007281], up: 0, r: 2500, views: ['dantes', 'above'],
    what: 'A broad apron of gravel at the mouth of Hanaupah Canyon, below Telescope Peak. Fans like it line the west side of the valley, 5 to 6 miles long.',
    why: 'Floods carry gravel out of each canyon and drop it where the water spreads out. The canyons of the Panamint Range are large and high, so their fans are large. The fans on the Black Mountains side are small. The valley floor tilts down toward that side, and a U.S. Geological Survey study found that the fans there have been sinking and are mostly buried under mud and salt.',
    look: 'Pale dry stream beds that spread from one point at the canyon mouth, like the ribs of a fan.',
    facts: [['Length', '5 to 6 miles'], ['Rise', 'from below sea level to over 1,000 feet above it']] },
  { id: 'telescope', name: 'Telescope Peak', at: [491973, 4002790], up: 0, r: 1200, views: ['dantes', 'above'], photo: 'telescope-peak',
    ask: 'How high is the far wall of the valley?',
    what: 'The highest point in the park, 11,049 feet above the sea, on the crest of the Panamint Range about 20 miles west of Dante’s View.',
    why: 'From its summit down to Badwater is about 11,300 feet, more than two miles, and the two are less than 20 miles apart. The Park Service describes the range and the valley floor as one block of crust that is tilting down to the east. The high west edge of the block is the Panamint Range. The low east edge is Badwater.',
    look: 'The highest point on the western skyline. In the cooler months it is often white with snow.',
    facts: [['Summit', '11,049 feet'], ['Above Badwater', 'about 11,300 feet']] },
  { id: 'golf', name: 'Devils Golf Course', at: [512561, 4020370], up: 0, r: 1500, views: ['above'], photo: 'devils-golf-course',
    ask: 'Why is the salt here so rough?',
    what: 'A part of the salt flats too rough to walk across easily. The salt stands in lumps and spires about 2 feet high, brown with silt.',
    why: 'The salt here is 1 to 3 feet thick. Floods wear salt down and lay it flat again, but this crust is rarely wet all the way through, so its shapes last. They change very slowly. A wagon road across this rough salt was given up in the early 1880s, and its tracks were still plain more than 70 years later.',
    look: 'Slabs of salt tipped up at the edges like saucers, 6 to 10 feet across.',
    facts: [['Salt', '1 to 3 feet thick'], ['Rough salt on the valley floor', 'about 25 square miles']] },
  { id: 'palette', name: 'Artists Palette', at: [517557, 4024799], up: 0, r: 400, views: ['above'], photo: 'artists-palette',
    ask: 'What colors the hills at Artists Palette?',
    what: 'Hillsides streaked with red, pink, yellow and green, on the Artists Drive loop at the foot of the Black Mountains.',
    why: 'The hills are volcanic ash and cinders, from eruptions that buried this side of the valley’s older rocks before the valley dropped. The Park Service puts the colors down to compounds in them such as iron oxides, which are forms of rust, and chlorite, a green mineral.',
    look: 'Patches of pale green among the pinks, low on the slope.',
    facts: [['Colors from', 'iron oxides and chlorite']] },
  { id: 'badlands', name: 'Manly Beacon', at: [515601, 4030946], up: 0, r: 300, views: ['zabriskie', 'above'], photo: 'zabriskie-badlands',
    ask: 'What are the yellow hills at Zabriskie Point?',
    what: 'The sharp yellow peak in front of Zabriskie Point, and the bare, gullied hills around it. Hills like these are called badlands.',
    why: 'They are the floor of an older basin: mud from lakes and gravel from fans, laid down between about 6 and 2.5 million years ago, about when Death Valley began to open. Later the beds were folded and raised. Now each rare rainstorm cuts them a little deeper.',
    look: 'Layers that run at a slant across the hills. They were laid down flat.',
    facts: [['Beds laid down', 'about 6 to 2.5 million years ago']] },
  { id: 'furnace', name: 'Furnace Creek', at: [511569, 4034758], up: 0, r: 600, views: ['above'],
    what: 'The settlement on the valley floor about 17 miles north of Badwater, where the park’s official weather station stands.',
    why: 'On July 10, 1913, the thermometer here read 134 degrees Fahrenheit. The World Meteorological Organization lists that as the highest air temperature ever recorded on Earth. A study published in 2026 argued that the true reading was about 14 degrees lower and asked for the record to be withdrawn. So far it stands. Readings of 130 degrees here in 2020 and 2021 were still under review in 2023.',
    look: 'The broad fan of gravel that Furnace Creek has spread onto the valley floor.',
    facts: [['Record', '134 degrees, July 10, 1913'], ['Rain in a year', 'about 2 inches']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find between Dante’s View and Zabriskie Point, and how each came to be there.', list: ['badwater', 'front', 'telescope', 'golf', 'palette', 'badlands'] };

/** The questions under the picture. */
export const QUESTIONS = [
  { id: 'hot', q: 'Why is Death Valley so hot and dry?', photo: 'mesquite-dunes',
    a: ['It is deep, narrow and walled in. The sun heats the bare ground, and the ground heats the air. Hot air rises, but it cools before it can clear the mountain walls and sinks back to the floor. On the way down the air above squeezes it, and it warms again. So the same air is heated over and over. Summer days often pass 120 degrees.',
      'It is dry because four mountain ranges stand between here and the Pacific. Each one takes rain and snow out of the storms that cross it. About 2 inches of rain reaches the valley floor in an average year, and in 1929 none was recorded. Dry does not mean sandy, though. Dunes cover less than 1 percent of this desert.'] },
  { id: 'lake', q: 'Does the lake ever come back?', photo: 'lake-manly-2024',
    a: ['Yes, for a while. Every few years enough rain falls to cover the salt at Badwater, usually only a couple of inches deep. In August 2023 the remains of Hurricane Hilary dropped 2.2 inches of rain in a day, more than the valley gets in an average year. The lake that formed was about 7 miles long, 4 miles wide and 2 feet deep.',
      'More rain in February 2024 kept it going, and for almost a month people paddled kayaks on it. Then three days of strong wind pushed the whole lake about 2 miles north, and when it settled back it was shallower and drying. A park ranger gave the reason it cannot last: far more water evaporates here than flows in. A lake only inches deep came back in late 2025, and again in December 2026.'] },
  { id: 'stones', q: 'How do the stones at the Racetrack move?', photo: 'racetrack-stone',
    a: ['Thin ice pushes them. The Racetrack is a dry lake bed in a remote part of the park, about 55 miles northwest of Dante’s View, where rocks sit at the ends of long trails in the mud. Nobody saw one move until December 2013, when researchers who had set out rocks fitted with GPS happened to be there.',
      'Rain and melting snow had left a pond about 3 inches deep. It froze overnight into ice as thin as a windowpane. In the morning sun the ice broke into wide floating sheets, and a light wind, about 10 miles an hour, drove them against the rocks. The rocks slid a few inches a second through the soft mud, some for more than 200 feet. Before that, people had guessed at hurricane winds and slick films of algae.'] },
  { id: 'crater', q: 'What blew out Ubehebe Crater?', photo: 'ubehebe-crater',
    a: ['Steam. About 2,100 years ago molten rock rose under the northern part of the park and met water in the ground. The water flashed to steam and blew out the rock above it. The crater is 600 feet deep and half a mile across. Geologists call a crater made this way a maar.',
      'The striped walls are not lava. They are older gravel and sand, long since hardened into rock, that the explosions cut through. The dark cinders the explosions threw out lie on top, as much as 150 feet thick at the rim. There are more than a dozen craters here. The U.S. Geological Survey concluded that they all formed in one burst lasting days to months, not over centuries as an earlier study held.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'How do we know there was a lake?',
    a: ['From what it left. Geologists drilled 610 feet into the valley floor and brought up a record of the last 200,000 years. It has layers of salt and mud from drier times, and layers of dark mud holding the shells of tiny water animals from times when a lake stood here.',
      'On the Black Mountains the old shoreline shows as ledges crusted with tufa, a lime rock that forms at the edge of a lake, about 300 feet above the sea. At Shoreline Butte, in the south end of the valley, the lake left rows of beach lines on a hill. How deep the water was is harder to say. The mountains have risen and the floor has sunk since, so the shoreline and the lake bed have moved apart. Estimates run from about 500 feet to 1,100. A U.S. Geological Survey report calls the depth anyone’s guess.'] },
  { q: 'Why does the floor stay below sea level?',
    a: ['It sinks at least as fast as it fills. Over its last four large earthquakes, the fault at the foot of the Black Mountains has moved 1 to 3 millimeters a year on average. That is 4 to 12 inches a century. Gravel, mud and salt build the floor back up by about 1 millimeter a year, going by the drill core.',
      'So the floor stays low while the pile under it grows. Gravity is very slightly weaker over loose fill than over solid rock, and that is how the fill has been measured. A 1966 survey put it at about 9,000 feet, and judged that two-thirds of that was older rock from before the valley. A 1999 one found pockets 2 to 3 miles deep. The Park Service says more than 11,000 feet. The sea has never reached in. This valley has always had mountains between it and the ocean.'] },
  { q: 'What is pulling the valley open?',
    a: ['Two long faults that slide sideways. One runs along the north end of the valley and one along the south end, and they do not line up. Where the motion steps across from one to the other, the crust in between is stretched, and a block drops. The deep part of Death Valley is that block. Geologists call it a pull-apart basin. The idea was first put forward, for this valley, in 1966.',
      'That explains the valley of today. The older history is argued. The crust here has been stretching for about 16 million years. Some geologists hold that most of the stretching took place on one great, gently sloping fault, and that the rocks of the Panamint Range once lay on top of the Black Mountains and slid about 50 miles. Others hold that the blocks pulled apart along many steeper faults and never traveled so far. The authors of a standard guide to the park’s geology favor the second view.'] },
  { q: 'How old is the valley?',
    a: ['Young, for a landscape. The Park Service says Death Valley proper began to form about 3 million years ago. A geologist who has modeled its opening puts it within the last 3 to 6 million years. Before that the low ground lay elsewhere. A basin along Furnace Creek, where Zabriskie Point is now, took in gravel and lake mud from about 16 million years ago. Its youngest beds, about 2.5 million years old, overlap the start of the new valley.',
      'The rocks in the mountains are far older. The oldest, in the Black Mountains, formed at least 1.7 billion years ago. The valley is a recent break across all of them. The numbers do not clash. At 1 to 3 millimeters a year, the rate of the last few thousand years, 3 million years would lower a floor by 2 to 6 miles. Solid rock lies as much as 2 to 3 miles under the valley floor, though part of what covers it was laid down before the valley opened.'] },
];

/** The floor that sinks while it fills: the diagram. */
export const BASIN_WORDS = {
  basinIntro: 'Death Valley is a contest between two things. A fault lowers the floor, a few feet in each large earthquake. Floods wash in gravel, mud and salt on top. Set how fast each one goes, and watch where the floor ends up and how thick the fill under it becomes.',
  basinNote: 'A drawing of the idea, not a survey. Over the last few thousand years the fault has moved 1 to 3 millimeters a year, and over the last 200,000 the floor has filled by about 1. Nobody knows that either rate held for 3 million years. The depth of the fill is known mainly from gravity measurements, and the published figures run from 9,000 feet to about 3 miles. Part of it is older rock from before the valley, so the pile laid down since is thinner than the drawing’s.',
};

/** The diagram's numbers. sink and fill: where its two sliders start, in millimeters a year, inside the published ranges. most: as far as either goes. years: how long it runs, in millions of years. */
export const BASIN = { sink: 1.5, fill: 1, most: 3, years: 3 };

export const PHOTOS = {
  'dantes-view': { alt: 'A wide pale valley floor streaked with white salt, seen from a high ridge, with gravel fans and a long mountain range across the far side', by: 'Z3lvs', date: 'April 2022', license: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Midday_view_over_the_Death_Valley_salt_flats_from_Dante%27s_View,_Death_Valley_National_Park.jpg' },
  'zabriskie-point': { alt: 'Bare yellow and brown hills cut by gullies, with one sharp peak standing above them, a strip of white salt beyond and blue mountains on the skyline', by: 'Christian David', date: 'April 2026', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Manly_Beacon_and_the_salt_flats_from_Zabriskie_Point,_Death_Valley_National_Park,_California.jpg' },
  'badwater-salt': { alt: 'A flat white crust of salt broken by low ridges into rough many-sided shapes, running to distant mountains under a cloudy sky', caption: 'The salt flats, looking up the valley.', by: 'Ramakrishna Gundra', date: 'November 2015', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Hexagon_Crust_Badwater_Basin_DVNP.jpg' },
  'black-mountains-front': { alt: 'People who look tiny walking on white salt at the foot of a dark, steep wall of rock that fills the whole frame', caption: 'The salt flats at Badwater, under the Black Mountains.', by: 'Christian David', date: 'April 2026', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Visitors_on_the_salt_flats_of_Badwater_Basin,_Death_Valley_National_Park,_California.jpg' },
  'telescope-peak': { alt: 'A snow-covered mountain crest high above bare purple slopes and a gravel fan, with the flat valley floor in front', caption: 'Telescope Peak from near Badwater, in March.', by: 'Stan Shebs', date: 'March 2008', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Telescope_Peak_from_Badwater_2.jpg' },
  'devils-golf-course': { alt: 'Rough gray salt broken into tilted slabs, stretching toward hills banded in pink, brown and green', by: 'Brocken Inaglory', date: '2008', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Devil%27s_Golf_Course_in_Death_Valley_NP.jpg' },
  'artists-palette': { alt: 'Bare hills patched with pale green, pink and white among tan and brown slopes, under a deep blue sky', by: 'Vulturesong', date: 'October 2022', license: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Death_Valley_National_Park_-_HCP_-_October_06,_2022_-_016_-_Artists_Palette.jpg' },
  'zabriskie-badlands': { alt: 'Smooth yellow hills creased by hundreds of small gullies, with a dark-topped ridge among them and darker brown hills behind', caption: 'Badlands from Zabriskie Point.', by: 'rob Stoeltje', date: 'May 2014', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Deathvalley_(14147169619).jpg' },
  'mesquite-dunes': { alt: 'Low sand dunes dotted with green bushes, two people walking across them, and a wall of bare striped mountains behind', caption: 'Mesquite Flat Sand Dunes, near Stovepipe Wells.', by: 'King of Hearts / Wikimedia Commons', date: 'December 2013', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Mesquite_Flat_Sand_Dunes_Death_Valley_December_2013.jpg' },
  'lake-manly-2024': { alt: 'People wading in a shallow lake that mirrors a snow-covered mountain range under gray cloud', caption: 'The lake at Badwater in March 2024, with snow on Telescope Peak.', by: 'Mobilus In Mobili', date: 'March 2024', license: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:Death_Valley_Lake_Manly_Badwater_Basin_(53615823143).jpg' },
  'racetrack-stone': { alt: 'A dark angular rock sitting on cracked dry mud at the end of a long curving groove', by: 'Romain Guy', date: 'September 2009', license: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Sailing_Stone_(3979385396).jpg' },
  'ubehebe-crater': { alt: 'The inside of a wide crater, its far wall striped orange and tan under a rim of dark gray cinders, with desert mountains beyond', by: 'Tobias Keller (distributed via imaggeo.egu.eu)', date: 'May 2017', license: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0', source: 'https://commons.wikimedia.org/wiki/File:Ubehebe_Crater_in_California_-_May_2017.jpg' },
};
