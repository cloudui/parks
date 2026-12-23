// The Everglades page: the shared stage, then the text and the diagram below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers } from '../page.js';
import { startWater } from './water.js';

writeAnswers(content); startWater();
for (const [id, text] of Object.entries(content.WATER_WORDS)) document.getElementById(id).textContent = text;
startStage({ id: 'everglades', name: 'Everglades', content, history: HISTORY, origin: ORIGIN });
