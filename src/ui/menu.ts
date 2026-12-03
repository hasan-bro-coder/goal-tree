import { $ } from '../dom';

type Item = [label: string, run: () => void, danger?: boolean];
const pop = $('menuPop');
const close = () => { pop.hidden = true; };

export function openMenu(x: number, y: number, items: Item[]) {
  pop.innerHTML = '';
  for (const [label, run, danger] of items) {
    const b = document.createElement('button');
    b.textContent = label; if (danger) b.className = 'danger';
    b.onclick = () => { close(); run(); };
    pop.append(b);
  }
  pop.hidden = false;
  pop.style.left = Math.max(8, Math.min(x, innerWidth - pop.offsetWidth - 8)) + 'px';
  pop.style.top = Math.max(8, Math.min(y, innerHeight - pop.offsetHeight - 8)) + 'px';
}
addEventListener('pointerdown', e => { if (!pop.contains(e.target as Node)) close(); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
