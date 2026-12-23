// Carlsbad Caverns' page: the shared stage, then the text and the diagram below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers } from '../page.js';
import { startCave } from './cave.js';

writeAnswers(content); startCave();
for (const [id, text] of Object.entries(content.CAVE_WORDS)) document.getElementById(id).textContent = text;
startStage({ id: 'carlsbad-caverns', name: 'Carlsbad Caverns', content, history: HISTORY, origin: ORIGIN });
