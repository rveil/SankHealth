// Gabarits HTML : htm lié à Preact (bibliothèques embarquées dans vendor/).
import { h } from 'preact';
import htm from '../../vendor/htm/htm.module.js';

export const html = htm.bind(h);
