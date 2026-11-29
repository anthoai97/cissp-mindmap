// Usage: node .claude/skills/extend-cards/scripts/preview.mjs <map id>/<node id> [...]
// Prints each card as a practice question shows it, with the answer blanked by the site's own code.
import { askableCards, cardsOf, maskedDescription } from '../../../../src/quiz.ts';
import { loadMaps } from './lib.mjs';

const cards = cardsOf(loadMaps().map((e) => e.map));
const askable = new Set(askableCards(cards).map((c) => c.key));
for (const key of process.argv.slice(2)) {
  const card = cards.find((c) => c.key === key);
  if (!card) {
    console.log(`\n== ${key}: NOT FOUND`);
    continue;
  }
  console.log(`\n== ${card.label} (${key})${askable.has(key) ? '' : '  NOT ASKED IN PRACTICE'}`);
  console.log(maskedDescription(card.node));
}
