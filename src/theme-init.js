import {stored} from './ui.js';

// A missing or inaccessible preference preserves the original dark edition.
document.documentElement.dataset.theme=stored('theme')==='light'?'light':'dark';
