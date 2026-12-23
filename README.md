# Wayside

A guide to the US national parks, named after the panels at park overlooks that explain the view. Not part of the National Park Service. Stand at a real overlook, tap what you see, and run time backward to find out how it came to look that way. Every US national park has a sentence on what made it. Two have a full guide so far: Yosemite Valley and Crater Lake.

A sibling of [Cosmodex](https://stars.echen.io/), which does the same for the universe.

## Pages

- **Yosemite Valley** (`yosemite.html`): the view from Tunnel View and Glacier Point, half photograph and half drawing, on measured terrain. Ten million years on one slider, from a shallow valley through canyon and ice to today. Below it, set the cracks in a cliff and send a glacier through, walk the Merced past Vernal and Nevada Falls, and open the deeper questions.
- **Crater Lake** (`crater-lake.html`): the lake from its west and north rims. Bring back the 12,000-foot mountain that stood there, watch it erupt and fall in, and see the hole fill. From above, drain the lake to see the volcanoes on its floor. Below it, empty the chamber under the mountain, and find out why the lake neither dries up nor spills over.
- **How this was made** (`about.html`): what is measured, worked out and guessed, that it was built with AI, its sources, and every correction.
- **Home** (`index.html`): all 64 national parks in photographs, grouped by what shaped them, with search, pins and a relief map.

## Run it

Needs Node 22 or later.

```
npm install
npm run dev
```

`npm run check` tests the content against the sources and the terrain. `npm run build` writes the site to `dist/`.

## How accurate is it?

Today's ground is measured by the U.S. Geological Survey. Dates and ice levels come from published work, listed on the about page. Yosemite before the glaciers and the mountain at Crater Lake are drawn from published descriptions, with the details guessed. The about page says which is which.

## Working on it

Built mostly by AI agents. Start with [AGENTS.md](AGENTS.md).

Photographs belong to their authors, under the licenses credited beside them. Terrain and aerial data are public domain.
