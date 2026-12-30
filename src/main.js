import { coastPoint, destinations, pier, scenicMarkers, shoreRadii, trabocchi, traboccoPoint, zones } from './island.js';
import { goldBricks, openProgress, pages, placeName, travelStops } from './adventure.js';
import { bindSceneLabels, clearLabels } from './labels.js';
import { readPreference, savePreference } from './preference.js';
import { compactScene, sceneQuality } from './quality.js';
import { makeSound } from './sound.js';

const get = id => document.getElementById(id);
const experience = get('experience');
const classic = get('versione-classica');
const scene = get('scene');
const canvas = get('world');
const start = get('start');
const returnButton = get('return');
const panel = get('panel');
const help = get('help');
const atlas = get('atlas');
const menu = get('menu');
const win = get('win');
const menuButton = get('menu-toggle');
const coach = get('coach');
const toast = get('toast');
const dialogs = [panel, help, atlas, menu, win];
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
let origin;
let dialogTrigger;
let mapShown = readPreference('minimap', 'on') === 'on';
let running = false;
let joystickX = 0;
let joystickZ = 0;
const lookPointers = new Map();
const zoomStep = .11;
let gestureScale = 1;
let doorTap;

bindSceneLabels(scene, get('labels-toggle'), markers);

const progress = openProgress();
const sound = makeSound();
const shadowChoice = readPreference('shadows', '');
const game = {
  found: progress.bricks,
  shadows: shadowChoice ? shadowChoice === 'on' : !compact.matches,
  autoShadows: !shadowChoice,
  onEvent(name, value) {
    if (name === 'step' || name === 'jump') sound.play(name);
    else if (name === 'land') sound.play('step');
    else if (name === 'shadows') {
      game.shadows = value;
      showSwitch('shadows', value);
    } else if (name === 'brick' && progress.collect(value)) {
      showProgress();
      coachDone('brick');
      if (progress.complete) finishHunt();
      else {
        sound.play('brick');
        say(`Mattoncino d’oro ${progress.bricks.size} di ${goldBricks.length}`);
      }
    }
  },
};

const dialogOpen = () => dialogs.some(dialog => dialog.open);
const showSwitch = (id, on) => get(id).setAttribute('aria-pressed', String(on));
let toastTimer;
function say(text) {
  toast.textContent = text;
  toast.classList.add('shown');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('shown');
    toast.textContent = '';
  }, 3200);
}

function showProgress() {
  get('brick-total').textContent = `${progress.bricks.size}/${goldBricks.length}`;
  get('gold').hidden = !progress.complete;
}

function finishHunt() {
  sound.play('win');
  world.celebrate();
  setTimeout(() => {
    if (!canPlay()) return say('Li hai trovati tutti! Piero d’oro ti aspetta nel menu.');
    openDialog(win);
  }, motion.matches ? 0 : 1700);
}

function visit(id) {
  if (!progress.visit(id)) return;
  say(progress.visited.size === pages.length ? 'Hai visitato tutte le pagine del sito!' : `Pagine visitate: ${progress.visited.size} di ${pages.length}`);
}

const touch = window.matchMedia('(pointer: coarse)');
const lessons = [
  ['move', () => touch.matches ? 'Appoggia il pollice a sinistra e trascina per camminare.' : 'Usa WASD o le frecce per camminare. Trascina con il mouse per guardarti intorno.'],
  ['brick', () => 'Cerca un raggio dorato e raccogli il tuo primo mattoncino.'],
  ['map', () => touch.matches ? 'Tocca «Mappa» per andare subito a Servizi, Portfolio e agli altri luoghi.' : 'Premi M o «Mappa» per andare subito a Servizi, Portfolio e agli altri luoghi.'],
];
let lesson = progress.toured ? lessons.length : 0;
function showCoach() {
  if (lesson === 1 && progress.bricks.size) lesson++;
  coach.hidden = lesson >= lessons.length;
  if (!coach.hidden) get('coach-text').textContent = lessons[lesson][1]();
  else if (!progress.toured) progress.finishTour();
}
function coachDone(name) {
  if (!playing || lessons[lesson]?.[0] !== name) return;
  lesson++;
  showCoach();
}
get('coach-skip').addEventListener('click', () => {
  lesson = lessons.length;
  showCoach();
  scene.focus({ preventScroll: true });
});
showProgress();

function showClassicView() {
  showIsland = false;
  stopMotion();
  world?.pause(true);
  sound.hush(true);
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
  const shown = clearLabels(projections);
  labels.forEach(({ marker, index, text }, i) => {
    const p = projections[i];
    marker.hidden = !shown.has(p);
    if (marker.hidden) return;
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
    scene.setAttribute('aria-label', room ? `Interno: ${room.room}` : 'Scenario dell’isola');
    exitButton.hidden = !room;
    minimap.hidden = Boolean(room) || !mapShown;
    currentRoom = room;
  }
  const spot = room ? room.room : playing ? placeName(x, z) : 'Isola di Piero';
  if (locationTag.textContent !== spot) locationTag.textContent = spot;
  if (origin === undefined) origin = { x, z };
  else if (lesson === 0 && playing && Math.hypot(x - origin.x, z - origin.z) > 2) coachDone('move');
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
  sound.hush(false);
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
    }), game);
    world.setMood(mood);
    if (progress.complete && golden) world.setGold(true);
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
  world?.move(Math.sign(x) * Math.min(1, Math.abs(x)), Math.sign(z) * Math.min(1, Math.abs(z)), running || Math.hypot(joystickX, joystickZ) > .97);
}

function resetJoystick() {
  joystickX = joystickZ = 0;
  joystick.classList.remove('active');
  stick.style.transform = '';
}

function stopMotion() {
  keys.clear();
  running = false;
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
  visit(id);
  openDialog(panel);
}

function openDialog(dialog) {
  stopMotion();
  world?.pause(true);
  sound.hush(true);
  dialog.showModal();
}
for (const dialog of dialogs) dialog.addEventListener('close', () => {
  if (dialogOpen()) return;
  sound.hush(!showIsland);
  if (showIsland && !transitioning) world?.pause(false);
  if (!showIsland) return;
  const trigger = { panel: dialogTrigger, atlas: mapButton, menu: menuButton, help: menuButton }[dialog.id];
  (trigger && !trigger.hidden && trigger.getClientRects().length ? trigger : scene).focus({ preventScroll: true });
});

helpButton.addEventListener('click', () => {
  openDialog(help);
  menu.close();
});
menuButton.addEventListener('click', () => { if (canPlay()) openDialog(menu); });

const stopButtons = travelStops.map(stop => {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  const name = document.createElement('span');
  name.textContent = stop.name;
  const note = document.createElement('small');
  button.append(name, note);
  button.addEventListener('click', () => travel(stop));
  item.append(button);
  get(pages.includes(stop.id) ? 'atlas-pages' : 'atlas-zones').append(item);
  return { stop, note };
});
function openAtlas() {
  if (!canPlay()) return;
  coachDone('map');
  get('atlas-progress').textContent = `Mattoncini d’oro: ${progress.bricks.size} di ${goldBricks.length} · Pagine visitate: ${progress.visited.size} di ${pages.length}`;
  for (const { stop, note } of stopButtons) {
    note.textContent = pages.includes(stop.id) ? progress.visited.has(stop.id) ? 'Visitata' : stop.room : '';
  }
  const map = get('map-svg').cloneNode(true);
  map.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  map.removeAttribute('id');
  get('atlas-map').replaceChildren(map);
  openDialog(atlas);
}
mapButton.addEventListener('click', openAtlas);

async function fade(change) {
  transitioning = true;
  stopMotion();
  world.pause(true);
  const duration = !motion.matches && typeof doorFade.animate === 'function' ? 145 : 0;
  const cover = duration && doorFade.animate([{ opacity: 0 }, { opacity: 1 }], { duration, fill: 'forwards', easing: 'ease-out' });
  if (cover) await cover.finished;
  if (world && showIsland) {
    change();
    scene.focus({ preventScroll: true });
  }
  if (cover) {
    const uncover = doorFade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 185, easing: 'ease-in' });
    cover.cancel();
    await uncover.finished;
  }
  transitioning = false;
  if (showIsland && !dialogOpen()) world?.pause(false);
}

function travel(stop) {
  atlas.addEventListener('close', () => {
    sound.play('door');
    fade(() => world.travel(stop.key));
  }, { once: true });
  atlas.close();
}

get('minimap-toggle').addEventListener('click', () => {
  mapShown = !mapShown;
  minimap.hidden = !mapShown || Boolean(currentRoom);
  savePreference('minimap', mapShown ? 'on' : 'off');
  showSwitch('minimap-toggle', mapShown);
});
minimap.hidden = !mapShown;
showSwitch('minimap-toggle', mapShown);

let mood = readPreference('mood', 'day');
const moodInputs = [...document.querySelectorAll('[name="mood"]')];
if (!moodInputs.some(input => input.value === mood)) mood = 'day';
for (const input of moodInputs) {
  input.checked = input.value === mood;
  input.addEventListener('change', () => {
    mood = input.value;
    savePreference('mood', mood);
    world?.setMood(mood);
  });
}

let soundOn = readPreference('sound', 'off') === 'on';
showSwitch('sound', soundOn);
get('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  savePreference('sound', soundOn ? 'on' : 'off');
  showSwitch('sound', soundOn);
  sound.enable(soundOn);
});
showSwitch('shadows', game.shadows);
get('shadows').addEventListener('click', () => {
  game.shadows = !game.shadows;
  game.autoShadows = false;
  savePreference('shadows', game.shadows ? 'on' : 'off');
  showSwitch('shadows', game.shadows);
  world?.setShadows(game.shadows);
});
let golden = readPreference('gold', 'off') === 'on';
showSwitch('gold', golden);
get('gold').addEventListener('click', () => {
  golden = !golden;
  savePreference('gold', golden ? 'on' : 'off');
  showSwitch('gold', golden);
  world?.setGold(golden);
});
get('photo').addEventListener('click', async () => {
  const image = await world.photo();
  menu.close();
  if (!image) return say('Non è stato possibile scattare la foto.');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(image);
  link.download = 'isola-di-piero.png';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  say('Foto salvata tra i download');
});
get('restart').addEventListener('click', () => {
  if (!window.confirm('Vuoi azzerare i mattoncini d’oro e le pagine visitate?')) return;
  progress.restart();
  golden = false;
  savePreference('gold', 'off');
  showSwitch('gold', false);
  world?.setGold(false);
  showProgress();
  menu.close();
  say('Progressi azzerati');
});
get('win-contact').addEventListener('click', () => {
  win.addEventListener('close', () => openPanel('contatti', scene), { once: true });
  win.close();
});
get('jump').addEventListener('click', () => { if (canPlay()) world.jump(); });

async function doorway(place) {
  if (!canPlay()) return;
  sound.play('door');
  await fade(() => {
    if (place) world.enter(place);
    else world.exit();
  });
  if (place) visit(place.id);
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
    help.addEventListener('close', () => openPanel(link.hash.slice(1), menuButton), { once: true });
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
  if (soundOn) sound.enable(true);
  showCoach();
  scene.focus({ preventScroll: true });
});
document.querySelectorAll('.classic-link, .skip-link').forEach(link => link.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  showClassicView();
  menu.close();
  classic.focus();
}));
returnButton.addEventListener('click', () => {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  enterIsland(true);
  window.scrollTo(0, 0);
});

function canPlay() {
  return playing && showIsland && !transitioning && !dialogOpen() && !document.hidden;
}

window.addEventListener('keydown', event => {
  if (event.key === 'Shift' && canPlay()) {
    running = true;
    updateMovement();
    return;
  }
  if (!canPlay() || !scene.contains(document.activeElement) || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (scene.contains(document.activeElement) && ['+', '=', '-', '−'].includes(event.key)) {
    event.preventDefault();
    world.zoomBy(event.key === '+' || event.key === '=' ? -zoomStep : zoomStep);
  } else if (directions.has(event.code)) {
    event.preventDefault();
    keys.add(event.code);
    updateMovement();
  } else if (event.code === 'Space' && !document.activeElement.closest('button, a')) {
    event.preventDefault();
    if (!event.repeat) world.jump();
  } else if (event.code === 'KeyM' && !event.repeat) {
    event.preventDefault();
    openAtlas();
  } else if (event.code === 'KeyE' && !event.repeat && currentTarget) {
    event.preventDefault();
    interact(document.activeElement === document.body ? scene : document.activeElement);
  } else if (event.code === 'Escape' && !event.repeat && currentRoom) {
    event.preventDefault();
    doorway();
  }
});
window.addEventListener('keyup', event => {
  if (event.key === 'Shift') running = false;
  if (keys.delete(event.code) || event.key === 'Shift') updateMovement();
});
window.addEventListener('blur', stopMotion);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMotion(); sound.hush(document.hidden || dialogOpen()); });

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
