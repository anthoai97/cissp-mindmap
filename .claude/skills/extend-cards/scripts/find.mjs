// Usage: node .claude/skills/extend-cards/scripts/find.mjs <term> [term...]
// Lists cards whose title or description mentions each term (case-insensitive, whole word).
import { loadMaps, walk } from './lib.mjs';

const terms = process.argv.slice(2);
if (!terms.length) throw new Error('give at least one term, e.g. RTO "Work Recovery Time"');
const maps = loadMaps();
const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const term of terms) {
  const re = new RegExp(`(?<![\\w-])${escape(term)}(?![\\w-])`, 'i');
  const hits = [...walk(maps)].filter(({ node }) => re.test(node.title) || re.test(node.description));
  // Title matches first: those are the cards that already own the concept.
  hits.sort((a, b) => Number(re.test(b.node.title)) - Number(re.test(a.node.title)));
  console.log(`\n== ${term}: ${hits.length} card(s)`);
  for (const { entry, node, path } of hits.slice(0, 12)) {
    const where = re.test(node.title) ? 'TITLE' : 'text ';
    console.log(`${where} ${entry.map.id}/${node.id}  [${[...path, node.title].join(' › ')}]`);
  }
}
