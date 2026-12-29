import { crudPage } from './common.js';
crudPage({
  collection: 'companies', title: 'Companies', one: 'company', search: ['name','industry','city','website'],
  fields: () => [{ key: 'name', label: 'Name', required: true }, { key: 'industry', label: 'Industry' }, { key: 'website', label: 'Website' }, { key: 'city', label: 'City' }],
  columns: [['Name', r => r.name], ['Industry', r => r.industry], ['Website', r => r.website], ['City', r => r.city]]
});
