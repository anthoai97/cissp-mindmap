import { read, write } from './quiz';

/** How many times each topic was opened, keyed like Card.key: "<map id>/<node id>". */
export type Reads = Record<string, number>;

const KEY = 'cissp:reads';

export function loadReads(): Reads {
  const saved = read(KEY);
  if (typeof saved !== 'object' || saved === null) return {};
  return Object.fromEntries(
    Object.entries(saved).filter(
      (entry): entry is [string, number] => Number.isInteger(entry[1]) && entry[1] > 0,
    ),
  );
}

/** Counts one more read of the topic and returns every count. */
export function markRead(key: string): Reads {
  const reads = loadReads();
  reads[key] = (reads[key] ?? 0) + 1;
  write(KEY, reads);
  return reads;
}
