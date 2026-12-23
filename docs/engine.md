# The drawing engine and its data

## Coordinates

Each park uses its own UTM zone and an origin in the middle of its land, `ORIGIN` in `src/parks/<place>/history.js`. In the scene: x = easting − origin, z = origin − northing, y = meters above the sea. Yosemite and Death Valley are in zone 11 (EPSG 26911), Crater Lake in zone 10 (EPSG 26910), Bryce Canyon in zone 12 (EPSG 26912), Carlsbad Caverns in zone 13 (EPSG 26913), Shenandoah, Biscayne and the Everglades in zone 17 (EPSG 26917). The terrain file carries the origin too, and the checks compare them.

Two parks are too flat to draw at their true shape, and say so on the page. Biscayne's heights are stretched (`stretch` in its `history.js`, which its terrain script imports). The Everglades are also drawn as a model: `history.scale` is 5, so one meter in the scene is five on the ground, and its terrain file's grids say 10 m and 50 m where the ground they hold is 50 m and 250 m apart. Places in `content.js` stay in true UTM; `stage.js` and the checks divide by the scale.

## Terrain

`scripts/terrain/<place>.mjs` turns raw files into `public/terrain/<place>.bin` (heights) and two cover images (where trees grow, from near infrared). A few seconds each; `npm run terrain` runs all. What every place needs (filling gaps, packing, cover) is in `scripts/lib/terrain.mjs`; what happened to one place is in its own script. The raw files are not in git:

| File in `data/raw/` | Service | Box, cell |
| --- | --- | --- |
| `dem-wide-10m.tif` | 3DEP | 258000,4170000,290000,4192000, 10 m |
| `dem-core-5m.tif` | 3DEP | 262000,4173000,282000,4184000, 5 m |
| `naip-8m.tif` | NAIP | the wide box, 8 m, `bandIds=0,1,2,3`, `pixelType=U8` |
| `crater-lake/dem-10m.tif` | 3DEP | EPSG 26910: 557000,4739000,589000,4771000, 10 m |
| `crater-lake/naip-nw.tif`, `-ne`, `-sw`, `-se` | NAIP | the same box in four, split at 573000 and 4755000, 8 m. In one piece the server returns nothing |
| `crater-lake/bathy/` | `https://pubs.usgs.gov/dds/dds-72/data/bathy.tgz`, saved by hand: the site refuses scripts. It is a zip with a tar inside | the lake floor by sonar, 2 m, WGS84 zone 10, lake level 1882.6 m. `scripts/lib/bathymetry.mjs` reads it |
| `shenandoah/dem-core-10m.tif` | 3DEP | EPSG 26917: 720000,4264000,736000,4282000, 10 m |
| `shenandoah/dem-wide-20m.tif` | 3DEP | 696000,4250000,744000,4294000, 20 m |
| `shenandoah/naip-nw.tif`, `-ne`, `-sw`, `-se` | NAIP | the wide box in four, 3000 by 2750 each, 8 m. Flown with the leaves off: see below |
| `bryce-canyon/dem-core-2.5m.tif` | 3DEP | EPSG 26912: 395500,4161500,401000,4168500, 2.5 m |
| `bryce-canyon/dem-wide-20m.tif` | 3DEP | 384000,4146000,428000,4184000, 20 m |
| `bryce-canyon/naip-nw.tif`, `-ne`, `-sw`, `-se`, `naip-core-2.5m.tif` | NAIP | the wide box in four at 8 m, and the core box at 2.5 m |

| `death-valley/dem-core-20m.tif` | 3DEP | EPSG 26911: 487000,3996000,527000,4040000, 20 m |
| `death-valley/dem-wide-50m.tif` | 3DEP | 436000,3944000,568000,4108000, 50 m |
| `death-valley/naip-core-0-0.tif` to `-1-1` | NAIP | the core box in four (row from the north, then column), 1000 by 1100 each, 20 m |
| `carlsbad-caverns/dem-core-10m.tif` | 3DEP | EPSG 26913: 535000,3550000,561000,3568000, 10 m |
| `carlsbad-caverns/dem-wide-50m.tif` | 3DEP | 495000,3513000,595000,3608000, 50 m |
| `carlsbad-caverns/naip-core-0-0.tif` to `-1-1` | NAIP | the core box in four, 1300 by 900 each, 10 m |
| `biscayne/topobathy-core-20m.tif` | NOAA | EPSG 26917: 558000,2796000,598000,2842000, 20 m |
| `biscayne/topobathy-wide-100m.tif` | NOAA | 530000,2750000,650000,2880000, 100 m |
| `biscayne/naip-core-0-0.tif` to `-1-1` | NAIP | the core box in four, 1000 by 1150 each, 20 m |
| `biscayne/landsat/biscayne-from-space-5000.jpg` | Wikimedia Commons | "Biscayne National Park from space, 2016", Landsat 8, the 5,000 by 5,000 file |
| `everglades/topobathy-core-50m.tif` | NOAA | EPSG 26917: 454000,2773000,566000,2866000, 50 m |
| `everglades/topobathy-wide-250m.tif` | NOAA | 360000,2700000,620000,3020000, 250 m |
| `everglades/naip-core-0-0.tif` to `-3-3` | NAIP | the core box in sixteen, 560 by 465 each, 50 m |

- 3DEP: `https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage`
- NOAA: `https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer/exportImage`, land and sea floor in one surface (the best survey NOAA holds for each spot), same parameters as 3DEP, public domain
- NAIP: `https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage`

Parameters: `bbox`, `bboxSR=26911`, `imageSR=26911`, `size`, `format=tiff`, `pixelType=F32` (elevation), `f=json`. The answer has an `href` to the file. Both are public domain. No need to ask the owner first; say what was fetched. The NAIP server fails or times out on a large box, and can take a minute or more for a small one: ask for pieces about 25 km across, one at a time, and try again.

Yosemite's layers: `core` and `far` (today's ground), `broad` and `canyon` (the ground before the glaciers), `big` and `last` (top of the ice, 0 where none), `off`, `along` and `rubble` (how the ice's surface is marked). The past levels are in `STAGES`, with where each came from.

Shenandoah's layers: `core` (10 m), `far` (50 m) and `peaks`, a mountain range made of noise along the grain of the real ridges, falling to lowland before the edge of the map. Heights are packed from sea level (`base: 0` in `pack`), because the valley floor is under 500 m. Its aerial images were flown in winter, when infrared cannot tell bare forest from pasture, so `writeCover` is given a rule of its own: forest is the dark ground.

Bryce Canyon's layers: `core` (2.5 m, small enough that `history.tile` is 250), `far` and `slide`, how far east each place is read from when the rim is drawn where it stood before it wore back. The rim is found row by row: going east, the first place where the ground falls more than 30 m in the next 80.

Death Valley's layers: `core` (20 m) and `far` (100 m), packed from 200 m below the sea (`base: -200`), because the valley floor is below sea level. Outside the detailed box the cover image is one tone of bare desert: the aerial image was fetched for the middle only. Its one soft layer is `before` (400 m, over the far box): today's land averaged over 6 km each way with its relief cut to 30 percent, a guessed country for the time before the valley, which `history.js` adds hills and a pond to. The lakes are level sheets over today's ground. `scripts/match-photo.mjs` follows a sight line below sea level here, and for 70 km.

Carlsbad Caverns' terrain script also writes `src/parks/carlsbad-caverns/profile.js`, the ground along a line through the Natural Entrance at right angles to the mountain front, which the cave diagram draws. Its layers: `core` (10 m), `far` (100 m) and `sea`, the level of the sea the reef grew in, drawn tilted as the land has since tilted: along the mountain front it is the height of the top of that front abreast of each spot, and straight out from the front it is level. The front is found line by line, walking in from the basin: where the ground first stands 200 m over the lowest ground passed, and the highest ground in the next 3 km.

Biscayne's layers: `core` (20 m) and `far` (100 m), land and sea floor together, every height stretched. Its terrain script also writes the page's opening photograph, `public/photos/biscayne-from-space.webp`: the part of a Landsat 8 picture (`data/raw/biscayne/landsat/biscayne-from-space-5000.jpg`, the 5,000-pixel file from Wikimedia Commons) that lies over the north 36 km of the detailed land. `FIT` in the script says where the picture lies on the ground (its middle, meters per pixel each way, and a small turn); it was found by matching the islands' shores in the picture to the shores in the elevation data, and a different picture needs a new fit. The Everglades': `core`, `far` and two soft layers over the far box (500 m on the ground): `natural`, the ground with what people built smoothed away, and `sheet`, the surface of the old sheet of fresh water, worked out row by row from the ground in the middle of the marsh. All are in the model's own meters. Its terrain script also writes the page's opening photograph, `public/photos/everglades-from-above.webp`, from the same aerial pieces as the cover image: the first view looks straight down (`pitch: -90`, `aloft: true` so the checks do not expect a camera near the ground), because no photograph taken from the ground can be matched to a model stretched 300 times.

Crater Lake's layers: `core` and `far` (today's ground, lake floor included), `mazama` (the mountain), `young` (how much was built since the collapse, plus 500) and `bowl` (500 plus meters inside the rim). The script also writes `src/parks/crater-lake/lake-shape.js`, which the lake diagram draws and does its sums with.

## Drawing

`startStage({ id, name, content, history, origin })` in `src/land/stage.js` runs the top of a park's page: viewpoints, labels, time, the photo wipe. It draws with `createLand(canvas, options)` in `src/land/land.js`. What a place looked like over time is its `history.js`: a few shader functions (listed at the top of `src/land/shaders.js`) and how to blend its moments. A lake (`history.water`) and an eruption column (`history.plume`) are optional parts. A viewpoint may have a `drain`: a button that lets the lake out today. `uDrain` lowers only the water's surface; `uLakeY` stays, because it also shapes what had grown by then. Landmarks marked `under` are named once dry. A viewpoint may have a `before`: where the view moves back to while something stood that would fill the picture; `history.away(t)` says how far to move and `history.awaySay` (words, or a function of the moment) is the caption while there. A fixed viewpoint may set `air`, the distance in meters at which haze takes over (26,000 if not given): a view from space needs far more. Heights are textures, so one flat grid is bent in the vertex shader and any moment in time costs the same. Tiles use three levels of detail by distance. `groundAt` and `iceAt` repeat the shader's arithmetic in JavaScript: **change both or neither**. It draws only when asked, so an idle page uses no power. Call `wake()` in `stage.js` after changing state.

Options on a history, all optional: `farTile` (meters across a tile of the country around, 2000 if not given: a park with a lot of country needs bigger ones, or there are millions of triangles to draw), `dry` (the lake's height at or below which there is no water, 0 if not given: Death Valley's lakes stood below the sea), `trees: false` (no tree cards) and `scale` (above).

Optional switches a history can set in its GLSL (listed with the functions at the top of `src/land/shaders.js`): `WIDE_PAST` (the past reaches into the far country too; while it shows, the outer tenth of that country is drawn out to the horizon at the old ground's level, eased in so that no gaps open between tiles. While it shows, the country around also reaches 150 meters in under the detailed land, half a meter lower: seen from low over flat ground, a pixel could otherwise fall between the two and the outline pass would ink around the pinhole, so a plain or a sea does not stop at the edge of the data), `WARP` (today's ground is read from somewhere else, for a cliff that has moved), `BROADLEAF` (round trees), `WIDE_WATER` (the water is a sea or a long lake: one sheet over the country around too, and on past the edge of the data to the horizon) and `WATER_WASH` (the park colors its own water from its depth). In the fragment shader `gNow` holds today's ground under the spot being colored, so `dress` can paint a sea or a fill by how deep it is. `history.away(t)` moves the camera to a viewpoint's `before` pose, with `history.awaySay` as the caption. A moment's `old` above 0 lets the camera rise onto old ground that stands above today's.

Traps already met:
- Grid sizes must be whole numbers. A grid of 12.5 cells made ice vanish between 4 and 9 km away, and it looked like a plausible ice front.
- The land right at your feet is too coarse to draw: set `near` on the viewpoint.
- A camera two meters over smoothed ground can be under the drawn surface, and then the near ground vanishes and the sky shows through it. Lift `eye` a few meters (the checks allow 12).
- Rubble stripes on ice never cross. If they do, a side is swapped in `stripe()`.
- Frame times measured around `render()` mean nothing, because the GPU has not finished. Time `requestAnimationFrame`.

## Matching a photograph

`scripts/match-photo.mjs <park> <photo> <lat> <lon> <up> <heading> [hfov] [pale|-] [top]` finds where a photo was taken by fitting its skyline to the land. `pale` is for a skyline of pale rock against a darker sky; `top` (0 to 1) starts the search for the skyline that far down the picture, below clouds. It needs a clear edge between sky and ground: haze, sunset clouds and trees on the horizon defeat it. Accept a match with a median error under about 2 pixels in 1,280, then look at it with the wipe. Save the photo with its credit in `PHOTOS`, copied from its source page. A photo whose horizon is a flat plain gives the fit nothing to hold: for Carlsbad's visitor-center view the heading was found from the outline of the near hills instead, by trying every heading from each place the photo might have been taken and comparing the hills within 2.5 km to twelve points read off the picture (within half a degree, from the building, looking south).

## The front page's map and photographs

`scripts/us-map.mjs` makes `public/us-relief.webp` and `src/front/map.js` (state lines, and where each park falls on the picture). Run it after changing a park's position. Raw files, not in git, in `data/raw/us/`:

| File | Box and size, from 3DEP as above |
| --- | --- |
| `lower48.tif` | EPSG 5070, -2400000,240000,2300000,3200000, 2350 x 1480 |
| `alaska.tif` | EPSG 3338, -1000000,380000,1500000,2400000, 1250 x 1010 |
| `hawaii.tif` | EPSG 4326, -160.6,18.7,-154.6,22.5, 1200 x 812 |
| `states-10m.json` | `https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json` |

`scripts/park-photos.mjs` fetches what `src/front/photos.js` lists and makes the sizes in `public/parks/`. Copy a photo's author and license from its page on Commons, and check that the picture was taken in the park: a good-looking one of Death Valley turned out to show the valley next door. The script needs `WAYSIDE_CONTACT`, a web page or email the owner chose: Wikimedia refused these downloads until they said how to reach whoever runs them. With it, a photo takes about two seconds. Never run two at once.

## Offline

`public/sw.js` saves what a visited page used, and `src/offline.js` tells it what that was. Only in the built site. Test with `"dist": true` and a `"stop"` step in `drive.mjs`. If the saved format changes, raise the number in `CACHE`.
Not done: old built files are not cleared until that number changes.
