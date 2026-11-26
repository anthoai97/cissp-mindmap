// Checks every mind map in data/ before a build. Exits 1 and lists each problem found.
import fs from 'node:fs';

const HIGHLIGHTS = new Set(['own-mindmap', 'exam-key']);
const LAYOUTS = new Set(['columns', 'stacked']);
const files = fs.readdirSync('data').filter((f) => f.endsWith('.json'));
const maps = new Map();
const errors = [];

for (const file of files) {
  const raw = fs.readFileSync(`data/${file}`, 'utf8');
  try {
    const map = JSON.parse(raw);
    maps.set(file, map);
    if (JSON.stringify(map, null, 2) + '\n' !== raw) errors.push(`${file}: not formatted as JSON.stringify(map, null, 2) plus a newline`);
  } catch (e) {
    errors.push(`${file}: invalid JSON: ${e.message}`);
  }
}

const mapIds = new Set([...maps.values()].map((m) => m.id));
const isText = (v) => typeof v === 'string' && v.trim() !== '';

for (const [file, map] of maps) {
  for (const key of ['id', 'title', 'description', 'source']) if (!isText(map[key])) errors.push(`${file}: missing "${key}"`);
  if (!Number.isInteger(map.domain) || !Number.isInteger(map.order)) errors.push(`${file}: "domain" and "order" must be integers`);
  if (map.layout !== undefined && !LAYOUTS.has(map.layout)) errors.push(`${file}: unknown layout "${map.layout}"`);

  const ids = new Set();
  const texts = new Map();
  const walk = (nodes, path) => {
    if (!Array.isArray(nodes)) return errors.push(`${file} ${path}: "children" must be an array`);
    for (const node of nodes) {
      const at = `${path} › ${node.title}`;
      for (const key of ['id', 'title', 'description']) if (!isText(node[key])) errors.push(`${file} ${at}: missing "${key}"`);
      if (ids.has(node.id)) errors.push(`${file} ${at}: duplicate id "${node.id}"`);
      ids.add(node.id);
      if (node.highlight !== undefined && !HIGHLIGHTS.has(node.highlight)) errors.push(`${file} ${at}: unknown highlight "${node.highlight}"`);
      if (node.mindmap !== undefined && !mapIds.has(node.mindmap)) errors.push(`${file} ${at}: links to unknown map "${node.mindmap}"`);

      const text = node.description ?? '';
      // A practice blank saved into the data shows up in the topic pop-up.
      if (text.includes('_____')) errors.push(`${file} ${at}: description contains "_____"`);
      // The pop-up renders plain lines, "- " bullets and "1. " items, and nothing else.
      if (/\n\s*\n|^\s|\s$/.test(text)) errors.push(`${file} ${at}: blank line or leading/trailing whitespace`);
      if (/\*\*|`|^#|^[ \t]+\S|^\* /m.test(text)) errors.push(`${file} ${at}: markdown or an indented line`);
      // Practice cannot tell two topics apart when their text is the same.
      if (texts.has(text.trim())) errors.push(`${file} ${at}: same description as ${texts.get(text.trim())}`);
      texts.set(text.trim(), at);
      walk(node.children, at);
    }
  };
  walk(map.nodes, map.id);
}

if (errors.length) {
  console.error(`${errors.length} problem(s) in data/:`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
console.log(`data/: ${maps.size} maps OK`);
