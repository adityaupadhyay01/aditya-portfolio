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
  computer: `<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="18" fill="#c3c3c3" stroke="#000"/><rect x="7" y="7" width="18" height="12" fill="#0f7b7b"/><rect x="9" y="9" width="8" height="2" fill="#fff"/><rect x="9" y="13" width="12" height="1" fill="#bdf"/><rect x="9" y="15" width="10" height="1" fill="#bdf"/><rect x="10" y="22" width="12" height="3" fill="#a0a0a0" stroke="#000"/><rect x="6" y="25" width="20" height="3" fill="#c3c3c3" stroke="#000"/></svg>`,
  folder: `<svg viewBox="0 0 32 32"><path d="M3 8h9l2 2h15v16H3z" fill="#e6c34c" stroke="#000"/><path d="M3 12h26v14H3z" fill="#f7dc6f" stroke="#000"/></svg>`,
  chart: `<svg viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="24" fill="#fff" stroke="#000"/><rect x="7" y="17" width="4" height="8" fill="#30a14e"/><rect x="13" y="11" width="4" height="14" fill="#216e39"/><rect x="19" y="14" width="4" height="11" fill="#40c463"/><rect x="3" y="4" width="26" height="4" fill="#000080"/></svg>`,
  terminal: `<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" fill="#000" stroke="#c3c3c3"/><rect x="3" y="5" width="26" height="4" fill="#000080"/><path d="M7 13l4 3-4 3" stroke="#fff" stroke-width="2" fill="none"/><rect x="13" y="19" width="8" height="2" fill="#fff"/></svg>`,
  mail: `<svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" fill="#fff" stroke="#000"/><path d="M3 7l13 10L29 7" stroke="#000" fill="none"/><rect x="22" y="9" width="5" height="5" fill="#f35325"/></svg>`,
  notepad: `<svg viewBox="0 0 32 32"><rect x="6" y="3" width="20" height="26" fill="#fff" stroke="#000"/><rect x="6" y="3" width="20" height="4" fill="#5af"/><path d="M9 11h14M9 14h14M9 17h14M9 20h10M9 23h12" stroke="#777"/></svg>`,
  globe: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#5ab0ff" stroke="#000"/><path d="M8 10c4 1 4 5 8 4s3 6 0 8M20 6c-2 3 2 5 5 5" stroke="#2e8b2e" stroke-width="3" fill="none"/><path d="M4 16h24M16 4c-6 6-6 18 0 24M16 4c6 6 6 18 0 24" stroke="#000" stroke-width=".6" fill="none"/></svg>`,
  power: `<svg viewBox="0 0 32 32"><rect x="4" y="6" width="24" height="18" fill="#c3c3c3" stroke="#000"/><circle cx="16" cy="15" r="6" fill="none" stroke="#c00" stroke-width="2"/><path d="M16 8v7" stroke="#c00" stroke-width="2"/></svg>`,
  file: `<svg viewBox="0 0 32 32"><path d="M7 3h13l6 6v20H7z" fill="#fff" stroke="#000"/><path d="M20 3v6h6" fill="#ddd" stroke="#000"/><path d="M10 15h12M10 19h12M10 23h8" stroke="#888"/></svg>`,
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
  min: `<svg viewBox="0 0 10 10"><rect x="1" y="7" width="6" height="2"/></svg>`,
  max: `<svg viewBox="0 0 10 10"><path d="M1 1h8v8H1z M1 1h8v2H1z" fill="none" stroke="#000" stroke-width="1.2"/><rect x="1" y="1" width="8" height="2"/></svg>`,
  close: `<svg viewBox="0 0 10 10"><path d="M1 1l8 8M9 1l-8 8" stroke="#000" stroke-width="1.8"/></svg>`,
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
    menu: true,
    status: () => [profile.username ? `github.com/${profile.username}` : profile.name, profile.location || ''],
    render: renderShowcase,
  },
  projects: {
    title: () => 'Projects',
    label: 'Projects',
    icon: 'folder',
    size: { x: 210, y: 90, w: 760, h: 520 },
    menu: true,
    status: () => [`${profile.projects.length} object(s)`, 'Double-click to open'],
    render: renderProjects,
  },
  terminal: {
    title: () => 'MS-DOS Prompt',
    label: 'Terminal',
    icon: 'terminal',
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
    menu: true,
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
          .map((p) => `<a href="#${p}" data-page="${p}">${p.toUpperCase()}</a>`)
          .join('')}</nav>
      </section>`;
  } else {
    body.innerHTML = `
      <div class="site">
        <aside class="site-nav">
          <p class="site-brand">${esc(profile.name)}</p>
          <p class="site-sub">Showcase '${String(new Date().getFullYear()).slice(2)}</p>
          <ul>${PAGES.map(
            (p) => `<li><a href="#${p}" data-page="${p}" ${p === page ? 'aria-current="page"' : ''}>${p.toUpperCase()}</a></li>`,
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
      <p>Prefer a desktop app? Open <b>Contact</b> or the <b>MS-DOS Prompt</b> from the Start menu.</p>`;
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
  const promptText = `C:\\USERS\\${(profile.username || firstName()).toUpperCase().slice(0, 12)}>`;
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

  print(`Portfolio OS [Version 2.6]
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
      <button class="btn" type="button" data-gh>Open GitHub</button>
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
* Drag windows by their blue title bar.
* Use the Start button for everything else.
* Move your mouse off the screen (or press Esc)
  to lean back in the chair.

What's inside
-------------
My Showcase .... about, timeline, skills, projects
Projects ....... selected projects
MS-DOS Prompt .. type "help"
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
  el.className = 'win';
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
  windows.forEach((w, id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `task${id === activeId && !w.minimized ? ' is-active' : ''}`;
    b.innerHTML = `${ICONS[w.app.icon]}<span>${esc(w.app.label)}</span>`;
    b.addEventListener('click', () => {
      if (!w.minimized && id === activeId) minimizeWindow(id);
      else openApp(id);
    });
    tasks.appendChild(b);
  });
}

function setupStartMenu() {
  const btn = $('[data-start-btn]');
  const menu = $('[data-start-menu]');
  const list = $('[data-start-list]');
  const items = [
    ...Object.entries(APPS).map(([id, app]) => ({ icon: app.icon, label: app.label, run: () => openApp(id) })),
    { sep: true },
    { icon: 'power', label: 'Shut Down…', run: shutDown },
  ];
  list.innerHTML = items
    .map((it, i) => (it.sep ? '<li class="sep" role="separator"></li>' : `<li><button type="button" data-i="${i}">${ICONS[it.icon]}${esc(it.label)}</button></li>`))
    .join('');
  const toggle = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle(menu.hidden);
  });
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    toggle(false);
    items[b.dataset.i].run();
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
  `<svg viewBox="0 0 32 32"><path d="M3 8h9l2 2h15v16H3z" fill="#e6c34c" stroke="#000"/><path d="M3 12h26v14H3z" fill="#f7dc6f" stroke="#000"/><rect x="9" y="16" width="8" height="5" rx="2.5" fill="none" stroke="#1c4e7a" stroke-width="1.6"/><rect x="15" y="16" width="8" height="5" rx="2.5" fill="none" stroke="#1c4e7a" stroke-width="1.6"/></svg>`;

// Small link icons in the taskbar, next to the clock
function setupTrayLinks() {
  const el = $('[data-tray-links]');
  el.innerHTML = socialLinks()
    .map((l) => socialAnchor(l, 'tray-link'))
    .join('');
}

function startTrayClock() {
  const el = $('[data-tray-clock]');
  const tick = () => (el.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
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
