// Small sound manager: office ambience, startup chime, keyboard and mouse clicks.
const BASE = 'assets/audio/';
const KEY_FILES = [1, 2, 3, 4, 5, 6].map((n) => `${BASE}keyboard/key_${n}.mp3`);

function readMuted() {
  try {
    return localStorage.getItem('portfolio-muted') === '1';
  } catch {
    return false;
  }
}

function writeMuted(value) {
  try {
    localStorage.setItem('portfolio-muted', value ? '1' : '0');
  } catch {
    /* ignore */
  }
}

export class Sounds {
  constructor() {
    this.muted = readMuted();
    this.unlocked = false;
    this.ambience = new Audio(`${BASE}atmosphere/office.mp3`);
    this.ambience.loop = true;
    this.ambience.volume = 0.3;
    this.pool = new Map();
  }

  play(src, volume = 0.5) {
    if (this.muted || !this.unlocked) return;
    // A few clones per file so fast typing can overlap
    let list = this.pool.get(src);
    if (!list) {
      list = [];
      this.pool.set(src, list);
    }
    let audio = list.find((a) => a.paused || a.ended);
    if (!audio && list.length < 4) {
      audio = new Audio(src);
      list.push(audio);
    }
    if (!audio) return;
    audio.volume = volume;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  unlock() {
    this.unlocked = true;
    if (!this.muted) this.ambience.play().catch(() => {});
  }

  startup() {
    this.play(`${BASE}startup/startup.mp3`, 0.4);
  }

  key() {
    this.play(KEY_FILES[Math.floor(Math.random() * KEY_FILES.length)], 0.35);
  }

  mouseDown() {
    this.play(`${BASE}mouse/mouse_down.mp3`, 0.4);
  }

  mouseUp() {
    this.play(`${BASE}mouse/mouse_up.mp3`, 0.4);
  }

  // Ambience is quieter when you lean in to the screen
  focus(isOnScreen) {
    this.ambience.volume = isOnScreen ? 0.12 : 0.3;
  }

  toggleMute() {
    this.muted = !this.muted;
    writeMuted(this.muted);
    if (this.muted) this.ambience.pause();
    else if (this.unlocked) this.ambience.play().catch(() => {});
  }
}
