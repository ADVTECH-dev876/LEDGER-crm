# Ledger CRM

A browser-only CRM prototype for a small sales team to track contacts, companies, deals and follow-ups. It is built to try out screens and flows and is not a production system.

## Features
- Demo login
- Dashboard: contact and deal totals, pipeline and won value (₹), deals by stage, next five follow-ups
- Contacts: add, edit, delete, search, status filter, duplicate email check
- Companies: add, edit, delete, search
- Deals: pipeline from New to Won or Lost, with count and value per stage
- Activities: log calls, emails, meetings and notes, mark follow-ups done, filter, work progress bar

## Tech stack
HTML5, CSS3, vanilla JavaScript (ES modules), Bootstrap 5 (CDN) and `localStorage`. No build step.

## Run it
The app uses ES modules, so it must be served and will not work when opened as a file. An internet connection is needed for Bootstrap.

- VS Code: right-click `index.html` and choose **Open with Live Server**
- Or run `python -m http.server 8000` in this folder and open `http://localhost:8000`

Demo login: `admin@crm.test` / `admin123`

## Project structure
    index.html, dashboard.html, contacts.html,
    companies.html, deals.html, activities.html
    css/style.css
    js/store.js     data, seed records and delete rules
    js/common.js    navbar, login guard, forms, toasts, tables
    js/<page>.js    one script per page

## Delete rules
- A company with linked contacts or deals cannot be deleted.
- A contact with deals cannot be deleted. Otherwise, its activities are deleted with it.
- Deleting a deal keeps its activities and removes the link.

## Reset sample data
Run `localStorage.removeItem('crm.data')` in the browser console and refresh. This erases your records.

## Limitations
No backend or real authentication: the demo password is in the source code, so do not store real customer data. Data stays in one browser.

## Planned later
Backend API with database, JWT login, role-based access, reports, CSV import and export.
