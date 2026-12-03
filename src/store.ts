import type { State } from './types';
import { find } from './goals';

const KEY = 'goal-splitter:v1';
export const state: State = (() => {
  try { return JSON.parse(localStorage.getItem(KEY) || '') as State; } catch { return { goals: [], active: null }; }
})();

const subs: (() => void)[] = [];
export const onChange = (f: () => void) => subs.push(f);
/** Save to localStorage and re-render. Call after every mutation. */
export function commit() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  subs.forEach(f => f());
}
export function remove(id: string) {
  const r = find(state.goals, id);
  if (!r || !confirm(`Delete “${r.g.title}”${r.g.children.length ? ' and its sub-goals' : ''}?`)) return;
  r.list.splice(r.list.indexOf(r.g), 1);
  if (state.active === id || !find(state.goals, state.active ?? '')) state.active = state.goals[0]?.id ?? null;
  commit();
}
export function download(name: string, text: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const exportJSON = () => download('goals.json', JSON.stringify(state, null, 2), 'application/json');
export async function importJSON(file: File) {
  const d = JSON.parse(await file.text());
  if (!Array.isArray(d.goals)) throw new Error('Invalid file');
  state.goals = d.goals; state.active = d.active ?? d.goals[0]?.id ?? null; commit();
}
