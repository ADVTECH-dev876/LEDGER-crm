import * as store from './store.js';
export const inr = n => '₹' + Number(n).toLocaleString('en-IN');
// Strings become text nodes, so user input is never parsed as HTML.
export function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(k => k !== null && k !== undefined));
  return n;
}
export const button = (text, cls, onclick) => el('button', { type: 'button', className: 'btn btn-sm ' + cls, onclick }, text);
export const nameOf = (c, id) => { const r = id && store.get(c, id); return r ? r.name || r.title : ''; };
export const options = c => store.list(c).map(r => [r.id, r.name || r.title]);

export function page(title) {
  if (!store.loggedIn()) { location.replace('index.html'); throw new Error('Not logged in'); }
  const links = ['dashboard','contacts','companies','deals','activities'].map(p =>
    el('a', { className: 'nav-link' + (document.title.toLowerCase().startsWith(p) ? ' active' : ''), href: p + '.html' }, p[0].toUpperCase() + p.slice(1)));
  const menu = el('div', { className: 'collapse navbar-collapse' },
    el('div', { className: 'navbar-nav me-auto' }, ...links),
    button('Log out', 'btn-outline-light', () => { store.logout(); location.href = 'index.html'; }));
  const toggle = el('button', { className: 'navbar-toggler', type: 'button', ariaLabel: 'Menu' }, el('span', { className: 'navbar-toggler-icon' }));
  toggle.onclick = () => bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).toggle();
  const nav = el('nav', { className: 'navbar navbar-expand-md' }, el('div', { className: 'container-fluid' }, el('span', { className: 'navbar-brand' }, 'Ledger CRM'), toggle, menu));
  nav.dataset.bsTheme = 'dark';
  document.getElementById('nav').append(nav);
  const app = document.getElementById('app');
  app.append(el('h1', { className: 'h3 mb-3' }, title));
  return app;
}

export function toast(msg) {
  const t = el('div', { className: 'toast position-fixed bottom-0 end-0 m-3', role: 'status' }, el('div', { className: 'toast-body' }, msg));
  document.body.append(t);
  t.addEventListener('hidden.bs.toast', () => t.remove());
  new bootstrap.Toast(t).show();
}

function modal(title, body, okText, onOk, okCls = 'btn-primary') {
  const close = () => m.hide();
  const form = el('form', { className: 'modal-content', noValidate: true },
    el('div', { className: 'modal-header' }, el('h2', { className: 'modal-title h5' }, title), el('button', { type: 'button', className: 'btn-close', ariaLabel: 'Close', onclick: close })),
    el('div', { className: 'modal-body' }, ...body),
    el('div', { className: 'modal-footer' }, button('Cancel', 'btn-light', close), el('button', { className: 'btn btn-sm ' + okCls }, okText)));
  const box = el('div', { className: 'modal fade', tabIndex: -1 }, el('div', { className: 'modal-dialog' }, form));
  document.body.append(box);
  const m = new bootstrap.Modal(box);
  box.addEventListener('hidden.bs.modal', () => { m.dispose(); box.remove(); });
  let sent = false;
  form.onsubmit = e => { e.preventDefault(); if (!sent && onOk() !== false) { sent = true; close(); } };
  m.show();
}

// field: { key, label, type, required, options: [[value,label]], check(value) }
export function formModal(title, fields, record, onSave) {
  const rows = fields.map(f => {
    let input;
    if (f.options) {
      const opts = (f.required ? [['', 'Choose…']] : f.noBlank ? [] : [['', 'None']]).concat(f.options);
      input = el('select', { className: 'form-select' }, ...opts.map(([value, t]) => el('option', { value }, t)));
    } else {
      input = el(f.type === 'textarea' ? 'textarea' : 'input', { className: 'form-control' });
      if (f.type !== 'textarea') input.type = f.type || 'text';
    }
    input.id = 'f-' + f.key;
    if (record[f.key] !== undefined) input.value = record[f.key];
    const error = el('div', { className: 'invalid-feedback' });
    return { f, input, error, node: el('div', { className: 'mb-2' }, el('label', { className: 'form-label', htmlFor: input.id }, f.label + (f.required ? ' *' : '')), input, error) };
  });
  modal(title, rows.map(r => r.node), 'Save', () => {
    const data = {};
    let ok = true;
    for (const { f, input, error } of rows) {
      const v = input.value.trim();
      let msg = '';
      if (f.type === 'number' && !(Number(v) > 0)) msg = 'Enter a number greater than 0.';
      else if (f.required && !v) msg = f.label + ' is required.';
      else if (v && f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Enter a valid email.';
      else if (v && f.type === 'tel' && !(/^\+?[\d\s-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, '')))) msg = 'Enter 7 to 15 digits.';
      else if (f.check) msg = f.check(v) || '';
      error.textContent = msg;
      input.classList.toggle('is-invalid', !!msg);
      if (msg) ok = false;
      data[f.key] = f.type === 'number' ? Number(v) : v;
    }
    if (!ok) return false;
    onSave(data);
    toast('Saved');
  });
}

export function confirmDelete(collection, record, after) {
  modal('Delete this record?', [el('p', {}, record.name || record.title || record.notes)], 'Delete', () => {
    toast(store.remove(collection, record.id) || 'Deleted');
    after();
  }, 'btn-danger');
}

export function table(heads, rows, empty) {
  if (!rows.length) return el('p', { className: 'panel' }, empty);
  return el('div', { className: 'table-responsive panel' }, el('table', { className: 'table align-middle mb-0' },
    el('thead', {}, el('tr', {}, ...heads.map(h => el('th', {}, h)))),
    el('tbody', {}, ...rows.map(cells => el('tr', {}, ...cells.map(c => el('td', {}, c)))))));
}

// Shared list page for contacts and companies.
export function crudPage({ collection, title, one, fields, columns, search, filter }) {
  const app = page(title);
  const q = el('input', { className: 'form-control w-auto', type: 'search', placeholder: 'Search', ariaLabel: 'Search' });
  const sel = filter ? el('select', { className: 'form-select w-auto', ariaLabel: 'Filter by status' }, ...['', ...filter].map(v => el('option', { value: v }, v || 'All statuses'))) : null;
  const out = el('div');
  const edit = r => formModal((r.id ? 'Edit ' : 'Add ') + one, fields(r), r, d => { store.put(collection, d, r.id); draw(); });
  function draw() {
    const term = q.value.trim().toLowerCase();
    const rows = store.list(collection).filter(r => search.some(k => (r[k] || '').toLowerCase().includes(term)) && (!sel?.value || r.status === sel.value));
    out.replaceChildren(table([...columns.map(c => c[0]), 'Actions'], rows.map(r => [...columns.map(c => c[1](r)),
      el('div', { className: 'd-flex gap-1' }, button('Edit', 'btn-outline-secondary', () => edit(r)), button('Delete', 'btn-outline-danger', () => confirmDelete(collection, r, draw)))]),
      term || sel?.value ? 'Nothing matches. Clear the search or filter.' : `No ${title.toLowerCase()} yet. Add your first ${one}.`));
  }
  q.oninput = draw;
  if (sel) sel.onchange = draw;
  app.append(el('div', { className: 'd-flex flex-wrap gap-2 mb-3' }, q, sel, button('Add ' + one, 'btn-primary ms-auto', () => edit({}))), out);
  draw();
}
