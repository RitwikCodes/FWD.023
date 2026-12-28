'use strict';

const localAccountsKey = 'proflineStudentAccounts';
const accounts = [
  { id:'student.demo', password:'Student123!', name:'Ritwik', label:'Student: Ritwik', role:'student', rollNo:'DEMO-2026-001' },
  { id:'Sheldon.demo', password:'Sheldon123!', name:'Sheldon Cooper', label:'Student: Sheldon', role:'student', rollNo:'DEMO-2026-002' },
  { id:'teacher.demo', password:'Teacher123!', name:'Dr. Riya Mehta', label:'Faculty: Dr. Riya Mehta', role:'faculty' },
  { id:'Harvey.demo', password:'Harvey123!', name:'Harvey Specter', label:'Faculty: Harvey', role:'faculty' }
];
const loginKey = id => String(id).trim().toLowerCase();
const idPattern = /^[a-z0-9][a-z0-9._-]{2,39}$/;
let authContext;

function localAccounts() {
  const saved = read(localAccountsKey,[]);
  return Array.isArray(saved) ? saved : [];
}
function findAccount(id) {
  const key = loginKey(id);
  if (!key) return undefined;
  return [...accounts,...localAccounts()].find(account => account?.id && loginKey(account.id) === key);
}

async function passwordVerifier(password, salt) {
  const bytes = new TextEncoder().encode(password);
  const key = await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveBits']);
  const result = await crypto.subtle.deriveBits({
    name:'PBKDF2', hash:'SHA-256', salt:new Uint8Array(salt), iterations:600000
  },key,256);
  return Array.from(new Uint8Array(result),byte => byte.toString(16).padStart(2,'0')).join('');
}

function pickAccount(role, callback, mode = 'signin') {
  authContext = { role, callback };
  renderAccount(mode);
}

function renderAccount(mode, enteredId = '') {
  const { role } = authContext;
  const signup = mode === 'signup';
  const user = currentUser();
  const demos = accounts.filter(account => !role || account.role === role);
  const passwordField = (label, name, autocomplete) => '<div class="form-field"><label for="auth-' + name + '">' + label +
    '</label><input type="password" id="auth-' + name + '" name="' + name + '" autocomplete="' + autocomplete +
    '" required maxlength="128"' + (signup ? ' minlength="8"' : '') + '></div>';
  const tabs = '<div class="auth-tabs" aria-label="Account options">' +
    '<button type="button" class="button" data-action="auth-mode" data-id="signin" aria-pressed="' + !signup + '">Sign in</button>' +
    (role === 'faculty' ? '' : '<button type="button" class="button" data-action="auth-mode" data-id="signup" aria-pressed="' + signup + '">Sign up</button>') + '</div>';
  showDialog(signup ? 'Create a student account' : 'Sign in to ProfLine',
    signup ? 'Create a student account for this browser demo.' : '',
    tabs + '<form id="account-form" class="dialog-form">' +
    (signup ? '<div class="form-field"><label for="auth-name">Full name</label><input id="auth-name" name="name" autocomplete="name" maxlength="80" required></div>' : '') +
    '<div class="form-field"><label for="auth-id">' + (signup ? 'Student ID' : 'ID') +
    '</label><input id="auth-id" name="id" autocomplete="username" spellcheck="false" autocapitalize="none" maxlength="40" required value="' + escapeHtml(enteredId) + '"></div>' +
    passwordField('Password','password',signup ? 'new-password' : 'current-password') +
    (signup ? passwordField('Confirm password','confirm','new-password') : '') +
    '<p class="auth-error" role="alert" hidden></p><button class="button primary auth-submit" type="submit">' + (signup ? 'Sign up' : 'Sign in') + '</button></form>' +
    (signup ? '<p class="auth-note">Use a test ID and a password you don’t use anywhere else. Accounts are stored in this browser.</p>' :
      '<section class="demo-accounts"><h3>Try a demo account</h3><div>' + demos.map(account =>
        '<button type="button" class="button outline" data-action="demo-signin" data-id="' + account.id + '">' +
        escapeHtml(account.label) + '</button>').join('') + '</div><p class="auth-note">Demo passwords are public. Use sample information.</p></section>') +
    (user ? '<div class="auth-footer">' + action('Sign out','sign-out',null,'outline') + '</div>' : ''));
  dialog.classList.add('auth-dialog');
  const form = $('#account-form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    submitAccount(form,signup,authContext);
  });
}

async function submitAccount(form, signup, context) {
  const fields = form.elements;
  const id = loginKey(fields.id.value);
  const password = fields.password.value;
  const error = form.querySelector('.auth-error');
  const submit = form.querySelector('button[type="submit"]');
  const fail = message => {
    error.textContent = message;
    error.hidden = false;
  };
  error.hidden = true;
  if (!id) return fail('Enter your ID.');
  let account = findAccount(id);
  submit.disabled = true;
  try {
    if (signup) {
      const name = fields.name.value.trim();
      if (!name) return fail('Enter your name.');
      if (!idPattern.test(id)) return fail('Use 3–40 letters, numbers, periods, hyphens, or underscores for your ID.');
      if (account) return fail('That ID already exists. Sign in or use another ID.');
      if (password !== fields.confirm.value) return fail('The passwords don’t match.');
      if (!globalThis.crypto?.subtle) return fail('Open ProfLine over HTTPS or on localhost to create a demo account.');
      const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
      const verifier = await passwordVerifier(password,salt);
      if (!dialog.open || !form.isConnected) return;
      if (findAccount(id)) return fail('That ID is already registered.');
      account = { id,name,role:'student',rollNo:fields.id.value.trim(),salt,verifier };
      if (!write(localAccountsKey,[...localAccounts(),account])) return fail('The browser could not save your account.');
    } else {
      const matches = account?.verifier
        ? globalThis.crypto?.subtle && await passwordVerifier(password,account.salt) === account.verifier
        : account?.password === password;
      if (!matches) return fail('That ID or password doesn’t match.');
      if (context.role && account.role !== context.role) return fail('Choose a ' + context.role + ' account to continue.');
    }
    if (dialog.open && form.isConnected) finishSignIn(account,context);
  } catch {
    fail('This browser could not complete the account action. Try again.');
  } finally {
    submit.disabled = false;
  }
}

function finishSignIn(account, context) {
  try { sessionStorage.setItem(keys.user,account.id); }
  catch { notify('Your browser could not start the demo session.'); return; }
  dialog.close();
  studentState.status = 'all';
  if (context.callback) {
    renderPage(false);
    context.callback();
  } else {
    navigate(account.role === 'student' ? 'requests' : 'faculty');
  }
  notify('Signed in as ' + account.name + '.');
}

