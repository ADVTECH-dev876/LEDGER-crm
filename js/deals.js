import { page, el, button, inr, nameOf, options, formModal, confirmDelete, toast } from './common.js';
import { STAGES, list, get, put } from './store.js';
const app = page('Deals');
const board = el('div', { className: 'pipeline' });
const edit = r => formModal(r.id ? 'Edit deal' : 'Add deal', [
  { key: 'title', label: 'Title', required: true },
  { key: 'value', label: 'Value (₹)', type: 'number', required: true },
  { key: 'contactId', label: 'Contact', required: true, options: options('contacts') },
  { key: 'companyId', label: 'Company', options: options('companies') },
  { key: 'stage', label: 'Stage', noBlank: true, options: STAGES.map(s => [s, s]) },
  { key: 'expectedClose', label: 'Expected close', type: 'date' }
], r, d => { d.companyId ||= get('contacts', d.contactId).companyId; put('deals', d, r.id); draw(); });
function card(d) {
  const move = el('select', { className: 'form-select form-select-sm my-2', ariaLabel: 'Stage' }, ...STAGES.map(s => el('option', { value: s }, s)));
  move.value = d.stage;
  move.onchange = () => { put('deals', { stage: move.value }, d.id); toast('Moved to ' + move.value); draw(); };
  return el('div', { className: 'border rounded p-2 mt-2' },
    el('strong', {}, d.title), el('div', {}, inr(d.value)),
    el('small', { className: 'text-secondary' }, [nameOf('contacts', d.contactId), d.expectedClose].filter(Boolean).join(', ')),
    move, el('div', { className: 'd-flex gap-1' }, button('Edit', 'btn-outline-secondary', () => edit(d)), button('Delete', 'btn-outline-danger', () => confirmDelete('deals', d, draw))));
}
function draw() {
  const deals = list('deals');
  board.replaceChildren(...STAGES.map(s => {
    const group = deals.filter(d => d.stage === s);
    return el('section', { className: 'panel stage' }, el('h2', { className: 'h6' }, `${s} (${group.length})`),
      el('div', {}, inr(group.reduce((t, d) => t + d.value, 0))),
      ...(group.length ? group.map(card) : [el('p', { className: 'text-secondary mt-2' }, 'No deals here.')]));
  }));
}
app.append(button('Add deal', 'btn-primary mb-3', () => edit({})), board);
draw();
