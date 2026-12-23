// The Bryce Canyon page: the shared stage, then the text and the diagram below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers } from '../page.js';
import { startHoodoo } from './hoodoo.js';

writeAnswers(content); startHoodoo();
for (const [id, text] of Object.entries(content.HOODOO_WORDS)) document.getElementById(id).textContent = text;
startStage({ id: 'bryce-canyon', name: 'Bryce Canyon', content, history: HISTORY, origin: ORIGIN });
