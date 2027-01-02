import { mount as m } from '../player.js';
import { createScene, EVENTS } from './scene.js';
import { LINES, DUR, PHASES } from './script.js';
export const boss = { title: '拉弗斯和妲莉莎', LINES, DUR, PHASES, EVENTS, createScene };
export const mount = (el, opt) => m(el, boss, opt);
