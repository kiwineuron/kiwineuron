import {createKiwiIntro, kiwiIntroDuration} from './kiwi-intro.js?v=flight-1';
import {createGlobeRenderer, drawGlobeScene, globeView, projectOnGlobe, radians, satelliteOpacity} from './learner-globe.js?v=flight-1';

const endpoint = document.querySelector('meta[name="visitor-map-api"]')?.content
  || new URL('./api/weekly-visits', location.href);
const liveEndpoint = document.querySelector('meta[name="visitor-live-api"]')?.content
  || new URL('./api/live-now', location.href);
const visitRecorded = fetch(endpoint, {method: 'POST', keepalive: true, credentials: 'omit'}).catch(() => {});
const liveSessionKey = 'kiwineuron-live-session-v1';
const liveSessionPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
function getLiveSessionId() {
  try {
    const saved = localStorage.getItem(liveSessionKey);
    if (saved && liveSessionPattern.test(saved)) return saved;
    const created = crypto.randomUUID();
    localStorage.setItem(liveSessionKey, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}
const liveSessionId = getLiveSessionId();
function sendLiveHeartbeat() {
  if (document.visibilityState !== 'visible') return;
  fetch(liveEndpoint, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({sessionId: liveSessionId}),
    keepalive: true,
    credentials: 'omit'
  }).catch(() => {});
}
sendLiveHeartbeat();
setInterval(sendLiveHeartbeat, 30_000);
document.addEventListener('visibilitychange', sendLiveHeartbeat);
const format = new Intl.NumberFormat('en');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const maxZoom = 1.65;
const maxLatitude = 86 * radians;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const normalizeLongitude = longitude => ((longitude + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;

const trigger = document.createElement('button');
trigger.className = 'visitor-map-trigger';
trigger.type = 'button';
trigger.setAttribute('aria-haspopup', 'dialog');
trigger.innerHTML = '<span aria-hidden="true">◎</span> Kiwis are taking over the world!';
const panel = document.createElement('dialog');
panel.className = 'visitor-map';
panel.setAttribute('aria-labelledby', 'visitor-globe-heading');
panel.innerHTML = `
  <div class="visitor-map-title">
    <h2 id="visitor-globe-heading">Kiwis are taking over the world!</h2>
    <div class="visitor-map-title-actions">
      <button type="button" class="visitor-map-live" aria-label="Refresh live visitor count">👥 Live now</button>
      <button type="button" class="visitor-map-tool" aria-label="Close visitor globe">×</button>
    </div>
  </div>
  <p class="visitor-map-live-status" role="status" aria-live="polite"></p>
  <p class="visitor-map-summary" role="status">Loading visitor globe…</p>
  <div class="visitor-map-frame">
    <canvas class="visitor-map-canvas" width="720" height="340" tabindex="0"
      aria-label="Interactive globe showing current daylight, nighttime city lights and illustrated satellites that fade as you zoom in. Drag or use arrow keys to spin. Use plus or minus to zoom. Select a glowing country marker or use the country list for weekly visits."></canvas>
    <div class="visitor-map-tools" role="group" aria-label="Globe controls">
      <button type="button" class="visitor-map-tool" aria-label="Zoom out">−</button>
      <button type="button" class="visitor-map-tool" aria-label="Zoom in">+</button>
      <button type="button" class="visitor-map-tool" aria-label="Reset globe view">↺</button>
    </div>
    <div class="visitor-map-intro" hidden>
      <canvas class="visitor-map-cinematic" width="720" height="340" aria-hidden="true"></canvas>
      <button class="visitor-map-skip" type="button">Skip animation</button>
    </div>
  </div>
  <p class="visitor-map-selection" role="status" hidden></p>
  <div class="visitor-map-caption">
    <span>Drag to spin · Scroll or pinch to zoom</span>
    <span>NASA <a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/" target="_blank" rel="noopener noreferrer">Blue Marble</a> terrain and <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/" target="_blank" rel="noopener noreferrer">Black Marble</a> lights · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a></span>
  </div>
  <details class="visitor-map-countries" hidden>
    <summary>Weekly visits by country or territory</summary>
    <ul></ul>
  </details>
  <p class="visitor-map-caption">Each page load adds one visit when we can detect the country. Only country totals are stored.</p>
`;
document.body.append(trigger, panel);

const $ = selector => panel.querySelector(selector);
const summary = $('.visitor-map-summary');
const selection = $('.visitor-map-selection');
const canvas = $('.visitor-map-canvas');
const introCanvas = $('.visitor-map-cinematic');
const context = canvas.getContext('2d');
const countryList = $('.visitor-map-countries');
const zoomOut = $('[aria-label="Zoom out"]');
const zoomIn = $('[aria-label="Zoom in"]');
const intro = $('.visitor-map-intro');
const skip = $('.visitor-map-skip');
const liveButton = $('.visitor-map-live');
const liveStatus = $('.visitor-map-live-status');
const controls = $('.visitor-map-tools');
const places = new Map();
const view = {...globeView};
const pointers = new Map();
const pulses = new Map();
const pulseDuration = 1600;
const refreshInterval = 30_000;
let globePromise;
let renderGlobe;
let counts = [];
let markers = [];
let introShown = false;
let introFrame;
let renderFrame;
let travelFrame;
let refreshTimer;
let pendingRefresh;
let displayedWeek;
let selectedCountry;
let dragged = false;
let liveCountTimer;

async function refreshLiveCount() {
  liveButton.disabled = true;
  liveButton.textContent = '👥 Checking…';
  try {
    const response = await fetch(liveEndpoint, {cache: 'no-store', credentials: 'omit'});
    if (!response.ok) throw new Error('Could not load live count');
    const {count} = await response.json();
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid live count');
    liveButton.textContent = `👥 ${format.format(count)} live now`;
    liveStatus.textContent = `Counts visitors with this page open and active in the last 90 seconds.`;
  } catch {
    liveButton.textContent = '👥 Live now';
    liveStatus.textContent = 'Live visitor count is unavailable right now.';
  } finally {
    liveButton.disabled = false;
  }
}

function visitCount(count) {
  return `${format.format(count)} ${count === 1 ? 'visit' : 'visits'} this week`;
}

function showCountry(country, count) {
  selectedCountry = country;
  selection.hidden = false;
  selection.textContent = `${places.get(country).name} · ${visitCount(count)}`;
}

function draw() {
  if (!renderGlobe || !panel.open) return;
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const now = performance.now();
  const timestamp = Date.now();
  drawGlobeScene(context, renderGlobe(view, timestamp), centerX, centerY, view.radius, {
    view, timestamp, orbitalSeconds: motion.matches ? 0 : now / 1000
  });
  markers = [];
  for (const [country, time] of pulses) {
    if (now - time >= pulseDuration) pulses.delete(country);
  }
  for (const {country, count} of counts) {
    const place = places.get(country);
    const point = projectOnGlobe(place.longitude, place.latitude, view);
    if (point.depth <= .08) continue;
    const x = centerX + point.x * view.radius;
    const y = centerY + point.y * view.radius;
    const radius = 4.25;
    const fade = clamp(point.depth * 4, 0, 1);
    const glow = context.createRadialGradient(x, y, 1, x, y, 12);
    glow.addColorStop(0, '#7effdbb0');
    glow.addColorStop(1, '#7effdb00');
    context.globalAlpha = fade;
    context.fillStyle = glow;
    context.fillRect(x - 12, y - 12, 24, 24);
    const pulse = pulses.get(country);
    if (pulse !== undefined && !motion.matches) {
      const progress = (now - pulse) / pulseDuration;
      context.globalAlpha = fade * (1 - progress);
      context.beginPath();
      context.arc(x, y, 6 + 12 * progress, 0, Math.PI * 2);
      context.strokeStyle = '#a8ffe6';
      context.lineWidth = 1.5;
      context.stroke();
      context.globalAlpha = fade;
    }
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = '#b9ffea';
    context.strokeStyle = '#225d55';
    context.lineWidth = 1.2;
    context.fill();
    context.stroke();
    markers.push({country, count, x, y, radius});
  }
  if (!motion.matches && !document.hidden && intro.hidden && (pulses.size || satelliteOpacity(view.radius))) queueDraw();
  context.globalAlpha = 1;
  zoomIn.disabled = view.radius >= globeView.radius * maxZoom;
  zoomOut.disabled = view.radius <= globeView.radius;
}

function queueDraw() {
  if (renderFrame) return;
  renderFrame = requestAnimationFrame(() => {
    renderFrame = undefined;
    draw();
  });
}

function rotate(dx, dy) {
  view.longitude = normalizeLongitude(view.longitude - dx);
  view.latitude = clamp(view.latitude + dy, -maxLatitude, maxLatitude);
  queueDraw();
}

function zoom(factor) {
  view.radius = clamp(view.radius * factor, globeView.radius, globeView.radius * maxZoom);
  queueDraw();
}

function moveTo(target) {
  cancelAnimationFrame(travelFrame);
  const start = performance.now();
  const initial = {...view};
  const delta = normalizeLongitude(target.longitude - initial.longitude);
  function animate(now) {
    const progress = motion.matches ? 1 : clamp((now - start) / 340, 0, 1);
    const t = progress * progress * (3 - 2 * progress);
    view.longitude = normalizeLongitude(initial.longitude + delta * t);
    view.latitude = initial.latitude + (target.latitude - initial.latitude) * t;
    view.radius = initial.radius + (target.radius - initial.radius) * t;
    draw();
    if (progress < 1) travelFrame = requestAnimationFrame(animate);
  }
  travelFrame = requestAnimationFrame(animate);
}

function finishIntro(focusGlobe = false) {
  if (intro.hidden) return;
  cancelAnimationFrame(introFrame);
  intro.hidden = true;
  controls.inert = false;
  canvas.inert = false;
  if (panel.open) queueDraw();
  if (focusGlobe) canvas.focus();
}

function playIntro() {
  if (introShown || motion.matches) return;
  introShown = true;
  let drawIntro;
  try {
    drawIntro = createKiwiIntro(introCanvas, renderGlobe);
  } catch {
    return;
  }
  const start = performance.now();
  drawIntro(0, start / 1000);
  intro.hidden = false;
  controls.inert = true;
  canvas.inert = true;
  function animate(now) {
    const seconds = (now - start) / 1000;
    if (seconds >= kiwiIntroDuration) {
      finishIntro(document.activeElement === skip);
      return;
    }
    drawIntro(seconds, now / 1000);
    introFrame = requestAnimationFrame(animate);
  }
  introFrame = requestAnimationFrame(animate);
}

async function loadTexture(path) {
  const image = new Image();
  image.src = new URL(path, import.meta.url).href;
  return image.decode().then(() => image, () => null);
}

async function getGlobe() {
  const [response, lights, surface, regional] = await Promise.all([
    fetch(new URL('./world-map.json', import.meta.url)),
    loadTexture('./city-lights.jpg'),
    loadTexture('./earth-surface.jpg'),
    motion.matches ? null : loadTexture('./new-zealand-surface.jpg')
  ]);
  if (!response.ok) throw new Error('Could not load the globe');
  const map = await response.json();
  renderGlobe = createGlobeRenderer(new Path2D(map.path), lights, surface, regional);
  for (const [code, name, x, y] of map.places) {
    places.set(code, {name, longitude: (x / 2 - 180) * radians, latitude: (85 - y / 2) * radians});
  }
}

function renderCounts() {
  const list = $('ul');
  list.replaceChildren();
  for (const {country, count} of counts) {
    const place = places.get(country);
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${place.name} · ${visitCount(count)}`;
    button.addEventListener('click', () => {
      finishIntro();
      moveTo({...place, radius: globeView.radius * 1.32});
      showCountry(country, count);
      canvas.focus();
    });
    item.append(button);
    list.append(item);
  }
  countryList.hidden = counts.length === 0;
  const total = counts.reduce((sum, {count}) => sum + count, 0);
  summary.textContent = counts.length
    ? `${visitCount(total)} from ${counts.length} ${counts.length === 1 ? 'country or territory' : 'countries and territories'}`
    : 'No visits recorded this week yet.';
  if (selectedCountry) {
    const selected = counts.find(row => row.country === selectedCountry);
    if (selected) showCountry(selectedCountry, selected.count);
    else clearSelection();
  }
  queueDraw();
}

function clearSelection() {
  selectedCountry = undefined;
  selection.hidden = true;
  selection.textContent = '';
}

function refresh() {
  pendingRefresh ??= (async () => {
    await visitRecorded;
    const response = await fetch(endpoint, {cache: 'no-store', credentials: 'omit'});
    if (!response.ok) throw new Error('Could not load weekly visits');
    const {weekOf, countries} = await response.json();
    const nextCounts = countries.filter(row => places.has(row.country) && Number.isSafeInteger(row.count) && row.count > 0);
    if (displayedWeek === weekOf && !motion.matches) {
      const previous = new Map(counts.map(({country, count}) => [country, count]));
      for (const {country, count} of nextCounts) {
        if (count > (previous.get(country) || 0)) pulses.set(country, performance.now());
      }
    } else {
      pulses.clear();
    }
    displayedWeek = weekOf;
    counts = nextCounts;
    if (panel.open) renderCounts();
  })().catch(() => {
    if (panel.open && !displayedWeek) summary.textContent = 'Weekly visits are unavailable right now.';
  }).finally(() => {
    pendingRefresh = undefined;
  });
  return pendingRefresh;
}

trigger.addEventListener('click', async () => {
  clearSelection();
  panel.showModal();
  void refreshLiveCount();
  summary.textContent = 'Loading visitor globe…';
  try {
    globePromise ??= getGlobe().catch(error => {globePromise = undefined; throw error;});
    await globePromise;
    if (!panel.open) return;
    draw();
    playIntro();
    clearInterval(refreshTimer);
    clearInterval(liveCountTimer);
    refreshTimer = setInterval(() => {
      queueDraw();
      void refresh();
    }, refreshInterval);
    liveCountTimer = setInterval(() => void refreshLiveCount(), 30_000);
  } catch {
    summary.textContent = 'The globe is unavailable right now.';
    return;
  }
  if (displayedWeek) renderCounts();
  void refresh();
});
liveButton.addEventListener('click', () => void refreshLiveCount());
$('[aria-label="Close visitor globe"]').addEventListener('click', () => panel.close());
panel.addEventListener('close', () => {
  clearInterval(refreshTimer);
  clearInterval(liveCountTimer);
});
skip.addEventListener('click', () => finishIntro(true));
motion.addEventListener('change', () => {
  if (motion.matches) finishIntro(document.activeElement === skip);
  if (panel.open) queueDraw();
});
panel.addEventListener('close', () => {
  clearInterval(refreshTimer);
  finishIntro();
  cancelAnimationFrame(renderFrame);
  renderFrame = undefined;
  cancelAnimationFrame(travelFrame);
  pointers.clear();
  trigger.focus();
});
document.addEventListener('visibilitychange', () => {
  if (!panel.open || document.hidden) return;
  queueDraw();
  if (renderGlobe) void refresh();
});

function manualZoom(factor) {
  cancelAnimationFrame(travelFrame);
  zoom(factor);
}
zoomOut.addEventListener('click', () => manualZoom(1 / 1.22));
zoomIn.addEventListener('click', () => manualZoom(1.22));
$('[aria-label="Reset globe view"]').addEventListener('click', () => {
  clearSelection();
  moveTo(globeView);
});
canvas.addEventListener('wheel', event => {
  event.preventDefault();
  if (event.deltaY) manualZoom(event.deltaY < 0 ? 1.12 : 1 / 1.12);
}, {passive: false});
canvas.addEventListener('keydown', event => {
  const rotations = {ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.14], ArrowDown: [0, .14]};
  if (rotations[event.key]) {
    cancelAnimationFrame(travelFrame);
    rotate(...rotations[event.key]);
  } else if (event.key === '+' || event.key === '=') {
    manualZoom(1.22);
  } else if (event.key === '-') {
    manualZoom(1 / 1.22);
  } else {
    return;
  }
  event.preventDefault();
});

function pointerPosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height};
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || pointers.size >= 2) return;
  if (!pointers.size) dragged = false;
  cancelAnimationFrame(travelFrame);
  const {x, y} = pointerPosition(event);
  pointers.set(event.pointerId, {x, y, distance: 0});
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  const previous = pointers.get(event.pointerId);
  if (!previous) return;
  const {x, y} = pointerPosition(event);
  const dx = x - previous.x;
  const dy = y - previous.y;
  const distance = previous.distance + Math.hypot(dx, dy);
  pointers.set(event.pointerId, {x, y, distance});
  if (pointers.size === 2) {
    const [other] = [...pointers.values()].filter(point => point !== pointers.get(event.pointerId));
    const before = Math.hypot(previous.x - other.x, previous.y - other.y);
    if (before > 0) zoom(Math.hypot(x - other.x, y - other.y) / before);
    dragged = true;
  } else if (distance > 4) {
    dragged = true;
    rotate(dx / view.radius, dy / view.radius);
  }
});
canvas.addEventListener('pointerup', event => {
  if (!pointers.has(event.pointerId) || dragged || pointers.size !== 1) return;
  const {x, y} = pointerPosition(event);
  let nearest;
  let distance = Infinity;
  for (const marker of markers) {
    const gap = Math.hypot(marker.x - x, marker.y - y);
    if (gap < marker.radius + 7 && gap < distance) {
      nearest = marker;
      distance = gap;
    }
  }
  if (nearest) showCountry(nearest.country, nearest.count);
  else clearSelection();
});
canvas.addEventListener('lostpointercapture', event => pointers.delete(event.pointerId));
