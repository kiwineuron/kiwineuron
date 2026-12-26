const endpoint = document.querySelector('meta[name="visitor-map-api"]')?.content
  || new URL('./api/visitors', location.href);
const storageKey = 'kiwineuron-map-check-in';
const format = new Intl.NumberFormat('en');

const trigger = document.createElement('button');
trigger.className = 'visitor-map-trigger';
trigger.type = 'button';
trigger.setAttribute('aria-haspopup', 'dialog');
trigger.innerHTML = '<span aria-hidden="true">◎</span> Learner map';
const panel = document.createElement('dialog');
panel.className = 'visitor-map';
panel.setAttribute('aria-labelledby', 'visitor-map-heading');
panel.innerHTML = `
  <div class="visitor-map-title">
    <h2 id="visitor-map-heading">Learners around the world</h2>
    <button type="button" class="visitor-map-tool" aria-label="Close learner map">×</button>
  </div>
  <p class="visitor-map-summary" role="status">Loading check-ins…</p>
  <div class="visitor-map-frame">
    <canvas class="visitor-map-canvas" width="720" height="340" tabindex="0"
      aria-label="World map. Use arrow keys to pan, plus or minus to zoom, or use the country list."></canvas>
    <div class="visitor-map-tools" role="group" aria-label="Map controls">
      <button type="button" class="visitor-map-tool" aria-label="Zoom out">−</button>
      <button type="button" class="visitor-map-tool" aria-label="Zoom in">+</button>
      <button type="button" class="visitor-map-tool" aria-label="Reset map view">↺</button>
    </div>
    <div class="visitor-map-intro" hidden>
      <div class="visitor-map-landscape" aria-hidden="true">
        <div class="visitor-map-ground"></div>
        <div class="visitor-map-kiwi"></div>
        <div class="visitor-map-bush"></div>
      </div>
      <button class="visitor-map-skip" type="button">Skip animation</button>
    </div>
  </div>
  <p class="visitor-map-selection" role="status" hidden></p>
  <a class="visitor-map-credits" href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Map data from Natural Earth</a>
  <details class="visitor-map-countries" hidden>
    <summary>Check-ins by country or territory</summary>
    <ul></ul>
  </details>
  <form class="visitor-map-form" hidden>
    <label for="visitor-country">Add an anonymous check-in</label>
    <div>
      <select id="visitor-country" required><option value="">Choose your country or territory</option></select>
      <button type="submit">Check in</button>
    </div>
    <p id="visitor-map-help">Your country or territory will be included in the public count.</p>
    <p role="status"></p>
  </form>
`;
document.body.append(trigger, panel);

const $ = selector => panel.querySelector(selector);
const summary = $('.visitor-map-summary');
const selection = $('.visitor-map-selection');
const canvas = $('canvas');
const context = canvas.getContext('2d');
const countryList = $('.visitor-map-countries');
const form = $('form');
const message = $('form [role="status"]');
const countrySelect = $('select');
const checkIn = $('button[type="submit"]');
const zoomOut = $('[aria-label="Zoom out"]');
const zoomIn = $('[aria-label="Zoom in"]');
const intro = $('.visitor-map-intro');
const skip = $('.visitor-map-skip');
const controls = $('.visitor-map-tools');
const places = new Map();
let scale = 1;
let offsetX = 0;
let offsetY = 0;
let mapPromise;
let land;
let counts = [];
let drag;
let introShown = false;
let introFrame;

// Reuse the homepage mascot in the map opening.
$('.visitor-map-kiwi').innerHTML = kiwi;

function showCountry(country, count) {
  selection.hidden = false;
  selection.textContent = `${places.get(country).name} · ${format.format(count)} ${count === 1 ? 'check-in' : 'check-ins'}`;
}

function draw() {
  const w = canvas.width;
  const h = canvas.height;
  offsetX = Math.max(w * (1 - scale), Math.min(0, offsetX));
  offsetY = Math.max(h * (1 - scale), Math.min(0, offsetY));
  context.clearRect(0, 0, w, h);
  if (land) {
    context.save();
    context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    context.fillStyle = '#b3cbb0';
    context.fill(land, 'evenodd');
    context.strokeStyle = '#eff3e9';
    context.lineWidth = .7 / scale;
    context.stroke(land);
    context.restore();
  }
  for (const {country, count} of counts) {
    const place = places.get(country);
    context.beginPath();
    context.arc(place.x * scale + offsetX, place.y * scale + offsetY,
      Math.min(12, 4 + Math.log2(count + 1)), 0, 2 * Math.PI);
    context.fillStyle = '#174c36';
    context.strokeStyle = '#fff';
    context.lineWidth = 1.5;
    context.fill();
    context.stroke();
  }
  zoomIn.disabled = scale >= 8;
  zoomOut.disabled = scale <= 1;
}

function zoom(factor, x = canvas.width / 2, y = canvas.height / 2) {
  const next = Math.max(1, Math.min(8, scale * factor));
  offsetX = x - (x - offsetX) * next / scale;
  offsetY = y - (y - offsetY) * next / scale;
  scale = next;
  draw();
}

function finishIntro(focusMap = false) {
  if (intro.hidden) return;
  cancelAnimationFrame(introFrame);
  intro.hidden = true;
  controls.inert = false;
  canvas.inert = false;
  zoom(1 / scale);
  if (focusMap) canvas.focus();
}

function playIntro() {
  if (introShown || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  introShown = true;
  intro.hidden = false;
  controls.inert = true;
  canvas.inert = true;
  const start = performance.now();
  const newZealand = places.get('NZ');
  function animate(now) {
    const progress = Math.min(1, Math.max(0, (now - start - 1150) / 2050));
    const eased = progress * progress * (3 - 2 * progress);
    scale = 1 + 5 * (1 - eased);
    offsetX = -newZealand.x * (scale - 1);
    offsetY = -newZealand.y * (scale - 1);
    draw();
    if (progress < 1) introFrame = requestAnimationFrame(animate);
    else finishIntro(document.activeElement === skip);
  }
  introFrame = requestAnimationFrame(animate);
}

function renderCounts() {
  const list = $('ul');
  list.replaceChildren();
  for (const {country, count} of counts) {
    const {name, x, y} = places.get(country);
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${name} · ${format.format(count)}`;
    button.addEventListener('click', () => {
      scale = 4;
      offsetX = canvas.width / 2 - x * scale;
      offsetY = canvas.height / 2 - y * scale;
      draw();
      showCountry(country, count);
      canvas.focus();
    });
    item.append(button);
    list.append(item);
  }
  countryList.hidden = counts.length === 0;
  const total = counts.reduce((sum, {count}) => sum + count, 0);
  summary.textContent = counts.length === 0
    ? 'No check-ins yet. Add yours to start the map.'
    : `${format.format(total)} ${total === 1 ? 'check-in' : 'check-ins'} from ${counts.length} ${counts.length === 1 ? 'country or territory' : 'countries and territories'}`;
  draw();
}

async function getMap() {
  const response = await fetch(new URL('./world-map.json', import.meta.url));
  if (!response.ok) throw new Error('Could not load the world map');
  const map = await response.json();
  land = new Path2D(map.path);
  for (const [code, name, x, y] of map.places) {
    places.set(code, {name, x, y});
    countrySelect.add(new Option(name, code));
  }
}

async function refresh() {
  const response = await fetch(endpoint, {cache: 'no-store'});
  if (!response.ok) throw new Error('Could not load check-ins');
  const data = await response.json();
  counts = data.filter(row => places.has(row.country) && Number.isSafeInteger(row.count) && row.count > 0);
  form.hidden = false;
  try {
    if (localStorage.getItem(storageKey + '-complete')) {
      checkIn.disabled = true;
      countrySelect.disabled = true;
      message.textContent = 'You’ve checked in from this browser.';
    }
  } catch {}
  renderCounts();
}

trigger.addEventListener('click', async () => {
  panel.showModal();
  try {
    summary.textContent = 'Loading check-ins…';
    mapPromise ??= getMap().catch(error => { mapPromise = undefined; throw error; });
    await mapPromise;
    if (!panel.open) return;
    draw();
    playIntro();
    await refresh();
  } catch {
    summary.textContent = 'Check-ins are unavailable right now.';
  }
});
$('[aria-label="Close learner map"]').addEventListener('click', () => panel.close());
skip.addEventListener('click', () => finishIntro(true));
panel.addEventListener('close', () => {
  finishIntro();
  trigger.focus();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  checkIn.disabled = true;
  message.textContent = 'Adding your check-in…';
  try {
    let id = localStorage.getItem(storageKey);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(storageKey, id);
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({id, country: countrySelect.value})
    });
    if (!response.ok) throw new Error('Could not add check-in');
    localStorage.setItem(storageKey + '-complete', '1');
    countrySelect.disabled = true;
    message.textContent = 'You’re on the map.';
    try {
      await refresh();
      message.textContent = 'You’re on the map.';
    } catch {
      summary.textContent = 'Your check-in is saved. Reopen the map to refresh the counts.';
    }
  } catch {
    message.textContent = 'Couldn’t add your check-in. Please try again.';
    checkIn.disabled = false;
  }
});

zoomOut.addEventListener('click', () => zoom(1 / 1.5));
zoomIn.addEventListener('click', () => zoom(1.5));
$('[aria-label="Reset map view"]').addEventListener('click', () => zoom(1 / scale));
canvas.addEventListener('wheel', event => {
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  zoom(event.deltaY < 0 ? 1.2 : 1 / 1.2,
    (event.clientX - rect.left) * canvas.width / rect.width,
    (event.clientY - rect.top) * canvas.height / rect.height);
}, {passive: false});
canvas.addEventListener('keydown', event => {
  const pans = {ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40]};
  if (pans[event.key]) {
    offsetX += pans[event.key][0];
    offsetY += pans[event.key][1];
    draw();
  } else if (event.key === '+' || event.key === '=') {
    zoom(1.5);
  } else if (event.key === '-') {
    zoom(1 / 1.5);
  } else {
    return;
  }
  event.preventDefault();
});
canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = {x: event.clientX, y: event.clientY, distance: 0};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!drag || !event.isPrimary) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  offsetX += dx * canvas.width / canvas.clientWidth;
  offsetY += dy * canvas.height / canvas.clientHeight;
  drag = {x: event.clientX, y: event.clientY, distance: drag.distance + Math.hypot(dx, dy)};
  draw();
});
canvas.addEventListener('pointerup', event => {
  if (!drag || drag.distance > 5 || !event.isPrimary) return;
  const bounds = canvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
  const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
  let nearest;
  let distance = 16;
  for (const row of counts) {
    const point = places.get(row.country);
    const gap = Math.hypot(point.x * scale + offsetX - x, point.y * scale + offsetY - y);
    if (gap < distance) {
      nearest = row;
      distance = gap;
    }
  }
  if (nearest) showCountry(nearest.country, nearest.count);
  else selection.hidden = true;
});
canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
