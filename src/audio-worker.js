import {soundscape} from './sound.js';
const mix=soundscape();
postMessage(mix,mix.map(c=>c.buffer));
