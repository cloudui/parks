// Biscayne's page: the shared stage, then the text and the diagram below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers } from '../page.js';
import { startSea } from './sea.js';

writeAnswers(content); startSea();
for (const [id, text] of Object.entries(content.SEA_WORDS)) document.getElementById(id).textContent = text;
startStage({ id: 'biscayne', name: 'Biscayne', content, history: HISTORY, origin: ORIGIN });
