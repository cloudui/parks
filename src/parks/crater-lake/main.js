// The Crater Lake page: the shared stage, then the text and the two diagrams below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers } from '../page.js';
import { startCollapse } from './collapse.js';
import { startLake } from './lake.js';

writeAnswers(content); startCollapse(); startLake();
startStage({ id: 'crater-lake', name: 'Crater Lake', content, history: HISTORY, origin: ORIGIN });
