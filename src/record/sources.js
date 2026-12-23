// Every source the site uses, by short key. The about page prints this list; docs/facts/*.md cite the keys in [brackets].
// `read` says how it was read, because a paper read in full and one read as a summary deserve different trust.
export const TOPICS = [
  ['The valley and its glaciers', [
    ['matthes', { by: 'François Matthes, USGS', year: '1930', title: 'Geologic History of the Yosemite Valley (Professional Paper 160)', url: 'https://npshistory.com/publications/geology/pp/160/index.htm', read: 'the chapters on the glaciers, the canyon steps and the domes' }],
    ['huber', { by: 'N. King Huber, USGS', year: '1987', title: 'The Geologic Story of Yosemite National Park (Bulletin 1595)', url: 'https://www.yosemite.ca.us/library/geologic_story_of_yosemite/final_evolution.html', read: 'the chapter on the valley’s evolution' }],
    ['haddon', { by: 'Elizabeth Haddon, Greg Stock and others', year: '2021 and 2025', title: 'Conference abstracts on when the ice left Yosemite Valley (Geological Society of America)', url: 'https://gsa.confex.com/gsa/2025CD/webprogram/Paper409993.html', read: 'both abstracts; there is no full paper yet that we found' }],
    ['bishop', { by: 'Andrei Sarna-Wojcicki and others', year: '2000', title: 'New 40Ar/39Ar age of the Bishop Tuff from multiple sites (Journal of Geophysical Research)', url: 'https://doi.org/10.1029/2000JB900091', read: 'as a search excerpt; the ash lies on top of the old glacier’s rubble, so the ice is older' }],
    ['b182', { by: 'California Division of Mines and Geology', year: '1962', title: 'Geologic Guide to the Merced Canyon and Yosemite Valley (Bulletin 182)', url: 'https://npshistory.com/publications/geology/state/ca/cdmg-bul-182/contents.htm', read: 'sections 2, 4 and 7; dates and the last glacier’s extent have been revised since' }],
    ['nps-exhibits', { by: 'National Park Service', title: 'Geology Hut Exhibits', url: 'https://www.nps.gov/yose/learn/nature/geology-exhibits.htm', read: 'page' }],
    ['nps-geology', { by: 'National Park Service', title: 'Geology', url: 'https://www.nps.gov/yose/learn/nature/geology.htm', read: 'page' }],
    ['nps-tioga', { by: 'National Park Service', title: 'Researching Past Glaciers in Yosemite', url: 'https://www.nps.gov/yose/learn/nature/tiogaglaciers.htm', read: 'page' }],
    ['cuffey', { by: 'Kurt Cuffey and others', year: '2022', title: 'Late Cenozoic deepening of Yosemite Valley, USA (GSA Bulletin)', url: 'https://doi.org/10.1130/B36497.1', read: 'abstract, and the University of California, Berkeley’s account of it' }],
    ['konigsmark', { by: 'Ted Konigsmark', title: 'Geologic Trips, Sierra Nevada: Yosemite Valley', url: 'https://www.geologictrips.com/sn/snttyv.pdf', read: 'in full' }],
  ]],
  ['The rock', [
    ['putnam', { by: 'Roger Putnam and others', year: '2015', title: 'Plutonism in three dimensions: field and geochemical relations on the southeast face of El Capitan (Geosphere)', url: 'https://doi.org/10.1130/GES01133.1', read: 'in full' }],
    ['coleman', { by: 'Drew Coleman, Walt Gray and Allen Glazner', year: '2004', title: 'Rethinking the emplacement and evolution of zoned plutons: the Tuolumne Intrusive Suite (Geology)', url: 'https://doi.org/10.1130/G20220.1', read: 'as summarized by the same authors in GSA Today' }],
    ['nps-granite', { by: 'National Park Service', title: 'Granite', url: 'https://www.nps.gov/yose/learn/nature/granite.htm', read: 'page' }],
    ['nps-lichen', { by: 'National Park Service', title: 'Lichens in Yosemite', url: 'https://www.nps.gov/yose/learn/nature/lichen.htm', read: 'page' }],
  ]],
  ['Falling rock and falling water', [
    ['guerin', { by: 'Antoine Guerin and others', year: '2020', title: 'Quantifying 40 years of rockfall activity in Yosemite Valley with historical Structure-from-Motion photogrammetry and terrestrial laser scanning (Geomorphology)', url: 'https://doi.org/10.1016/j.geomorph.2020.107069', read: 'abstract' }],
    ['collins', { by: 'Brian Collins and Greg Stock', year: '2016', title: 'Rockfall triggering by cyclic thermal stressing of exfoliation fractures (Nature Geoscience)', url: 'https://doi.org/10.1038/ngeo2686', read: 'abstract' }],
    ['nps-rockfall', { by: 'National Park Service', title: 'Rockfall', url: 'https://www.nps.gov/yose/learn/nature/rockfall.htm', read: 'page' }],
    ['nps-falls', { by: 'National Park Service', title: 'Waterfalls', url: 'https://www.nps.gov/yose/planyourvisit/waterfalls.htm', read: 'page' }],
  ]],
  ['Crater Lake', [
    ['usgs-mazama', { by: 'U.S. Geological Survey', title: 'Eruption History for Mount Mazama and Crater Lake Caldera', url: 'https://www.usgs.gov/volcanoes/crater-lake/science/eruption-history-mount-mazama-and-crater-lake-caldera', read: 'page' }],
    ['usgs-climactic', { by: 'U.S. Geological Survey', title: 'Climactic Eruption of Mount Mazama formed Crater Lake', url: 'https://www.usgs.gov/volcanoes/crater-lake/science/climactic-eruption-mount-mazama-formed-crater-lake', read: 'page' }],
    ['usgs-postcaldera', { by: 'U.S. Geological Survey', title: 'Post-caldera volcanism and Crater Lake', url: 'https://www.usgs.gov/volcanoes/crater-lake/post-caldera-volcanism-and-crater-lake', read: 'page' }],
    ['usgs-crater-lake', { by: 'U.S. Geological Survey', title: 'Crater Lake, and Volcanic Hazards in the Crater Lake Region', url: 'https://www.usgs.gov/volcanoes/crater-lake/science/volcanic-hazards-crater-lake-region', read: 'both pages' }],
    ['bacon83', { by: 'Charles Bacon', year: '1983', title: 'Eruptive history of Mount Mazama and Crater Lake Caldera, Cascade Range, U.S.A. (Journal of Volcanology and Geothermal Research)', url: 'https://www.usgs.gov/publications/eruptive-history-mount-mazama-and-crater-lake-caldera-cascade-range-usa', read: 'abstract' }],
    ['bacon06', { by: 'Charles Bacon and Marvin Lanphere', year: '2006', title: 'Eruptive history and geochronology of Mount Mazama and the Crater Lake region, Oregon (GSA Bulletin)', url: 'https://www.usgs.gov/publications/eruptive-history-and-geochronology-mount-mazama-and-crater-lake-region-oregon', read: 'abstract' }],
    ['bacon08', { by: 'Charles Bacon, USGS', year: '2008', title: 'Geologic map of Mount Mazama and Crater Lake Caldera, Oregon (Scientific Investigations Map 2832)', url: 'https://pubs.usgs.gov/sim/2832/', read: 'as search excerpts' }],
    ['nathenson07', { by: 'Manuel Nathenson, Charles Bacon and David Ramsey', year: '2007', title: 'Subaqueous geology and a filling model for Crater Lake, Oregon (Hydrobiologia)', url: 'https://www.usgs.gov/publications/subaqueous-geology-and-a-filling-model-crater-lake-oregon', read: 'abstract' }],
    ['nathenson92', { by: 'Manuel Nathenson, USGS', year: '1992', title: 'Water balance for Crater Lake, Oregon (Open-File Report 92-505)', url: 'https://www.usgs.gov/publications/water-balance-crater-lake-oregon', read: 'abstract' }],
    ['williams42', { by: 'Howel Williams', year: '1942', title: 'The Geology of Crater Lake National Park, Oregon', url: 'https://www.craterlakeinstitute.com/research-at-crater-lake/geology/historic-geology/geology-howell-williams-1942/90-01/', read: 'the pages on the Hillman cone, the height of the mountain and how it was lost' }],
    ['nps-crla-atlas', { by: 'National Park Service', title: 'Geodiversity Atlas: Crater Lake National Park', url: 'https://www.nps.gov/articles/nps-geodiversity-atlas-crater-lake-national-park.htm', read: 'page' }],
    ['nps-crla-geology', { by: 'National Park Service', title: 'Geology of Mount Mazama', url: 'https://www.nps.gov/crla/learn/nature/mountmazamageology.htm', read: 'page' }],
    ['nps-crla-intro', { by: 'National Park Service', year: '2002', title: 'Introduction to Crater Lake', url: 'https://www.nps.gov/crla/planyourvisit/upload/Introduction-to-Crater-Lake-508.pdf', read: 'in full' }],
    ['nps-crla-faq', { by: 'National Park Service', title: 'Crater Lake: Frequently Asked Questions, and Crater Lake', url: 'https://www.nps.gov/crla/faqs.htm', read: 'both pages' }],
    ['nps-crla-history', { by: 'National Park Service', title: 'Crater Lake: History and Culture', url: 'https://www.nps.gov/crla/learn/historyculture/index.htm', read: 'page' }],
    ['kerr-notch', { by: 'Crater Lake Institute', title: 'Kerr Notch', url: 'https://www.craterlakeinstitute.com/research-at-crater-lake/geology/geologic-features/kerr-notch/', read: 'page' }],
    ['rosen', { by: 'Julia Rosen, Travel Oregon', title: 'The Creation of Crater Lake, with Perry Chocktoot of the Klamath Tribes', url: 'https://traveloregon.com/things-to-do/destinations/lakes-reservoirs/creation-crater-lake', read: 'in full' }],
    ['livo', { by: 'Stefan Livo, University of Rostock', year: '2018', title: 'Giiwas/Crater Lake', url: 'https://www.iaa.uni-rostock.de/forschung/laufende-forschungsprojekte/american-antiquities-prof-mackenthun/landmark-stories/giiwascrater-lake-1', read: 'in full' }],
    ['wiejaczka', { by: 'Joshua Wiejaczka and Thomas Giachetti', year: '2022', title: 'A study of the Cleetwood eruption at Mount Mazama (Frontiers in Earth Science)', url: 'https://www.frontiersin.org/articles/10.3389/feart.2022.853021/full', read: 'about the first quarter' }],
    ['usgs-summary', { by: 'U.S. Geological Survey', title: 'Geology and History Summary for Mount Mazama and Crater Lake', url: 'https://www.usgs.gov/volcanoes/crater-lake/science/geology-and-history-summary-mount-mazama-and-crater-lake', read: 'page' }],
    ['nelson94', { by: 'C. Hans Nelson and others', year: '1994', title: 'The volcanic, sedimentologic, and paleolimnologic history of the Crater Lake caldera floor, Oregon (GSA Bulletin)', url: 'https://www.usgs.gov/publications/volcanic-sedimentologic-and-paleolimnologic-history-crater-lake-caldera-floor', read: 'abstract' }],
    ['nps-wizard', { by: 'National Park Service', title: 'Wizard Island, and Volcanic Craters', url: 'https://www.nps.gov/crla/learn/nature/wizardisland.htm', read: 'both pages' }],
    ['connolly', { by: 'Tom Connolly, University of Oregon', title: 'Fort Rock Sandals', url: 'https://pages.uoregon.edu/connolly/FRsandals.htm', read: 'page' }],
    ['st-john', { by: 'James St. John', title: 'Notes on the Pinnacles, with a photograph', url: 'https://commons.wikimedia.org/wiki/File:Paleofumarole_pinnacles_(Pinnacle_Valley,_Crater_Lake_National_Park,_Oregon,_USA)_1_(39431051110).jpg', read: 'in full' }],
    ['wiki-mazama', { by: 'Wikipedia', title: 'Mount Mazama', url: 'https://en.wikipedia.org/wiki/Mount_Mazama', read: 'in full; used for four details that better sources we could open leave out' }],
  ]],
  ['Measurements the drawing is made from', [
    ['3dep', { by: 'U.S. Geological Survey', title: '3D Elevation Program (3DEP) elevation', url: 'https://www.usgs.gov/3d-elevation-program', read: 'data, at 5 and 10 meters' }],
    ['bacon02', { by: 'Charles Bacon, James Gardner, Larry Mayer and others', year: '2002', title: 'Morphology, volcanism, and mass wasting in Crater Lake, Oregon (GSA Bulletin)', url: 'https://www.usgs.gov/publications/morphology-volcanism-and-mass-wasting-crater-lake-oregon', read: 'abstract' }],
    ['wiki-wizard', { by: 'Wikipedia', title: 'Wizard Island', url: 'https://en.wikipedia.org/wiki/Wizard_Island', read: 'in full; used for the size of Merriam Cone' }],
    ['dds72', { by: 'James Gardner and Peter Dartnell, U.S. Geological Survey', year: '2001', title: '2000 multibeam sonar survey of Crater Lake, Oregon: data, GIS, images, and movies (Digital Data Series 72)', url: 'https://www.usgs.gov/publications/2000-multibeam-sonar-survey-crater-lake-oregon-data-gis-images-and-movies', read: 'data, at 2 meters' }],
    ['naip', { by: 'U.S. Department of Agriculture', title: 'National Agriculture Imagery Program (NAIP) aerial images, served by the USGS', url: 'https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip', read: 'data; near infrared shows where trees stand' }],
  ]],
];
// What shaped each national park, one page a park, for the front page. Keys are park-<id>.
const nps = (id, path, title, read = 'page') => [`park-${id}`, { by: 'National Park Service', title, url: `https://www.nps.gov/${path}`, read }];
const usgs = (id, path, title, read = 'page') => [`park-${id}`, { by: 'U.S. Geological Survey', title, url: `https://www.usgs.gov/${path}`, read }];
const geology = (id, name, page = 'geology') => nps(id, `${id}/learn/nature/${page}.htm`, `${name}: geology`);
const forms = (id, name) => geology(id, name, 'geologicformations');
const atlas = (id, name, slug) => nps(id, `articles/nps-geodiversity-atlas-${slug}.htm`, `Geodiversity Atlas: ${name}`);
const ofParks = (id, name, slug) => usgs(id, `geology-and-ecology-of-national-parks/geology-${slug}-national-park`, `Geology of ${name} National Park`);
TOPICS.push(['The national parks on the front page', [
  ['parks-list', { by: 'National Park Service', title: 'National Park System', url: 'https://www.nps.gov/aboutus/national-park-system.htm', read: 'the list of national parks, in December 2026: 64' }],
  ['parks-places', { by: 'Wikipedia', title: 'List of national parks of the United States', url: 'https://en.wikipedia.org/wiki/List_of_national_parks_of_the_United_States', read: 'states and positions' }],
  ['nps-wayside', { by: 'National Park Service, Harpers Ferry Center', title: 'Wayside Exhibit Planning', url: 'https://www.nps.gov/subjects/hfc/wayside-exhibit-planning.htm', read: 'page, for what a wayside is' }],
  ['us-atlas', { by: 'U.S. Census Bureau, prepared by Mike Bostock', title: 'us-atlas: state outlines', url: 'https://github.com/topojson/us-atlas', read: 'data' }],
  ofParks('acad', 'Acadia', 'acadia'),
  ['park-npsa', { by: 'U.S. Geological Survey', title: 'Volcanoes in American Samoa', url: 'https://www.usgs.gov/observatories/hvo/volcanoes-american-samoa', read: 'page' }],
  forms('arch', 'Arches'), nps('badl', 'articles/000/badl-geologic-formations.htm', 'Badlands: geologic formations'), geology('bibe', 'Big Bend'),
  ['park-bisc', { by: 'National Park Service', title: 'Geodiversity Atlas: Biscayne', url: 'https://www.nps.gov/articles/nps-geodiversity-atlas-biscayne-national-park-florida.htm', read: 'as a search excerpt' }],
  geology('blca', 'Black Canyon of the Gunnison', 'building-black-canyon'), geology('brca', 'Bryce Canyon', 'hoodoos'), atlas('cany', 'Canyonlands', 'canyonlands-national-park'), geology('care', 'Capitol Reef'), forms('cave', 'Carlsbad Caverns'), forms('chis', 'Channel Islands'), forms('chir', 'Chiricahua'),
  geology('cong', 'Congaree', 'index'), ofParks('crla', 'Crater Lake', 'crater-lake'), atlas('cuva', 'Cuyahoga Valley', 'cuyahoga-valley-national-park-ohio'), geology('deva', 'Death Valley'), geology('dena', 'Denali', 'glaciers'), geology('drto', 'Dry Tortugas'), geology('ever', 'Everglades', 'evergeology'), geology('gaar', 'Gates of the Arctic'),
  ['park-jeff', { by: 'National Park Service', title: 'Gateway Arch: disturbed lands', url: 'https://www.nps.gov/jeff/learn/nature/disturbed-lands.htm', read: 'as a search excerpt' }],
  forms('glac', 'Glacier'), geology('glba', 'Glacier Bay'), atlas('grca', 'Grand Canyon', 'grand-canyon-national-park-arizona'), atlas('grte', 'Grand Teton', 'grand-teton-national-park-wyoming'), geology('grba', 'Great Basin', 'south-snake-range-geology'), geology('grsa', 'Great Sand Dunes'), geology('grsm', 'Great Smoky Mountains'), forms('gumo', 'Guadalupe Mountains'),
  geology('hale', 'Haleakalā', 'geology-guide'), geology('havo', 'Hawaiʻi Volcanoes', 'volcanoes'), geology('hosp', 'Hot Springs', 'hotsprings'), ofParks('indu', 'Indiana Dunes', 'indiana-dunes'), ['park-isro', { by: 'N. King Huber, USGS', year: '1973', title: 'Glacial and Postglacial Geologic History of Isle Royale National Park (Professional Paper 754-A)', url: 'https://npshistory.com/publications/geology/pp/754-A/sec3.htm', read: 'the section on the land before the ice' }], forms('jotr', 'Joshua Tree'), geology('katm', 'Katmai', 'volcanoes'), nps('kefj', 'im/swan/kefj.htm', 'Kenai Fjords: the land and what is monitored there'),
  geology('kica', 'Kings Canyon', 'geology_overview'), geology('kova', 'Kobuk Valley', 'great-kobuk-sand-dunes'), geology('lacl', 'Lake Clark', 'volcanoes'), atlas('lavo', 'Lassen Volcanic', 'lassen-volcanic-national-park-california'), atlas('maca', 'Mammoth Cave', 'mammoth-cave-national-park-kentucky'), geology('meve', 'Mesa Verde'), forms('mora', 'Mount Rainier'), geology('neri', 'New River Gorge', 'naturalfeaturesandecosystems'),
  atlas('noca', 'North Cascades', 'north-cascades-national-park-washington'), geology('olym', 'Olympic'), forms('pefo', 'Petrified Forest'), geology('pinn', 'Pinnacles'), geology('redw', 'Redwood', 'naturalfeaturesandecosystems'), geology('romo', 'Rocky Mountain', 'geologicactivity'), geology('sagu', 'Saguaro'), geology('seki', 'Sequoia and Kings Canyon', 'index'), geology('shen', 'Shenandoah'), atlas('thro', 'Theodore Roosevelt', 'theodore-roosevelt-national-park-north-dakota'),
  geology('viis', 'Virgin Islands', 'geologic-activity'), atlas('voya', 'Voyageurs', 'voyageurs-national-park'), nps('whsa', 'whsa/learn/geology-of-white-sands.htm', 'White Sands: geology'), nps('wica', 'wica/planyourvisit/hearing-impaired-get.htm', 'Wind Cave: Garden of Eden tour text'), geology('wrst', 'Wrangell–St. Elias'), geology('yell', 'Yellowstone'), geology('zion', 'Zion'),
]]);
export const SOURCES = Object.fromEntries(TOPICS.flatMap(([, list]) => list));
