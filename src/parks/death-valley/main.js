// The Death Valley page: the shared stage, then the text and the diagram below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers } from '../page.js';
import { startBasin } from './basin.js';

writeAnswers(content); startBasin();
for (const [id, text] of Object.entries(content.BASIN_WORDS)) document.getElementById(id).textContent = text;
startStage({ id: 'death-valley', name: 'Death Valley', content, history: HISTORY, origin: ORIGIN });
