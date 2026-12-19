import { coastPoint, destinations, pier, scenicMarkers, shoreRadii, trabocchi, traboccoPoint, zones } from './island.js';
import { bindSceneLabels } from './labels.js';
import { compactScene, sceneQuality } from './quality.js';

const get = id => document.getElementById(id);
const experience = get('experience');
const classic = get('versione-classica');
const scene = get('scene');
const canvas = get('world');
const start = get('start');
const returnButton = get('return');
const panel = get('panel');
const help = get('help');
const helpButton = get('help-toggle');
const mapButton = get('map-toggle');
const nearButton = get('near-button');
const exitButton = get('exit-room');
const ambientButton = get('ambient');
const locationTag = get('world-location');
const roomStatus = get('room-status');
const minimap = get('minimap');
const doorFade = get('door-fade');
const joystick = get('joystick');
const stick = get('stick');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const compact = window.matchMedia(compactScene);
const helpContent = document.querySelector('.field-guide').cloneNode(true);
get('help-content').append(...helpContent.children);
const svg = 'http://www.w3.org/2000/svg';
const mapPlayer = get('map-player');
const compassNeedle = get('compass-needle');
const markers = get('markers');
const villagerHint = get('villager-hint');
const controls = get('game-controls');
const keys = new Set();
const directions = new Map([
  ['KeyW', [0, -1]], ['ArrowUp', [0, -1]], ['KeyS', [0, 1]], ['ArrowDown', [0, 1]],
  ['KeyA', [-1, 0]], ['ArrowLeft', [-1, 0]], ['KeyD', [1, 0]], ['ArrowRight', [1, 0]],
]);
const mapScale = 44 / Math.max(shoreRadii[0] * 1.15, shoreRadii[1] * 1.15, pier.end,
  ...trabocchi.map(site => Math.abs(traboccoPoint(site, 0, site.length + 4.25).x)));
const mapX = x => 50 + x * mapScale;
const mapY = z => 50 + z * mapScale;
const labels = [...destinations, ...zones, ...scenicMarkers].map(p => {
  const marker = document.createElement('div');
  marker.className = 'marker';
  const index = document.createElement('span');
  const text = document.createTextNode('');
  marker.append(index, text);
  markers.append(marker);
  const dot = document.createElementNS(svg, 'circle');
  dot.setAttribute('cx', mapX(p.x));
  dot.setAttribute('cy', mapY(p.z));
  dot.setAttribute('r', p.symbol ? '1.6' : '2.15');
  dot.setAttribute('fill', p.symbol ? '#725139' : '#a52825');
  dot.setAttribute('stroke', '#fff9e6');
  get('map-places').append(dot);
  return { marker, index, text };
});
get('map-island').setAttribute('d', Array.from({ length: 40 }, (_, i) => {
  const p = coastPoint(i * Math.PI / 20);
  return `${i ? 'L' : 'M'}${mapX(p.x)},${mapY(p.z)}`;
}).join('') + 'Z');
get('map-pier').setAttribute('d', `M50,${mapY(pier.start)} L50,${mapY(pier.end)}`);
get('map-pier').setAttribute('stroke-width', pier.width * mapScale);
get('map-trabocchi').setAttribute('d', trabocchi.map(site => {
  const end = traboccoPoint(site, 0, site.length + 4.25);
  return `M${mapX(site.start.x)},${mapY(site.start.z)} L${mapX(end.x)},${mapY(end.z)}`;
}).join(' '));

let world;
let loading;
let showIsland;
let playing = false;
let currentRoom;
let currentTarget;
let transitioning = false;
let dialogTrigger;
let mapShown = true;
let joystickX = 0;
let joystickZ = 0;
const lookPointers = new Map();
const zoomStep = .11;
let gestureScale = 1;
let doorTap;

bindSceneLabels(scene, get('labels-toggle'), markers);

function showClassicView() {
  showIsland = false;
  stopMotion();
  world?.pause(true);
  experience.hidden = true;
  classic.hidden = false;
}

function anchorView() {
  if (!location.hash) return false;
  const target = get(location.hash.slice(1));
  if (target && classic.contains(target)) {
    showClassicView();
    target.scrollIntoView();
    return true;
  }
  return false;
}

function displayFrame({ x, z, yaw, room, target, projections, speech }) {
  labels.forEach(({ marker, index, text }, i) => {
    const p = projections[i];
    marker.hidden = !p?.visible;
    if (!p?.visible) return;
    if (index.textContent !== p.number) index.textContent = p.number;
    if (text.data !== p.label) text.data = p.label;
    marker.classList.toggle('marker-zone', p.zone);
    marker.style.left = `${p.x}px`;
    marker.style.top = `${p.y}px`;
  });
  villagerHint.hidden = !speech?.visible;
  if (speech?.visible) {
    if (villagerHint.textContent !== speech.text) villagerHint.textContent = speech.text;
    villagerHint.style.left = `${speech.x}px`;
    villagerHint.style.top = `${speech.y}px`;
  }
  if (currentRoom !== room) {
    roomStatus.textContent = room ? `Sei dentro: ${room.room}.` : 'Sei tornato all’esterno.';
    locationTag.textContent = room ? room.room.toLocaleUpperCase('it') : 'PORTO 01 / SARDEGNA';
    scene.setAttribute('aria-label', room ? `Interno: ${room.room}` : 'Scenario dell’isola');
    exitButton.hidden = !room;
    ambientButton.hidden = Boolean(room);
    minimap.hidden = Boolean(room) || !mapShown;
    mapButton.hidden = Boolean(room);
    currentRoom = room;
  }
  if (!room) mapPlayer.setAttribute('transform', `translate(${mapX(x)} ${mapY(z)}) rotate(${yaw * -180 / Math.PI})`);
  compassNeedle.style.transform = `rotate(${yaw * 180 / Math.PI}deg)`;
  if (currentTarget === target) return;
  if (!target && document.activeElement === nearButton) scene.focus({ preventScroll: true });
  currentTarget = target;
  nearButton.hidden = !target;
  if (target) nearButton.textContent = room ? target.label : `Entra: ${target.room}`;
}

function failWorld() {
  const hadFocus = experience.contains(document.activeElement);
  showClassicView();
  world?.dispose();
  world = undefined;
  get('fallback').hidden = false;
  returnButton.hidden = true;
  if (hadFocus) classic.focus();
}

function enterIsland(focus = false) {
  showIsland = true;
  experience.hidden = false;
  classic.hidden = true;
  if (!world && compact.matches) {
    start.disabled = false;
    if (focus) start.focus();
    return;
  }
  loadWorld(focus);
}

async function loadWorld(focus, fromStart = false) {
  if (world) {
    world.pause(false);
    if (focus) (playing ? scene : start).focus();
    return true;
  }
  start.disabled = true;
  get('loading').hidden = false;
  try {
    loading ??= import('./world.js');
    const { createWorld } = await loading;
    if (!showIsland) return;
    world ??= createWorld(canvas, scene, displayFrame, motion, sceneQuality({
      compact: compact.matches, width: screen.width, height: screen.height,
      threads: navigator.hardwareConcurrency, memory: navigator.deviceMemory, dpr: window.devicePixelRatio,
    }));
    world.setAmbient(ambientEnabled);
    world.pause(false);
    start.disabled = false;
    get('loading').hidden = true;
    if (focus) (playing ? scene : start).focus();
    return true;
  } catch {
    failWorld();
    if (fromStart) classic.focus();
  }
}

function updateMovement() {
  let x = joystickX;
  let z = joystickZ;
  for (const code of keys) {
    x += directions.get(code)[0];
    z += directions.get(code)[1];
  }
  world?.move(Math.sign(x) * Math.min(1, Math.abs(x)), Math.sign(z) * Math.min(1, Math.abs(z)));
}

function resetJoystick() {
  joystickX = joystickZ = 0;
  joystick.classList.remove('active');
  stick.style.transform = '';
}

function stopMotion() {
  keys.clear();
  resetJoystick();
  lookPointers.clear();
  doorTap = undefined;
  updateMovement();
}

function openPanel(id, trigger, project) {
  const section = get(id);
  if (!section || panel.open) return;
  dialogTrigger = trigger;
  get('panel-place').textContent = section.querySelector('.place-name').textContent;
  const content = section.querySelector('.entry-content');
  const projectLink = project && Array.from(content.querySelectorAll('a')).find(link => link.pathname.endsWith(`/${project}/`));
  if (projectLink) {
    get('panel-title').textContent = projectLink.textContent;
    const description = document.createElement('p');
    description.textContent = projectLink.nextElementSibling.textContent;
    const link = projectLink.cloneNode(true);
    link.textContent = `Visita la scheda di ${projectLink.textContent} ↗`;
    get('panel-content').replaceChildren(description, link);
  } else {
    get('panel-title').textContent = section.querySelector('h2').textContent;
    get('panel-content').replaceChildren(...Array.from(content.childNodes, node => node.cloneNode(true)));
  }
  stopMotion();
  world?.pause(true);
  panel.showModal();
}

panel.addEventListener('close', () => {
  if (showIsland && !transitioning && !help.open) world?.pause(false);
  const target = dialogTrigger && !dialogTrigger.hidden ? dialogTrigger : scene;
  target.focus({ preventScroll: true });
});

helpButton.addEventListener('click', () => {
  if (!canPlay()) return;
  stopMotion();
  world.pause(true);
  help.showModal();
});
help.addEventListener('close', () => {
  if (showIsland && !transitioning && !panel.open) world?.pause(false);
  helpButton.focus({ preventScroll: true });
});
mapButton.addEventListener('click', () => {
  mapShown = !mapShown;
  minimap.hidden = !mapShown || Boolean(currentRoom);
  mapButton.setAttribute('aria-pressed', String(mapShown));
});

async function doorway(place) {
  if (!canPlay()) return;
  transitioning = true;
  stopMotion();
  world.pause(true);
  const duration = !motion.matches && typeof doorFade.animate === 'function' ? 145 : 0;
  const cover = duration && doorFade.animate([{ opacity: 0 }, { opacity: 1 }], { duration, fill: 'forwards', easing: 'ease-out' });
  if (cover) await cover.finished;
  if (world && showIsland) {
    if (place) world.enter(place);
    else world.exit();
    scene.focus({ preventScroll: true });
  }
  if (cover) {
    const uncover = doorFade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 185, easing: 'ease-in' });
    cover.cancel();
    await uncover.finished;
  }
  transitioning = false;
  if (showIsland && !panel.open && !help.open) world?.pause(false);
}

function interact(trigger) {
  if (!canPlay() || !currentTarget) return;
  if (!currentRoom) doorway(currentTarget);
  else if (currentTarget.kind === 'exit') doorway();
  else openPanel(currentTarget.section ?? currentRoom.id, trigger, currentTarget.project);
}

document.querySelectorAll('.destinations a').forEach(link => link.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  if (help.open) {
    help.addEventListener('close', () => openPanel(link.hash.slice(1), helpButton), { once: true });
    help.close();
  } else openPanel(link.hash.slice(1), link);
}));
nearButton.addEventListener('click', () => interact(nearButton));
exitButton.addEventListener('click', () => doorway());

function showAnimationPreference() {
  ambientButton.disabled = motion.matches;
  ambientButton.setAttribute('aria-pressed', String(!motion.matches && ambientEnabled));
}
let ambientEnabled = true;
ambientButton.addEventListener('click', () => {
  ambientEnabled = !ambientEnabled;
  world?.setAmbient(ambientEnabled);
  showAnimationPreference();
});
motion.addEventListener('change', showAnimationPreference);
showAnimationPreference();

start.addEventListener('click', async () => {
  if (!await loadWorld(false, true) || !showIsland) return;
  playing = true;
  get('intro').hidden = true;
  controls.hidden = false;
  get('shell').classList.add('playing');
  world.play();
  scene.focus({ preventScroll: true });
});
document.querySelectorAll('.classic-link, .skip-link').forEach(link => link.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  showClassicView();
  classic.focus();
}));
returnButton.addEventListener('click', () => {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  enterIsland(true);
  window.scrollTo(0, 0);
});

function canPlay() {
  return playing && showIsland && !transitioning && !panel.open && !help.open && !document.hidden;
}

window.addEventListener('keydown', event => {
  if (!canPlay() || !scene.contains(document.activeElement) || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (scene.contains(document.activeElement) && ['+', '=', '-', '−'].includes(event.key)) {
    event.preventDefault();
    world.zoomBy(event.key === '+' || event.key === '=' ? -zoomStep : zoomStep);
  } else if (directions.has(event.code)) {
    event.preventDefault();
    keys.add(event.code);
    updateMovement();
  } else if (event.code === 'KeyE' && !event.repeat && currentTarget) {
    event.preventDefault();
    interact(document.activeElement === document.body ? scene : document.activeElement);
  } else if (event.code === 'Escape' && !event.repeat && currentRoom) {
    event.preventDefault();
    doorway();
  }
});
window.addEventListener('keyup', event => {
  if (keys.delete(event.code)) updateMovement();
});
window.addEventListener('blur', stopMotion);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMotion(); });

function updateJoystick(point, x, z) {
  const radius = joystick.offsetWidth * .32;
  x = (x - point.startX) / radius;
  z = (z - point.startY) / radius;
  const scale = Math.max(1, Math.hypot(x, z));
  joystickX = x / scale;
  joystickZ = z / scale;
  stick.style.transform = `translate(${joystickX * radius}px, ${joystickZ * radius}px)`;
  updateMovement();
}

canvas.addEventListener('pointerdown', event => {
  if (!canPlay() || event.button !== 0 || lookPointers.size >= 2 ||
    (lookPointers.size && (event.pointerType !== 'touch' || [...lookPointers.values()][0].type !== 'touch'))) return;
  scene.focus({ preventScroll: true });
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX, y = event.clientY;
  const left = event.pointerType === 'touch' && x - rect.left < rect.width / 2;
  const point = { x, y, startX: x, startY: y, type: event.pointerType, left, moved: false,
    startTime: event.timeStamp, target: currentTarget };
  if (lookPointers.size) {
    for (const other of lookPointers.values()) other.multitouch = true;
    point.multitouch = true;
    doorTap = undefined;
    resetJoystick();
    updateMovement();
  } else if (left) {
    doorTap = undefined;
    joystick.style.left = `${x - rect.left}px`;
    joystick.style.top = `${y - rect.top}px`;
    joystick.classList.add('active');
  }
  lookPointers.set(event.pointerId, point);
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  const point = lookPointers.get(event.pointerId);
  if (!canPlay() || !point) return;
  const x = event.clientX, y = event.clientY;
  if (Math.hypot(x - point.startX, y - point.startY) > 9) {
    point.moved = true;
    doorTap = undefined;
  }
  if (lookPointers.size === 2) {
    const other = [...lookPointers.values()].find(other => other !== point);
    const before = Math.hypot(point.x - other.x, point.y - other.y);
    const after = Math.hypot(x - other.x, y - other.y);
    if (before > 3 && after > 3) world.zoomBy(Math.log(before / after) * .6);
  } else if (point.multitouch) {
    return;
  } else if (point.left) {
    if (joystick.classList.contains('active')) updateJoystick(point, x, y);
  } else if (point.type !== 'touch' || point.moved) {
    world.look((point.x - x) * .007, (y - point.y) * .025);
  }
  point.x = x;
  point.y = y;
});
function finishPointer(event) {
  const point = lookPointers.get(event.pointerId);
  if (!point) return;
  lookPointers.delete(event.pointerId);
  if (point.left) {
    resetJoystick();
    updateMovement();
  }
  if (event.type !== 'pointerup' || !canPlay() || point.left || point.type !== 'touch' || point.moved || point.multitouch ||
      Math.hypot(event.clientX - point.startX, event.clientY - point.startY) > 9 ||
      event.timeStamp - point.startTime > 210 || currentRoom || !currentTarget || currentTarget !== point.target) {
    doorTap = undefined;
    return;
  }
  const tap = { x: event.clientX, y: event.clientY, time: event.timeStamp, target: currentTarget };
  if (doorTap?.target === tap.target && tap.time - doorTap.time <= 320 && Math.hypot(tap.x - doorTap.x, tap.y - doorTap.y) <= 24) {
    doorTap = undefined;
    interact(scene);
  } else doorTap = tap;
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, finishPointer);
canvas.addEventListener('wheel', event => {
  if (!canPlay() || !scene.contains(document.activeElement) || event.metaKey) return;
  event.preventDefault();
  const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1);
  world.zoomBy(Math.max(-.24, Math.min(.24, pixels * (event.ctrlKey ? .006 : .0015))));
}, { passive: false });
canvas.addEventListener('gesturestart', event => {
  if (!canPlay() || !scene.contains(document.activeElement) || lookPointers.size > 1) return;
  event.preventDefault();
  gestureScale = event.scale || 1;
});
canvas.addEventListener('gesturechange', event => {
  if (!canPlay() || !scene.contains(document.activeElement) || lookPointers.size > 1 || event.scale <= 0) return;
  event.preventDefault();
  world.zoomBy(Math.log(gestureScale / event.scale) * .6);
  gestureScale = event.scale;
});
canvas.addEventListener('webglcontextlost', failWorld);
document.querySelectorAll('[data-look]').forEach(button => button.addEventListener('click', () => world?.look(Number(button.dataset.look) * Math.PI / 8)));
document.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => {
  if (canPlay()) world.zoomBy(Number(button.dataset.zoom) * zoomStep);
}));
if (typeof panel.showModal === 'function' && typeof ResizeObserver === 'function') {
  returnButton.hidden = false;
  window.addEventListener('hashchange', () => {
    if (!anchorView() && !motion.matches && get('fallback').hidden) enterIsland();
  });
  if (!anchorView() && !motion.matches) enterIsland();
}
