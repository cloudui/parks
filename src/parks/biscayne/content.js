// Everything the Biscayne page says. docs/facts/biscayne.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 17: named places from the USGS names database, the Park Service's own pages or OpenStreetMap (the ledger says which), cameras from each photograph's own position or estimated from what it shows.

/** Where the camera is. The first view looks straight down, and its photograph is a satellite picture cut to the detailed land (scripts/terrain/biscayne.mjs),
 *  so the two can be laid over each other. `aloft` says the camera is not standing on the ground; `air` is how far it sees before haze. */
export const VIEWS = {
  sky: {
    name: 'From space', at: [578000, 2821000], aloft: true, near: 200, eye: 31177, yaw: 0, pitch: -90, roll: 0, vfov: 60, air: 400000, photo: 'biscayne-from-space', size: [1920, 1728], split: 0.5,
    say: 'Straight down from a satellite, with north at the top. The frame is 25 miles across: the mainland, the bay, the keys, the reef, then deep water.',
  },
  above: { name: 'From above', orbit: { target: [577000, 2817000, 0], radius: 30000, az: 22, el: 30, round: true }, say: 'Not a place you can stand. Drag to turn the land. Heights are stretched 20 times, and less in deep water.' },
};

/** The four moments. u is the place on the slider; state.sea is the height of the sea in meters above today's (history.js draws it); the same heights are on SEA_CURVE below. `years` before today. */
export const MOMENTS = [
  // Drawing: the sea about 25 feet (7.5 m) above today's, over today's land and sea floor. Everything in the detailed frame is under water, the mainland shore included; a reef is growing along the line where the keys now stand.
  // Known: the height of the sea here, to within a few feet (at least 6.6 m, perhaps 8.3 m, from the rocks of the Keys), and that the reef and the sandbars date from this high sea. Guessed: the shape of the bottom. Today's keys are what is left of that reef after 120,000 years of weather, and today's bay floor and shelf carry younger sediment and younger reefs.
  { u: 0, years: 125000, state: { sea: 7.5 }, label: 'About 125,000 years ago', tick: '125,000', title: 'A reef under a higher sea',
    text: 'There are no islands and no bay. The sea stands about 25 feet higher than today and covers everything in this picture. Where the keys will be, corals are building a reef.',
    why: 'This was the last warm spell between ice ages. Less of the world’s water was frozen on land, so the sea was higher: the rocks here say by at least 22 feet, perhaps 27. It covered southern Florida, and the nearest shore was 100 miles or more to the north. Star corals and brain corals built a long ridge of limestone, which geologists call the Key Largo Limestone. West of it, tides swept tiny round grains of lime into sandbars. Those hardened into the Miami Limestone, the rock under the mainland. The sea floor drawn here is today’s. Nobody can map the one the corals grew on.' },
  // Drawing: the sea 440 feet (134 m) below today's; other reconstructions say 120 to 130 m. The bay, the keys' ridge, the shelf and the reef line are all dry land; the shore is on the steep slope east of today's reef, about 7 miles east of Elliott Key on the line east from Convoy Point.
  // Known: the worldwide low, about 134 m below today between 29,000 and 21,000 years ago (some reconstructions say about 120 to 130 m). Guessed: the shore's place, which is today's sea floor read at that depth (ours), and the look of the land. The Park Service says the bay floor was "probably a broad, dry savannah". The living reef and the bay's sediment were not there yet.
  { u: 0.4, years: 21000, state: { sea: -134 }, label: 'About 21,000 years ago', tick: '21,000', title: 'A ridge on dry land',
    text: 'The sea is more than 400 feet lower. The floor of the bay is dry land, probably open grassland, and the old reef is a low, rocky ridge along its east side. The shore is about 7 miles east of the ridge, down the slope beyond where today’s reef will grow.',
    why: 'Ice sheets had taken so much water that the sea fell 400 to 440 feet. It fell slowly from about 29,000 years ago and was lowest about 21,000 years ago. The reef had died long before, when the water first left it. Rain slowly dissolved the bare rock and left a hard crust on it. On the way down, the sea came back at least twice, about 105,000 and 85,000 years ago, to within 30 to 50 feet of today’s level. Corals then built new reefs along the edge of the shelf, the shallow sea floor east of the keys, but the water never reached this ridge. Where we put the shore is our own reading of today’s sea floor.' },
  // Drawing: the sea about 11 feet (3.25 m) below today's, from the local curve; a second source says 4 m. The shelf east of the keys is under water and corals grow at its edge; the ridge stands out as a strip of land wider than today's keys; water is only starting to stand in the hollow of the bay.
  // Known: the local sea-level curve (about 7 m below today 7,000 years ago, rising 1.2 mm a year to 0.75 m below 2,000 years ago, from dated mangrove peat and soil crust; a second source says 4 m below at 4,000 years), and that Long Reef dates from about 6,000 years ago. Loose: when the bay began to fill. Sources say about 6,000, about 4,000, and 5,000 to 3,000 years ago.
  // Careful: today's bay floor is sediment over rock and is nowhere much more than 13 feet down, so this sea drawn over today's floor leaves the bay almost dry. The rock floor is 3 m down at the south end and more than 6 m down near Key Biscayne, so in fact water already stood in the northern part. To show water there, the bay floor has to be drawn at the rock, not at today's mud.
  { u: 0.78, years: 4000, state: { sea: -3.25 }, label: 'About 4,000 years ago', tick: '4,000', title: 'The sea comes back',
    text: 'The sea is about 11 feet below today’s level and still rising. It has already covered the shelf east of the ridge, where corals are growing again. Now it is coming over the low north end of the ridge, and through the gaps in it, into the hollow behind. The bay is starting to fill.',
    why: 'As the ice melted, the sea rose fast, then more slowly. It spread across the shelf here about 7,000 years ago, and corals took hold on the drowned rock: Long Reef dates from about 6,000 years ago. When the bay began to fill is less certain. Sources say about 6,000 years ago, about 4,000, or between 5,000 and 3,000. The rock floor of the bay lies about 20 feet down near Key Biscayne and 10 feet down at the south end, so the north probably flooded first. Since then, mud and sand have built up on that floor. Mangroves lined the shore and moved inland ahead of the water.' },
  // Drawing: today's land and sea floor with the sea where it is.
  { u: 1, years: 0, state: { sea: 0 }, label: 'Today', tick: 'Today', title: 'Biscayne',
    text: 'A shallow bay, a line of low islands made of old reef, a living reef 4 or 5 miles beyond them, and then the drop into the Straits of Florida. The park is 95 percent water.',
    why: 'The sea is still rising. At Key West it came up about a foot between the 1840s and the 1990s. Most of the dry land in the Keys is less than 3 feet above it, and one study reckoned that a rise of 6 or 7 feet would leave all but a few of the islands under water. Corals could then grow on the ridge again, as they did 125,000 years ago.' },
];

/** What to look at. `at` is where the label's line touches the land or water; views lists where it can be seen from. */
export const LANDMARKS = [
  { id: 'elliott', name: 'Elliott Key', at: [578142, 2809556], up: 0, r: 1500, views: ['sky', 'above'], photo: 'elliott-key',
    ask: 'Why is Elliott Key so long and thin?',
    what: 'The park’s largest island, about 7 miles long and roughly half a mile wide. It is often counted as the first of the Florida Keys.',
    why: 'It is a piece of the old reef. The reef grew as a line along the edge of the shallows, facing the open sea, and the islands left from it keep that line. Key Largo, the next big island to the south, is part of the same ridge.',
    look: 'Gray, pitted rock at the water’s edge, with the honeycomb patterns of coral in it.',
    facts: [['Length', 'about 7 miles'], ['Rock', 'Key Largo Limestone, about 125,000 years old']] },
  { id: 'creek', name: 'Caesar Creek', at: [577506, 2808246], up: 0, r: 400, views: ['sky', 'above'],
    what: 'The channel at the south end of Elliott Key, where the tide runs between the bay and the ocean.',
    why: 'The old reef was never one unbroken wall. When the sea rose again it came through the low places in the ridge, and those gaps became the tidal channels between the keys.',
    look: 'Pale flats on either side of a darker channel. Shallow water over sand looks light, and deeper water looks dark.',
    facts: [['Named for', 'Black Caesar, a pirate of legend']] },
  { id: 'bocachita', name: 'Boca Chita Key', at: [582788, 2823308], up: 0, r: 250, views: ['sky', 'above'], photo: 'boca-chita-lighthouse',
    what: 'A small island with a walled harbor and a 65-foot lighthouse at its mouth. It is the most visited island in the park.',
    why: 'The islands change here. From Elliott Key south, the keys are hard reef rock. From Sands Key north to Soldier Key the Park Service calls them transitional: part rock key and part sand island, like the barrier beaches of Miami farther north. Soldier Key is the last place the old reef shows above water.',
    look: 'The lighthouse at the harbor mouth, with Miami’s towers on the horizon behind it.',
    facts: [['Lighthouse', '65 feet tall, built in the late 1930s']] },
  { id: 'mangrove', name: 'The mangrove shore', at: [566958, 2816556], up: 0, r: 600, views: ['sky', 'above'], photo: 'biscayne-mangroves',
    ask: 'What are the trees standing in the water?',
    what: 'Mangroves: trees that can live in salt water. They line the mainland side of the bay, and the park holds one of the longest unbroken stretches left on Florida’s east coast.',
    why: 'The red mangrove grows farthest out, in water up to 3 feet deep, propped on arching roots. The tangle of roots slows the water so that mud settles out, which helps keep the bay clear. As the sea rose over the last few thousand years, this shore moved inland with it.',
    look: 'Arching roots at the waterline, and long green seedlings shaped like cigars hanging from the branches.',
    facts: [['Three kinds', 'red, black and white'], ['Red mangroves grow in water', 'up to 3 feet deep']] },
  { id: 'reef', name: 'Long Reef', at: [588313, 2814201], up: 0, r: 800, views: ['sky', 'above'], photo: 'biscayne-shipwreck',
    ask: 'Why did so many ships wreck here?',
    what: 'Part of the living reef, about 4.5 miles east of Elliott Key and more than 13 miles from the mainland. Two wrecks on the park’s Maritime Heritage Trail lie on it: the steamer Lugano, lost in 1913, and the schooner Mandalay, lost in 1966.',
    why: 'The reef comes up almost to the surface, miles from any shore, with deep water right beside it. Both ships were off course when they struck. The corals are newcomers. They took hold about 6,000 years ago, after the rising sea covered the shelf, and along this coast they are a thin layer on older reef rock.',
    look: 'A band of pale water and breaking waves, with dark blue just beyond it.',
    facts: [['Reef began growing', 'about 6,000 years ago'], ['Lugano', 'March 9, 1913'], ['Mandalay', 'January 1, 1966']] },
  { id: 'fowey', name: 'Fowey Rocks Light', at: [590708, 2830724], up: 0, r: 150, views: ['sky', 'above'], photo: 'fowey-rocks-light',
    ask: 'Why is there a lighthouse out at sea?',
    what: 'An iron lighthouse standing on legs on the reef, 4 miles east of Soldier Key. It was first lit in 1878 and still works.',
    why: 'The older lighthouse at Cape Florida stood on the shore, and ships did not need warning of the shore. They needed warning of the reef, miles out. So this one was built on the reef itself. While it was going up, the ship Arratoon Apcar ran aground a few hundred yards from the workers.',
    look: 'A rust-brown frame with a white house inside it, alone on the water.',
    facts: [['Built', '1875 to 1878'], ['Height above the water', '130 feet']] },
  { id: 'stiltsville', name: 'Stiltsville', at: [583258, 2837314], up: 0, r: 800, views: ['sky', 'above'], photo: 'stiltsville',
    ask: 'Why are there houses standing in the bay?',
    what: 'A few wooden houses on legs, standing in open water a little over a mile from Cape Florida.',
    why: 'The water there is only a few feet deep. The houses stand on the Safety Valve, a 9-mile belt of sandbanks and channels across the mouth of the bay, which began to build up about 4,000 years ago. The first shack went up in the 1930s. By 1960 there were 27 buildings, among them clubs that the police raided more than once. Hurricanes and fires took most of them.',
    look: 'Boxes on stilts, low on the horizon south of Key Biscayne.',
    facts: [['Most buildings', '27, in 1960'], ['Standing after Hurricane Andrew, 1992', '7']] },
  { id: 'jones', name: 'Jones Lagoon', at: [575983, 2806309], up: 0, r: 600, views: ['sky', 'above'], photo: 'jones-lagoon',
    ask: 'Who were the Joneses of Porgy Key?',
    what: 'A shallow lagoon among mangrove islands south of Caesar Creek. It is named for a Black family who farmed and fished here for nearly a century.',
    why: 'Israel Lafayette Jones bought Porgy Key in 1897 for $300, then Old Rhodes Key and Totten Key, and cleared the land by hand to grow pineapples and key limes. His sons Arthur and Lancelot carried on, and later worked as fishing guides. In 1970 Lancelot Jones and his sister-in-law sold their land to the National Park Service because they believed it should be preserved. He lived here until Hurricane Andrew, in 1992.',
    look: 'Still, clear water with the bottom showing through, ringed by mangroves.',
    facts: [['Porgy Key bought', '1897, for $300'], ['Sold to the Park Service', '1970']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find from a boat or from the air, and how each came to be there.', list: ['elliott', 'mangrove', 'reef', 'fowey', 'stiltsville', 'jones'] };

/** The questions under the picture. */
export const QUESTIONS = [
  { id: 'rock', q: 'What are these islands made of?', photo: 'elliott-key-fossil-coral',
    a: ['Old coral reef. Look closely at the gray rock on the shore of Elliott Key and you can make out the skeletons of corals. Elsewhere in the Keys, many still stand the way they grew. The main builder was star coral, with brain corals among it. Geologists call the rock the Key Largo Limestone.',
      'The reef grew about 125,000 years ago, when the sea was about 25 feet higher. The age comes from uranium in the coral skeletons, which decays at a known rate. Most of the park’s 40 or so keys are made of this rock.'] },
  { id: 'shallow', q: 'Why is the bay so shallow?', photo: 'biscayne-bay-seagrass',
    a: ['It is a shallow dish of rock that the sea has only lately filled. The bay lies in a hollow between two low ridges of limestone, the mainland and the keys. Its rock floor is only about 10 to 20 feet down. The water averages about 6 feet deep and is nowhere naturally deeper than about 13.',
      'No large river brings in mud or sand. Nearly all the sediment on the bottom is made in the bay itself, from the shells and skeletons of things that live there. Where it is more than a few inches thick, seagrass grows in meadows. Over much of the middle of the bay the rock is bare, or lies under less than 6 inches of sand, because storms keep sweeping it clean.'] },
  { id: 'lighthouse', q: 'Who built the lighthouse on Boca Chita Key?', photo: 'boca-chita-honeywell',
    a: ['Mark Honeywell, a wealthy industrialist, who bought the island in 1937 and made it a weekend retreat. Along with the lighthouse he built a chapel, a picnic pavilion and a stone wall, and set up a cannon. The Park Service calls the lighthouse ornamental. It is 65 feet tall.',
      'The working light is nearly 7 miles to the northeast, out on the reef at Fowey Rocks. Boca Chita was one of several retreats the wealthy built around Miami in those years, and Adams Key had another. The Jones brothers of Porgy Key worked as fishing guides from 1935, and Lancelot Jones fished with Herbert Hoover, Lyndon Johnson and Richard Nixon.'] },
  { id: 'park', q: 'Why is there no road to these islands?', photo: 'biscayne-aerial',
    a: ['People fought to keep it that way. The railroad to Key West bypassed these keys. In the 1950s and 1960s came plans for hotels and roads, a jetport on 8,000 acres of dredged bay bottom, and a seaport called Seadade, with a channel 40 feet deep cut through the bay. In 1961 landowners voted to make the islands a city, Islandia.',
      'A small group of local people argued for a park instead. As they gained ground, landowners bulldozed a strip six lanes wide down the middle of Elliott Key. It is still called Spite Highway. President Johnson signed the law creating Biscayne National Monument on October 18, 1968, and it became a national park in 1980. The bulldozed strip has grown back into forest and is now a trail.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'How do we know how high the sea stood?',
    a: ['A fossil reef is a high-water mark. On Windley Key, about 40 miles southwest of Elliott Key, the top of the old reef is 18 feet above the sea, and the corals in it are kinds that need at least 10 feet of water over them. So the sea stood at least 28 feet higher there, by the U.S. Geological Survey’s reckoning. A fuller study of the Keys, published in 2011, gives a little less: at least 22 feet and perhaps 27. In Miami, an old shoreline in the rock is about 25 feet up. Florida suits this kind of measuring because the ground itself has hardly risen or sunk since.',
      'The worldwide figure is harder, and geologists still argue about it. The great ice sheets bend the Earth’s crust and tug at the ocean, so the sea did not rise by the same amount everywhere. Several studies put the worldwide rise at 20 to 30 feet. A 2021 study of old shorelines in the Bahamas put it at 4 to 17 feet.'] },
  { q: 'Was the old reef like the one offshore today?',
    a: ['Not quite, and geologists have argued over why since the 1960s. The crest of the living outer reef was built by elkhorn coral, which needs breaking waves and grows mostly in less than about 16 feet of water. The rock of the keys has almost none. Its main builder is star coral, which likes calmer water.',
      'One early reading was that the old reef grew in deeper water, 20 to 50 feet down. Another was that it was a line of patch reefs sheltered behind an outer reef that has since worn away. The view in a 1997 U.S. Geological Survey review is that it grew in shallow water along the edge of the shelf, and that elkhorn coral was kept off it by harsh water, too hot or too cold, coming off the wide flooded platform behind. The same review says the Key Largo reef has no counterpart living today.'] },
  { q: 'Is the living reef growing on top of the old one?',
    a: ['Not on the reef that made the keys. The living reef is 4 or 5 miles seaward of it, at the edge of the shelf. The rock under it, where it has been drilled from Key Largo southward, is reef of a middle age. It grew about 105,000 to 80,000 years ago, when the sea came back to within 30 to 50 feet of today’s level but did not reach the keys.',
      'So there are three generations of reef here: the keys, from about 125,000 years ago; the buried reefs at the shelf edge; and the present reef, a thin layer less than 10,000 years old. Most of that had stopped building upward by about 3,000 years ago. No coral from between about 78,000 and 9,600 years ago has been found on this shelf, most likely because it was dry land. The U.S. Geological Survey has drilled patch reefs, the small separate reefs behind the main line, inside the park. We found no date for the older rock under the park’s outer reef.'] },
  { q: 'When did the bay fill, and how is that known?',
    a: ['Roughly 6,000 to 3,000 years ago, and the sources do not agree more closely than that. A 1986 county report, drawing on earlier studies of the bay, says seawater began to enter about 6,000 years ago. U.S. Geological Survey publications say between 5,000 and 3,000 years ago, and about 4,000. They may be describing different parts of the bay, since its rock floor is twice as deep in the north as in the south.',
      'The sea’s height comes from mangrove peat. Mangroves grow only at the water’s edge, so old peat found under water marks where the shore once was, and the carbon in it can be dated. In the Keys such peat, and the crust that forms on bare rock, show the sea about 23 feet lower 7,000 years ago and about 2.5 feet lower 2,000 years ago. Newer cores of mangrove peat at Swan Key, inside the park, show the sea rising about 16 feet in the last 5,000 years, against about 12 feet at a key farther south. Why the two differ is not settled. In 2005 a Park Service review said the park’s old shorelines still needed to be dated and mapped.'] },
];

/** The sea goes up and down across a section of the park: see sea.js. */
export const SEA_WORDS = {
  seaIntro: 'Here is the park cut through from west to east: the mainland at Convoy Point, the bay, Elliott Key, the reef, and the slope into deep water. Move the sea through the last 125,000 years. Watch which ground is dry, where the shore stands, and where coral has the shallow, sunlit water it needs.',
  seaNote: 'Today’s ground with the sea moved across it, and heights stretched many times. The sea floor of each time was different. Between the dated points the sea’s height is uncertain by 60 feet or more. About 90,000 to 80,000 years ago the line follows corals dated off Florida, which put the sea 70 to 105 feet higher than a worldwide average does.',
};

/** The sea's height through time: [years ago, meters above today's sea]. Florida's own evidence where there is any, a worldwide average where there is not:
 *  125,000 to 116,000: the rocks of the Keys, which show the sea well above today's for at least 9,000 years. 110,000, 100,000, 75,000 to 24,000 and
 *  16,000 to 11,000: a stack of seven worldwide records, each point give or take about 10 m and more. 106,500 to 80,000: the depths at which dated corals
 *  grew at Florida's shelf edge, which stand far above the stack. 21,000: the worldwide low. 7,000 to today: mangrove peat in the Upper Keys.
 *  Drowned shorelines off the lower Keys were left out after review: their ages are in radiocarbon years, not calendar years.
 *  The ledger has the source for each. Joining them is ours. */
export const SEA_CURVE = [[125000, 7.5], [116000, 6.6], [110000, -46], [106500, -15], [100000, -19], [92000, -12], [86000, -9], [80000, -9],
  [75000, -33], [70000, -65], [65000, -83], [60000, -85], [55000, -72], [50000, -68], [45000, -74], [40000, -86], [35000, -99], [30000, -106], [26000, -122], [24000, -130],
  [21000, -134], [16000, -98], [12000, -51], [11000, -36], [7000, -7], [2000, -0.75], [0, 0]];
/** Most reef-building corals live within this many meters of the surface, where there is light enough. */
export const CORAL_DEPTH = 30;
/** Names along the section: [meters east of today's mainland shore, name, short name for a narrow screen]. The line passes between Long Reef and Triumph Reef, where the reef ridge is 6 to 7 m down. */
export const SEA_LABELS = [[-300, 'Mainland'], [6500, 'Biscayne Bay', 'Bay'], [14400, 'Elliott Key', 'Key'], [20600, 'Reef'], [27000, 'Straits of Florida', 'Deep water']];
/** What to say for a height of the sea: the first row whose height, in meters, the sea is at or above. The heights are read off today's ground along the section. */
export const SEA_STAGES = [
  [1.5, 'This whole line is under water, the mainland included. Coral can grow on the ridge that will become Elliott Key.'],
  [-1.2, 'The bay is full and the keys are islands, as they are now.'],
  [-3.3, 'On today’s floor the bay is only part full, and its edges are mudflat. East of the key, the shelf is under water and coral can grow there.'],
  [-8, 'The bay is dry land and Elliott Key is a low ridge at its edge. East of the ridge the sea still covers much of the shelf, where coral can grow.'],
  [-12, 'The bay, the ridge and most of the shelf are dry land. The sea covers only the shelf’s outer edge, where coral can grow.'],
  [-1e9, 'The bay, the ridge and the whole shelf are dry land. The shore is on the steep slope beyond today’s reef, which leaves any coral only a narrow strip of shallow floor.'],
];

export const PHOTOS = {
  'biscayne-aerial': { alt: 'Low green islands separated by winding turquoise channels and pale shallows, seen from the air, with a long narrow island behind them and open sea to a flat horizon', caption: 'Caesar Creek from the air, looking east. Adams Key, with the dock, is on the left, and the long island behind is the south end of Elliott Key.', by: 'Christy Thibodeau, National Park Service', date: 'March 2016', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/363d2a6c-1dd8-b71b-0bb4-89a4be16e48c' },
  'boca-chita-lighthouse': { alt: 'A small stone lighthouse at the mouth of a harbor with moored boats and palms, mangroves in front, a wide blue bay behind and a city skyline on the horizon', caption: 'Boca Chita Key from the air, looking north to Miami.', by: 'Judd Patterson, National Park Service', date: 'March 2009', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Boca_Chita_Miami_skyline_NPS1.jpg' },
  'elliott-key': { alt: 'A long, straight, low island covered in dark green forest with a thin pale shore, lying across turquoise water, seen from the air', caption: 'Part of Elliott Key from the air.', by: 'Christy Thibodeau, National Park Service', date: 'March 2016', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/36393178-1dd8-b71b-0b52-9a6331c46719' },
  'biscayne-mangroves': { alt: 'A wall of mangrove trees at the edge of calm brown water, standing on a tangle of arching roots', by: 'National Park Service', date: 'Date unknown', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Biscayne_National_Park_H-mangrove_shoreline.jpg' },
  'biscayne-shipwreck': { alt: 'The dark ribs and plating of a wrecked ship on a pale sea floor, grown over with sea fans and soft corals, with fish around it and snorkelers floating at the surface above', caption: 'Snorkelers over the Mandalay, a schooner wrecked on Long Reef in 1966.', by: 'Brett Seymour, National Park Service', date: 'May 2006', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/355b390d-9250-5d21-4870-f59e01f63e13' },
  'fowey-rocks-light': { alt: 'A rusty iron-frame lighthouse standing on legs in open turquoise sea, with a white keeper’s house inside the frame, a dark lantern on top and a small platform beside it', by: 'Heriberto Irizarry, National Park Service', date: 'October 2012', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/debf0c9a-1dd8-b71c-07d4-054c62e4216a' },
  'stiltsville': { alt: 'A blue wooden house with pink shutters and a white railing, standing on concrete legs over green water beside a dock, with a hazy city skyline behind', by: 'Pallowick', date: 'June 2014', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Stiltsville_1_Miami.jpg' },
  'jones-lagoon': { alt: 'A woman in a sun hat turning to smile from the front seat of a canoe on very shallow, clear water with seagrass showing through, other canoes and low mangroves beyond', caption: 'Paddling Jones Lagoon.', by: 'Matt Johnson, National Park Service', date: 'March 2013', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/4c6f1e4b-1dd8-b71c-0720-da9656d2351f' },
  'elliott-key-fossil-coral': { alt: 'A knob of gray shore rock covered in a honeycomb pattern of small round pits, the skeleton of a coral, with barnacles and limpets stuck to it and trees behind', caption: 'Coral in the shore rock of Elliott Key.', by: 'National Park Service', date: 'April 2010', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/2ba57d6e-1dd8-b71c-0702-34d3a91b5323' },
  'biscayne-bay-seagrass': { alt: 'A wide sheet of green water mottled with dark patches, seen from the air under scattered clouds, with a pale turquoise band at the horizon', caption: 'Biscayne Bay from the air. The dark patches are most likely seagrass.', by: 'Christy Thibodeau, National Park Service', date: 'March 2016', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/36360f73-1dd8-b71b-0b7e-a83f717a75af' },
  'boca-chita-honeywell': { alt: 'A black and white aerial photograph of a small island with a stone lighthouse at the tip of a walled harbor, rows of palms, lawns and a few buildings', caption: 'Boca Chita Key in Mark Honeywell’s time. The Park Service gives no date or photographer.', by: 'National Park Service', date: 'Date unknown', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://npgallery.nps.gov/AssetDetail/9e198a70-c58d-445a-b58c-45d8071f272e' },
  'biscayne-from-space': { alt: 'A satellite view of the coast south of Miami: suburbs and farmland at left, a milky green bay, a thin chain of dark islands, a bright turquoise band of shallows and reefs, and deep blue ocean at right', caption: 'The park from the Landsat 8 satellite, February 25, 2016, cut to fit the drawing. North is up.', by: 'NASA Goddard Space Flight Center, Landsat 8', date: 'February 2016', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Biscayne_National_Park_(28934021680).jpg' },
};
