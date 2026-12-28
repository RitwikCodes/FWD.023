'use strict';

const paths = {
  cap: '<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5c4 3 8 3 12 0v-5m4-2v7"/>',
  sliders: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  contacts: '<rect x="4" y="3" width="17" height="18" rx="2"/><path d="M2 8h4m-4 8h4m3 1c0-4 8-4 8 0"/><circle cx="13" cy="9" r="2"/>',
  book: '<path d="M12 6C8 3 5 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-3 0-6-1-10 2v15"/>',
  inbox: '<path d="M4 4h16l2 10v5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-5L4 4Zm-2 10h6l2 3h4l2-3h6"/>',
  chat: '<path d="M21 11a8 8 0 0 1-8 8H5l-3 2 1-5a8 8 0 0 1 7-13h3a8 8 0 0 1 8 8Z"/><path d="M7 10h9m-9 4h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-8l1-8Z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
  switch: '<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
  life: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="m6 6 4 4m4 4 4 4m0-12-4 4m-4 4-4 4"/>'
};

const icon = (name, size = 19) => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
const escapeHtml = (value = '') => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const $ = selector => document.querySelector(selector);
const main = $('#main');
const dialog = $('#dialog');
const keys = { requests:'proflineRequests', availability:'proflineFacultyAvailability', theme:'proflineTheme', user:'proflineDemoUser', saved:'proflineSavedFaculty', directory:'proflineFacultyDirectory', view:'proflineDirectoryView', contactView:'proflineContactView' };
const availability = {
  'available-now': ['Available now', 'now'],
  'in-class': ['In class', 'later'],
  'in-meeting': ['In a meeting', 'later'],
  'in-lab': ['In lab', 'later'],
  'open-later': ['Open later', 'later'],
  away: ['Unavailable', 'away']
};
const faculty = hydrateFaculty();
let directoryView = read(keys.view,'cards') === 'list' ? 'list' : 'cards';
const departments = new Map(faculty.map(person => [person.dept, person.department]));
const statuses = ['Submitted', 'In Review', 'Resolved'];
const routes = {
  directory:['Live Directory','grid'],
  contacts:['Contact Faculty','contacts'],
  topics:['Class Topics','book'],
  requests:['My Requests','chat'],
  faculty:['Faculty Workspace','inbox']
};
const searchState = { q:'', dept:'all', status:'all', sort:'original', saved:false };
const contactState = { q:'', group:'teaching', dept:'all', details:'any', view:read(keys.contactView,'list') === 'cards' ? 'cards' : 'list' };
const inboxState = { q:'', status:'all' };
const studentState = { status:'all' };
let section = 'A';
let page = 'directory';
let toastTimer;

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function hydrateFaculty() {
  const seed = campus.faculty;
  const stored = read(keys.directory,null);
  if (!Array.isArray(stored)) {
    try { localStorage.setItem(keys.directory,JSON.stringify(seed)); }
    catch { /* The seed also works when browser storage is disabled. */ }
    return seed;
  }
  const byId = new Map(stored.filter(person => person && typeof person.id === 'string').map(person => [person.id,person]));
  return seed.map(person => {
    const saved = byId.get(person.id);
    if (!saved) return person;
    return {
      ...person,
      location:typeof saved.location === 'string' ? saved.location : person.location,
      status:Object.hasOwn(availability,saved.status) ? saved.status : person.status,
      queueCount:Number.isSafeInteger(saved.queueCount) && saved.queueCount >= 0 ? saved.queueCount : person.queueCount,
      officeHours:Array.isArray(saved.officeHours) && saved.officeHours.every(hour => typeof hour === 'string') ? saved.officeHours : person.officeHours,
      saved:saved.saved === true
    };
  });
}

function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    notify('Browser storage is unavailable. Your changes could not be saved.');
    return false;
  }
}

function currentUser() {
  try { return findAccount(sessionStorage.getItem(keys.user) || ''); }
  catch { return undefined; }
}

function rawRequests() {
  const items = read(keys.requests, []);
  return Array.isArray(items) ? items.filter(item => item && typeof item === 'object' && item.id != null) : [];
}
const findFaculty = value => faculty.find(person => person.id === value || person.name === value);
const requestStatus = item => ({ 'In progress':'In Review', Reviewed:'In Review', Completed:'Resolved', Answered:'Resolved' })[item.status] || item.status || 'Submitted';
const requestDate = date => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '' : new Intl.DateTimeFormat('en', { dateStyle:'medium', timeStyle:'short' }).format(parsed);
};
const savedIds = () => {
  const saved = read(keys.saved, faculty.filter(person => person.saved).map(person => person.id));
  return new Set(Array.isArray(saved) ? saved : []);
};
const availabilityOf = (person, overrides = read(keys.availability, {})) => {
  const value = overrides[person.id];
  return Object.hasOwn(availability, value) ? value : person.status;
};
const statusOf = person => availability[availabilityOf(person)];
const waiting = request => ['Submitted','In Review'].includes(requestStatus(request));
const queueSize = (person, requests = rawRequests()) => person.queueCount + requests.filter(item => waiting(item) && findFaculty(item.facultyId || item.faculty)?.id === person.id).length;
const requestName = item => findFaculty(item.facultyId || item.faculty)?.name || item.faculty || 'Faculty member';
const initials = name => name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
const labelCount = (value, one, many = one + 's') => value + ' ' + (value === 1 ? one : many);
const action = (label, name, glyph, extra = '') => '<button type="button" class="button ' + extra + '" data-action="' + name + '"' + (name === 'menu' ? ' aria-controls="site-nav" aria-expanded="' + $('.shell').classList.contains('menu-open') + '"' : '') + '>' + (glyph ? icon(glyph,16) : '') + '<span>' + label + '</span></button>';
const avatar = person => '<span class="avatar tone-' + (person.dept || 'staff') + '" aria-hidden="true">' + escapeHtml(person.initials) + '</span>';
const pill = (label, tone) => '<span class="pill ' + tone + '"><i></i>' + escapeHtml(label) + '</span>';
const selectOption = (value, name) => '<option value="' + escapeHtml(value) + '">' + escapeHtml(name) + '</option>';
const requestPill = item => {
  const status = requestStatus(item);
  return pill(status, ({Submitted:'blue','In Review':'later',Resolved:'now',Cancelled:'away'})[status] || 'away');
};
const empty = (title, subtitle, content = '') => '<div class="empty"><span class="feature-icon">' + icon('search') + '</span><h3>' + title + '</h3><p>' + subtitle + '</p>' + content + '</div>';

function renderChrome() {
  const user = currentUser();
  const dark = document.documentElement.dataset.theme === 'dark';
  const labels = { directory:'Directory', contacts:'Contact Faculty', topics:'Class Topics', requests:'My Requests', faculty:'Faculty View' };
  const nav = Object.keys(routes).map(key =>
    '<a href="#' + key + '"' + (key === page ? ' aria-current="page"' : '') + '>' + labels[key] + '</a>').join('');
  $('#topbar').innerHTML = '<a href="#directory" class="brand"><span class="brand-mark" aria-hidden="true">P<span>.</span></span>ProfLine</a>' +
    '<nav id="site-nav" aria-label="Main navigation">' + nav + '</nav>' +
    '<div class="top-actions">' + action(dark ? 'Light mode' : 'Dark mode','theme',dark ? 'sun' : 'moon','icon-button theme-button') +
    '<button type="button" class="account-button" data-action="account">' +
    (user ? '<span class="account-icon">' + escapeHtml(initials(user.name)) + '</span><span>' + escapeHtml(user.name) + '</span>' : '<span>Sign in</span>') +
    '</button>' + action('Menu','menu','menu','icon-button mobile-menu') + '</div>';
}

function availabilityLine(label, value, tone, filter) {
  return '<button type="button" class="availability-line" data-action="metric" data-filter="' + filter +
    '"><span><i class="indicator ' + tone + '"></i>' + label + '</span><strong>' + value + '</strong></button>';
}

function filterGroup(key, title, choices, scope = 'directory') {
  return `<fieldset class="filter-group"><legend>${title}</legend><div class="filter-choices">
    ${choices.map(([value,label]) => `<label><input type="radio" name="${scope}-${key}" data-${scope}-filter="${key}"
      value="${escapeHtml(value)}"><span>${escapeHtml(label)}</span></label>`).join('')}
  </div></fieldset>`;
}

function renderDirectory() {
  main.innerHTML = `
    <section id="faculty-directory" class="directory-main directory-welcome" aria-labelledby="directory-title">
      <div class="welcome-banner"><header class="directory-intro">
        <p class="directory-campus">South Asian University</p>
        <h1 id="directory-title" tabindex="-1">Faculty support,<br><em>without the wait.</em></h1>
        <p>Find your professor, check their office hours, or ask a question.</p>
      </header>
      <section id="metrics" class="availability-board" aria-labelledby="availability-title"></section></div>
      <div class="directory-filters">
        <div class="discovery-bar">
          <label class="search">${icon('search')}<input type="search" id="faculty-search" aria-label="Search faculty" placeholder="Search by name or department…"></label>
          <button class="button outline filters-toggle" type="button" data-action="toggle-directory-filters" aria-controls="directory-filter-panel"
            aria-expanded="false">${icon('sliders',18)}<span id="filter-toggle-label">Filters</span></button>
        </div>
        <div id="directory-filter-panel" class="filter-panel" hidden>
          ${filterGroup('dept','Department',[['all','All departments'],...departments])}
          ${filterGroup('status','Availability',[['all','Any status'],['now','Available now'],['later','Open later'],['away','Unavailable']])}
          ${filterGroup('sort','Sort by',[['original','Default'],['available','Availability'],['queue','Shortest queue'],['name','Name']])}
          <div class="filter-panel-actions">
            ${action('Saved faculty','saved-filter','star','outline saved-filter')}
            ${action('Reset filters','reset-directory-filters',null,'')}
            ${action('Done','toggle-directory-filters',null,'primary')}
          </div>
        </div>
      </div>
      <div class="directory-results">
        <div class="result-bar">
          <div class="directory-result-heading"><h2>Faculty directory</h2><span id="faculty-count" role="status"></span></div>
          <div class="directory-view-actions">
            ${action('New request','new-request','plus','directory-new-request')}
            <div class="view-switch" role="group" aria-label="Directory view">
              <button type="button" data-action="directory-view" data-id="list" aria-controls="faculty-grid">${icon('list',16)}<span>List</span></button>
              <button type="button" data-action="directory-view" data-id="cards" aria-controls="faculty-grid">${icon('grid',16)}<span>Cards</span></button>
            </div>
          </div>
        </div>
        <div class="directory-table" data-view="${directoryView}">
          <div class="directory-columns" aria-hidden="true"><span>Faculty</span><span>Status &amp; queue</span><span>Office hours</span><span>Actions</span></div>
          <div class="faculty-grid" id="faculty-grid"></div>
        </div>
      </div>
    </section>`;
  updateDirectoryView();
  applyFilters();
}

function updateDirectoryView() {
  $('.directory-table').dataset.view = directoryView;
  document.querySelectorAll('.view-switch button').forEach(button =>
    button.setAttribute('aria-pressed',String(button.dataset.id === directoryView)));
}

function facultyCard(person) {
  const [label,tone] = availability[person.status];
  return `
    <article class="faculty-card">
      <div class="faculty-identity">${avatar(person)}
        <div class="faculty-name"><h3>${escapeHtml(person.name)}</h3>
          <span>${escapeHtml(person.department)}${person.location ? ' <b aria-hidden="true">·</b> ' + escapeHtml(person.location) : ''}</span>
        </div>
      </div>
      <div class="faculty-meta">${pill(label,tone)}
        <span class="queue-count">${person.queueCount ? person.queueCount + ' waiting' : 'No queue'}</span>
      </div>
      <div class="faculty-hours">
        <button type="button" class="text-button hours-trigger" data-action="profile" data-id="${person.id}"
          aria-label="View hours for ${escapeHtml(person.name)}" aria-haspopup="dialog">
          ${escapeHtml(person.officeHours[0] || 'View office hours')} ${icon('diagonal',13)}
        </button>
      </div>
      <div class="card-actions">
        <button type="button" class="button card-button" data-action="request" data-id="${person.id}">Ask a doubt ${icon('arrow',15)}</button>
        <button class="star-button" type="button" data-action="save-faculty" data-id="${person.id}"
          aria-pressed="${person.saved}" aria-label="Save ${escapeHtml(person.name)}">${icon('star',18)}</button>
      </div>
    </article>`;
}

function applyFilters() {
  const availabilityOverrides = read(keys.availability,{});
  const favorites = savedIds();
  const requests = rawRequests();
  const people = faculty.map(person => ({
    ...person,
    status: availabilityOf(person,availabilityOverrides),
    saved: favorites.has(person.id),
    queueCount: queueSize(person,requests)
  }));
  const countNow = people.filter(person => availability[person.status][1] === 'now').length;
  const countLater = people.filter(person => availability[person.status][1] === 'later').length;
  const panel = $('#metrics');
  if (!panel.children.length) {
    panel.innerHTML = '<h2 id="availability-title">Faculty availability</h2><div class="availability-counts">' +
      availabilityLine('Available now',countNow,'now','now') +
      availabilityLine('Open later',countLater,'later','later') +
      availabilityLine('All faculty',people.length,'all','all') + '</div>';
  } else {
    panel.querySelector('[data-filter="now"] strong').textContent = countNow;
    panel.querySelector('[data-filter="later"] strong').textContent = countLater;
  }
  panel.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter === searchState.status)));

  const search = $('#faculty-search');
  if (search.value !== searchState.q) search.value = searchState.q;
  document.querySelectorAll('[data-directory-filter]').forEach(input => {
    input.checked = searchState[input.dataset.directoryFilter] === input.value;
  });
  $('.saved-filter').setAttribute('aria-pressed',searchState.saved);
  const activeFilters = Number(searchState.dept !== 'all') + Number(searchState.status !== 'all') +
    Number(searchState.sort !== 'original') + Number(searchState.saved);
  $('#filter-toggle-label').textContent = activeFilters ? 'Filters (' + activeFilters + ')' : 'Filters';
  $('.filters-toggle').classList.toggle('is-active',activeFilters > 0);

  const query = searchState.q.trim().toLowerCase();
  const results = people.filter(person => {
    const [label,tone] = availability[person.status];
    return (searchState.dept === 'all' || searchState.dept === person.dept) &&
      (searchState.status === 'all' || searchState.status === tone) &&
      (!searchState.saved || person.saved) &&
      [person.name,person.initials,person.department,label,person.location].join(' ').toLowerCase().includes(query);
  });
  const rank = { now:0, later:1, away:2 };
  const order = {
    name: (a,b) => a.name.localeCompare(b.name),
    queue: (a,b) => a.queueCount - b.queueCount,
    available: (a,b) => rank[availability[a.status][1]] - rank[availability[b.status][1]] || a.queueCount - b.queueCount
  };
  if (order[searchState.sort]) results.sort(order[searchState.sort]);
  $('#faculty-count').textContent = 'Showing ' + results.length + ' of ' + people.length + ' faculty';
  $('.directory-columns').hidden = results.length === 0;
  $('#faculty-grid').innerHTML = results.map(facultyCard).join('') ||
    empty('No faculty found','Try another search or clear your filters.',action('Clear filters','clear-faculty',null,'outline'));
}

function pageIntro(title, description, extra = '') {
  return '<header class="page-intro"><div><h1>' + title + '</h1><p>' +
    description + '</p></div>' + extra + '</header>';
}

function renderContacts() {
  main.innerHTML = pageIntro('Contact faculty','Look up campus offices and email addresses.') + `
    <div class="contact-toolbar contact-discovery">
      <div class="contact-groups" aria-label="Contact type">
        ${action('Teaching faculty','teaching',null,'contact-group')}
        ${action('Non-teaching staff','staff',null,'contact-group')}
      </div>
      <div class="discovery-bar">
        <label class="search">${icon('search')}<input type="search" id="contact-search" aria-label="Search contacts" placeholder="Search by name, office, or email…"></label>
        <button class="button outline filters-toggle" type="button" data-action="toggle-contact-filters" aria-controls="contact-filter-panel"
          aria-expanded="false">${icon('sliders',18)}<span id="contact-filter-label">Filters</span></button>
      </div>
    </div>
    <div id="contact-filter-panel" class="filter-panel" hidden>
      <div id="contact-department-filter">${filterGroup('dept','Department',[['all','All departments'],...departments],'contact')}</div>
      ${filterGroup('details','Contact details',[['any','Any contact'],['email','Has email'],['office','Has office'],['both','Has email and office']],'contact')}
      <div class="filter-panel-actions">
        ${action('Reset filters','reset-contact-filters',null)}
        ${action('Done','toggle-contact-filters',null,'primary')}
      </div>
    </div>
    <div class="result-bar contact-result-bar">
      <p class="muted count-line" id="contact-count" role="status"></p>
      <div class="view-switch" role="group" aria-label="Contact view">
        <button type="button" data-action="contact-view" data-id="list" aria-controls="contact-results">${icon('list',16)}<span>List</span></button>
        <button type="button" data-action="contact-view" data-id="cards" aria-controls="contact-results">${icon('grid',16)}<span>Cards</span></button>
      </div>
    </div>
    <div class="address-book" id="contact-results"></div>`;
  updateContactView();
  updateContacts();
}

function updateContactView() {
  $('#contact-results').dataset.view = contactState.view;
  document.querySelectorAll('[data-action="contact-view"]').forEach(button =>
    button.setAttribute('aria-pressed',String(button.dataset.id === contactState.view)));
}

function contactDetails(person) {
  const location = person.location || person.office;
  return '<div class="contact-details">' +
    (location ? '<span>' + icon('pin',17) + escapeHtml(location) + '</span>' : '') +
    (person.hours ? '<span>' + icon('clock',17) + escapeHtml(person.hours) + '</span>' : '') +
    (person.email ? '<a href="mailto:' + escapeHtml(person.email) + '">' + icon('mail',17) + escapeHtml(person.email) + '</a>' : '<span>Email unavailable</span>') + '</div>';
}

function updateContacts() {
  const search = $('#contact-search');
  if (search.value !== contactState.q) search.value = contactState.q;
  for (const group of ['staff','teaching']) $('[data-action="' + group + '"]').setAttribute('aria-pressed',String(contactState.group === group));
  const teaching = contactState.group === 'teaching';
  $('#contact-department-filter').hidden = !teaching;
  document.querySelectorAll('[data-contact-filter]').forEach(input => {
    input.checked = contactState[input.dataset.contactFilter] === input.value;
  });
  const activeFilters = Number(teaching && contactState.dept !== 'all') + Number(contactState.details !== 'any');
  $('#contact-filter-label').textContent = activeFilters ? 'Filters (' + activeFilters + ')' : 'Filters';
  $('[data-action="toggle-contact-filters"].filters-toggle').classList.toggle('is-active',activeFilters > 0);

  const query = contactState.q.trim().toLowerCase();
  const contacts = (teaching ? faculty : campus.staff).filter(person => {
    const location = person.location || person.office;
    const matchesDetails = {
      any:true, email:Boolean(person.email), office:Boolean(location), both:Boolean(person.email && location)
    };
    return (!teaching || contactState.dept === 'all' || person.dept === contactState.dept) &&
      matchesDetails[contactState.details] &&
      [person.name,person.department,location,person.email,person.hours].join(' ').toLowerCase().includes(query);
  });
  $('#contact-count').textContent = labelCount(contacts.length,'contact');
  $('#contact-results').innerHTML = contacts.map(person => {
    const name = escapeHtml(person.name);
    const location = person.location || person.office;
    return `
      <article class="contact-person"${person.id ? ' id="contact-' + person.id + '"' : ''}>
        <div class="person-heading">${avatar(person)}<div>
          <h3>${person.id ? '<button type="button" class="contact-name" data-action="profile" data-id="' + person.id + '">' + name + '</button>' : name}</h3>
          <p>${escapeHtml(person.department || 'Non-teaching staff')}</p>
        </div></div>
        <div class="address-location">
          ${location ? '<span>' + icon('pin',15) + escapeHtml(location) + '</span>' : '<span>Office unavailable</span>'}
          ${person.hours ? '<small>' + escapeHtml(person.hours) + '</small>' : ''}
        </div>
        <div class="address-email">
          ${person.email ? '<a href="mailto:' + escapeHtml(person.email) + '" aria-label="Email ' + name + '" title="' +
            escapeHtml(person.email) + '">' + icon('mail',17) + '<span>' + escapeHtml(person.email) + '</span></a>' : '<span>Email unavailable</span>'}
        </div>
      </article>`;
  }).join('') || empty('No contacts match','Try another search or adjust your filters.');
}

function renderTopics() {
  main.innerHTML = pageIntro('Class topics','Find your section and ask about what you covered in class.') + `
    <div class="section-picker" aria-label="Class section">
      ${Object.keys(campus.topics).map(letter =>
        '<button class="button section-choice" type="button" data-action="section" data-id="' + letter +
        '" aria-pressed="' + (letter === section) + '">Section ' + letter + '</button>').join('')}
    </div>
    <section aria-labelledby="topic-section-title">
      <div class="list-heading"><h2 id="topic-section-title"></h2></div>
      <div class="topic-noticeboard" id="topic-results"></div>
    </section>`;
  updateTopics();
}

function updateTopics() {
  document.querySelectorAll('.section-choice').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.id === section)));
  $('#topic-section-title').textContent = 'Section ' + section + ' topics';
  $('#topic-results').innerHTML = campus.topics[section].map(item => {
    const professor = findFaculty(item.id);
    return `
      <article class="topic-row motion-in tone-${professor.dept}">
        <div><span class="topic-subject">${escapeHtml(item.subject)}</span><h3>${escapeHtml(item.title)}</h3></div>
        <button type="button" class="text-button topic-teacher" data-action="profile" data-id="${item.id}">${escapeHtml(professor.name)}</button>
        <button type="button" class="text-button topic-action" data-action="topic-request" data-id="${item.id}"
          data-topic="${escapeHtml(item.title)}">Ask about this ${icon('arrow',15)}</button>
      </article>`;
  }).join('');
}

function locked(role) {
  const name = role === 'student' ? 'student' : 'faculty';
  return '<section class="locked"><span class="feature-icon blue">' + icon(role === 'student' ? 'chat' : 'inbox',24) + '</span><h2>' +
    (role === 'student' ? 'Sign in to see your requests' : 'Open the faculty demo') + '</h2><p>' +
    (role === 'student' ? 'Your questions and replies will be here when you come back.' : 'Review student requests and update faculty availability.') + '</p>' +
    '<button type="button" class="button primary" data-action="choose-role" data-id="' + role + '">Continue as ' + name + ' ' + icon('arrow',16) + '</button></section>';
}

function requestSummary(items) {
  return '<div class="request-summary">' + [['All requests',items.length,'chat','blue'],
    ['Waiting',items.filter(waiting).length,'clock','later'],
    ['Resolved',items.filter(item => requestStatus(item) === 'Resolved').length,'check','now']].map(([label,n,glyph,tone]) =>
    '<div class="metric"><span class="feature-icon ' + tone + '">' + icon(glyph) + '</span><span><span class="metric-label">' + label + '</span><strong>' + n + '</strong></span></div>').join('') + '</div>';
}

function renderStudent() {
  const user = currentUser();
  const allowed = user?.role === 'student';
  main.innerHTML = pageIntro('My requests','Keep track of your questions and come back to faculty replies.', allowed ? action('New request','new-request','plus','primary') : '') +
    (allowed ? '<div id="student-summary"></div><div class="list-heading"><h2>Request history</h2><select aria-label="Filter my requests" id="student-filter">' +
      ['all','waiting',...statuses,'Cancelled','Cleared'].map(value => selectOption(value,value === 'all' ? 'All statuses' : value === 'waiting' ? 'Waiting' : value)).join('') +
      '</select></div><div class="request-list" id="student-results"></div>' : locked('student'));
  if (allowed) updateStudent();
}

function updateStudent() {
  const expanded = new Set([...document.querySelectorAll('#student-results details[open]')].map(item => item.dataset.id));
  const items = rawRequests().filter(item => item.studentId === currentUser()?.id);
  const counts = [items.length,items.filter(waiting).length,items.filter(item => requestStatus(item) === 'Resolved').length];
  $('#student-summary').innerHTML = '<div class="student-summary" aria-label="Request status shortcuts">' +
    [['all','All requests'],['waiting','Waiting'],['Resolved','Resolved']].map(([status,label],index) =>
      '<button class="request-shortcut" type="button" data-action="student-status" data-id="' + status +
      '" aria-pressed="' + (studentState.status === status) + '"><span>' + label +
      '</span><strong>' + counts[index] + '</strong></button>').join('') + '</div>';
  $('#student-filter').value = studentState.status;
  const results = items.filter(item => studentState.status === 'all' || (studentState.status === 'waiting' ? waiting(item) : studentState.status === requestStatus(item)));
  $('#student-results').innerHTML = results.map(item => {
    const status = requestStatus(item);
    const position = statuses.indexOf(status);
    const id = escapeHtml(item.id);
    const progress = position < 0 ? '<p class="muted">' + escapeHtml(status) + '</p>' :
      '<ol class="timeline" aria-label="Request progress">' + statuses.map((step,index) =>
        '<li class="' + (index <= position ? 'reached' : '') + '"' + (index === position ? ' aria-current="step"' : '') + '><i>' +
        (index < position ? icon('check',12) : '') + '</i>' + step + '</li>').join('') + '</ol>';
    return `
      <article class="request-card">
        <div class="request-header"><div><h3>${escapeHtml(item.title || 'Doubt request')}</h3>
          <p>${escapeHtml(requestName(item))} · ${escapeHtml(requestDate(item.submittedAt))}</p></div>${requestPill(item)}</div>
        ${item.response ? '<div class="reply"><strong>Faculty reply</strong><p>' + escapeHtml(item.response) + '</p></div>' :
          '<p class="request-message request-preview">' + escapeHtml(item.doubt) + '</p>'}
        <details class="request-progress" data-id="${id}"${expanded.has(String(item.id)) ? ' open' : ''}>
          <summary>Request progress</summary>
          ${progress}
          ${item.response ? '<div class="request-original"><strong>Your question</strong><p>' + escapeHtml(item.doubt) + '</p></div>' : ''}
        </details>
        ${status === 'Submitted' ? '<div class="request-actions"><button type="button" class="button outline" data-action="edit" data-id="' +
          id + '">Edit request</button><button type="button" class="text-button danger" data-action="cancel" data-id="' + id +
          '">Cancel request</button></div>' : ''}
      </article>`;
  }).join('') || empty(items.length ? 'No requests in this view' : 'No requests yet',
    items.length ? 'Choose a different status to see more requests.' : 'Send a doubt to a professor to start tracking it here.',
    items.length ? '' : action('Browse faculty','directory','arrow','outline'));
}

const facultyOptions = (placeholder = 'Select faculty') => '<option value="" disabled selected>' + placeholder + '</option>' +
  faculty.map(person => selectOption(person.id,person.name)).join('');

function renderFaculty() {
  const allowed = currentUser()?.role === 'faculty';
  main.innerHTML = pageIntro('Faculty view','Respond to student doubts and update availability.') +
    (allowed ? '<div id="faculty-summary"></div><div class="workspace-grid"><section><div class="list-heading"><h2>Student inbox</h2></div>' +
      '<div class="filters inbox-filters"><label class="search">' + icon('search') + '<input type="search" id="inbox-search" aria-label="Search student requests" placeholder="Search student, faculty, or question…"></label>' +
      '<select id="inbox-filter" aria-label="Filter inbox">' + ['all',...statuses,'Cancelled','Cleared'].map(value => selectOption(value,value === 'all' ? 'All statuses' : value)).join('') +
      '</select></div><div class="request-list" id="inbox-results"></div></section>' +
      '<aside><form id="availability-form" class="contact-card side-form"><span class="feature-icon blue">' + icon('clock') + '</span><h2>Update availability</h2>' +
      '<label>Faculty member<select name="person" required>' + facultyOptions() + '</select></label><label>Availability<select name="status" disabled required>' +
      Object.entries(availability).map(([value,[label]]) => selectOption(value,label)).join('') + '</select></label>' +
      '<button class="button primary" type="submit" disabled>Save availability</button></form></aside></div>' : locked('faculty'));
  if (allowed) updateInbox();
}

function updateInbox() {
  const items = rawRequests();
  const q = inboxState.q.trim().toLowerCase();
  const results = items.filter(item =>
    (inboxState.status === 'all' || inboxState.status === requestStatus(item)) &&
    [item.student,item.rollNo,item.title,item.doubt,requestName(item)].join(' ').toLowerCase().includes(q));
  $('#faculty-summary').innerHTML = requestSummary(items);
  $('#inbox-search').value = inboxState.q;
  $('#inbox-filter').value = inboxState.status;
  $('#inbox-results').innerHTML = results.map(item =>
    '<article class="request-card"><div class="request-header"><div><h3>' + escapeHtml(item.title || 'Doubt request') + '</h3><p>' + escapeHtml(item.student) +
    ' · ' + escapeHtml(item.rollNo) + '</p><p>For ' + escapeHtml(requestName(item)) + ' · ' + escapeHtml(requestDate(item.submittedAt)) + '</p></div>' + requestPill(item) +
    '</div><p class="request-message">' + escapeHtml(item.doubt) + '</p>' +
    (['Cancelled','Cleared'].includes(requestStatus(item)) ? (item.response ? '<div class="reply">' + escapeHtml(item.response) + '</div>' : '') :
      '<button type="button" class="button outline" data-action="respond" data-id="' + escapeHtml(item.id) + '">' + icon('chat',16) +
      (item.response ? 'Edit response' : 'Review &amp; respond') + '</button>') + '</article>'
  ).join('') || empty(items.length ? 'No matching requests' : 'The inbox is clear',
    items.length ? 'Try changing your search or status filter.' : 'When a student submits a doubt, it will appear here.');
}

function showDialog(title, subtitle, content) {
  dialog.classList.remove('auth-dialog','hours-dialog');
  dialog.innerHTML = '<div class="dialog-top"><div><h2 id="dialog-title">' + title + '</h2><p>' + subtitle +
    '</p></div><button class="button icon-button" type="button" data-action="close" aria-label="Close">' + icon('x') + '</button></div>' + content;
  if (!dialog.open) dialog.showModal();
  else dialog.querySelector('button').focus();
}

function profile(person) {
  if (!person) return;
  const [label,tone] = statusOf(person);
  const queue = queueSize(person);
  showDialog(escapeHtml(person.name),escapeHtml(person.department),
    '<div class="profile-overview">' + avatar(person) + '<div>' + pill(label,tone) + '<p>' +
    (queue ? labelCount(queue,'student waiting','students waiting') : 'No students waiting') + '</p></div></div>' +
    '<div class="profile-hours"><h3>' + icon('clock',18) + ' Listed office hours</h3>' +
    (person.officeHours.length ? '<ul>' + person.officeHours.map(slot => '<li>' + escapeHtml(slot) + '</li>').join('') + '</ul>' : '<p>No office hours listed.</p>') + '</div>' +
    contactDetails(person) + '<div class="dialog-actions"><button type="button" class="button primary" data-action="request" data-id="' +
    person.id + '">Ask a doubt ' + icon('arrow',16) + '</button></div>');
}

function requestForm(person, title = '', existing = null) {
  const user = currentUser();
  if (user?.role !== 'student') {
    pickAccount('student',() => requestForm(person,title,existing));
    return;
  }
  showDialog(existing ? 'Edit request' : 'Ask a doubt',
    'Send a question as ' + escapeHtml(user.name) + ' · ' + escapeHtml(user.rollNo),
    '<form id="request-form" class="dialog-form"><label>Faculty member<select name="person" required>' + facultyOptions() +
    '</select></label><label>Topic<input name="title" required maxlength="90" placeholder="e.g. Simplex Method" value="' +
    escapeHtml(existing?.title || title) + '"></label><div class="form-field"><label for="request-doubt">Your question</label><textarea id="request-doubt" name="doubt" rows="5" maxlength="1500" required placeholder="Share where you’re stuck and what you’ve tried.">' +
    escapeHtml(existing?.doubt) + '</textarea></div><div class="dialog-actions">' + action('Back','close',null,'outline') +
    '<button type="submit" class="button primary">' + (existing ? 'Save changes' : 'Send request') + icon('arrow',16) + '</button></div></form>');
  const form = $('#request-form');
  form.elements.person.value = person?.id || '';
  form.addEventListener('submit', event => {
    event.preventDefault();
    const professor = findFaculty(form.elements.person.value);
    if (!professor || currentUser()?.id !== user.id || !validateText(form.elements.title,form.elements.doubt)) return;
    const items = rawRequests();
    const timestamp = new Date().toISOString();
    const details = { facultyId:professor.id, faculty:professor.name, title:form.elements.title.value.trim(), doubt:form.elements.doubt.value.trim() };
    if (existing) {
      const target = items.find(item => String(item.id) === String(existing.id) && item.studentId === user.id && requestStatus(item) === 'Submitted');
      if (!target) { changedRequest(); return; }
      Object.assign(target, details, { updatedAt:timestamp });
    } else {
      items.unshift({ ...details, id:globalThis.crypto?.randomUUID?.() || String(Date.now()) + '-' + Math.random().toString(36).slice(2),
        student:user.name, rollNo:user.rollNo, studentId:user.id, status:'Submitted', response:'', submittedAt:timestamp });
    }
    if (!write(keys.requests,items)) return;
    dialog.close();
    studentState.status = 'all';
    navigate('requests');
    notify(existing ? 'Request updated.' : 'Request sent. Follow it in My Requests.');
  });
}

function validateText(...fields) {
  for (const field of fields) {
    field.setCustomValidity(field.value.trim() ? '' : 'Enter text to continue.');
    if (!field.reportValidity()) return false;
  }
  return true;
}

function changedRequest() {
  dialog.close();
  refreshView();
  notify('This request changed. Review its current status before continuing.');
}

function cancelRequest(item) {
  if (!item || item.studentId !== currentUser()?.id || requestStatus(item) !== 'Submitted') return;
  showDialog('Cancel request?', 'The request will leave the queue and remain in your history.',
    '<div class="dialog-actions">' + action('Keep request','close',null,'outline') +
    '<button class="button danger-button" id="confirm-cancel" type="button">Cancel request</button></div>');
  $('#confirm-cancel').addEventListener('click', () => {
    const items = rawRequests();
    const target = items.find(row => row.id === item.id && row.studentId === currentUser()?.id && requestStatus(row) === 'Submitted');
    if (!target) { changedRequest(); return; }
    target.status = 'Cancelled';
    target.updatedAt = new Date().toISOString();
    if (!write(keys.requests,items)) return;
    dialog.close();
    updateStudent();
    notify('Request cancelled.');
  });
}

function respond(item) {
  if (!item || currentUser()?.role !== 'faculty') return;
  showDialog('Review request',escapeHtml(item.title || 'Doubt request') + ' · ' + escapeHtml(item.student),
    '<p class="review-question">' + escapeHtml(item.doubt) + '</p><form class="dialog-form" id="review-form">' +
    '<label>Status<select name="status">' + [...statuses,'Cancelled','Cleared'].map(status => selectOption(status,status)).join('') +
    '</select></label><div class="form-field"><label for="review-response">Reply</label><textarea id="review-response" name="response" maxlength="2000" rows="5" placeholder="Share a solution, a resource, or when to visit.">' +
    escapeHtml(item.response) + '</textarea></div><div class="dialog-actions">' + action('Close','close',null,'outline') +
    '<button type="submit" class="button primary">Save response ' + icon('check',16) + '</button></div></form>');
  const form = $('#review-form');
  form.elements.status.value = requestStatus(item);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const items = rawRequests();
    const target = items.find(row => row.id === item.id);
    if (!target || JSON.stringify(target) !== JSON.stringify(item) || currentUser()?.role !== 'faculty') { changedRequest(); return; }
    const status = form.elements.status.value;
    if (status === 'Resolved' && !validateText(form.elements.response)) return;
    target.status = status;
    target.response = form.elements.response.value.trim();
    target.updatedAt = new Date().toISOString();
    if (!write(keys.requests,items)) return;
    dialog.close();
    updateInbox();
    notify('Request updated.');
  });
}

function refreshView() {
  if (page === 'directory') applyFilters();
  if (page === 'requests' && $('#student-results')) updateStudent();
  if (page === 'faculty' && $('#inbox-results')) updateInbox();
}

function renderPage(focus = true) {
  renderChrome();
  ({ directory:renderDirectory, contacts:renderContacts, topics:renderTopics, requests:renderStudent, faculty:renderFaculty })[page]();
  document.title = routes[page][0] + ' | ProfLine';
  $('#footer-quote').textContent = {
    directory:'Every conversation starts with a question.',
    contacts:'Good things start with reaching out.',
    topics:'Follow the question that keeps coming back.',
    requests:'Clarity takes a few good questions.',
    faculty:'A little guidance goes a long way.'
  }[page];
  if (focus) {
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
}

function route() {
  const [target,detail] = location.hash.slice(1).split('/');
  page = Object.hasOwn(routes,target) ? target : 'directory';
  if (detail && page === 'contacts') {
    Object.assign(contactState,{ group:'teaching',q:'',dept:'all',details:'any' });
  }
  renderPage(Boolean(location.hash));
  if (detail && page === 'contacts') {
    const person = findFaculty(detail);
    if (person) {
      document.getElementById('contact-' + person.id)?.scrollIntoView({block:'center'});
      profile(person);
    }
  }
  if (target === 'account') pickAccount(undefined,undefined,detail === 'signup' ? 'signup' : 'signin');
}

function navigate(target) {
  if (location.hash === '#' + target) renderPage();
  else location.hash = target;
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) {
    if (event.target.closest('#site-nav a, .brand')) {
      $('.shell').classList.remove('menu-open');
      $('[data-action="menu"]').setAttribute('aria-expanded','false');
    }
    return;
  }
  const { action:name, id, topic, filter } = button.dataset;
  const person = findFaculty(id);
  const item = name === 'edit' || name === 'cancel' || name === 'respond' ? rawRequests().find(row => String(row.id) === id) : null;
  switch (name) {
    case 'menu': {
      const open = $('.shell').classList.toggle('menu-open');
      button.setAttribute('aria-expanded',String(open));
      break;
    }
    case 'theme': {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem(keys.theme,theme); } catch { /* Theme still applies for this page. */ }
      renderChrome();
      $('[data-action="theme"]').focus();
      break;
    }
    case 'account': pickAccount(); break;
    case 'auth-mode':
      renderAccount(id,$('#auth-id').value);
      $('[data-action="auth-mode"][data-id="' + id + '"]').focus();
      break;
    case 'demo-signin': {
      const account = accounts.find(row => row.id === id);
      if (account) {
        const form = $('#account-form');
        form.elements.id.value = account.id;
        form.elements.password.value = account.password;
        form.requestSubmit();
      }
      break;
    }
    case 'choose-role': pickAccount(id); break;
    case 'sign-out':
      sessionStorage.removeItem(keys.user);
      dialog.close();
      renderPage();
      notify('Signed out.');
      break;
    case 'close': dialog.close(); break;
    case 'directory': navigate('directory'); break;
    case 'toggle-directory-filters': {
      const panel = $('#directory-filter-panel');
      panel.hidden = !panel.hidden;
      $('.filters-toggle').setAttribute('aria-expanded',String(!panel.hidden));
      if (panel.hidden) $('.filters-toggle').focus();
      break;
    }
    case 'reset-directory-filters':
      Object.assign(searchState,{ dept:'all',status:'all',sort:'original',saved:false });
      applyFilters();
      break;
    case 'metric':
      searchState.status = filter;
      applyFilters();
      break;
    case 'directory-view':
      directoryView = id === 'cards' ? 'cards' : 'list';
      write(keys.view,directoryView);
      updateDirectoryView();
      break;
    case 'clear-faculty':
      Object.assign(searchState,{ q:'',dept:'all',status:'all',sort:'original',saved:false });
      applyFilters();
      $('#faculty-search').focus();
      break;
    case 'saved-filter':
      searchState.saved = !searchState.saved;
      applyFilters();
      break;
    case 'save-faculty': {
      const saved = savedIds();
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      if (write(keys.saved,[...saved])) {
        applyFilters();
        $('[data-action="save-faculty"][data-id="' + id + '"]')?.focus();
        notify(saved.has(id) ? 'Faculty saved.' : 'Faculty removed from saved list.');
      }
      break;
    }
    case 'profile':
      profile(person);
      if (person && button.classList.contains('hours-trigger')) dialog.classList.add('hours-dialog');
      break;
    case 'new-request':
    case 'request':
    case 'topic-request': requestForm(person,topic); break;
    case 'edit':
      if (item && item.studentId === currentUser()?.id && requestStatus(item) === 'Submitted') requestForm(findFaculty(item.facultyId || item.faculty),'',item);
      break;
    case 'cancel': cancelRequest(item); break;
    case 'respond': respond(item); break;
    case 'toggle-contact-filters': {
      const panel = $('#contact-filter-panel');
      const toggle = $('.contact-discovery .filters-toggle');
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded',String(!panel.hidden));
      if (panel.hidden) toggle.focus();
      break;
    }
    case 'reset-contact-filters':
      Object.assign(contactState,{ dept:'all',details:'any' });
      updateContacts();
      break;
    case 'contact-view':
      contactState.view = id === 'cards' ? 'cards' : 'list';
      write(keys.contactView,contactState.view);
      updateContactView();
      break;
    case 'staff':
    case 'teaching':
      contactState.group = name;
      updateContacts();
      break;
    case 'section':
      section = id;
      updateTopics();
      break;
    case 'student-status':
      studentState.status = id;
      updateStudent();
      $('[data-action="student-status"][data-id="' + id + '"]').focus();
      break;
  }
});

document.addEventListener('input', event => {
  const target = event.target;
  target.setCustomValidity?.('');
  if (target.id === 'faculty-search') { searchState.q = target.value; applyFilters(); }
  if (target.id === 'contact-search') { contactState.q = target.value; updateContacts(); }
  if (target.id === 'inbox-search') { inboxState.q = target.value; updateInbox(); }
});

document.addEventListener('change', event => {
  const target = event.target;
  const contactFilter = target.dataset.contactFilter;
  if (contactFilter) {
    contactState[contactFilter] = target.value;
    updateContacts();
  }
  const filter = target.dataset.directoryFilter;
  if (filter) { searchState[filter] = target.value; applyFilters(); }
  if (target.id === 'student-filter') { studentState.status = target.value; updateStudent(); }
  if (target.id === 'inbox-filter') { inboxState.status = target.value; updateInbox(); }
  if (target.form?.id === 'availability-form' && target.name === 'person') {
    const person = findFaculty(target.value);
    const status = target.form.elements.status;
    status.disabled = !person;
    target.form.querySelector('button').disabled = !person;
    if (person) status.value = availabilityOf(person);
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (form.id !== 'availability-form') return;
  event.preventDefault();
  if (currentUser()?.role !== 'faculty') return;
  const person = findFaculty(form.elements.person.value);
  const value = form.elements.status.value;
  if (!person || !Object.hasOwn(availability,value)) return;
  if (write(keys.availability,{ ...read(keys.availability,{}), [person.id]:value })) notify('Availability updated for ' + person.name + '.');
});

window.addEventListener('hashchange',() => {
  if (dialog.open) dialog.close();
  $('.shell').classList.remove('menu-open');
  route();
});
window.addEventListener('storage', event => {
  if ([keys.requests,keys.availability,keys.saved].includes(event.key) || event.key === null) refreshView();
  if (event.key === keys.theme || event.key === null) {
    loadTheme();
    renderChrome();
  }
});
function loadTheme() {
  try { document.documentElement.dataset.theme = localStorage.getItem(keys.theme) === 'dark' ? 'dark' : 'light'; }
  catch { /* Keep the default theme if storage is blocked. */ }
}
loadTheme();
route();



$('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
document.addEventListener('keydown', event => {
  const panel = $('#directory-filter-panel, #contact-filter-panel');
  if (event.key === 'Escape' && !dialog.open && panel && !panel.hidden && !$('.shell').classList.contains('menu-open')) {
    panel.hidden = true;
    $('.filters-toggle').setAttribute('aria-expanded','false');
    $('.filters-toggle').focus();
  }
  if (event.key === 'Escape' && !dialog.open && $('.shell').classList.contains('menu-open')) {
    $('.shell').classList.remove('menu-open');
    const menu = $('[data-action="menu"]');
    menu.setAttribute('aria-expanded','false');
    menu.focus();
  }
});



