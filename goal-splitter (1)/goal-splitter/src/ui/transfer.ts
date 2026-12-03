import { $ } from '../dom';
import { state, commit, download } from '../store';
import { mk, diff, prog, find } from '../goals';
import type { Goal } from '../types';
import { fit } from './canvas';

const dlg = $<HTMLDialogElement>('imp'), text = $<HTMLTextAreaElement>('impText');

/** { title, child: [...] } -> Goal. Difficulty defaults to 1 and kind to single. */
function build(o: any): Goal {
  const g = mk(String(o?.title ?? 'Untitled'), Math.max(1, Math.floor(+o?.difficulty || 1)), o?.kind === 'repeated' ? 'repeated' : 'single');
  const kids = o?.child ?? o?.children;
  if (Array.isArray(kids)) g.children = kids.map(build);
  return g;
}

export function openImport() { text.value = ''; dlg.returnValue = ''; dlg.showModal(); text.focus(); }

dlg.addEventListener('close', () => {
  if (dlg.returnValue !== 'ok') return;
  try {
    const data = JSON.parse(text.value), items = (Array.isArray(data) ? data : [data]).map(build);
    const open = find(state.goals, state.active ?? '')?.g;
    if (open) { open.children.push(...items); open.open = true; }
    else { state.goals.push(...items); state.active = items[0]?.id ?? null; }
    commit(); fit();
  } catch { alert('Invalid JSON. Expected { "title": "...", "child": [ ... ] }'); }
});

const line = (g: Goal, n: number, depth: number): string =>
  `${'    '.repeat(depth)}${n}. [${prog(g) === 1 ? 'x' : ' '}] ${g.title} D${diff(g)}${g.kind === 'repeated' ? ' (repeated)' : ''}\n` +
  g.children.map((c, i) => line(c, i + 1, depth + 1)).join('');

/** Download the open goal as an Obsidian-friendly numbered task list. */
export function exportMarkdown() {
  const g = find(state.goals, state.active ?? '')?.g;
  if (g) download(`${g.title.replace(/[\\/:*?"<>|]/g, '_') || 'goal'}.md`, line(g, 1, 0), 'text/markdown');
}
