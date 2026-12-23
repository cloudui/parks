// What every park page does with its words and photographs, below the stage.
const base = import.meta.env?.BASE_URL ?? '/';   // site.js also runs this in Node, where Vite makes the paths right
export const photoUrl = (id) => `${base}photos/${id}.webp`;

/** A park's photographs, each with its credit. */
export function figures(PHOTOS) {
  const credit = (id) => { const p = PHOTOS[id]; return p.drawn ? `${p.drawn} <a href="${p.source}">Source</a>` : `Photo: ${p.by}, ${p.date}. <a href="${p.url}">${p.license}</a>, <a href="${p.source}">source</a>`; };
  const figure = (id) => `<figure><img src="${photoUrl(id)}" alt="${PHOTOS[id].alt}" loading="lazy" /><figcaption class="credit">${PHOTOS[id].caption ?? ''} ${credit(id)}</figcaption></figure>`;
  return { credit, figure };
}

/** Fills in the questions and the deep end. They need nothing but the content file. */
export function writeAnswers({ QUESTIONS, DEEP, PHOTOS }) {
  const { figure } = figures(PHOTOS), $ = (id) => document.getElementById(id);
  $('qs').innerHTML = QUESTIONS.map((q) => `<article id="q-${q.id}">${figure(q.photo)}<div><h3>${q.q}</h3>${q.a.map((t) => `<p>${t}</p>`).join('')}</div></article>`).join('');
  $('deeps').innerHTML = DEEP.map((q) => `<details><summary>${q.q}</summary>${q.a.map((t) => `<p>${t}</p>`).join('')}</details>`).join('');
}
