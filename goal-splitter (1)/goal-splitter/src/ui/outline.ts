import { $, esc } from '../dom';
import { state, commit, remove } from '../store';
import { diff, prog, find, mk, setDone } from '../goals';
import type { Goal } from '../types';
import { ask } from './dialog';
import { openMenu } from './menu';
import { draggingId, swallowClick } from './drag';

const panel = $('panel');

function node(g: Goal, n = 0): string {
  const p = prog(g), done = p === 1, has = g.children.length > 0, pc = Math.floor(p * 100);
  return `<div class="node"><div class="row${done ? ' done' : ''}${g.id === draggingId() ? ' lifted' : ''}" data-id="${g.id}">
    <span class="chev${has ? (g.open ? ' open' : '') : ' none'}">›</span>
    <input type="checkbox" aria-label="Done"${done ? ' checked' : ''}>
    ${n ? `<span class="num">${n}.</span>` : ''}<span class="title">${esc(g.title)}</span>
    ${g.kind === 'repeated' ? '<span class="tag" title="Repeats every day">↻ repeated</span>' : ''}
    <span class="diff" title="Difficulty">D${diff(g)}</span>
    <span class="bar"><i style="width:${pc}%"></i></span><span class="pct">${pc}%</span>
    <button class="more" title="Settings">⋯</button><button class="add" title="Add sub-goal">+</button></div>
    ${has && g.open ? `<div class="kids">${g.children.map((c, i) => node(c, i + 1)).join('')}</div>` : ''}</div>`;
}

export function renderOutline(root: Goal | null) {
  panel.innerHTML = root ? node(root) : '<p class="empty">Press + in the sidebar to create your first main goal.</p>';
}

const addTo = (g: Goal) => ask('New sub-goal', { title: '', difficulty: 1, kind: 'single' }, false, d => {
  g.children.push(mk(d.title, d.difficulty, d.kind)); g.open = true; commit();
});
const edit = (g: Goal) => ask('Edit goal', { title: g.title, difficulty: diff(g), kind: g.kind }, g.children.length > 0, d => {
  g.title = d.title; g.kind = d.kind; if (!g.children.length) g.difficulty = d.difficulty; commit();
});
const changeDifficulty = (g: Goal) => ask('Change difficulty', { title: g.title, difficulty: g.difficulty, kind: g.kind }, false, d => {
  g.difficulty = d.difficulty; commit();
}, true);

function menuFor(id: string, x: number, y: number) {
  const g = find(state.goals, id)?.g; if (!g) return;
  openMenu(x, y, [
    ['Add sub-goal', () => addTo(g)],
    ['Edit…', () => edit(g)],
    ...(g.children.length ? [] : [['Change difficulty…', () => changeDifficulty(g)]] as [string, () => void][]),
    ['Delete', () => remove(id), true],
  ]);
}

panel.addEventListener('click', e => {
  if (swallowClick()) return;
  const t = e.target as HTMLElement, row = t.closest<HTMLElement>('.row');
  const g = row && find(state.goals, row.dataset.id!)?.g;
  if (!row || !g) return;
  if (t.closest('.add')) return addTo(g);
  if (t.closest('.more')) { const r = t.getBoundingClientRect(); return menuFor(g.id, r.left, r.bottom); }
  if (t instanceof HTMLInputElement) { setDone(g, t.checked); return commit(); }
  if (g.children.length) { g.open = !g.open; commit(); }
});

// Right-click opens settings on desktop. On touch, long-press drags instead and the ⋯ button opens settings.
let touch = false;
panel.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
panel.addEventListener('contextmenu', e => {
  const row = (e.target as HTMLElement).closest<HTMLElement>('.row');
  if (!row) return;
  e.preventDefault();
  if (!touch && !draggingId()) menuFor(row.dataset.id!, e.clientX, e.clientY);
});
