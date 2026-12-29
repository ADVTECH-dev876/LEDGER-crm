import { page, el, button, table, nameOf, options, formModal, confirmDelete, toast } from './common.js';
import { list, get, put, day } from './store.js';
const app = page('Activities');
const filter = el('select', { className: 'form-select w-auto', ariaLabel: 'Filter' }, ...['All','Pending','Overdue','Done'].map(v => el('option', { value: v }, v)));
const out = el('div');
const overdue = a => !a.done && a.dueDate && a.dueDate < day();
const add = () => formModal('Log activity', [
  { key: 'type', label: 'Type', noBlank: true, options: ['Call','Email','Meeting','Note'].map(s => [s, s]) },
  { key: 'contactId', label: 'Contact', required: true, options: options('contacts') },
  { key: 'dealId', label: 'Deal', options: options('deals'),
    check: v => v && get('deals', v).contactId !== document.getElementById('f-contactId').value && 'This deal belongs to another contact.' },
  { key: 'notes', label: 'Notes', type: 'textarea', required: true },
  { key: 'dueDate', label: 'Follow-up date', type: 'date' }
], {}, d => { put('activities', { ...d, done: false }); draw(); });
function draw() {
  const f = filter.value;
  const rows = list('activities').filter(a => f === 'All' || (f === 'Done' ? a.done : f === 'Overdue' ? overdue(a) : !a.done));
  out.replaceChildren(table(['Type','Contact','Deal','Notes','Due','Actions'], rows.map(a => [
    a.type, nameOf('contacts', a.contactId), nameOf('deals', a.dealId), a.notes,
    el('span', { className: overdue(a) ? 'text-danger fw-bold' : '' }, a.dueDate || ''),
    el('div', { className: 'd-flex gap-1' },
      button(a.done ? 'Reopen' : 'Mark done', 'btn-outline-success', () => { put('activities', { done: !a.done }, a.id); toast('Saved'); draw(); }),
      button('Delete', 'btn-outline-danger', () => confirmDelete('activities', a, draw)))
  ]), f === 'All' ? 'No activities yet. Log your first one.' : 'Nothing in this filter.'));
}
filter.onchange = draw;
app.append(el('div', { className: 'd-flex gap-2 mb-3' }, filter, button('Log activity', 'btn-primary ms-auto', add)), out);
draw();
