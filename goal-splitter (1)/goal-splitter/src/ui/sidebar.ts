import { $, esc } from '../dom';
import { state, commit, remove } from '../store';
import { prog } from '../goals';
import { fit } from './canvas';

const list = $('list');

export function renderSidebar() {
  list.innerHTML = state.goals.map(g => `<div class="item${g.id === state.active ? ' on' : ''}" data-id="${g.id}">
    <span class="name">${esc(g.title)}</span><span class="pct">${Math.floor(prog(g) * 100)}%</span>
    <button class="del" title="Delete goal">×</button></div>`).join('') || '<p class="empty">No goals yet</p>';
}

list.addEventListener('click', e => {
  const t = e.target as HTMLElement, id = t.closest<HTMLElement>('.item')?.dataset.id;
  if (!id) return;
  if (t.closest('.del')) return remove(id);
  state.active = id; document.body.classList.remove('drawer'); commit(); fit();
});
