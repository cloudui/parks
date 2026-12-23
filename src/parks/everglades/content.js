// Everything the Everglades page says. docs/facts/everglades.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 17, true positions on the ground: named places from the USGS names database, the tower and the overlook from OpenStreetMap.

/** Where the page looks from. Nothing here can be matched to a photograph taken on the ground: the land is too flat to draw at its true shape (see history.js).
 *  So the first view looks straight down, from where the whole park fits in the frame, and its photograph is the aerial survey laid over the same ground.
 *  aloft: the camera is in the air, in the model's own meters. */
export const VIEWS = {
  sky: {
    name: 'Straight down', at: [509000, 2821000], aloft: true, near: 40, eye: 15588, yaw: 0, pitch: -90, roll: 0, vfov: 60, photo: 'everglades-from-above', size: [1920, 1571], split: 0.5, narrow: 0.12,
    say: 'From high above the middle of the park, with north at the top. The frame is 68 miles across.',
  },
  above: { name: 'From above', orbit: { target: [512000, 2822000, 0], radius: 21000, az: 18, el: 34, round: true }, say: 'Not a place you can stand. Drag to turn the land. Heights are stretched 300 times.' },
};

/** The five moments. u is the place on the slider; state is what the drawing shows there, left for whoever builds history.js. `years` before today. */
export const MOMENTS = [
  // Draw: sea over all of south Florida below about 20 to 25 feet of today's height, so the whole park, the Everglades and the Keys are under water. Only the higher ground north of Lake Okeechobee stands out.
  // Known: the sea stood at least 22 feet higher, perhaps 27 (dated reefs in the Keys). Guessed: the exact shoreline, and that today's land heights stand in for the sea floor of that time, which has since gained rock, peat and marl.
  { u: 0, years: 125000, state: { sea: 7.5, marsh: 0, built: 0, dry: 0 }, label: 'About 125,000 years ago', tick: '125,000', title: 'A shallow sea',
    text: 'South Florida is under the sea. The water stands more than 20 feet higher than today, and the place where the Everglades will be is a shallow sea floor. Mud and sand made of lime, the stuff of seashells, settle on it. They will harden into limestone, the rock under nearly all of the park.',
    why: 'Geologists call the rock the Miami Limestone, and date it to between about 120,000 and 130,000 years ago. On its east side, currents heaped tiny round grains of lime into a long bank. That bank is now the low ridge Miami stands on. Behind it the sea floor was quieter, and small colony-building animals called bryozoans grew across it. Coral reefs of the same age in the Florida Keys show that the sea here stood at least 22 feet higher than now, and perhaps 27.' },
  // Draw: sea more than 400 feet lower, so the coast is far out on the shelf, most of all to the west. No standing water on the park: bare, pitted rock and dry grassland.
  // Known: the size of the drop (the Park Service gives a smaller one, 300 feet). Guessed: the shoreline, which should follow today's sea-floor depths, and everything about what grew here.
  { u: 0.25, years: 20000, state: { sea: -125, marsh: 0, built: 0, dry: 1 }, label: 'About 20,000 years ago', tick: '20,000', title: 'Dry land, far from the sea',
    text: 'Ice sheets have locked up so much water that the sea is more than 400 feet lower. Florida is far bigger, more than twice its size today, and much drier. There is no Everglades. Rain sinks into the bare limestone and slowly eats holes in it.',
    why: 'Rain picks up a little acid from the air and from rotting plants, and limestone dissolves in acid. With the sea so low, water drained down through the rock and did not stand on it. The pits it left are called solution holes.  What grew here is less certain still. One University of Florida account describes the Florida of that time as savanna, which is grassland with scattered trees.' },
  // Draw: sea about 10 to 20 feet below today's and rising; Florida Bay still mostly land. Fresh water beginning to stand in the long hollow between the east ridge and the higher west, patchy at first.
  // Known: peat of this age across the area from the lake to the Keys. Guessed: how far the water sheet reached at any one date, and the shoreline.
  { u: 0.5, years: 5000, state: { sea: -3.7, marsh: 0.5, built: 0, dry: 0 }, label: 'About 5,000 years ago', tick: '5,000', title: 'The marsh begins',
    text: 'The sea has risen most of the way back. That slows the drainage of the land, and rain can no longer escape down through the rock. Fresh water starts to stand on the limestone for much of the year. Marsh plants grow in it, die and pile up as peat, a dark soil made of dead plants.',
    why: 'The date is a round number, and sources differ. The oldest peat, 6,000 to 7,000 years old, lies under what is now Florida Bay, which was then low land. At that time the sea was still about 20 feet lower than today. Most sources put the start of the wide marsh at about 5,000 years ago, when peat was forming all the way from Lake Okeechobee to the Keys. Northwest of the Everglades, patches of fresh-water lime mud are far older, 12,000 to 13,000 years by one study.' },
  // Draw: the full sheet, from the south shore of Lake Okeechobee to Florida Bay and the Gulf, about 40 miles wide, bounded on the east by the coastal ridge and on the west by the slightly higher Big Cypress. No canals, no road.
  // Known: the outline, from early surveys and soils. Guessed: the depth and edge of the water in any given season.
  { u: 0.78, years: 146, state: { sea: 0, marsh: 1, built: 0, dry: 0 }, label: 'About 1880', tick: '1880', title: 'The river of grass',
    text: 'In wet years Lake Okeechobee spills over its south shore, and the water creeps south in a sheet about 40 miles wide and 100 miles long. It is nowhere more than a few feet deep. Sawgrass grows up through it for mile after mile, which is why people call it the river of grass.',
    why: 'About 4,500 square miles of marsh lie between the lake and the sea. The land drops only a few inches in each mile, so the water has almost no reason to hurry. Most of it leaves to the southwest, through Shark River Slough to the Gulf of Mexico and Florida Bay. In floods some also escapes east to the Atlantic through gaps in the coastal ridge. The first drainage canals are being dug in these years.' },
  // Draw: the sheet cut off below the lake by farmland, boxed into pools by levees in the middle, and reaching the park through the Tamiami Trail. Cities along the east ridge. Water in the park thinner than in 1880.
  // Known: where the canals, levees, farms and bridges are. Guessed: nothing in the outline; the depth of water shown is a typical wet season, not a measurement.
  { u: 1, years: 0, state: { sea: 0, marsh: 1, built: 1, dry: 0 }, label: 'Today', tick: 'Today', title: 'Everglades',
    text: 'About half of the Everglades is gone, drained for farms and cities. South Florida’s water now runs through about 1,000 miles of canals and is held by 720 miles of levees, the long earth banks that hold water in or out. What is left of the Everglades is boxed in by them. The park is the south end of it. Rain still falls on it, but the water that used to flow in from the north now arrives through gates, pumps and bridges.',
    why: 'Four big canals from Lake Okeechobee to the coast were finished by about 1920. After hurricane floods in 1947, Congress approved a far larger system the next year, and most of it was built by the 1960s. It sends about 1.7 billion gallons of fresh water a day to the sea. A Park Service report says the flow into the Everglades has fallen by about 70 percent. In 2000 Congress approved a plan to send more of that water south again.' },
];

/** What to look at. `at` is where the label's line touches the land; views lists where it can be seen from. */
export const LANDMARKS = [
  { id: 'shark', name: 'Shark River Slough', at: [530829, 2837618], up: 0, r: 6000, views: ['sky', 'above'], photo: 'shark-river-slough',
    ask: 'Why does the water here move at all?',
    what: 'The main channel of the Everglades. A slough is a strip of marsh a little lower than the land beside it, where the water is deepest and stays longest.',
    why: 'The land tilts toward the southwest by less than 2 inches in a mile. That is enough. Water arriving from the north stands a little higher at that end, and the whole sheet leans downhill toward the Gulf of Mexico. It runs deepest here, in the lowest ground.',
    look: 'Open water with lily pads between bands of sawgrass, and islands of trees that all point the same way.',
    facts: [['Slope', 'Under 2 inches a mile'], ['Speed', 'About 100 feet to a mile or more a day'], ['Under water', '9 to 12 months a year']] },
  // The label stands on Gumbo Limbo Hammock, one named tree island in the slough. The photograph is of another, unnamed one.
  { id: 'island', name: 'Tree islands', at: [525955, 2834716], up: 0, r: 700, views: ['sky', 'above'], photo: 'everglades-tree-island',
    ask: 'Why are there islands of trees in the marsh?',
    what: 'Clumps of trees on ground a little higher than the marsh, by less than 3 feet and often by inches. From the air many are shaped like teardrops.',
    why: 'A little height keeps a tree’s roots out of the water. The water then does the shaping: the tall, blunt end faces upstream and a tail of smaller plants trails off downstream. How the high spot got there is still argued. Many islands sit on a bump in the limestone. Some sit over a hollow filled with peat. And many began or grew during droughts that lasted centuries.',
    look: 'A dark hump of trees standing out of the sawgrass, taller at one end.',
    facts: [['Long side', 'Lines up with the flow'], ['Age', 'Most 1,000 to 2,000 years, some far older'], ['Across the Everglades since 1950', 'About half lost or damaged']] },
  { id: 'taylor', name: 'Taylor Slough', at: [539792, 2805036], up: 0, r: 2500, views: ['sky', 'above'], photo: 'anhinga-trail',
    ask: 'Why are there two rivers of grass?',
    what: 'The park’s second slough, smaller and narrower than Shark River Slough. It carries fresh water south to Florida Bay.',
    why: 'Higher rock stands between the two. A belt of bare, pitted limestone called the Rocky Glades lies between them, and it floods for only part of the year. The deeper, longer-lasting water lies on either side of it: the big slough to the west, and this one to the east.',
    look: 'Lily pads and open water beside the boardwalk of the Anhinga Trail, at Royal Palm.',
    facts: [['Empties into', 'Florida Bay'], ['Anhinga Trail', '0.8 miles, there and back']] },
  { id: 'pine', name: 'Long Pine Key', at: [531563, 2810274], up: 0, r: 4000, views: ['sky', 'above'], photo: 'long-pine-key',
    ask: 'Why do pines grow here and not in the marsh?',
    what: 'A low ridge of bare limestone with a forest of slash pine on it. It is the far end of the same ridge that Miami is built on.',
    why: 'The ridge began as a bank of lime sand on the sea floor about 125,000 years ago. It stands only a few feet above the marsh, but that keeps it dry for most of the year. Pines need that, and they need fire. Where fire is kept out, broad-leaved trees shade out the young pines and take over.',
    look: 'A line of tall, thin pines standing above the grass.',
    facts: [['Rock', 'Limestone, bare at the surface'], ['The whole ridge', '5 to 20 feet above the sea'], ['Under water', 'Up to 60 days a year']] },
  { id: 'mahogany', name: 'Mahogany Hammock', at: [516739, 2800620], up: 0, r: 500, views: ['sky', 'above'], photo: 'mahogany-hammock',
    ask: 'How does a jungle grow in a marsh?',
    what: 'A hammock: a dense island of broad-leaved trees, many of them tropical, on ground a little higher than the wet prairie around it.',
    why: 'The rise is only inches, but hammocks rarely flood, so trees that cannot stand wet roots can live here. The trees then guard themselves. Acids from their rotting leaves dissolve the limestone around the edge and leave a moat, and the moat keeps fire out.',
    look: 'A boardwalk that leaves the open prairie and is in deep shade within a few steps.',
    facts: [['Rise', 'A few inches'], ['Trees', 'Mahogany, gumbo limbo']] },
  { id: 'reef', name: 'Rock Reef Pass', at: [525076, 2813090], up: 0, r: 800, views: ['sky', 'above'], photo: 'rock-reef-pass',
    ask: 'What is a pass doing at 3 feet?',
    what: 'A gap in a low ridge of limestone, crossed by the park road. The road sign gives its height above the sea: 3 feet.',
    why: 'There are about 20 ridges like this in south Florida. Each is 6 to 12 miles long, a few hundred feet wide and only 3 to 5 feet high, and they lie across the flow of the water. Nobody knows what made them. In country this flat, a ridge that size is enough to change what grows on it.',
    look: 'The brown road sign. Without it you would not know you had crossed a ridge.',
    facts: [['Height', '3 feet above the sea'], ['Ridges like it', 'About 20'], ['How they formed', 'Not known']] },
  { id: 'coast', name: 'Ten Thousand Islands', at: [451730, 2860126], up: 0, r: 9000, views: ['above'], photo: 'ten-thousand-islands',
    ask: 'Where does the fresh water meet the sea?',
    what: 'A maze of mangrove islands and tidal creeks along about 60 miles of the Gulf coast. Fresh water from Big Cypress Swamp reaches the sea here, and the river of grass reaches it farther south, on the same mangrove coast.',
    why: 'Mangroves are trees that can live in salt water. They grow where fresh water from the land mixes with the tide, and the park holds the largest unbroken stretch of protected mangrove forest in the Western Hemisphere. The line between marsh and mangrove is moving inland, as the sea rises and less fresh water arrives to hold it back.',
    look: 'Low green islands across shallow water, each one a clump of mangroves.',
    facts: [['Coast', 'About 60 miles'], ['Mangrove forest', 'Largest protected in the hemisphere']] },
  { id: 'bay', name: 'Florida Bay', at: [516750, 2763402], up: 0, r: 15000, views: ['above'], photo: 'florida-bay',
    ask: 'Was Florida Bay once part of the Everglades?',
    what: 'A wide, shallow bay between the mainland and the Florida Keys. Most of it is only a few feet deep.',
    why: 'Yes. When the sea was lower this was land, and fresh-water marsh like today’s Everglades grew on it. Some of the oldest fresh-water peat in south Florida, 6,000 to 7,000 years old, lies under the bay’s mud. Then the rising sea covered it. The bay still depends on fresh water from the sloughs, and by one estimate gets about half of what it did a century ago.',
    look: 'Calm, pale water with low mangrove islands, called keys, on the horizon.',
    facts: [['In the park', 'More than 800 square miles'], ['Average depth', '3 to 5 feet']] },
  // Written from rows already in the ledger: the tower's place and the slope of the land.
  { id: 'tower', name: 'Shark Valley tower', at: [523443, 2837619], up: 0, r: 400, views: ['sky', 'above'], photo: 'shark-valley-tower',
    what: 'An observation tower in the middle of Shark River Slough, 7 miles south of the Tamiami Trail.',
    why: 'From the top the land looks level in every direction, because it very nearly is. It drops by less than 2 inches in a mile. The only high ground is under the tree islands, and it rises above the marsh by less than 3 feet.',
    look: 'Small clumps of trees far out in the grass. Each one is a tree island.',
    facts: [['South of the Tamiami Trail', '7 miles'], ['Slope of the land', 'Under 2 inches a mile']] },
  { id: 'pahayokee', name: 'Pa-hay-okee Overlook', at: [521723, 2813869], up: 0, r: 400, views: ['sky', 'above'], photo: 'pa-hay-okee',
    what: 'A raised platform 13 miles down the main park road, looking over wet prairie dotted with small cypress trees.',
    why: 'The trees are dwarf cypress. The Park Service says they grow thinly, in poor soil on drier land. A cypress is a conifer that can live in standing water, and it drops its needles in winter.',
    look: 'Small gray trees standing far apart in the grass. Bare ones are not dead.',
    facts: [['From the park entrance', '13 miles'], ['The trees', 'Dwarf cypress']] },
  // The label stands where the road passes the Shark Valley entrance. The bridges are farther east, at a place no source we opened pins down.
  { id: 'trail', name: 'Tamiami Trail', at: [523639, 2849308], up: 0, r: 3000, views: ['sky', 'above'], photo: 'tamiami-bridge',
    ask: 'How did a road dam a river?',
    what: 'The highway across the Everglades, finished in 1928. It was built on a bank of rock dug from a canal beside it, and for 25 miles the bank stood across the path of the water.',
    why: 'Water could pass only through pipes and gates, so too little reached the park and it arrived in the wrong places. Since 2013 parts of the road have been lifted onto bridges, a little over 3 miles of them by 2019, so that water can spread out under it again. The Park Service says the bridges raised the flow into the park by 80 percent.',
    look: 'A straight road with a canal beside it, and bridges where there used to be a bank.',
    facts: [['Finished', '1928'], ['In the water’s way', '25 miles'], ['First bridge', '1 mile long, 2013']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find in a land with no hills, and how each came to be there.', list: ['shark', 'island', 'taylor', 'pine', 'coast', 'trail'] };

/** The questions under the picture. */
export const QUESTIONS = [
  { id: 'mat', q: 'What is the spongy mat on the water?', photo: 'everglades-periphyton',
    a: ['Periphyton. It is a living mat of algae, bacteria and other tiny things that grows on anything under water. Small animals, tadpoles and some fish feed on it, so much of the marsh’s food starts here.',
      'It also makes soil. The mat holds lime, the stuff of limestone. When it dries out and rots in the dry season, the lime is left behind as a pale mud called marl. Marl builds up where the ground floods for only part of the year. Where water stands nearly all year, dead plants pile up as dark peat instead.'] },
  { id: 'holes', q: 'Why is the rock full of holes?', photo: 'everglades-solution-hole',
    a: ['Water dissolved it. Rotting plants make weak acids, and limestone slowly dissolves in acid. The pits are called solution holes.',
      'Most of them formed when the sea was lower and the rock stood high and dry. Many have since filled with peat or marl. The open ones matter in the dry season. They hold water after the marsh around them has dried, fish and other water animals shelter in them, and from there they spread out again when the rains come back.'] },
  { id: 'domes', q: 'Why do cypress trees grow in domes?', photo: 'everglades-cypress-dome',
    a: ['Because of a hollow in the rock. Where the limestone has dissolved into a round dip, the water is deepest in the middle and stays for six to nine months of the year. The cypress in the middle grow tallest and the ones around the edge stay short, so the whole stand is shaped like a dome.',
      'A cypress is a conifer that drops its needles in winter and can live in standing water. On thin soil out on the prairie the same kind of tree stays small and thinly scattered. Those are the dwarf cypress you see from the Pa-hay-okee Overlook.'] },
  { id: 'left', q: 'How much of the Everglades is left?', photo: 'everglades-canal',
    a: ['About half. The rest was drained, mostly for farms south of Lake Okeechobee and for the cities along the east coast. The park, at the south end, covers about 1.5 million acres.',
      'What is left gets less water, and gets it at different times. Estimates are that 90 to 95 percent of the wading birds are gone. The plan Congress approved in 2000 to store water and send more of it south was priced at about 8 billion dollars and meant to take 30 years. The latest estimate given to Congress is about 23 billion dollars and about 50 years.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'How fast does the water really move?',
    a: ['Slowly, and it depends on the season. The Park Service gives about 100 feet a day in winter and up to a mile a day in summer. U.S. Geological Survey scientists who kept flow meters in Shark River Slough through the wet seasons of 1999 to 2003 measured an average of a little under half an inch a second. That is about 0.6 miles a day.',
      'The slope explains it. From Lake Okeechobee to Florida Bay the land drops 12 to 14 feet in about 100 miles, and thick plants slow the water further. The level goes up and down more than it goes along. A computer model of the Everglades before the canals has the water in the slough rising and falling by about 2 feet between the wet season, roughly June to October, and the dry.'] },
  { q: 'When did the Everglades begin?',
    a: ['About 5,000 years ago is the usual answer. It is the age of the oldest peat across most of the marsh. One review of the evidence puts the beginning at about 7,000 years ago, from peat that now lies under Florida Bay. A state guide dates the first peat near Lake Okeechobee to at least 5,500 years.',
      'What the dates share is the cause. The marsh could not exist until the sea had risen far enough to slow the drainage of the land. And it was not the first. Older layers of rock show that fresh-water wetlands have come and gone here for the last few million years.'] },
  { q: 'How do tree islands start?',
    a: ['Nobody is sure, and probably not all in the same way. Many teardrop islands sit on a bump in the limestone, though not all do. Others seem to have begun as a patch of marsh that dried out during a long drought, long enough for shrubs and then trees to take hold and build the ground up with their own litter.',
      'One idea is that people helped build the islands by living on them. Archaeologists have found the remains of camps more than 5,000 years old on tree islands in the park, and a 2011 study proposed that such heaps of refuse were what started some islands. A study of pollen from two other islands found that their trees arrived about 3,800 years ago, before any sign of people there. Both may be true of different islands, and the argument is not over. Once trees are there the island feeds itself: it gathers far more of the scarce plant food phosphorus than the marsh around it, and whether that comes mostly from roosting birds or from water drawn in by the roots is another open question. A 2016 paper still calls the forming and spacing of tree islands poorly understood.'] },
  { q: 'Who was here before the park?',
    a: ['People have lived in the Everglades for about as long as there has been a marsh: camps on its tree islands are more than 5,000 years old. When the Spanish arrived in the 1500s, the Calusa held the southwest coast and the Tequesta the southeast. The Calusa lived among the mangroves and laid out their towns with ridges, mounds and platforms built of shell. Shell mounds are still in the park. European diseases devastated both peoples, and by the late 1700s most of the survivors had left or moved deeper into the Everglades.',
      'The Seminole and the Miccosukee are here today. The Seminole Tribe says its people have lived in Florida for thousands of years, and counts the Calusa among its ancestors. The Miccosukee Tribe says U.S. invasions pushed its people to the far south of their lands, where they lived in small groups, in temporary “hammock style” camps spread through the river of grass. The Seminole Tribe says of its people that they remained “free and Unconquered”. The park dates from 1947. Marjory Stoneman Douglas’s book The Everglades: River of Grass came out that year, and President Truman dedicated the park a month later. The Park Service calls it the first large American wilderness set aside for the life in it and not for its scenery.'] },
];

/** The slice across the marsh with water that rises and falls. swing: how far the water rises and falls in a year, in inches. low: the month the water is lowest at the end of
 *  (5 is May). rise: how many months it then takes to reach its highest. kinds: each kind of ground, with the months of a year it is under water, the middle of its published range. */
export const WATER = { swing: 24, low: 5, rise: 4.5, kinds: { slough: 12, ridge: 7.5, prairie: 4.5, dome: 7.5, pine: 1.5, hammock: 0 } };

/** The slice across the marsh with water that rises and falls: for whoever draws it. */
export const WATER_WORDS = {
  waterIntro: 'A slice across the Everglades, about a mile wide and only a few feet tall. Raise and lower the water as the seasons do, and watch which ground stays wet. A few inches decide whether lilies, sawgrass, cypress, pines or a hardwood forest will grow.',
  waterNote: 'A drawing of the idea, stretched hundreds of times taller than it is wide. Each kind of ground is set at the height that floods it for about as long as published accounts say. It is not a survey of one place, and real years are wetter or drier than this.',
};

export const PHOTOS = {
  'everglades-from-above': { alt: 'South Florida from straight above: a broad green and brown marsh streaked along the line of its flow, a gray city edge on the east and a fringe of dark mangrove on the coast', caption: 'Aerial survey images, joined. Offshore in the west, where the survey stops, the frame is filled with flat color.', by: 'U.S. Department of Agriculture (NAIP)', date: 'The 2022 survey', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer' },
  'shark-valley-tower': { alt: 'Flat marsh to the horizon under a wide cloudy sky, with a band of low trees and a pond in front and small clumps of trees far out in the grass', caption: 'From the Shark Valley tower.', by: 'G. DeFalco, National Park Service', date: 'May 2018', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Shark_Valley_Tower_View_NPS_Photo_G_DeFalco_(42475572211).jpg' },
  'pa-hay-okee': { alt: 'A flat wet prairie of grass and shallow pools reaching the horizon, with a few small cypress trees with rust-brown needles standing in it', caption: 'From the platform at Pa-hay-okee, in late September 2017.', by: 'National Park Service', date: 'September 2017', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:View_from_Pa_hay_okee_(40513101205).jpg' },
  'shark-river-slough': { alt: 'Tall tan sawgrass filling the view, with a rounded island of trees standing out of it and more tree islands along the horizon', caption: 'Sawgrass and a tree island in Shark River Slough.', by: 'National Park Service', date: 'March 2005', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Shark_River_Slough,_NPSPhoto_(9099482643).jpg' },
  'everglades-tree-island': { alt: 'A dense bank of low green trees rising behind tall grass that is bending in the wind', caption: 'The edge of a tree island. Cut from a taller photograph.', by: 'National Park Service', date: 'November 2023', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Tree_island_(53409283100).jpg' },
  'anhinga-trail': { alt: 'Still water covered with lily pads at sunset, with a wooden boardwalk along the left and low trees behind', caption: 'The Anhinga Trail at Royal Palm.', by: 'Dylann Turffs, National Park Service', date: 'April 2020', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Anhinga_Trail_(49831321678).jpg' },
  'long-pine-key': { alt: 'A long stand of tall thin pines lit orange by low sun, behind a field of green grass, under heavy blue clouds', caption: 'Pine rockland in the park.', by: 'National Park Service', date: 'May 2019', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Pine_Rocklands_(53632251998).jpg' },
  'mahogany-hammock': { alt: 'A wooden boardwalk with railings winding into dense forest of palms and broad-leaved trees', caption: 'The boardwalk at Mahogany Hammock.', by: 'National Park Service', date: 'March 2006', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Mahogany_Hammock_Boardwalk_(4),_NPSPhoto_(9258041290).jpg' },
  'rock-reef-pass': { alt: 'A brown road sign reading Rock Reef Pass, Elevation 3 feet, in front of palms and cypress', by: 'G. Gardner, National Park Service', date: 'September 2007', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Rock_Reef_Pass,_NPSphoto,_G_Gardner_(9103294900).jpg' },
  'ten-thousand-islands': { alt: 'Pale shallow sea with a low green island on the horizon, framed by mangrove leaves and a strip of white sand', caption: 'A mangrove island in the Ten Thousand Islands.', by: 'D. Grimes, National Park Service', date: 'March 2005', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Mangrove_Island,_Ten_Thousand_Islands,_NPSPhoto,_D.Grimes_(9099546183).jpg' },
  'florida-bay': { alt: 'Glassy shallow water reflecting a line of white clouds, with a low mangrove island on the left', by: 'National Park Service', date: 'February 2010', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Florida_Bay_(1),_NPSPhoto_(9250055084).jpg' },
  'tamiami-bridge': { alt: 'A row of concrete bridge piers standing behind a canal, with scrub behind them and a blue sky', caption: 'Piers of the first Tamiami Trail bridge going up beside the old road.', by: 'National Park Service', date: '2011', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Tamiami_Bridge_Construction_(1),_NPSPhoto,_2011_(9247381971).jpg' },
  'everglades-periphyton': { alt: 'Shallow clear water crowded with pale, sausage-shaped mats, with green marsh and a line of trees beyond', by: 'National Park Service', date: 'Date not recorded', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Periphyton,_NPSPhoto_(9101393146).jpg' },
  'everglades-solution-hole': { alt: 'Pale, pitted limestone with round holes in it, one holding dark water, gripped by the roots of small trees', by: 'G. Gardner, National Park Service', date: 'April 2012', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Solution_hole,_NPSphoto,_G_Gardner_(9101065725).jpg' },
  'everglades-cypress-dome': { alt: 'A rounded hump of trees, tallest in the middle, rising out of morning mist behind a golden prairie with a few small cypress', by: 'Dylann Turffs, National Park Service', date: 'April 2019', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Cypress_dome_(49831324261).jpg' },
  'everglades-canal': { alt: 'A straight dark canal with a pump station and gates, seen from the air, with plowed fields on one side and green marsh on the other', caption: 'A canal and pump station at the edge of the Everglades.', by: 'R. Cammauf, National Park Service', date: 'March 2005', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Levees,_Dikes_and_Dams_(7),_NPSPhoto,_R._Cammauf_(9247366697).jpg' },
};
