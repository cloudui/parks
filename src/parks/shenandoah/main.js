// The Shenandoah page: the shared stage, then the text and the diagram below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers } from '../page.js';
import { startRidge } from './ridge.js';

writeAnswers(content); startRidge();
for (const [id, text] of Object.entries(content.RIDGE_WORDS)) document.getElementById(id).textContent = text;
startStage({ id: 'shenandoah', name: 'Shenandoah', content, history: HISTORY, origin: ORIGIN });
