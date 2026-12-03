import { $ } from '../dom';
import { state, commit } from '../store';
import { find } from '../goals';
import { config } from '../config';
import { scale, stopPan } from './canvas';

const panel = $('panel');
let dragId: string | null = null, swallow = false, timer = 0, expandTimer = 0, raf = 0, pid = 0;
let sx = 0, sy = 0, px = 0, py = 0, gx = 0, gy = 0, ox = 0, oy = 0;
let ghost: HTMLElement | null = null, target: string | null = null;

export const draggingId = () => dragId;
/** True once after a drag, so the click that follows the drop doesn't toggle a goal. */
export const swallowClick = () => { const s = swallow; swallow = false; return s; };

// Press and hold a sub-goal (mouse or touch) to lift it.
panel.addEventListener('pointerdown', e => {
  swallow = false;
  const t = e.target as HTMLElement, row = t.closest<HTMLElement>('.row');
  if (!row || e.button !== 0 || dragId || t.closest('button,input')) return;
  const id = row.dataset.id!;
  if (find(state.goals, id)?.list === state.goals) return; // main goals can't be moved
  sx = px = e.clientX; sy = py = e.clientY; pid = e.pointerId;
  timer = window.setTimeout(() => start(row, id), config.dragHoldMs);
});
addEventListener('pointermove', e => {
  px = e.clientX; py = e.clientY;
  if (!dragId && Math.hypot(px - sx, py - sy) > 8) clearTimeout(timer);
});

function start(row: HTMLElement, id: string) {
  stopPan(); dragId = id; swallow = true;
  try { row.releasePointerCapture(pid); } catch { /* not captured */ }
  const r = row.getBoundingClientRect();
  ox = px - r.left; oy = py - r.top; gx = r.left; gy = r.top;
  ghost = row.cloneNode(true) as HTMLElement;
  ghost.className = 'row ghost'; ghost.style.width = row.offsetWidth + 'px';
  ghost.style.transformOrigin = `${ox / scale()}px ${oy / scale()}px`;
  document.body.append(ghost);
  row.classList.add('lifted'); navigator.vibrate?.(15);
  raf = requestAnimationFrame(tick);
}

function tick() {
  if (!ghost || !dragId) return;
  const dx = px - ox - gx;
  gx += dx * 0.3; gy += (py - oy - gy) * 0.3; // ease towards the pointer
  const tilt = Math.max(-10, Math.min(10, dx * 0.4)); // lean into the movement
  ghost.style.transform = `translate(${gx}px,${gy}px) rotate(${tilt}deg) scale(${scale() * 1.03})`;

  const row = document.elementFromPoint(px, py)?.closest<HTMLElement>('.row');
  const id = row && panel.contains(row) ? row.dataset.id! : null;
  const self = find(state.goals, dragId)?.g;
  const next = id && self && !find([self], id) ? id : null; // can't drop into itself
  panel.querySelectorAll<HTMLElement>('.drop').forEach(r => { if (r.dataset.id !== next) r.classList.remove('drop'); });
  if (next) row!.classList.add('drop');
  if (next !== target) {
    target = next; clearTimeout(expandTimer);
    const g = next && find(state.goals, next)?.g;
    if (g && g.children.length && !g.open) expandTimer = window.setTimeout(() => { g.open = true; commit(); }, config.expandHoverMs);
  }
  raf = requestAnimationFrame(tick);
}

function end(drop: boolean) {
  clearTimeout(timer); clearTimeout(expandTimer);
  if (!dragId) return;
  cancelAnimationFrame(raf); ghost?.remove(); ghost = null;
  const r = find(state.goals, dragId), t = drop && target ? find(state.goals, target)?.g : null;
  if (r && t && !find([r.g], t.id)) { r.list.splice(r.list.indexOf(r.g), 1); t.children.push(r.g); t.open = true; }
  dragId = target = null; commit();
}
addEventListener('pointerup', () => end(true));
addEventListener('pointercancel', () => end(false));
addEventListener('keydown', e => { if (e.key === 'Escape') end(false); });
