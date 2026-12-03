import type { Goal, Kind } from './types';

export const mk = (title: string, difficulty = 1, kind: Kind = 'single'): Goal => ({
  id: Math.random().toString(36).slice(2) + Date.now().toString(36),
  title, difficulty, kind, done: false, open: true, children: [],
});
/** A goal's difficulty is its own value, or the sum of its sub-goals. */
export const diff = (g: Goal): number => g.children.length ? g.children.reduce((s, c) => s + diff(c), 0) : g.difficulty;
/** Progress 0..1, weighted by difficulty. */
export const prog = (g: Goal): number => g.children.length ? g.children.reduce((s, c) => s + diff(c) * prog(c), 0) / diff(g) : g.done ? 1 : 0;
export const leaves = (g: Goal): Goal[] => g.children.length ? g.children.flatMap(leaves) : [g];
export const setDone = (g: Goal, v: boolean) => { g.done = v; g.children.forEach(c => setDone(c, v)); };
export function find(list: Goal[], id: string): { g: Goal; list: Goal[] } | null {
  for (const g of list) {
    if (g.id === id) return { g, list };
    const r = find(g.children, id);
    if (r) return r;
  }
  return null;
}
