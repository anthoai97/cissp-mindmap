// Shared helpers: load every map in data/ and save one back in the format `npm run check` expects.
import fs from 'node:fs';

export function loadMaps() {
  return fs
    .readdirSync('data')
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ file: `data/${f}`, map: JSON.parse(fs.readFileSync(`data/${f}`, 'utf8')) }));
}

export const saveMap = ({ file, map }) => fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n');

/** Every node with its map and the titles above it. */
export function* walk(maps) {
  for (const entry of maps) {
    const visit = function* (nodes, path) {
      for (const node of nodes) {
        yield { entry, node, path };
        yield* visit(node.children, [...path, node.title]);
      }
    };
    yield* visit(entry.map.nodes, []);
  }
}

export const countTopics = (maps) => [...walk(maps)].length;
