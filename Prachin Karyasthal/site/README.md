# Portfolio OS

A 3D desk with a retro computer. The monitor shows a small Windows-95 style desktop with the portfolio.

## Run

```bash
node server.js
```

Open http://localhost:5174. No `npm install` is needed. Three.js loads from the jsDelivr CDN, so the 3D page needs internet.
The folder is static, so it can be hosted on GitHub Pages, Netlify or Vercel.

## Where to edit content

**Everything you write lives in one file: `data/content.js`.** Nothing is fetched from GitHub.

| Section | File | What to change |
| --- | --- | --- |
| Name, tagline, location | `data/content.js` → `profile` | Text |
| Profile photo | `assets/images/profile.jpg` (path set in `data/content.js` → `profile.photo`) | The image file |
| Social links | `data/content.js` → `social` | GitHub, LinkedIn, X, website, email |
| About | `data/content.js` → `about` | Paragraphs |
| Timeline | `data/content.js` → `timeline` | Date, title, story per chapter |
| Skills | `data/content.js` → `skills` | Intro line and language bars |
| Projects | `data/content.js` → `projects` | Name, description, tech, image, links |
| Project images | `assets/images/projects/` | Image files |

Hardcoded text that is not in `data/content.js`:

- `js/screen.js`: page headings, the README.TXT notepad text, terminal help text, empty-state messages.
- `js/main.js`: BIOS boot lines. `index.html`: page title, meta description and the "Aditya's Portfolio OS" start box.

## Code map

| File | What it does |
| --- | --- |
| `index.html`, `css/shell.css` | Page shell: BIOS loader, top-left info panel, hints |
| `js/main.js` | 3D scene, camera moves (idle → desk → monitor), CSS3D screen, free camera |
| `js/sounds.js` | Office ambience, startup, keyboard and mouse sounds, mute |
| `screen.html`, `css/screen.css`, `js/screen.js` | The retro OS: icons, windows, taskbar, Start menu and apps |
| `js/data.js` | Reads `data/content.js` |
| `assets/models`, `assets/textures`, `assets/audio` | 3D models, baked textures, sounds |

Camera settings are at the top of `js/main.js`: `DESK_VIEW` (lower `z` = closer to the screen) and `MONITOR_FILL`.
