import './style.css';
import { $ } from './dom';
import { state, commit, onChange, exportJSON, importJSON } from './store';
import { mk, diff, prog, leaves } from './goals';
import { ask } from './ui/dialog';
import { renderOutline } from './ui/outline';
import { renderSidebar } from './ui/sidebar';
import { fit } from './ui/canvas';
import { registerSW } from './pwa';
import { config } from './config';
import { openImport, exportMarkdown } from './ui/transfer';
import '@fontsource-variable/inter';

registerSW();

function renderStats() {
  const all = state.goals, steps = all.flatMap(leaves);
  const total = all.reduce((s, g) => s + diff(g), 0), done = all.reduce((s, g) => s + diff(g) * prog(g), 0);
  $('stats').textContent = `${all.length} goals · ${steps.length} steps · ${steps.filter(s => s.done).length} done · difficulty ${total} · ${total ? Math.floor(done / total * 100) : 0}% overall`;
}
function render() {
  const root = state.goals.find(g => g.id === state.active) ?? null;
  $('title').textContent = root?.title ?? 'Goal Splitter';
  renderSidebar(); renderOutline(root); renderStats();
}
onChange(render);

$('newGoal').onclick = () => ask('New main goal', { title: '', difficulty: 1, kind: 'single' }, false, d => {
  const g = mk(d.title, d.difficulty, d.kind);
  state.goals.push(g); state.active = g.id; document.body.classList.remove('drawer'); commit(); fit();
});
$('export').onclick = exportJSON;
$('import').onclick = () => $('file').click();
$<HTMLInputElement>('file').onchange = async e => {
  const input = e.target as HTMLInputElement, f = input.files?.[0];
  if (f && confirm('Replace all current goals with this file?')) {
    try { await importJSON(f); fit(); } catch { alert('That file is not a valid goals export.'); }
  }
  input.value = '';
};
$('menu').onclick = () => document.body.classList.toggle('drawer');
$('scrim').onclick = () => document.body.classList.remove('drawer');

const css = document.documentElement.style;
css.setProperty('--indent', config.indent + 'px');
css.setProperty('--title-min', config.titleMinChars + 'ch');
css.setProperty('--title-max', config.titleMaxChars + 'ch');
$('impJson').onclick = openImport;
$('expMd').onclick = exportMarkdown;

render();
