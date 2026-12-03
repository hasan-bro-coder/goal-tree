import { $ } from '../dom';
import type { Kind } from '../types';

export interface Draft { title: string; difficulty: number; kind: Kind }
const dlg = $<HTMLDialogElement>('form');
const form = dlg.querySelector('form')!;
const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
let cb: ((d: Draft) => void) | null = null;

dlg.addEventListener('close', () => {
  if (dlg.returnValue === 'ok' && cb) {
    cb({ title: field('title').value.trim(), difficulty: Math.max(1, Math.floor(+field('difficulty').value || 1)), kind: field('kind').value as Kind });
  }
  cb = null;
});

/** Open the goal form. Difficulty is locked for goals that have sub-goals (it's their sum). */
export function ask(heading: string, d: Draft, lockDifficulty: boolean, ok: (d: Draft) => void, only = false) {
  $('fh').textContent = heading;
  $('lt').hidden = $('lk').hidden = only; field('title').required = !only;
  field('title').value = d.title; field('difficulty').value = String(d.difficulty); field('kind').value = d.kind;
  field('difficulty').readOnly = lockDifficulty;
  $('fnote').textContent = lockDifficulty ? 'Difficulty is the sum of the sub-goals.' : '';
  cb = ok; dlg.returnValue = ''; dlg.showModal(); field(only ? 'difficulty' : 'title').focus();
}
