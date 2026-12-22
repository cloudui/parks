// The Yosemite page: the shared stage, then the text and the two diagrams below it.
import * as content from './content.js';
import { HISTORY, ORIGIN } from './history.js';
import { startStage } from '../../land/stage.js';
import { writeAnswers, figures } from '../page.js';
import { startJoints } from './joints.js';
import { startRiver } from './river.js';

writeAnswers(content); startJoints(); startRiver(figures(content.PHOTOS));
startStage({ id: 'yosemite', name: 'Yosemite Valley', content, history: HISTORY, origin: ORIGIN });
