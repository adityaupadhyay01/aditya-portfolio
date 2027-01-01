// 3D desk scene: loads the baked models, puts the live "screen.html" page on the monitor with CSS3D,
// and moves the camera between loading -> idle orbit -> desk -> monitor.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadProfile } from './data.js';
import { Sounds } from './sounds.js';

/* ------------------------------------------------------------------ settings */
const MODEL_SCALE = 900;
const SCREEN = {
  width: 1280,
  height: 1024,
  center: new THREE.Vector3(0, 950, 255),
  tilt: THREE.MathUtils.degToRad(-3),
};
// "Sitting in the chair" view. Lower z = closer to the monitor.
const DESK_VIEW = { position: new THREE.Vector3(0, 1150, 3200), focus: new THREE.Vector3(0, 820, 0) };
// How much of the viewport the screen fills when you zoom into it (1 = edge to edge).
const MONITOR_FILL = 0.9;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = window.matchMedia('(max-width: 740px)').matches;
const screenUrl = 'screen.html';

const $ = (sel) => document.querySelector(sel);
const sounds = new Sounds();

/* ------------------------------------------------------------------ HUD */
function startClock() {
  const el = $('[data-clock]');
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  };
  tick();
  setInterval(tick, 1000);
}

function fillHud(profile) {
  $('[data-name]').textContent = profile.name;
  $('[data-bio]').textContent = profile.tagline || '';
  document.title = `${profile.name} · Portfolio OS`;
}

const muteBtn = $('[data-mute]');
function syncMuteButton() {
  muteBtn.classList.toggle('is-muted', sounds.muted);
  muteBtn.setAttribute('aria-label', sounds.muted ? 'Unmute sound' : 'Mute sound');
}
muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  sounds.toggleMute();
  syncMuteButton();
});
syncMuteButton();

/* ------------------------------------------------------------------ BIOS log */
const bios = {
  root: $('#bios'),
  log: $('[data-log]'),
  box: $('[data-box]'),
  start: $('[data-start]'),
  progressLine: null,
  line(text, cls) {
    const div = document.createElement('div');
    if (cls) div.className = cls;
    div.textContent = text;
    this.log.appendChild(div);
    return div;
  },
  async type(lines) {
    for (const [text, cls, delay] of lines) {
      this.line(text, cls);
      await wait(reducedMotion ? 0 : delay ?? 140);
    }
  },
  showProgress: false,
  progress(ratio) {
    if (!this.showProgress) return;
    const width = 28;
    const filled = Math.round(ratio * width);
    const text = `Loading desk assets  [${'#'.repeat(filled)}${'.'.repeat(width - filled)}] ${Math.round(ratio * 100)}%`;
    if (!this.progressLine) this.progressLine = this.line(text);
    else this.progressLine.textContent = text;
  },
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ phones: no 3D */
if (isPhone) {
  const frame = $('#mobile-screen');
  frame.src = screenUrl;
  frame.hidden = false;
  bios.root.remove();
  fillHud(loadProfile());
} else {
  boot3D();
}

/* ------------------------------------------------------------------ 3D */
async function boot3D() {
  const sizes = { width: window.innerWidth, height: window.innerHeight };

  // Renderers
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(sizes.width, sizes.height);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  $('#webgl').appendChild(renderer.domElement);

  const cssRenderer = new CSS3DRenderer();
  cssRenderer.setSize(sizes.width, sizes.height);
  $('#css').appendChild(cssRenderer.domElement);

  const scene = new THREE.Scene();
  const cssScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 10, 900000);
  scene.add(camera);

  // Loading
  const manager = new THREE.LoadingManager();
  const gltfLoader = new GLTFLoader(manager);
  const textureLoader = new THREE.TextureLoader(manager);
  manager.onProgress = (_url, loaded, total) => bios.progress(loaded / total);

  const bakedTexture = (path) => {
    const t = textureLoader.load(path);
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const models = [
    ['assets/models/World/environment.glb', 'assets/models/World/baked_environment.jpg'],
    ['assets/models/Decor/decor.glb', 'assets/models/Decor/baked_decor_modified.jpg'],
    ['assets/models/Computer/computer_setup.glb', 'assets/models/Computer/baked_computer.jpg'],
  ];
  for (const [modelPath, texturePath] of models) {
    const material = new THREE.MeshBasicMaterial({ map: bakedTexture(texturePath) });
    gltfLoader.load(modelPath, (gltf) => {
      gltf.scene.scale.setScalar(MODEL_SCALE);
      gltf.scene.traverse((child) => {
        if (child.isMesh) child.material = material;
      });
      scene.add(gltf.scene);
    });
  }

  const smudgeTexture = textureLoader.load('assets/textures/monitor/layers/compressed/smudges.jpg');
  const shadowTexture = textureLoader.load('assets/textures/monitor/layers/compressed/shadow-compressed.png');
  const loaded = new Promise((resolve) => (manager.onLoad = resolve));

  // Live screen (an iframe placed in 3D with CSS3D)
  const screenWrap = document.createElement('div');
  screenWrap.style.width = `${SCREEN.width}px`;
  screenWrap.style.height = `${SCREEN.height}px`;
  screenWrap.style.background = '#0b1414';
  const iframe = document.createElement('iframe');
  iframe.id = 'computer-screen';
  iframe.className = 'jitter';
  iframe.title = 'Portfolio OS';
  iframe.style.width = `${SCREEN.width}px`;
  iframe.style.height = `${SCREEN.height}px`;
  iframe.src = screenUrl;
  screenWrap.appendChild(iframe);

  const cssScreen = new CSS3DObject(screenWrap);
  cssScreen.position.copy(SCREEN.center);
  cssScreen.rotation.x = SCREEN.tilt;
  cssScene.add(cssScreen);

  const screenGroup = new THREE.Group();
  screenGroup.position.copy(SCREEN.center);
  screenGroup.rotation.x = SCREEN.tilt;
  scene.add(screenGroup);

  // Transparent "hole" in the WebGL canvas so the iframe underneath shows through.
  const hole = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN.width, SCREEN.height),
    new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending, side: THREE.DoubleSide }),
  );
  screenGroup.add(hole);

  // Dark frame that fills any gap between the flat screen and the curved CRT bezel.
  const frameShape = new THREE.Shape();
  const fw = SCREEN.width / 2 + 120;
  const fh = SCREEN.height / 2 + 120;
  frameShape.moveTo(-fw, -fh).lineTo(fw, -fh).lineTo(fw, fh).lineTo(-fw, fh).lineTo(-fw, -fh);
  const holePath = new THREE.Path();
  const hw = SCREEN.width / 2;
  const hh = SCREEN.height / 2;
  holePath.moveTo(-hw, -hh).lineTo(-hw, hh).lineTo(hw, hh).lineTo(hw, -hh).lineTo(-hw, -hh);
  frameShape.holes.push(holePath);
  const frame = new THREE.Mesh(new THREE.ShapeGeometry(frameShape), new THREE.MeshBasicMaterial({ color: 0x0b1414 }));
  frame.position.z = -2;
  screenGroup.add(frame);

  // Glass layers: inner shadow + finger smudges + a dimmer that fades the screen when far away.
  const layer = (texture, { opacity, blending, z }) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(SCREEN.width, SCREEN.height),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity, blending, depthWrite: false }),
    );
    mesh.position.z = z;
    screenGroup.add(mesh);
    return mesh;
  };
  layer(shadowTexture, { opacity: 1, blending: THREE.NormalBlending, z: 5 });
  layer(smudgeTexture, { opacity: 0.1, blending: THREE.AdditiveBlending, z: 24 });
  const dimmer = layer(null, { opacity: 0, blending: THREE.NormalBlending, z: 6 });
  dimmer.material.color.set(0x000000);

  /* ---------------- camera keyframes ---------------- */
  const mouse = { x: 0, y: 0 }; // -1..1
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / sizes.width) * 2 - 1;
    mouse.y = (e.clientY / sizes.height) * 2 - 1;
  });

  const screenNormal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(1, 0, 0), SCREEN.tilt);
  const monitorDistance = () => {
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const byHeight = SCREEN.height / 2 / (tanHalf * MONITOR_FILL);
    const byWidth = SCREEN.width / 2 / (tanHalf * camera.aspect * MONITOR_FILL);
    return Math.max(byHeight, byWidth);
  };

  const clock = new THREE.Clock();
  const keyframes = {
    loading: () => ({ position: new THREE.Vector3(-35000, 35000, 35000), focus: new THREE.Vector3(0, -5000, 0) }),
    idle: () => {
      const angle = -Math.PI / 4 + (reducedMotion ? 0 : clock.getElapsedTime() * 0.04);
      const r = 28000;
      return {
        position: new THREE.Vector3(Math.sin(angle) * r, 12000, Math.cos(angle) * r),
        focus: new THREE.Vector3(0, -1000, 0),
      };
    },
    desk: () => ({
      position: DESK_VIEW.position.clone().add(new THREE.Vector3(mouse.x * 260, -mouse.y * 120, 0)),
      focus: DESK_VIEW.focus.clone().add(new THREE.Vector3(mouse.x * 120, -mouse.y * 60, 0)),
    }),
    monitor: () => ({
      position: SCREEN.center.clone().addScaledVector(screenNormal, monitorDistance()),
      focus: SCREEN.center.clone(),
    }),
  };

  const cam = {
    state: 'loading',
    position: keyframes.loading().position,
    focus: keyframes.loading().focus,
    tween: null,
  };

  const easeInOut = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);
  const easeOut = (t) => 1 - (1 - t) ** 4;

  function goTo(state, duration = 1800, ease = easeInOut) {
    cam.tween = {
      from: { position: cam.position.clone(), focus: cam.focus.clone() },
      to: state,
      start: performance.now(),
      duration: reducedMotion ? Math.min(duration, 400) : duration,
      ease,
    };
    cam.state = state;
    $('#hint').hidden = state !== 'idle';
    $('#screen-hint').hidden = state !== 'monitor';
    // One button for stepping back: monitor -> desk, desk -> room
    $('#leave-screen').hidden = state !== 'monitor' && state !== 'desk';
    $('[data-leave-label]').textContent = state === 'monitor' ? '← Back to desk' : '↑ Stand up';
    $('#hud').classList.toggle('is-away', state === 'monitor'); // don't cover the screen
    sounds.focus(state === 'monitor');
  }

  function updateCamera() {
    const target = keyframes[cam.state]?.();
    if (!target) return;
    if (cam.tween) {
      const t = Math.min((performance.now() - cam.tween.start) / cam.tween.duration, 1);
      const k = cam.tween.ease(t);
      cam.position.lerpVectors(cam.tween.from.position, target.position, k);
      cam.focus.lerpVectors(cam.tween.from.focus, target.focus, k);
      if (t >= 1) cam.tween = null;
    } else if (cam.state === 'desk') {
      // Smoothly follow the mouse parallax
      cam.position.lerp(target.position, 0.05);
      cam.focus.lerp(target.focus, 0.05);
    } else {
      cam.position.copy(target.position);
      cam.focus.copy(target.focus);
    }
    camera.position.copy(cam.position);
    camera.lookAt(cam.focus);
  }

  /* ---------------- free camera ---------------- */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false;
  controls.enableDamping = true;
  controls.minDistance = 1500;
  controls.maxDistance = 45000;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  const freecamBtn = $('[data-freecam]');
  freecamBtn.setAttribute('aria-pressed', 'false');
  freecamBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const on = cam.state !== 'free';
    freecamBtn.setAttribute('aria-pressed', String(on));
    document.body.classList.toggle('freecam', on);
    if (on) {
      cam.tween = null;
      cam.state = 'free';
      $('#hint').hidden = true;
      $('#screen-hint').hidden = true;
      $('#leave-screen').hidden = true;
      controls.target.copy(cam.focus);
      controls.enabled = true;
    } else {
      controls.enabled = false;
      cam.position.copy(camera.position);
      cam.focus.copy(controls.target);
      goTo('desk', 1600);
    }
  });

  /* ---------------- pointer: zoom in when the mouse is on the screen ---------------- */
  let pointerOnScreen = false;
  let buttonDown = false;
  // After leaving on purpose (Esc / Back button) the mouse is usually still over the screen.
  // Don't zoom straight back in: hover works again once the mouse has left the screen,
  // or right away if you click on the screen.
  let hoverLocked = false;

  // Step back one level: monitor -> desk (sitting), desk -> idle (standing, whole room in view).
  function leaveScreen() {
    if (cam.state === 'monitor') {
      buttonDown = false;
      pointerOnScreen = false;
      hoverLocked = true;
      goTo('desk', 1400);
    } else if (cam.state === 'desk') {
      buttonDown = false;
      pointerOnScreen = false;
      goTo('idle', 2200);
    }
  }
  // A click that opened a new tab (e.g. a social link) never gets its mouseup here,
  // so forget the pressed button whenever the page or the screen loses focus.
  const releaseButton = () => (buttonDown = false);
  document.addEventListener('visibilitychange', releaseButton);

  $('#leave-screen').addEventListener('click', (e) => {
    e.stopPropagation();
    leaveScreen();
  });

  document.addEventListener('mousemove', () => {
    pointerOnScreen = false;
    hoverLocked = false;
  });
  document.addEventListener('mousedown', (e) => {
    buttonDown = true;
    sounds.mouseDown();
    if (e.target instanceof Element && e.target.closest('button, .hud')) return;
    if (cam.state === 'idle') goTo('desk', 2200);
  });
  document.addEventListener('mouseup', () => {
    buttonDown = false;
    sounds.mouseUp();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') leaveScreen();
  });

  iframe.addEventListener('load', () => {
    const win = iframe.contentWindow;
    if (!win) return;
    win.addEventListener('mousemove', () => {
      if (!hoverLocked) pointerOnScreen = true;
    });
    // Mouse left the screen (to the desk around it, or out of the browser window)
    win.document.documentElement.addEventListener('mouseleave', () => {
      pointerOnScreen = false;
      hoverLocked = false;
    });
    win.addEventListener('mousedown', () => {
      buttonDown = true;
      hoverLocked = false;
      pointerOnScreen = true;
      sounds.mouseDown();
      if (cam.state === 'idle') goTo('desk', 2200);
    });
    win.addEventListener('mouseup', () => {
      buttonDown = false;
      sounds.mouseUp();
    });
    win.addEventListener('blur', releaseButton);
    win.addEventListener('keydown', (e) => {
      sounds.key();
      if (e.key === 'Escape') leaveScreen();
    });
  });

  function updateFocus() {
    if (cam.tween && cam.tween.ease !== easeOut) return; // let big moves finish
    if (cam.state === 'desk' && pointerOnScreen) goTo('monitor', 1600, easeOut);
    else if (cam.state === 'monitor' && !pointerOnScreen && !buttonDown) goTo('desk', 1400);
  }

  /* ---------------- resize ---------------- */
  window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    cssRenderer.setSize(sizes.width, sizes.height);
    if (window.matchMedia('(max-width: 740px)').matches !== isPhone) window.location.reload();
  });

  /* ---------------- render loop ---------------- */
  function frameLoop() {
    if (cam.state === 'free') controls.update();
    else {
      updateFocus();
      updateCamera();
    }
    // Screen gets dimmer the further away you are, like a real CRT seen from across the room.
    const distance = camera.position.distanceTo(SCREEN.center);
    dimmer.material.opacity = THREE.MathUtils.clamp((distance - 2600) / 30000, 0, 0.55);
    renderer.render(scene, camera);
    cssRenderer.render(cssScene, camera);
    requestAnimationFrame(frameLoop);
  }
  updateCamera();
  frameLoop();

  /* ---------------- boot sequence ---------------- */
  startClock();
  const profile = await loadProfile();
  fillHud(profile);

  await bios.type([
    ['Portfolio BIOS v2.6  (C) 2026 Aditya Upadhyay', null, 220],
    ['', null, 60],
    ['CPU   : Curiosity Core x8 @ 4.20 GHz ........ OK', null],
    ['Memory: 65536K ............................. OK', null],
    ['Video : CRT 1280x1024, 256 colours ......... OK', null],
    ['Input : keyboard, mouse, coffee ............ OK', null],
    ['', null, 60],
  ]);
  bios.line(`User  : ${profile.name} ............ OK`, 'ok');

  bios.showProgress = true;
  bios.progress(manager.itemsTotal ?manager.itemsLoaded / manager.itemsTotal : 0);
  await loaded;
  bios.progress(1);
  await bios.type([
    ['', null, 80],
    ['Boot complete. Press START.', 'dim', 200],
  ]);
  bios.box.hidden = false;
  bios.start.focus();

  bios.start.addEventListener(
    'click',
    (e) => {
      e.stopPropagation();
      sounds.unlock();
      sounds.startup();
      bios.root.classList.add('is-done');
      setTimeout(() => bios.root.remove(), 1000);
      $('#hud').hidden = false;
      goTo('idle', 3200);
    },
    { once: true },
  );
}
