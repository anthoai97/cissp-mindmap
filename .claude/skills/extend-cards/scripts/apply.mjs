// Usage: node .claude/skills/extend-cards/scripts/apply.mjs <changes.json>
// changes.json:
// {
//   "update": [{ "map": "<map id>", "id": "<node id>", "description": "..." }],
//   "add":    [{ "map": "<map id>", "parent": "<node id, or omit for top level>", "node": { "id", "title", "description", "children"? } }]
// }
// Changes every map in memory first and writes only when all of them apply.
import fs from 'node:fs';
import { countTopics, loadMaps, saveMap, walk } from './lib.mjs';

const changes = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const maps = loadMaps();
const before = countTopics(maps);
const touched = new Set();

const mapOf = (id) => maps.find((e) => e.map.id === id) ?? fail(`unknown map "${id}"`);
const nodeOf = (entry, id) =>
  [...walk([entry])].find((h) => h.node.id === id)?.node ?? fail(`no node "${id}" in map "${entry.map.id}"`);
function fail(message) {
  throw new Error(message);
}
const withChildren = (node) => ({ ...node, children: (node.children ?? []).map(withChildren) });

for (const { map, id, description } of changes.update ?? []) {
  const entry = mapOf(map);
  nodeOf(entry, id).description = description;
  touched.add(entry);
}
for (const { map, parent, node } of changes.add ?? []) {
  const entry = mapOf(map);
  const siblings = parent ? nodeOf(entry, parent).children : entry.map.nodes;
  siblings.push(withChildren(node));
  touched.add(entry);
}

touched.forEach(saveMap);
const after = countTopics(maps);
console.log(`wrote ${[...touched].map((e) => e.file).join(', ')}`);
console.log(`topics: ${before} -> ${after}${after !== before ? '  (update the count in README.md)' : ''}`);
