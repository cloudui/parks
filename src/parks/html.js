// The parts of a park page that are the same for every park, written into its HTML file when the site is built (site.js calls this).
import * as yosemite from './yosemite/content.js';
import * as craterLake from './crater-lake/content.js';

/** Each park page: the name its headline and date use, and the words on its time slider. */
export const PARK_PAGES = {
  yosemite: { name: 'Yosemite Valley', play: 'Play ten million years', from: '10 million years ago', content: yosemite },
  'crater-lake': { name: 'Crater Lake', play: 'Play the eruption', from: 'the full-grown mountain', content: craterLake },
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
      </section>`;
}

export const footHtml = `<footer class="foot">
      <p><a href="./#parks">See all the parks</a>, sorted by what shaped them.</p>
      <p>A sibling of <a href="https://stars.echen.io/">Cosmodex</a>, which does the same for the universe.</p>
    </footer>`;
