import { login, loggedIn } from './store.js';
if (loggedIn()) location.replace('dashboard.html');
const $ = id => document.getElementById(id);
$('login').addEventListener('submit', e => {
  e.preventDefault();
  if (login($('email').value, $('password').value)) location.href = 'dashboard.html';
  else $('error').textContent = 'Wrong email or password.';
});
