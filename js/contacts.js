import { crudPage, nameOf, options } from './common.js';
import { list } from './store.js';
const STATUS = ['Lead','Active','Inactive'];
crudPage({
  collection: 'contacts', title: 'Contacts', one: 'contact', search: ['name','email','phone'], filter: STATUS,
  fields: record => [
    { key: 'name', label: 'Name', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true,
      check: v => list('contacts').some(c => c.id !== record.id && c.email.toLowerCase() === v.toLowerCase()) && 'Another contact already uses this email.' },
    { key: 'phone', label: 'Phone', type: 'tel' },
    { key: 'companyId', label: 'Company', options: options('companies') },
    { key: 'status', label: 'Status', noBlank: true, options: STATUS.map(s => [s, s]) }],
  columns: [['Name', r => r.name], ['Email', r => r.email], ['Phone', r => r.phone], ['Company', r => nameOf('companies', r.companyId)], ['Status', r => r.status]]
});
