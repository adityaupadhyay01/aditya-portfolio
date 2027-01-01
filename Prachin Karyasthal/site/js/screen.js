// The retro desktop shown on the monitor: desktop icons, draggable windows, taskbar, start menu and apps.
import { loadProfile } from './data.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? String(u) : null);
const ext = (url, label) => {
  const u = safeUrl(url);
  return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label ?? u)}</a>` : esc(label ?? '');
};
const fmt = (n) => (n == null ? '—' : Number(n).toLocaleString('en-US'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => window.matchMedia('(max-width: 740px)').matches;

/* ------------------------------------------------------------------ icons */
const ICONS = {
  computer: `<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="18" rx="2.5" fill="#3b3b3b"/><rect x="5" y="7" width="22" height="14" rx="1" fill="#0078d4"/><path d="M5 21 21 7h6v14z" fill="#2b88d8"/><rect x="13.5" y="23" width="5" height="3" fill="#9e9e9e"/><rect x="9" y="26" width="14" height="2.4" rx="1.2" fill="#c8c8c8"/></svg>`,
  folder: `<svg viewBox="0 0 32 32"><path d="M3 9a2 2 0 0 1 2-2h7.2l3 3H27a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#e8a317"/><path d="M3 13a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#ffc83d"/></svg>`,
  chart: `<svg viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="24" rx="3" fill="#fff" stroke="#c8c8c8"/><rect x="8" y="17" width="4" height="7" rx="1" fill="#6bb700"/><rect x="14" y="10" width="4" height="14" rx="1" fill="#0078d4"/><rect x="20" y="14" width="4" height="10" rx="1" fill="#ffb900"/></svg>`,
  terminal: `<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="3" fill="#1f1f1f"/><path d="M6 5h20a3 3 0 0 1 3 3v2H3V8a3 3 0 0 1 3-3z" fill="#3a3a3a"/><path d="M8 14l4 3-4 3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="14" y="20" width="8" height="1.8" rx=".9" fill="#fff"/></svg>`,
  mail: `<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="3" fill="#0078d4"/><path d="M6 11l10 7 10-7" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  notepad: `<svg viewBox="0 0 32 32"><rect x="6" y="3" width="20" height="26" rx="3" fill="#fff" stroke="#c8c8c8"/><path d="M9 3h14a3 3 0 0 1 3 3v2H6V6a3 3 0 0 1 3-3z" fill="#4cc2ff"/><path d="M10 13h12M10 17h12M10 21h8" stroke="#9e9e9e" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  globe: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#3a96dd"/><path d="M4 16h24M16 4c-6 6-6 18 0 24M16 4c6 6 6 18 0 24" stroke="#fff" stroke-width="1.2" fill="none"/></svg>`,
  power: `<svg viewBox="0 0 32 32"><path d="M16 6v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M10 9.5a9 9 0 1 0 12 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  file: `<svg viewBox="0 0 32 32"><path d="M8 3h11l7 7v17a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#fff" stroke="#c8c8c8"/><path d="M19 3v5a2 2 0 0 0 2 2h5" fill="#e6e6e6" stroke="#c8c8c8"/><path d="M10 16h12M10 20h12M10 24h8" stroke="#9e9e9e" stroke-width="1.4" stroke-linecap="round"/></svg>`,
};

// Small platform icons for the social links (home row, Links folder, taskbar).
const SOCIAL_ICONS = {
  github: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#161b22"/><path transform="translate(2 2) scale(.75)" fill="#fff" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>`,
  linkedin: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#0a66c2"/><rect x="3.2" y="6.3" width="2.1" height="6.5" fill="#fff"/><circle cx="4.25" cy="4.1" r="1.25" fill="#fff"/><path d="M7 6.3h2v.95c.35-.6 1.1-1.1 2.15-1.1 1.75 0 2.25 1.1 2.25 2.75v3.9h-2.1V9.3c0-.85-.2-1.5-1-1.5s-1.2.6-1.2 1.5v3.5H7z" fill="#fff"/></svg>`,
  instagram: `<svg viewBox="0 0 16 16"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect width="16" height="16" rx="3.5" fill="url(#ig)"/><rect x="3.4" y="3.4" width="9.2" height="9.2" rx="2.6" fill="none" stroke="#fff" stroke-width="1.3"/><circle cx="8" cy="8" r="2.2" fill="none" stroke="#fff" stroke-width="1.3"/><circle cx="11" cy="5" r=".75" fill="#fff"/></svg>`,
  leetcode: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#1a1a1a"/><path d="M9.6 3.3 5.3 7.6a.9.9 0 0 0 0 1.3l2.9 2.9c.6.6 1.6.6 2.2 0" fill="none" stroke="#ffa116" stroke-width="1.5" stroke-linecap="round"/><path d="M7.2 8.25h4.4" stroke="#b3b3b3" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  codeforces: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#fff" stroke="#ccc"/><rect x="3" y="6.5" width="2.6" height="6.5" rx=".5" fill="#f6c43d"/><rect x="6.7" y="3" width="2.6" height="10" rx=".5" fill="#1f8acb"/><rect x="10.4" y="8.5" width="2.6" height="4.5" rx=".5" fill="#b11e26"/></svg>`,
  codechef: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#5b4638"/><path d="M4.5 9.5c-1.4 0-2-1.9-.6-2.6.2-1.7 2-2.4 3.1-1.6.7-1.3 2.9-1.3 3.4.4 1.5-.3 2.4 1.6 1.2 2.6-.2.6-.6 1.2-1.1 1.2" fill="#fff"/><rect x="4.6" y="9.4" width="6.8" height="3.2" rx=".6" fill="#fff"/></svg>`,
  twitter: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#000"/><path d="M3.6 3.5h2.7l6.1 9H9.7z" fill="#fff"/><path d="M11.9 3.5 4.1 12.5" stroke="#fff" stroke-width="1.2"/></svg>`,
  website: `<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#2f6f9f"/><circle cx="8" cy="8" r="4.6" fill="none" stroke="#fff" stroke-width="1.1"/><path d="M3.4 8h9.2M8 3.4c-2.2 2.4-2.2 6.8 0 9.2M8 3.4c2.2 2.4 2.2 6.8 0 9.2" fill="none" stroke="#fff" stroke-width=".9"/></svg>`,
};

const CTRL = {
  min: `<svg viewBox="0 0 10 10"><path d="M0 5.5h10" stroke="currentColor"/></svg>`,
  max: `<svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor"/></svg>`,
  close: `<svg viewBox="0 0 10 10"><path d="M.5.5l9 9M9.5.5l-9 9" stroke="currentColor"/></svg>`,
};

/* ------------------------------------------------------------------ state */
let profile = null;
const windows = new Map(); // id -> { el, app, minimized }
let zTop = 10;

/* ------------------------------------------------------------------ apps */
const APPS = {
  showcase: {
    title: () => `${profile.name} — Showcase '${String(new Date().getFullYear()).slice(2)}`,
    label: 'My Showcase',
    icon: 'computer',
    size: { x: 120, y: 22, w: 610, h: 540 }, // leaves the wallpaper (moon, hills, controller) visible
    render: renderShowcase,
  },
  projects: {
    title: () => 'Projects',
    label: 'Projects',
    icon: 'folder',
    size: { x: 210, y: 90, w: 760, h: 520 },
    status: () => [`${profile.projects.length} object(s)`, 'Double-click to open'],
    render: renderProjects,
  },
  terminal: {
    title: () => 'Terminal',
    label: 'Terminal',
    icon: 'terminal',
    dark: true,
    size: { x: 300, y: 150, w: 700, h: 460 },
    render: renderTerminal,
  },
  contact: {
    title: () => 'Contact',
    label: 'Contact',
    icon: 'mail',
    size: { x: 380, y: 140, w: 500, h: 430 },
    render: renderContact,
  },
  links: {
    title: () => 'Links',
    label: 'Links',
    icon: 'folder',
    size: { x: 360, y: 120, w: 520, h: 430 },
    status: () => [`${socialLinks().length} object(s)`, 'Click to open'],
    render: renderLinks,
  },
  readme: {
    title: () => 'README.TXT - Notepad',
    label: 'README.TXT',
    icon: 'notepad',
    size: { x: 330, y: 110, w: 580, h: 460 },
    menu: true,
    render: renderReadme,
  },
};

/* ---------- Showcase: a small website inside a window ---------- */
const PAGES = ['home', 'about', 'timeline', 'skills', 'projects', 'contact'];

// Local profile photo (data/content.js -> profile.photo). If the file isn't there yet,
// show the initials instead. Never falls back to a GitHub avatar.
const initials = () =>
  String(profile.name || '')
    .split(/\s+/)
    .map((w) => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
const photoHtml = (size, cls = '') =>
  `<img data-photo class="${cls}" src="${esc(profile.photo || '')}" alt="${esc(profile.name)}" width="${size}" height="${size}" />`;
function bindPhotos(root) {
  $$('img[data-photo]', root).forEach((img) => {
    const swap = () => {
      const span = document.createElement('span');
      span.className = `photo-fallback ${img.className}`;
      span.style.width = span.style.height = `${img.width}px`;
      span.style.fontSize = `${Math.round(img.width * 0.36)}px`;
      span.textContent = initials();
      img.replaceWith(span);
    };
    if (!profile.photo) swap();
    else img.addEventListener('error', swap, { once: true });
  });
}

function renderShowcase(body, page = 'home') {
  if (page === 'home') {
    body.innerHTML = `
      <section class="home">
        ${photoHtml(140)}
        <h1>${esc(profile.name)}</h1>
        <p class="tagline">${esc(profile.tagline || '')}</p>
        ${socialRow()}
        <nav>${PAGES.slice(1)
          .map((p) => `<a href="#${p}" data-page="${p}">${cap(p)}</a>`)
          .join('')}</nav>
      </section>`;
  } else {
    body.innerHTML = `
      <div class="site">
        <aside class="site-nav">
          <p class="site-brand">${esc(profile.name)}</p>
          <p class="site-sub">Showcase '${String(new Date().getFullYear()).slice(2)}</p>
          <ul>${PAGES.map(
            (p) => `<li><a href="#${p}" data-page="${p}" ${p === page ? 'aria-current="page"' : ''}>${cap(p)}</a></li>`,
          ).join('')}</ul>
        </aside>
        <article class="site-main">${PAGE_RENDERERS[page]()}</article>
      </div>`;
  }
  body.scrollTop = 0;
  bindPhotos(body);
  $$('[data-page]', body).forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      renderShowcase(body, a.dataset.page);
    }),
  );
}

const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const firstName = () => String(profile.name || '').split(' ')[0];
const githubUrl = () => safeUrl(profile.social?.github);

const PAGE_RENDERERS = {
  // Text comes from data/content.js -> about
  about() {
    return `
      <h1>About me</h1>
      ${(profile.about || []).map((p) => `<p>${esc(p)}</p>`).join('')}`;
  },

  // Chapters come from data/content.js -> timeline
  timeline() {
    return `
      <h1>Timeline</h1>
      ${(profile.timeline || [])
        .map(
          (c) => `<hr /><div class="entry">
            <div class="meta">${esc(c.date)}</div>
            <h3>${esc(c.title)}</h3>
            ${(c.story || []).map((p) => `<p>${esc(p)}</p>`).join('')}
          </div>`,
        )
        .join('')}`;
  },

  // Data comes from data/content.js -> skills
  skills() {
    const langs = (profile.skills?.languages || []).filter((l) => l.percentage > 0);
    return `
      <h1>Skills</h1>
      <p class="lede">${esc(profile.skills?.intro || '')}</p>
      <div class="bars">${langs
        .map(
          (l) => `<div class="bar"><span><i class="dot" style="--c:${esc(l.color)}"></i>${esc(l.name)}</span>
            <div class="bar-track sunken"><div class="bar-fill" style="width:${Math.max(2, l.percentage)}%;--c:${esc(l.color)}"></div></div>
            <span>${l.percentage}%</span></div>`,
        )
        .join('')}</div>
      `;
  },

  // Cards come from data/content.js -> projects
  projects() {
    const list = profile.projects || [];
    return `
      <h1>Projects</h1>
      ${
        list.length
          ? `<p class="lede">Things I've built.</p><div class="cards">${list.map(projectCard).join('')}</div>`
          : `<p class="lede">Nothing here yet. Projects will be added soon.</p>`
      }
      ${githubUrl() ? `<p style="margin-top:24px">More on ${ext(githubUrl(), 'GitHub')}.</p>` : ''}`;
  },

  contact() {
    return `
      <h1>Contact</h1>
      ${contactList()}
      <hr />
      <p>Prefer a desktop app? Open <b>Contact</b> or the <b>Terminal</b> from the Start menu.</p>`;
  },
};

function projectCard(p) {
  const img = p.image ? `<img class="card-img" src="${esc(p.image)}" alt="" loading="lazy" />` : '';
  return `<div class="card">
    ${img}
    <h3>${p.link ? ext(p.link, p.name) : esc(p.name)}</h3>
    ${p.description ? `<p>${esc(p.description)}</p>` : ''}
    <div class="meta">
      ${(p.tech || []).map((t) => `<span>${esc(t)}</span>`).join('')}
      ${safeUrl(p.demo) ? `<span>${ext(p.demo, 'Live demo')}</span>` : ''}
    </div>
  </div>`;
}

const stripProtocol = (u) => String(u).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

// Labels for the links in data/content.js -> social, shown in this order. Empty ones are skipped.
const SOCIAL_LABELS = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  leetcode: 'LeetCode',
  codeforces: 'Codeforces',
  codechef: 'CodeChef',
  twitter: 'X / Twitter',
  website: 'Website',
};

function socialLinks() {
  const s = profile.social || {};
  return Object.entries(SOCIAL_LABELS)
    .filter(([key]) => safeUrl(s[key]))
    .map(([key, label]) => ({ key, label, url: s[key] }));
}

const socialAnchor = (l, cls) =>
  `<a class="${cls}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" title="${esc(l.label)}" aria-label="${esc(l.label)}">${SOCIAL_ICONS[l.key] || ''}</a>`;

// Row of icons under the name on the home screen
function socialRow() {
  const links = socialLinks();
  return links.length ? `<div class="socials">${links.map((l) => socialAnchor(l, 'social')).join('')}</div>` : '';
}

function contactList() {
  const s = profile.social || {};
  const rows = [
    ...socialLinks().map((l) => [l.label, ext(l.url, stripProtocol(l.url))]),
    s.email && ['Email', `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`],
    profile.location && ['Location', esc(profile.location)],
  ].filter(Boolean);
  return `<ul class="contact-list">${rows.map(([k, v]) => `<li><b>${k}:</b> ${v}</li>`).join('')}</ul>`;
}

/* ---------- Projects explorer ---------- */
function renderProjects(body) {
  const list = profile.projects || [];
  body.classList.add('sunken');
  body.innerHTML = `<div class="explorer"><table>
    <thead><tr><th>Name</th><th>Tech</th></tr></thead>
    <tbody>${
      list.length
        ? list
            .map(
              (p, i) => `<tr class="row" tabindex="0" data-i="${i}"><td>${ICONS.folder}<span>${esc(p.name)}</span></td>
          <td>${esc((p.tech || []).join(', ') || '—')}</td></tr>`,
            )
            .join('')
        : '<tr><td colspan="2">This folder is empty.</td></tr>'
    }</tbody></table></div>`;
  $$('tr.row', body).forEach((row) => {
    const open = () => {
      const p = list[row.dataset.i];
      const url = safeUrl(p.link) || safeUrl(p.demo);
      if (url) window.open(url, '_blank', 'noopener');
    };
    row.addEventListener('dblclick', open);
    row.addEventListener('keydown', (e) => e.key === 'Enter' && open());
  });
}

/* ---------- Terminal ---------- */
function renderTerminal(body) {
  body.innerHTML = `<div class="term"><pre data-out></pre><div class="line"><span data-prompt></span><input data-in aria-label="Command" autocomplete="off" spellcheck="false" /></div></div>`;
  const term = $('.term', body);
  const out = $('[data-out]', body);
  const input = $('[data-in]', body);
  const promptText = `PS C:\\Users\\${(profile.username || firstName()).slice(0, 16)}> `;
  $('[data-prompt]', body).textContent = promptText;
  const history = [];
  let hIndex = 0;

  const print = (html = '') => {
    out.insertAdjacentHTML('beforeend', `${html}\n`);
    term.scrollTop = term.scrollHeight;
  };
  const repos = profile.projects || [];

  const commands = {
    help: () =>
      print(`Commands:
  <span class="ok">whoami</span>       who is this?
  <span class="ok">about</span>        short bio
  <span class="ok">ls</span>           list projects
  <span class="ok">open</span> &lt;n&gt;     open project number n
  <span class="ok">langs</span>        languages I use
  <span class="ok">contact</span>      ways to reach me
  <span class="ok">date</span>         current date and time
  <span class="ok">echo</span> &lt;text&gt;  print text
  <span class="ok">cls</span>          clear the screen
  <span class="ok">exit</span>         close this window`),
    whoami: () => print(esc(profile.name) + (profile.username ? ` (@${esc(profile.username)})` : "")),
    about: () => print(esc(profile.tagline || '') + (profile.location ? `\nLocation: ${esc(profile.location)}` : '')),
    ls: () =>
      print(
        repos.length
          ? repos.map((r, i) => `${String(i + 1).padStart(2, ' ')}. ${esc(r.name).padEnd(34, ' ')} ${esc((r.tech || []).join(', '))}`).join('\n')
          : 'No projects added yet.',
      ),
    dir: () => commands.ls(),
    open: (arg) => {
      const n = Number(arg);
      const r = repos[n - 1] || repos.find((x) => x.name.toLowerCase() === String(arg || '').toLowerCase());
      if (!r) return print('<span class="warn">Usage: open &lt;number or name&gt;  (see ls)</span>');
      const url = safeUrl(r.link) || safeUrl(r.demo);
      if (!url) return print(`${esc(r.name)} has no link.`);
      window.open(url, '_blank', 'noopener');
      print(`Opening ${ext(url, r.name)} ...`);
    },
    langs: () =>
      print(
        (profile.skills?.languages || [])
          .filter((l) => l.percentage > 0)
          .map((l) => `${esc(l.name).padEnd(12, ' ')} ${'█'.repeat(Math.max(1, Math.round(l.percentage / 3)))} ${l.percentage}%`)
          .join('\n'),
      ),
    contact: () => {
      const email = profile.social?.email;
      const lines = socialLinks().map((l) => `${esc(l.label).padEnd(12, ' ')} ${ext(l.url)}`);
      if (email) lines.push(`${'Email'.padEnd(12, ' ')} ${esc(email)}`);
      print(lines.length ? lines.join('\n') : 'See the Contact window.');
    },
    date: () => print(new Date().toString()),
    echo: (...rest) => print(esc(rest.join(' '))),
    cls: () => (out.innerHTML = ''),
    clear: () => (out.innerHTML = ''),
    exit: () => closeWindow('terminal'),
    sudo: () => print('<span class="warn">Nice try. This incident will be reported.</span>'),
  };

  print(`Portfolio OS Terminal [Version 11.0]
(C) ${new Date().getFullYear()} ${esc(profile.name)}. Type <span class="ok">help</span> to see commands.
`);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) {
      hIndex = Math.max(0, hIndex - 1);
      input.value = history[hIndex];
      e.preventDefault();
    } else if (e.key === 'ArrowDown' && history.length) {
      hIndex = Math.min(history.length, hIndex + 1);
      input.value = history[hIndex] ?? '';
      e.preventDefault();
    } else if (e.key === 'Enter') {
      const raw = input.value.trim();
      input.value = '';
      print(`${esc(promptText)}${esc(raw)}`);
      if (!raw) return;
      history.push(raw);
      hIndex = history.length;
      const [cmd, ...args] = raw.split(/\s+/);
      const fn = commands[cmd.toLowerCase()];
      if (fn) fn(...args);
      else print(`'${esc(cmd)}' is not recognized as a command. Type <span class="ok">help</span>.`);
    }
  });
  term.addEventListener('mouseup', () => {
    if (!window.getSelection()?.toString()) input.focus();
  });
  setTimeout(() => input.focus(), 50);
}

/* ---------- Contact ---------- */
function renderContact(body) {
  body.innerHTML = `<div class="contact">
    <div class="contact-head">
      ${photoHtml(64, 'sunken')}
      <div><b>${esc(profile.name)}</b><br />${esc(profile.location || "")}</div>
    </div>
    <fieldset><legend>Reach me</legend>${contactList().replace('contact-list', '')}</fieldset>
    <div class="contact-actions">
      <button class="btn btn-accent" type="button" data-gh>Open GitHub</button>
      <button class="btn" type="button" data-close>Close</button>
    </div>
  </div>`;
  $('[data-gh]', body).addEventListener('click', () =>
    githubUrl() && window.open(githubUrl(), '_blank', 'noopener'),
  );
  $('[data-close]', body).addEventListener('click', () => closeWindow('contact'));
  bindPhotos(body);
}

/* ---------- Links folder ---------- */
function renderLinks(body) {
  const links = socialLinks();
  body.classList.add('sunken');
  body.innerHTML = links.length
    ? `<ul class="links-list">${links
        .map(
          (l) => `<li><a class="links-item" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
            ${SOCIAL_ICONS[l.key] || ''}<span><b>${esc(l.label)}</b><small>${esc(stripProtocol(l.url))}</small></span></a></li>`,
        )
        .join('')}</ul>`
    : '<p class="links-empty">This folder is empty.</p>';
}

/* ---------- Readme ---------- */
function renderReadme(body) {
  body.classList.add('sunken');
  body.innerHTML = `<div class="notepad">${esc(`Welcome to ${profile.name}'s Portfolio OS!
==========================================

This is a tiny desktop running inside a 3D computer.

How to look around
------------------
* Double-click a desktop icon to open it.
* Drag windows by their title bar.
* Use the Start button for everything else.
* Move your mouse off the screen (or press Esc)
  to lean back in the chair.

What's inside
-------------
My Showcase .... about, timeline, skills, projects
Projects ....... selected projects
Terminal ....... type "help"
Contact ........ how to reach me
Links .......... GitHub, LinkedIn, Instagram and more

Thanks for stopping by!
— ${firstName()}`)}</div>`;
}

/* ------------------------------------------------------------------ window manager */
const winLayer = () => $('[data-windows]');

function openApp(id, opts = {}) {
  const existing = windows.get(id);
  if (existing) {
    existing.minimized = false;
    existing.el.hidden = false;
    focusWindow(id);
    if (opts.page && id === 'showcase') renderShowcase($('.win-body', existing.el), opts.page);
    return;
  }
  const app = APPS[id];
  const layer = winLayer();
  const bounds = layer.getBoundingClientRect();
  const w = Math.min(app.size.w, bounds.width - 8);
  const h = Math.min(app.size.h, bounds.height - 8);
  const x = Math.max(0, Math.min(app.size.x, bounds.width - w));
  const y = Math.max(0, Math.min(app.size.y, bounds.height - h));

  const el = document.createElement('section');
  el.className = app.dark ? 'win is-dark' : 'win';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', app.label);
  el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  el.innerHTML = `
    <header class="win-title">${ICONS[app.icon]}<span class="win-title-text">${esc(app.title())}</span>
      <button class="win-ctrl" data-act="min" aria-label="Minimize">${CTRL.min}</button>
      <button class="win-ctrl" data-act="max" aria-label="Maximize">${CTRL.max}</button>
      <button class="win-ctrl" data-act="close" aria-label="Close">${CTRL.close}</button>
    </header>
    ${app.menu ? '<div class="win-menu"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>' : ''}
    <div class="win-body"></div>
    ${app.status ? `<div class="win-status">${app.status().map((s) => `<span>${esc(s)}</span>`).join('')}</div>` : ''}
    <div class="win-resize" aria-hidden="true"></div>`;
  layer.appendChild(el);
  windows.set(id, { el, app, minimized: false });

  const body = $('.win-body', el);
  if (id === 'showcase') renderShowcase(body, opts.page || 'home');
  else app.render(body);

  el.addEventListener('pointerdown', () => focusWindow(id));
  $('[data-act="min"]', el).addEventListener('click', (e) => {
    e.stopPropagation();
    minimizeWindow(id);
  });
  $('[data-act="max"]', el).addEventListener('click', () => el.classList.toggle('is-max'));
  $('[data-act="close"]', el).addEventListener('click', (e) => {
    e.stopPropagation();
    closeWindow(id);
  });
  const title = $('.win-title', el);
  title.addEventListener('dblclick', (e) => !e.target.closest('button') && el.classList.toggle('is-max'));
  makeDraggable(el, title);
  makeResizable(el, $('.win-resize', el));
  focusWindow(id);
}

function focusWindow(id) {
  const win = windows.get(id);
  if (!win) return;
  win.el.style.zIndex = ++zTop;
  windows.forEach((w, key) => w.el.classList.toggle('is-focused', key === id));
  renderTasks(id);
}

function minimizeWindow(id) {
  const win = windows.get(id);
  if (!win) return;
  win.minimized = true;
  win.el.hidden = true;
  win.el.classList.remove('is-focused');
  renderTasks(topVisible());
}

function closeWindow(id) {
  const win = windows.get(id);
  if (!win) return;
  win.el.remove();
  windows.delete(id);
  const next = topVisible();
  if (next) focusWindow(next);
  else renderTasks(null);
}

function topVisible() {
  let best = null;
  let z = -1;
  windows.forEach((w, key) => {
    const wz = Number(w.el.style.zIndex);
    if (!w.minimized && wz > z) {
      z = wz;
      best = key;
    }
  });
  return best;
}

function makeDraggable(el, handle) {
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button') || el.classList.contains('is-max') || isPhone()) return;
    const layer = winLayer().getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY, left: el.offsetLeft, top: el.offsetTop };
    handle.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const left = Math.min(Math.max(start.left + ev.clientX - start.x, -el.offsetWidth + 80), layer.width - 80);
      const top = Math.min(Math.max(start.top + ev.clientY - start.y, 0), layer.height - 30);
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
  });
}

function makeResizable(el, grip) {
  grip.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const start = { x: e.clientX, y: e.clientY, w: el.offsetWidth, h: el.offsetHeight };
    grip.setPointerCapture(e.pointerId);
    const move = (ev) => {
      el.style.width = `${Math.max(260, start.w + ev.clientX - start.x)}px`;
      el.style.height = `${Math.max(140, start.h + ev.clientY - start.y)}px`;
    };
    const up = () => {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', up);
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
  });
}

/* ------------------------------------------------------------------ taskbar + start menu */
function renderTasks(activeId) {
  const tasks = $('[data-tasks]');
  tasks.innerHTML = '';
  Object.entries(APPS).forEach(([id, app]) => {
    const w = windows.get(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `task${w ? ' is-open' : ''}${w && id === activeId && !w.minimized ? ' is-active' : ''}`;
    b.title = app.label;
    b.setAttribute('aria-label', app.label);
    b.innerHTML = `${appIcon(id)}<span>${esc(app.label)}</span>`;
    b.addEventListener('click', () => {
      if (w && !w.minimized && id === activeId) minimizeWindow(id);
      else openApp(id);
    });
    tasks.appendChild(b);
  });
}

const appIcon = (id) => (id === 'links' ? linksFolderIcon() : ICONS[APPS[id].icon]);

function setupStartMenu() {
  const btn = $('[data-start-btn]');
  const menu = $('[data-start-menu]');
  const list = $('[data-start-list]');
  const search = $('[data-start-search]');
  const user = $('[data-start-user]');
  list.innerHTML = Object.entries(APPS)
    .map(([id, app]) => `<li><button type="button" data-app="${id}">${appIcon(id)}<span>${esc(app.label)}</span></button></li>`)
    .join('');
  user.innerHTML = `${photoHtml(32)}<span>${esc(profile.name)}</span>`;
  bindPhotos(user);

  const filter = (q) => $$('li', list).forEach((li) => (li.hidden = !li.textContent.toLowerCase().includes(q.toLowerCase())));
  const toggle = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) {
      search.value = '';
      filter('');
    }
  };
  const launch = (id) => {
    toggle(false);
    openApp(id);
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle(menu.hidden);
  });
  search.addEventListener('input', () => filter(search.value.trim()));
  search.addEventListener('keydown', (e) => {
    const first = $('li:not([hidden]) button', list);
    if (e.key === 'Enter' && first) launch(first.dataset.app);
  });
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-app]');
    if (b) launch(b.dataset.app);
  });
  $('[data-power]').addEventListener('click', () => {
    toggle(false);
    shutDown();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !e.target.closest('[data-start-menu], [data-start-btn]')) toggle(false);
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));
}

function setupIcons() {
  const ul = $('[data-icons]');
  const entries = Object.entries(APPS).map(([id, app]) => ({ id, icon: app.icon, label: app.label }));
  ul.innerHTML = entries
    .map((e) => `<li><button class="icon" type="button" data-app="${e.id}">${e.id === 'links' ? linksFolderIcon() : ICONS[e.icon]}<span>${esc(e.label)}</span></button></li>`)
    .join('');
  const launch = (id) => openApp(id);
  $$('.icon', ul).forEach((icon) => {
    icon.addEventListener('click', () => {
      $$('.icon', ul).forEach((i) => i.classList.toggle('is-selected', i === icon));
      if (isPhone()) launch(icon.dataset.app); // single tap on phones
    });
    icon.addEventListener('dblclick', () => launch(icon.dataset.app));
    icon.addEventListener('keydown', (e) => e.key === 'Enter' && launch(icon.dataset.app));
  });
  $('[data-desktop]').addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.icon, .win')) $$('.icon', ul).forEach((i) => i.classList.remove('is-selected'));
  });
}

// Desktop icon for the Links folder: a folder with a little chain link on it
const linksFolderIcon = () =>
  `<svg viewBox="0 0 32 32"><path d="M3 9a2 2 0 0 1 2-2h7.2l3 3H27a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#e8a317"/><path d="M3 13a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#ffc83d"/><rect x="8.5" y="16" width="8.5" height="5.5" rx="2.75" fill="none" stroke="#0067c0" stroke-width="1.7"/><rect x="15" y="16" width="8.5" height="5.5" rx="2.75" fill="none" stroke="#0067c0" stroke-width="1.7"/></svg>`;

// Small link icons in the taskbar, next to the clock
function setupTrayLinks() {
  const el = $('[data-tray-links]');
  el.innerHTML = socialLinks()
    .map((l) => socialAnchor(l, 'tray-link'))
    .join('');
}

function startTrayClock() {
  const el = $('[data-tray-clock]');
  const tick = () => {
    const d = new Date();
    el.innerHTML = `<span>${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span><span>${d.toLocaleDateString()}</span>`;
  };
  tick();
  setInterval(tick, 15000);
}

function shutDown() {
  $('[data-shutdown]').hidden = false;
  $('[data-restart]').onclick = () => window.location.reload();
}

/* ------------------------------------------------------------------ boot */
async function boot() {
  const bootText = $('[data-boot-text]');
  const minDelay = new Promise((r) => setTimeout(r, reducedMotion ? 0 : 1400));
  try {
    bootText.textContent = `Loading desktop…`;
    profile = await loadProfile();
    await minDelay;
  } catch (err) {
    $('[data-boot]').innerHTML = `<div class="error-box raised">Portfolio OS could not start.<br /><br />${esc(err.message)}</div>`;
    return;
  }
  document.title = `${profile.name} · Portfolio OS`;
  $('[data-tray-user]').textContent = profile.username ? `@${profile.username}` : '';
  $('[data-boot]').remove();
  $('[data-desktop]').hidden = false;
  $('[data-taskbar]').hidden = false;
  setupIcons();
  setupStartMenu();
  setupTrayLinks();
  startTrayClock();
  openApp('showcase');
}

boot();
