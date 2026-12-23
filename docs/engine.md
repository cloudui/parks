# The drawing engine and its data

## Coordinates

Each park uses its own UTM zone and an origin in the middle of its land, `ORIGIN` in `src/parks/<place>/history.js`. In the scene: x = easting − origin, z = origin − northing, y = meters above the sea. Yosemite is in zone 11 (EPSG 26911), Crater Lake in zone 10 (EPSG 26910). The terrain file carries the origin too, and the checks compare them.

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

- 3DEP: `https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage`
- NAIP: `https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage`

Parameters: `bbox`, `bboxSR=26911`, `imageSR=26911`, `size`, `format=tiff`, `pixelType=F32` (elevation), `f=json`. The answer has an `href` to the file. Both are public domain. No need to ask the owner first; say what was fetched.

Yosemite's layers: `core` and `far` (today's ground), `broad` and `canyon` (the ground before the glaciers), `big` and `last` (top of the ice, 0 where none), `off`, `along` and `rubble` (how the ice's surface is marked). The past levels are in `STAGES`, with where each came from.

Crater Lake's layers: `core` and `far` (today's ground, lake floor included), `mazama` (the mountain), `young` (how much was built since the collapse, plus 500) and `bowl` (500 plus meters inside the rim). The script also writes `src/parks/crater-lake/lake-shape.js`, which the lake diagram draws and does its sums with.

## Drawing

`startStage({ id, name, content, history, origin })` in `src/land/stage.js` runs the top of a park's page: viewpoints, labels, time, the photo wipe. It draws with `createLand(canvas, options)` in `src/land/land.js`. What a place looked like over time is its `history.js`: a few shader functions (listed at the top of `src/land/shaders.js`) and how to blend its moments. A lake (`history.water`) and an eruption column (`history.plume`) are optional parts. A viewpoint may have a `drain`: a button that lets the lake out today. `uDrain` lowers only the water's surface; `uLakeY` stays, because it also shapes what had grown by then. Landmarks marked `under` are named once dry. A viewpoint may have a `before`: where the view moves back to while something stood that would fill the picture. Heights are textures, so one flat grid is bent in the vertex shader and any moment in time costs the same. Tiles use three levels of detail by distance. `groundAt` and `iceAt` repeat the shader's arithmetic in JavaScript: **change both or neither**. It draws only when asked, so an idle page uses no power. Call `wake()` in `stage.js` after changing state.

Traps already met:
- Grid sizes must be whole numbers. A grid of 12.5 cells made ice vanish between 4 and 9 km away, and it looked like a plausible ice front.
- The land right at your feet is too coarse to draw: set `near` on the viewpoint.
- Rubble stripes on ice never cross. If they do, a side is swapped in `stripe()`.
- Frame times measured around `render()` mean nothing, because the GPU has not finished. Time `requestAnimationFrame`.

## Matching a photograph

`scripts/match-photo.mjs <park> <photo> <lat> <lon> <up> <heading>` finds where a photo was taken by fitting its skyline to the land. It needs a clear edge between sky and ground: haze, sunset clouds and trees on the horizon defeat it. Accept a match with a median error under about 2 pixels in 1,280, then look at it with the wipe. Save the photo with its credit in `PHOTOS`, copied from its source page.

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
