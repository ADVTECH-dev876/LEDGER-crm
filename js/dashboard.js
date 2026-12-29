import { page, el, inr, nameOf, table } from './common.js';
import { STAGES, list, day } from './store.js';
const app = page('Dashboard');
const deals = list('deals');
const open = deals.filter(d => !['Won','Lost'].includes(d.stage));
const sum = a => inr(a.reduce((t, d) => t + d.value, 0));
app.append(el('div', { className: 'row g-3 mb-3' }, ...[
  ['Total contacts', list('contacts').length], ['Open deals', open.length],
  ['Open pipeline value', sum(open)], ['Won value', sum(deals.filter(d => d.stage === 'Won'))]
].map(([label, value]) => el('div', { className: 'col-6 col-lg-3' }, el('div', { className: 'panel h-100' }, el('div', {}, label), el('div', { className: 'figure' }, String(value)))))));
app.append(el('section', { className: 'panel mb-3' }, el('h2', { className: 'h5' }, 'Deals by stage'), ...STAGES.map(s => {
  const n = deals.filter(d => d.stage === s).length;
  const bar = el('div', { className: 'progress-bar bg-success' });
  bar.style.width = (deals.length ? n / deals.length * 100 : 0) + '%';
  return el('div', { className: 'mb-2' }, el('div', {}, `${s}: ${n}`), el('div', { className: 'progress' }, bar));
})));
const next = list('activities').filter(a => !a.done && a.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
app.append(el('h2', { className: 'h5' }, 'Next follow-ups'), table(['Due','Contact','Notes'], next.map(a => [
  el('span', { className: a.dueDate < day() ? 'text-danger fw-bold' : '' }, a.dueDate + (a.dueDate < day() ? ' (overdue)' : '')),
  nameOf('contacts', a.contactId), a.notes]), 'No pending follow-ups.'));
