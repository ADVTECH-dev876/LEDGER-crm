export const STAGES = ['New','Qualified','Proposal','Negotiation','Won','Lost'];
const KEY = 'crm.data', AUTH = 'crm.auth';
export const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const rec = (id, o) => ({ id, createdAt: new Date().toISOString(), ...o });
function seed() {
  const companies = [['Kaveri Textiles','Textiles','Salem'],['Marina Software','IT','Chennai'],['Nila Foods','Food','Namakkal']]
    .map(([name, industry, city], i) => rec('co' + i, { name, industry, city, website: '' }));
  const contacts = ['Arun','Divya','Karthik','Meena','Praveen','Revathi','Suresh','Yamini']
    .map((name, i) => rec('ct' + i, { name, email: name.toLowerCase() + '@example.com', phone: '900000000' + i, companyId: 'co' + i % 3, status: ['Lead','Active','Inactive'][i % 3] }));
  const deals = [['Loom upgrade',250000],['Support plan',90000],['Packaging line',400000],['ERP rollout',650000],['Website revamp',120000],['Cold storage',300000]]
    .map(([title, value], i) => rec('dl' + i, { title, value, contactId: 'ct' + i, companyId: 'co' + i % 3, stage: STAGES[i], expectedClose: day(10 + i) }));
  const activities = [-2, 1, 3].map((n, i) => rec('ac' + i, { type: 'Call', contactId: 'ct' + i, dealId: 'dl' + i, notes: 'Follow up on proposal', dueDate: day(n), done: false }));
  return { companies, contacts, deals, activities };
}
const save = d => localStorage.setItem(KEY, JSON.stringify(d));
function load() {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  const d = seed(); save(d); return d;
}
export const list = c => load()[c];
export const get = (c, id) => list(c).find(r => r.id === id);
export function put(c, data, id) {
  const d = load();
  if (id) Object.assign(d[c].find(r => r.id === id), data);
  else d[c].push(rec(crypto.randomUUID(), data));
  save(d);
}
// Returns a reason string when deletion is blocked.
export function remove(c, id) {
  const d = load();
  if (c === 'companies' && [...d.contacts, ...d.deals].some(r => r.companyId === id)) return 'This company has linked contacts or deals.';
  if (c === 'contacts') {
    if (d.deals.some(r => r.contactId === id)) return 'This contact has deals. Delete those deals first.';
    d.activities = d.activities.filter(a => a.contactId !== id);
  }
  if (c === 'deals') d.activities.forEach(a => { if (a.dealId === id) a.dealId = ''; });
  d[c] = d[c].filter(r => r.id !== id);
  save(d);
}
export const login = (e, p) => { const ok = e.trim().toLowerCase() === 'admin@crm.test' && p === 'admin123'; if (ok) localStorage.setItem(AUTH, '1'); return ok; };
export const loggedIn = () => localStorage.getItem(AUTH) === '1';
export const logout = () => localStorage.removeItem(AUTH);
