// Everything the Crater Lake page says. docs/facts/crater-lake.md says where each claim comes from and how sure it is: change both together.
// Pure data: no DOM, no three.js, so checks can run it in Node (scripts/check.mjs).
//
// Places are [easting, northing] in UTM zone 10, read off the elevation data.

/** Where a visitor stands: see the Yosemite page for the fields. `before` is where the view moves back to while the mountain stands, because from the rim it would fill the whole picture; `slim` is its direction on a phone. */
export const VIEWS = {
  west: {
    name: 'West rim', at: [567816, 4755173], near: 260, eye: 2324.8, yaw: 114.9, pitch: -13.02, roll: 0.19, vfov: 35.3, photo: 'west-rim', size: [1280, 854], split: 0.5, high: 0.2, narrow: -0.03,
    before: { at: [561400, 4757700], eye: 2900, yaw: 107.5, slim: 103, pitch: 1.6, roll: 0, vfov: 30 },
    say: 'Near the Watchman, looking across Wizard Island to Mount Scott.',
  },
  north: {
    name: 'North rim', at: [569281, 4757273], near: 200, eye: 2231.1, yaw: 158.27, pitch: -2.7, roll: 1.48, vfov: 28.65, photo: 'north-rim', size: [1280, 960], split: 0.5, high: 0.03, narrow: 0.05,
    before: { at: [564900, 4763000], eye: 2900, yaw: 139, slim: 134, pitch: 1.6, roll: 0, vfov: 30 },
    say: 'Beside Llao Rock, looking south. The missing summit stood in this sky.',
  },
  above: { name: 'From above', orbit: { target: [573000, 4754600, 1800], radius: 17500, az: 125, el: 27, round: true }, say: 'Not a place you can stand. Drag to turn the land.',
    // the button that lets the water out: depth in meters, a little more than the lake has; tilt, closer and lift move the view so the floor can be seen, each [wide screen, phone]
    drain: { name: 'Drain the lake', undo: 'Fill it up again', depth: 610, tilt: [17, 17], closer: [0.1, -0.17], lift: [0.1, 0.13], say: 'The real lake floor, mapped with sonar. Tap a name.' } },
};

/** The five moments. u is the place on the slider; state is what the drawing shows there (see history.js). `years` before today. */
export const MOMENTS = [
  { u: 0, years: 40000, state: { mountain: 1, young: 0, ash: 0, plume: 0, lake: 1050 }, label: 'About 40,000 years ago', place: 'Mount Mazama', tick: '40,000', title: 'A mountain stands here',
    text: 'Mount Mazama is about 12,000 feet high. It is not one neat cone but a cluster of overlapping volcanoes, built over nearly 400,000 years.',
    why: 'Each volcano was active for thousands to tens of thousands of years, and others grew beside it. Meanwhile glaciers cut valleys into the sides. Kerr Notch and Sun Notch, two low places in today’s rim, are the cut ends of such valleys.' },
  { u: 0.3, years: 7700, state: { mountain: 1, young: 0, ash: 0.5, plume: 1, lake: 1050 }, label: 'About 7,700 years ago', place: 'Mount Mazama', tick: '7,700', title: 'It erupts',
    text: 'A vent opens on the northeast side. Ash and pumice shoot about 30 miles into the air and fall over much of the Pacific Northwest and parts of southern Canada.',
    why: 'Smaller eruptions came first. About 200 years earlier, one threw out pumice and then the thick lava of Llao Rock, on the north rim. Another, just to the northeast, came at most 100 years before this and perhaps only weeks.' },
  { u: 0.54, years: 7699, state: { mountain: 0, young: 0, ash: 1, plume: 0, lake: 1050 }, label: 'Days later', place: 'Mount Mazama', tick: 'Days later', title: 'The mountain falls in',
    text: 'Vents open in a ring around the peak, and the middle of the mountain drops. It leaves a hole 5 to 6 miles wide and about three quarters of a mile deep.',
    why: 'The mountain did not blow its top off. It stood on a chamber of molten rock, and about 12 cubic miles of that came out in a few days. With much of its support gone, the mountain sank. Geologists call such a hole a caldera.' },
  { u: 0.79, years: 7300, state: { mountain: 0, young: 1, ash: 0.3, plume: 0, lake: 1802 }, label: 'Over the next few hundred years', tick: 'Centuries later', title: 'Rain and snow fill the hole',
    text: 'No river runs in. Rain and melting snow do it all, in roughly 400 to 750 years. New lava builds Wizard Island while the water is still rising.',
    why: 'Wizard Island’s last eruptions came when the lake was about 260 feet lower than today. Most of what the new volcanoes built is under the water.' },
  { u: 1, years: 0, state: { mountain: 0, young: 1, ash: 0, plume: 0, lake: 1882 }, label: 'Today', tick: 'Today', title: 'Crater Lake',
    text: 'The rim is the stump of a mountain that fell into itself. The lake inside it is more than 1,940 feet deep, the deepest in the United States.',
    why: 'The last eruption known here was about 4,800 years ago, a small dome of lava under the water. The volcano has been quiet since, and mud and sand have settled on the lake floor, in places 100 feet deep.' },
];

/** What to look at. `at` is where the label's line touches the land; views lists where it can be seen from. `under`: on the lake floor, named only once the lake is drained. */
export const LANDMARKS = [
  { id: 'wizard', name: 'Wizard Island', at: [569720, 4754430], up: 0, r: 700, views: ['west', 'north', 'above'], photo: 'wizard-island',
    ask: 'Why is there a volcano inside the lake?',
    what: 'A small volcano inside the big one, about 760 feet above the water.',
    why: 'After the mountain fell in, new lava came up through the floor. Loose cinders piled into this cone, and lava ran out from its foot. It grew while the lake was rising around it. At first dry land probably joined it to the wall.',
    look: 'The dent in the top. That is its crater, a few hundred feet across and 70 to 90 feet deep. Small explosions kept it open while cinders piled up around it. Crater Lake’s own hole was made by a collapse.',
    facts: [['Above water', 'only about 2 percent of it'], ['Age', 'a few hundred years younger than the hole']] },
  { id: 'scott', name: 'Mount Scott', at: [580288, 4752723], up: 0, r: 900, views: ['west', 'above'], photo: 'mount-scott',
    ask: 'Why is Mount Scott still standing?',
    what: 'The highest point in the park, about 8,930 feet, just outside the rim.',
    why: 'It is one of the oldest of the volcanoes that made up Mount Mazama, from around 420,000 years ago. It stood far enough east to stay up when the middle fell.',
    look: 'The empty sky to its right, if you stand near the Watchman. Picture something about 3,000 feet higher there, and much closer to you. That was roughly where the summit stood.',
    facts: [['Began erupting', 'about 420,000 years ago']] },
  { id: 'kerr', name: 'Kerr Notch', at: [575987, 4751963], up: 0, r: 520, views: ['west', 'north', 'above'],
    what: 'A wide dip in the rim, shaped like the letter U.',
    why: 'A glacier made it. Ice flowed down from a summit that is no longer there and carved this valley. When the mountain fell in, the head of the valley went with it.',
    look: 'A valley that starts at a cliff edge, with nothing above it. The ice must have come from somewhere, and that somewhere is gone.',
    facts: [['Its twin', 'Sun Notch, about 1.7 miles to the southwest']] },
  { id: 'llao', name: 'Llao Rock', at: [569564, 4757525], from: 320, up: 0, r: 620, views: ['above'], photo: 'llao-rock',
    ask: 'What made the great cliff of Llao Rock?',
    what: 'A lava flow up to about 1,200 feet thick, cut through by the rim.',
    why: 'This lava came out about 7,900 years ago, some 200 years before the great eruption. It was thick and slow, so it piled up instead of running away.',
    look: 'The great cliff on the north side, seen from across the lake.',
    facts: [['Age', 'about 7,900 years'], ['Rock', 'rhyodacite, a lava rich in silica']] },
  { id: 'hillman', name: 'Hillman Peak', at: [567884, 4755865], from: 275, up: 0, r: 520, views: ['above'], photo: 'hillman-peak',
    ask: 'Why does Hillman Peak look sliced?',
    what: 'A volcano cut in half. It is the highest point on the rim.',
    why: 'It was a smaller cone on Mount Mazama’s side. When the mountain fell in, the eastern half of the cone went too.',
    look: 'The pipe that fed the volcano, and the lava layers around it. From the water you look straight into the cone.',
    facts: [['Age', 'about 60,000 years'], ['Above the water', 'about 1,980 feet']] },
  { id: 'phantom', name: 'Phantom Ship', at: [574640, 4752190], up: 0, r: 300, views: ['above'], photo: 'phantom-ship',
    ask: 'What is Phantom Ship a piece of?',
    what: 'A rocky islet, 170 feet high, with spires like masts.',
    why: 'It is some of the oldest rock here, at least 400,000 years old. It is part of one of Mount Mazama’s first cones, and the collapse uncovered it.',
    look: 'Its size. It is bigger than it looks from the rim: about as tall as a 15-story building.',
    facts: [['Rock', 'andesite'], ['Length', 'about 500 feet']] },
  { id: 'merriam', name: 'Merriam Cone', at: [573580, 4756860], up: 0, r: 900, views: ['above'], under: true, photo: 'merriam-cone',
    ask: 'What is hidden under the water?',
    what: 'A whole volcano that nobody at the rim can see. It is about 1,400 feet tall, and its top is still about 500 feet under water.',
    why: 'It grew in the first few hundred years after the mountain fell in, while the lake was filling. It probably never reached the surface.',
    look: 'The top. Wizard Island has a crater there and this cone has none, one sign that it formed under water.',
    facts: [['Rock', 'andesite'], ['Compared with Wizard Island', 'its top is over 1,200 feet lower']] },
  { id: 'platform', name: 'Central platform', at: [571650, 4754290], up: 0, r: 1100, views: ['above'], under: true,
    what: 'A broad volcano made of lava flows, near the middle of the hole.',
    why: 'It began soon after the mountain fell in, and for a time it and Wizard Island erupted together. Where its lava ran into the young lake it broke up and built outward, a little like a river delta. As the lake rose, new deltas formed higher up and left steps. Then the water covered it.',
    look: 'The flat top and the steep edge. The top is about 850 feet below the water, and the floor around it is roughly twice as deep.',
    facts: [['Rock', 'andesite']] },
  { id: 'dome', name: 'The last eruption', at: [570930, 4754580], up: 0, r: 330, views: ['above'], under: true,
    what: 'A small dome of lava on the side of Wizard Island. As far as anyone knows, nothing has erupted here since.',
    why: 'It came out under water about 4,800 years ago, long after the other volcanoes in the lake had stopped. This lava was thicker, so it piled up over the vent.',
    look: 'The bump just east of the island. Its top is about 90 feet below the surface.',
    facts: [['Rock', 'rhyodacite, the same kind as Llao Rock']] },
];

/** The landmarks shown with a photograph below the stage. Each needs `ask` and `photo`. */
export const SIGHTS = { say: 'Six things to find around the lake, and how each came to be there. One is under water, where nobody at the rim can see it.', list: ['wizard', 'phantom', 'llao', 'hillman', 'scott', 'merriam'] };

/** The questions under the picture. */
export const QUESTIONS = [
  { id: 'blue', q: 'Why is the water so blue?', photo: 'discovery-point',
    a: ['Because there is almost nothing in it but water. Water itself soaks up red, orange, yellow and green light. Blue goes deepest, and some of it is scattered back up to you. In most lakes, mud and algae get in the way.',
      'Only small springs and trickles run down the walls into Crater Lake, so little mud gets in. On average, a disk lowered from a boat can be seen about 100 feet down. In 1997 one could still be seen at 142 feet.'] },
  { id: 'pinnacles', q: 'What are the gray spires in the canyon to the southeast?', photo: 'pinnacles',
    a: ['Old gas pipes. During the eruption, hot avalanches of pumice and gas filled the valleys, in places 300 feet deep. As the deposit cooled, gas kept escaping upward.',
      'Along those paths the hot gas hardened the ash into something like rock. Streams have since washed the soft ash away, and the hardened chimneys still stand. This place is called the Pinnacles.'] },
  { id: 'people', q: 'Did anyone see it happen?', photo: 'crater-lake-air',
    a: ['People were living in this part of Oregon. Under this eruption’s ash, archaeologists have found sandals and other belongings, some of them left there long before it. The mountain itself seems to have been a place to camp, not a place to live.',
      'And the Klamath Tribes tell of it. In one telling, the spirit Llao bursts out of the mountain, and Gmo’Kam’c, the Creator, fights him for days and pushes him back into the hole. In others it is Skell, the spirit of the sky, who defeats him. Perry Chocktoot, director of the tribes’ Culture and Heritage Department, calls the story a firsthand eyewitness account. Their name for the lake is Giiwas, and it is still sacred to them.'] },
];

/** The deep end: optional, and the page makes sense without it. */
export const DEEP = [
  { q: 'How do we know there was a mountain?',
    a: ['The rim gives it away. Glaciers carved Kerr Notch and Sun Notch, and a glacier flows down from high ground. Above these valleys there is only air.',
      'To judge the height, the geologist Howel Williams compared the hole with other volcanoes of the Cascades. Mount Adams was the closest match. Estimates run from about 10,800 to 12,100 feet, and ice may have worn the top down before the end.'] },
  { q: 'How do we know it fell in, and did not blow up?',
    a: ['By looking for the pieces. About 10 to 12 cubic miles of mountain are missing. If it had blown up, heaps of broken rock would lie all around. Howel Williams searched the ash and found only about 1.5 cubic miles of old rock. Nearly all the rest was fresh.',
      'So the mountain went down, not out. There was room for it: about 12 to 14 cubic miles of molten rock had left the space below, more than half of it before the mountain began to fall.'] },
  { q: 'How do we know when it happened?',
    a: ['The hot avalanches charred trees. Living things take in a trace of radioactive carbon. Once they die it fades at a steady rate, so the charred wood records the date.',
      'That gives about 6,850 years, a number you may still meet. But the amount of this carbon in the air has changed over time. Corrected with tree rings, which can be counted, the date is about 7,700 years ago.'] },
  { q: 'Will it erupt again?',
    a: ['It could, and nobody can say when. The U.S. Geological Survey rates its threat as very high.',
      'New vents could open inside the caldera or in the land around it. In shallow water an eruption could be very explosive. Under the deep part of the lake it would probably be much less violent.'] },
];

/** The lake as a bucket that leaks: see lake.js. */
export const LAKE_WORDS = {
  title: 'No river runs in or out. Why doesn’t it dry up, or spill over?',
  intro: 'Rain and snow add more than 30 billion gallons a year. Over a third of that evaporates. The rest leaks out through the walls, more than half of it through a layer of loose rock in the northeast. The higher the lake stands, the faster it leaks, so it settles where the two match.',
};

export const PHOTOS = {
  'wizard-island': { alt: 'Wizard Island from the rim above it, a wooded cone with a skirt of dark lava reaching into the blue lake', by: 'Vulturesong', date: 'October 2022', license: 'CC0 (public domain)', url: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:Crater_Lake_National_Park_-_HCP_-_October_13,_2022_-_024.jpg' },
  'llao-rock': { alt: 'A thick, dark cliff along the rim, reflected in the lake', by: 'Don Henise', date: 'June 2014', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Crater_Lake,_Llao_Rock.jpg' },
  'hillman-peak': { alt: 'Hillman Peak above the lake, its broken face showing bands of gray and red rock', by: 'Joyce Cory', date: 'August 2010', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Hillman_Peak.jpg' },
  'mount-scott': { alt: 'Mount Scott, with snow near its top, rising behind the far cliffs of the lake', by: 'Another Believer', date: 'July 2011', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Crater_Lake_National_Park_2011.jpg' },
  'merriam-cone': { alt: 'A drawing of the lake without its water, with a cone-shaped volcano standing on the floor', drawn: 'Drawing, not a photograph: the lake without its water, from the sonar survey of 2000.', source: 'https://www.usgs.gov/publications/2000-multibeam-sonar-survey-crater-lake-oregon-data-gis-images-and-movies' },
  'west-rim': { alt: 'Wizard Island, a small dark cone with trees, in the deep blue of Crater Lake, with cliffs and Mount Scott behind and a snowy ledge in front', by: 'King of Hearts', date: 'October 2019', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Crater_Lake_October_2019_015.jpg' },
  'north-rim': { alt: 'Crater Lake from its north rim, with a wall of pale cliffs across the water and Wizard Island on the right', by: 'w_lemay', date: 'August 2023', license: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:Crater_Lake,_Crater_Lake_National_Park,_Crater_Lake,_OR_-_53848152657.jpg' },
  'discovery-point': { alt: 'Crater Lake, deep blue, from a rim with old pines, with Wizard Island in the middle', caption: 'The lake from Discovery Point.', by: 'King of Hearts', date: 'October 2019', license: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Crater_Lake_October_2019_004.jpg' },
  'phantom-ship': { alt: 'A tall, jagged islet of orange and gray rock standing out of dark blue water', caption: 'Phantom Ship, from the water.', by: 'Markgorzynski', date: 'July 2005', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Crater_Lake_Phantom_Ship_2.jpg' },
  pinnacles: { alt: 'Gray spires standing out of a pale canyon wall below a forest', caption: 'The Pinnacles. The darker ash on top came later in the same eruption than the pale ash below.', by: 'James St. John', date: 'August 2012', license: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:Paleofumarole_pinnacles_(Pinnacle_Valley,_Crater_Lake_National_Park,_Oregon,_USA)_1_(39431051110).jpg' },
  'crater-lake-air': { alt: 'Crater Lake from the air in winter, a round dark lake in a ring of snowy cliffs, with Mount Scott beyond', caption: 'The hole from the air, looking east. Mount Scott stands behind it.', by: 'Mike Doukas, U.S. Geological Survey', date: 'December 2005', license: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', source: 'https://commons.wikimedia.org/wiki/File:Aerial_Crater_Lake_(cropped).jpg' },
};
