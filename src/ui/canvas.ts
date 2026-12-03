import { $ } from '../dom';
import { config } from '../config';

const vp = $('viewport'), world = $('world'), panel = $('panel'), GRID = 24;
// x/y/k = what is drawn; tx/ty/tk = where it is heading. Each frame eases towards the target.
let x = 0, y = 0, k = 1, tx = 0, ty = 0, tk = 1, vx = 0, vy = 0, raf = 0, panning = false, lastMove = 0;

const apply = () => {
  world.style.transform = `translate(${x}px,${y}px) scale(${k})`;
  vp.style.backgroundPosition = `${x}px ${y}px`;
  vp.style.backgroundSize = `${GRID * k}px ${GRID * k}px`;
};
function loop() {
  raf = 0;
  if (!panning) { // glide after release
    tx += vx; ty += vy; vx *= config.panFriction; vy *= config.panFriction;
    if (Math.abs(vx) < 0.05) vx = 0;
    if (Math.abs(vy) < 0.05) vy = 0;
  }
  const s = config.panSmoothing;
  x += (tx - x) * s; y += (ty - y) * s; k += (tk - k) * s;
  apply();
  if (panning || vx || vy || Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1 || Math.abs(tk - k) > 0.001) kick();
}
const kick = () => { raf ||= requestAnimationFrame(loop); };

function zoomAt(cx: number, cy: number, f: number) {
  const nk = Math.min(2.5, Math.max(0.15, tk * f)), r = nk / tk;
  tx = cx - (cx - tx) * r; ty = cy - (cy - ty) * r; tk = nk; kick();
}
export function fit(snap = false) {
  const w = panel.offsetWidth || 520;
  tk = Math.max(0.15, Math.min(1, (vp.clientWidth - 24) / w));
  tx = (vp.clientWidth - w * tk) / 2; ty = 24; vx = vy = 0;
  if (snap) { x = tx; y = ty; k = tk; apply(); }
  kick();
}
export const scale = () => k;
export const stopPan = () => { ptrs.clear(); moved = false; panning = false; vx = vy = 0; };

vp.addEventListener('wheel', e => {
  e.preventDefault();
  const r = vp.getBoundingClientRect();
  zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.1 : 1 / 1.1);
}, { passive: false });

// Drag to pan (with momentum), two fingers to pinch-zoom.
const ptrs = new Map<number, { x: number; y: number }>();
let drift = 0, moved = false, lastDist = 0;
vp.addEventListener('pointerdown', e => {
  if ((e.target as HTMLElement).closest('button,input,.zoom')) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); drift = 0; moved = false; lastDist = 0; vx = vy = 0;
});
addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = vp.getBoundingClientRect();
    if (lastDist) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / lastDist);
    lastDist = d; moved = true; return;
  }
  drift += Math.abs(dx) + Math.abs(dy);
  if (drift > 6) {
    moved = panning = true; tx += dx; ty += dy; lastMove = performance.now();
    vx = dx * 0.6 + vx * 0.4; vy = dy * 0.6 + vy * 0.4; kick();
  }
});
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => {
  ptrs.delete((e as PointerEvent).pointerId); lastDist = 0;
  if (ptrs.size === 0) { panning = false; if (performance.now() - lastMove > 90) vx = vy = 0; kick(); }
  else vx = vy = 0;
}));
vp.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

$('zin').onclick = () => zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1.2);
$('zout').onclick = () => zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1 / 1.2);
$('zfit').onclick = () => fit();
addEventListener('load', () => fit(true));
