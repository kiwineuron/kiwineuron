import {createKiwiIntro, kiwiIntroDuration} from './kiwi-intro.js?v=flight-1';
import {createGlobeRenderer, drawGlobeScene, globeView, projectOnGlobe, radians, satelliteOpacity} from './learner-globe.js?v=regional-zoom-2';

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
// On this 720 px canvas, this scale covers about 10,000 km across.
const maxZoom = 3.475;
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
      <div class="visitor-map-live-wrap">
        <button type="button" class="visitor-map-live" aria-label="Refresh live visitor count and show where visitors are connecting from" aria-describedby="visitor-map-live-details" aria-expanded="false">👥 Live now</button>
        <div class="visitor-map-live-details" id="visitor-map-live-details" role="tooltip" aria-live="polite">
          <strong>Live visitors by location</strong>
          <span class="visitor-map-live-locations">Loading locations…</span>
        </div>
      </div>
      <button type="button" class="visitor-map-tool" aria-label="Close visitor globe">×</button>
    </div>
  </div>
  <p class="visitor-map-live-status" role="status" aria-live="polite"></p>
  <p class="visitor-map-summary" role="status">Loading visitor globe…</p>
  <div class="visitor-map-frame">
    <canvas class="visitor-map-canvas" width="720" height="340" tabindex="0"
      aria-label="Interactive globe showing weekly visits by country and first-level region. Drag or use arrow keys to spin, and use plus or minus to zoom down to about 200 kilometres across. Select a glowing marker or use the region list."></canvas>
    <div class="visitor-map-tools" role="group" aria-label="Globe controls">
      <button type="button" class="visitor-map-tool" aria-label="Zoom out">−</button>
      <button type="button" class="visitor-map-tool" aria-label="Zoom in">+</button>
      <button type="button" class="visitor-map-tool" aria-label="Reset globe view">↺</button>
      <span class="visitor-map-zoom-label" aria-live="polite">World view</span>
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
    <summary>Weekly visits by state, province, region, or country</summary>
    <ul></ul>
  </details>
  <p class="visitor-map-caption">Each page load adds one visit. Markers group visits by country and, when available, first-level state, province, or region. Live locations are approximate and no precise location is stored.</p>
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
const liveLocations = $('.visitor-map-live-locations');
const liveLocationNames = new Intl.DisplayNames(['en'], {type: 'region'});
const controls = $('.visitor-map-tools');
const zoomLabel = $('.visitor-map-zoom-label');
const places = new Map();
const regionPoints = new Map();
const view = {...globeView};
const pointers = new Map();
const pulses = new Map();
const pulseDuration = 1600;
const refreshInterval = 30_000;
let globePromise;
let renderGlobe;
let counts = [];
let countryRows = [];
let regionRows = [];
let markers = [];
let introShown = false;
let introFrame;
let renderFrame;
let travelFrame;
let refreshTimer;
let pendingRefresh;
let displayedWeek;
let selectedKey;
let dragged = false;
let liveCountTimer;

async function refreshLiveCount() {
  liveButton.disabled = true;
  liveButton.textContent = '👥 Checking…';
  try {
    const response = await fetch(liveEndpoint, {cache: 'no-store', credentials: 'omit'});
    if (!response.ok) throw new Error('Could not load live count');
    const {count, locations = []} = await response.json();
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid live count');
    liveButton.textContent = `👥 ${format.format(count)} live now`;
    liveStatus.textContent = `Counts visitors with this page open and active in the last 90 seconds. Locations are approximate.`;
    liveLocations.replaceChildren();
    if (!Array.isArray(locations) || locations.length === 0) {
      liveLocations.textContent = 'No location details are available right now.';
    } else {
      const list = document.createElement('ul');
      for (const place of locations) {
        if (typeof place?.country !== 'string' || !/^[A-Z]{2}$/.test(place.country) || !Number.isSafeInteger(place.count) || place.count < 1) continue;
        const item = document.createElement('li');
        const country = liveLocationNames.of(place.country) || place.country;
        const location = typeof place.regionName === 'string' && place.regionName
          ? `${place.regionName}, ${country}` : country;
        item.textContent = `${location} · ${format.format(place.count)} ${place.count === 1 ? 'visitor' : 'visitors'}`;
        list.append(item);
      }
      liveLocations.append(list);
      if (!list.childElementCount) liveLocations.textContent = 'No location details are available right now.';
    }
  } catch {
    liveButton.textContent = '👥 Live now';
    liveStatus.textContent = 'Live visitor count is unavailable right now.';
    liveLocations.textContent = 'Live locations are unavailable right now.';
  } finally {
    liveButton.disabled = false;
  }
}

function visitCount(count) {
  return `${format.format(count)} ${count === 1 ? 'visit' : 'visits'} this week`;
}

function showPlace(place, count) {
  selectedKey = place.key;
  selection.hidden = false;
  selection.textContent = `${place.name} · ${visitCount(count)}`;
}

function draw() {
  if (!renderGlobe || !panel.open) return;
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const now = performance.now();
  const timestamp = Date.now();
  const localView = view.radius > globeView.radius * 3.2;
  const texture = localView
    ? renderGlobe.flyover(view, {timestamp, x: centerX, y: centerY, width: canvas.width, height: canvas.height, radius: view.radius})
    : renderGlobe(view, timestamp);
  drawGlobeScene(context, texture, centerX, centerY, view.radius, {
    view, timestamp, orbitalSeconds: motion.matches ? 0 : now / 1000, framed: localView
  });
  markers = [];
  for (const [key, time] of pulses) {
    if (now - time >= pulseDuration) pulses.delete(key);
  }
  for (const place of counts) {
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
    const pulse = pulses.get(place.key);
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
    markers.push({...place, x, y, radius});
  }
  if (!motion.matches && !document.hidden && intro.hidden && (pulses.size || satelliteOpacity(view.radius))) queueDraw();
  context.globalAlpha = 1;
  zoomIn.disabled = view.radius >= globeView.radius * maxZoom;
  zoomOut.disabled = view.radius <= globeView.radius;
  const widthKm = Math.round(canvas.width * 6371 / view.radius);
  zoomLabel.textContent = widthKm <= 220 ? `About ${format.format(widthKm)} km across` : `${format.format(widthKm)} km across`;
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
  const targetRadius = clamp(target.radius ?? initial.radius, globeView.radius, globeView.radius * maxZoom);
  const delta = normalizeLongitude(target.longitude - initial.longitude);
  function animate(now) {
    const progress = motion.matches ? 1 : clamp((now - start) / 340, 0, 1);
    const t = progress * progress * (3 - 2 * progress);
    view.longitude = normalizeLongitude(initial.longitude + delta * t);
    view.latitude = initial.latitude + (target.latitude - initial.latitude) * t;
    view.radius = initial.radius + (targetRadius - initial.radius) * t;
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
  const [response, regionResponse, lights, surface, regional] = await Promise.all([
    fetch(new URL('./world-map.json', import.meta.url)),
    fetch(new URL('./region-points.json?v=regional-1', import.meta.url)),
    loadTexture('./city-lights.jpg'),
    loadTexture('./earth-surface.jpg'),
    motion.matches ? null : loadTexture('./new-zealand-surface.jpg')
  ]);
  if (!response.ok || !regionResponse.ok) throw new Error('Could not load the globe');
  const map = await response.json();
  const regionMap = await regionResponse.json();
  renderGlobe = createGlobeRenderer(new Path2D(map.path), lights, surface, regional);
  for (const [code, name, x, y] of map.places) {
    places.set(code, {name, longitude: (x / 2 - 180) * radians, latitude: (85 - y / 2) * radians});
  }
  for (const [code, place] of Object.entries(regionMap)) {
    regionPoints.set(code, {...place, longitude: place.longitude * radians, latitude: place.latitude * radians});
  }
}

function buildMarkers(countryRows, regionRows) {
  const regionVisitsByCountry = new Map();
  for (const row of regionRows) {
    if (!Number.isSafeInteger(row.count) || row.count <= 0 || typeof row.regionCode !== 'string') continue;
    const countryPlace = places.get(row.country);
    if (!countryPlace) continue;
    const code = `${row.country}-${row.regionCode.toUpperCase()}`;
    const point = regionPoints.get(code);
    if (!point) continue;
    if (!regionVisitsByCountry.has(row.country)) regionVisitsByCountry.set(row.country, []);
    regionVisitsByCountry.get(row.country).push({
      key: code,
      country: row.country,
      countryName: countryPlace.name,
      name: `${row.regionName || point.name}, ${countryPlace.name}`,
      longitude: point.longitude,
      latitude: point.latitude,
      count: row.count,
      isRegion: true
    });
  }
  const markers = [];
  for (const row of countryRows) {
    const countryPlace = places.get(row.country);
    if (!countryPlace || !Number.isSafeInteger(row.count) || row.count <= 0) continue;
    const mappedRegions = regionVisitsByCountry.get(row.country) || [];
    markers.push(...mappedRegions);
    const mappedCount = mappedRegions.reduce((sum, region) => sum + region.count, 0);
    const unmappedCount = Math.max(0, row.count - mappedCount);
    if (unmappedCount) markers.push({
      key: row.country,
      country: row.country,
      countryName: countryPlace.name,
      name: countryPlace.name,
      longitude: countryPlace.longitude,
      latitude: countryPlace.latitude,
      count: unmappedCount,
      isRegion: false
    });
  }
  return markers.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function renderCounts(countryRows, regionRows) {
  counts = buildMarkers(countryRows, regionRows);
  const list = $('ul');
  list.replaceChildren();
  for (const place of counts) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${place.name} · ${visitCount(place.count)}`;
    button.addEventListener('click', () => {
      finishIntro();
      moveTo({...place, radius: globeView.radius * (place.isRegion ? 14 : 1.32)});
      showPlace(place, place.count);
      canvas.focus();
    });
    item.append(button);
    list.append(item);
  }
  countryList.hidden = counts.length === 0;
  const total = countryRows.reduce((sum, row) => sum + row.count, 0);
  const representedCountries = countryRows.filter(row => row.count > 0).length;
  const representedRegions = counts.filter(place => place.isRegion).length;
  summary.textContent = representedCountries
    ? `${visitCount(total)} from ${representedCountries} ${representedCountries === 1 ? 'country or territory' : 'countries and territories'} · ${representedRegions} ${representedRegions === 1 ? 'region' : 'regions'} mapped`
    : 'No visits recorded this week yet.';
  if (selectedKey) {
    const selected = counts.find(place => place.key === selectedKey);
    if (selected) showPlace(selected, selected.count);
    else clearSelection();
  }
  queueDraw();
}

function clearSelection() {
  selectedKey = undefined;
  selection.hidden = true;
  selection.textContent = '';
}

function refresh() {
  pendingRefresh ??= (async () => {
    await visitRecorded;
    const response = await fetch(endpoint, {cache: 'no-store', credentials: 'omit'});
    if (!response.ok) throw new Error('Could not load weekly visits');
    const data = await response.json();
    const {weekOf} = data;
    const nextCountryRows = Array.isArray(data.countries) ? data.countries : [];
    const nextRegionRows = Array.isArray(data.regions) ? data.regions : [];
    const nextCounts = buildMarkers(nextCountryRows, nextRegionRows);
    if (displayedWeek === weekOf && !motion.matches) {
      const previous = new Map(counts.map(({key, count}) => [key, count]));
      for (const {key, count} of nextCounts) {
        if (count > (previous.get(key) || 0)) pulses.set(key, performance.now());
      }
    } else {
      pulses.clear();
    }
    displayedWeek = weekOf;
    counts = nextCounts;
    countryRows = nextCountryRows;
    regionRows = nextRegionRows;
    if (panel.open) renderCounts(countryRows, regionRows);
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
  if (displayedWeek) renderCounts(countryRows, regionRows);
  void refresh();
});
liveButton.addEventListener('click', () => void refreshLiveCount());
liveButton.addEventListener('pointerenter', () => { liveButton.setAttribute('aria-expanded', 'true'); });
liveButton.addEventListener('pointerleave', () => { liveButton.setAttribute('aria-expanded', 'false'); });
liveButton.addEventListener('focus', () => { liveButton.setAttribute('aria-expanded', 'true'); });
liveButton.addEventListener('blur', () => { liveButton.setAttribute('aria-expanded', 'false'); });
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
  if (nearest) showPlace(nearest, nearest.count);
  else clearSelection();
});
canvas.addEventListener('lostpointercapture', event => pointers.delete(event.pointerId));
