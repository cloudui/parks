# Design

## The decision everything else follows from

A star can be made convincing from a few numbers. A valley people know cannot: a rendered "realistic" Yosemite looked like melted plastic, and it was dropped. So:

- **A photograph supplies the realism.** The part you can move through time is a **drawing**: ink outlines, flat washes, drawn trees, on terrain measured by the USGS.
- The two are lined up exactly, with a handle to wipe between them. That shows a reader what is real and what is drawn better than a caption can.
- `scripts/scratch/looks.html` still has the rejected looks: `?look=plate|painted|aerial&v=tunnel|glacier|above&t=old,big,last,lake`.

For things that are the same from every side, such as a mineral, a hand sample or a fossil, realistic 3D you can turn is fair. This is about landscapes.

## How you move

**You stand where visitors stand.** You do not orbit a park like an object. At an overlook the eye stays put, and you look around and zoom, as with binoculars. Zoom by pinching only: scrolling always moves the page (owner, 2026-12-22). The projection shifts and the camera does not turn, so the photo and drawing stay aligned. "From above" may turn, within limits, because nobody mistakes it for a real place to stand. Its drained lake (owner, 2026-12-22) is colored by depth with a line every 200 feet: in plain rock colors the volcanoes on the floor could not be made out.

**Tap what you see.** Labels name what is in view, and open a card: what it is, why it looks like that, what to look for. Cards answer the question a person at the railing would ask.

**Time is one slider** with a few named moments. Its caption changes with it and explains why, not only what. Where the visitor's spot was under ice or rock, the page says by how much.

## The front page

The owner chose this look on 2026-12-21: full photographs, with parks grouped by what shaped them. The aim, in the owner's words, is "a pretty experience", not the "ugly but functional" one guide sites are known for. The owner may still change the fonts and colors: they are the first block of `src/style.css`, and every page follows.

- The photographs are the design. Everything else is quiet: one page color, one green, one accent, no boxes around parks.
- Choosing a group changes the opening headline and photograph, as well as the list. That is the page's one big gesture.
- The opening headline asks "What shaped this?" and the group names answer it: Ice, Volcanoes, Rivers and rain. Keep them to a word or two. "Shaped by" before them, in the same type but lighter and behind a hairline, says what they are (owner, 2026-12-23). Serif italics were tried there and sat off the line. The full phrase, "Carved by ice", is saved for after the choice.
- Until a group is chosen, the opening photograph takes turns among a few parks (owner, 2026-12-22), so the site does not read as a guide to one of them. The list is `OPENING` in `src/front/content.js`: parks with a guide come first, and the first is in the page as it arrives. The headline holds still and only the park's name and sentence change. It is slow, one photograph is fetched ahead, and it stops when off screen, when paused, or when a group is chosen. Reduced motion and data saving start it paused. A park with no guide offers its group instead.
- On a wide screen the opening photograph stops at four fifths of the screen, so the count and the tops of the first photographs show under it and say there is a list (owner, 2026-12-22). A phone gets the whole screen.
- A park's photograph opens its guide in one click where there is a guide. Where there is none it opens a larger copy, which goes away park by park as guides are written.
- Photographs keep their own shapes, in rows. Do not crop them to a grid.
- White text may sit straight on the opening photograph, over a dark fade at the foot. Check it on every new opening picture, at both sizes: pick one with a dark or calm lower third.
- Newsreader for headlines, Instrument Sans for the rest. Controls here are rounded.
- One plain sentence a park, 130 characters at most, about the land and not the scenery.

## The icon

A wayside sign at a lake under a ridge, in ink and flat washes like the park drawings (owner, 2026-12-22). It is no real place. Tidy pictograms, a sign or a tree centered in a tile, were tried and dropped as clip art. `scripts/icon.mjs` draws it: change the drawing there, not in `public/`. At tab size the sign is a smudge, and the ridge, the sun and the band of water carry it.

## Look: a park's page

Same fonts, colors and controls as the front page (owner, 2026-12-22). What is its own:

- **The stage opens the page**, edge to edge, on the photograph the front page uses. Then the drawing wipes in.
- **The headline is the moment.** Moving through time changes the big words on the picture, as choosing a group does on the front page. What was over your head there goes under it.
- White words on the picture sit in the lower left, over a dark fade that is strongest there. Keep the fade off the rest, or the drawing turns to mud. Labels and controls on a picture are solid pills.
- A label whose point falls behind the headline is hidden, so choose points for landmarks that clear it.
- Photographs of the questions run off the page, left and right by turns, with the answer beside them. Do not use one photograph twice in the body of the page.
- **What should you look for?** comes right under the stage: landmarks in rows of three, photographs all cut to 4 by 3 so the rows line up, and on a phone a strip to swipe. Its words are the landmark cards' own. Its button goes back up to the view, at that landmark.
- A diagram has no frame. The river's bed is the edge of the ground the text below is set on.
- Each place should look like itself. Red rock country should not inherit Yosemite's colors: give its page its own, as `palette` in its `history.js`. Light and shade should differ enough that the shape of the land reads at a glance, but keep each rock near its color in the photograph, which sits beside the drawing on the wipe. Yosemite's granite is gray-white with blue-gray shade: a peach and violet version was tried (2026-12-23) and read as sandstone at sunset.

## Words

Short sentences. The answer first. Define a term as you use it: "Geologists call this a hanging valley." No em dashes, no filler, no exclamation marks, no "imagine". A caption that says "drag to turn" is fine once.

## Phones

Design at 390 px first. The picture, the slider and the caption fit on one screen. Cards open as a sheet over the lower half, so the thing you tapped stays visible. Vertical swipes scroll the page, sideways ones look around. Honor reduced motion. Everything works from a keyboard.
