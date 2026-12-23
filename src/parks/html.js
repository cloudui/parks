// The parts of a park page that are the same for every park, written into its HTML file when the site is built (site.js calls this).
import * as yosemite from './yosemite/content.js';
import * as craterLake from './crater-lake/content.js';
import * as shenandoah from './shenandoah/content.js';
import * as bryceCanyon from './bryce-canyon/content.js';
import * as deathValley from './death-valley/content.js';
import * as carlsbadCaverns from './carlsbad-caverns/content.js';
import * as biscayne from './biscayne/content.js';
import * as everglades from './everglades/content.js';
import { figures } from './page.js';

/** Each park page: the name its headline and date use, and the words on its time slider. */
export const PARK_PAGES = {
  yosemite: { name: 'Yosemite Valley', play: 'Play ten million years', from: '10 million years ago', content: yosemite },
  'crater-lake': { name: 'Crater Lake', play: 'Play the eruption', from: 'the full-grown mountain', content: craterLake },
  shenandoah: { name: 'Shenandoah', play: 'Play 570 million years', from: '570 million years ago', content: shenandoah },
  'bryce-canyon': { name: 'Bryce Canyon', play: 'Play 50 million years', from: '50 million years ago', content: bryceCanyon },
  'death-valley': { name: 'Death Valley', play: 'Play six million years', from: '6 million years ago', content: deathValley },
  'carlsbad-caverns': { name: 'Carlsbad Caverns', play: 'Play 260 million years', from: '260 million years ago', content: carlsbadCaverns },
  biscayne: { name: 'Biscayne', play: 'Play 125,000 years', from: '125,000 years ago', content: biscayne },
  everglades: { name: 'Everglades', play: 'Play 125,000 years', from: '125,000 years ago', content: everglades },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

export function sceneHtml(id) {
  const { name, play, from, content: { VIEWS, PHOTOS } } = PARK_PAGES[id], view = Object.values(VIEWS)[0];
  return `<section class="scene" id="scene" aria-label="${name}, to look around and run through time">
        <div class="stage" id="stage">
          <canvas id="land" tabindex="0" role="img" aria-label="${name} drawn from measured ground. Drag, or use the arrow keys, to look around."></canvas>
          <div class="photo" id="photo"><img src="/photos/${view.photo}.webp" alt="${esc(PHOTOS[view.photo].alt)}" /></div>
          <div class="shade"></div>
          <button class="wipe" id="wipe" type="button" role="slider" aria-label="How much of the view is photograph" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span class="l">Photo</span><i></i><span class="r">Drawing</span></button>
          <div class="labels" id="labels"></div>
          <div class="tell now" id="tell" aria-live="polite">
            <p class="date" id="date">Today</p>
            <h1 id="momentTitle">${name}</h1>
            <p class="here"><span id="here"></span><span id="viewSay"></span></p>
          </div>
          <div class="places"><button class="drain" id="drain" type="button" hidden></button><div class="views" id="views" role="group" aria-label="Where to stand"></div></div>
          <p class="credit onstage" id="stageCredit"></p>
          <aside class="card" id="card" hidden aria-live="polite"></aside>
        </div>
        <div class="dock" id="dock">
          <button id="play" type="button" aria-label="${play}" data-say="${play}"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="go" d="M5 3l12 7-12 7z" /><path class="stop" d="M4 3h4v14H4zM12 3h4v14h-4z" /></svg></button>
          <h2>How did it get like this?</h2>
          <div class="track"><input id="u" type="range" min="0" max="1000" value="1000" aria-label="Time, from ${from} to today" /><div class="ticks" id="ticks"></div></div>
          <div class="told" aria-live="polite">
            <p id="momentText"></p>
            <details id="momentWhy"><summary>Why?</summary><p></p></details>
          </div>
        </div>
      </section>${sightsHtml(PARK_PAGES[id].content)}`;
}

/** What to look for: a photograph of each landmark and how it formed. In the page itself, so a search for one can land on it. */
function sightsHtml({ SIGHTS, LANDMARKS, PHOTOS }) {
  const { figure } = figures(PHOTOS), item = (m) => `<li id="${m.photo}">${figure(m.photo)}<h3>${m.ask}</h3><p>${m.what} ${m.why}</p><p><b>Look for</b> ${m.look[0].toLowerCase()}${m.look.slice(1)}</p><button type="button" class="find-it" data-find="${m.id}">${m.under ? 'Drain the lake to see it' : 'Find it in the view'}</button></li>`;
  return `

      <section class="sights" id="sights">
        <div class="ask"><h2>What should you look for?</h2><p>${SIGHTS.say}</p></div>
        <ul>${SIGHTS.list.map((id) => item(LANDMARKS.find((m) => m.id === id))).join('')}</ul>
      </section>`;
}

export const footHtml = `<footer class="foot">
      <p><a href="./#parks">See all the parks</a>, sorted by what shaped them.</p>
      <p>Wayside is independent, and not part of the National Park Service.</p>
    </footer>`;
