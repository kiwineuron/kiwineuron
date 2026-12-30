export const radians = Math.PI / 180;
export const globeView = {longitude: 155 * radians, latitude: -24 * radians, radius: 132};
const TAU = 2 * Math.PI;
const minute = 60_000;
const day = 1440 * minute;
const clampUnit = value => Math.max(0, Math.min(1, value));
const orbits = [
  {node: 0.3, inclination: 0.94, height: 1.14, period: 25, phase: 2.4},
  {node: 2.2, inclination: 1.18, height: 1.23, period: 36, phase: 5.4}
];

// NOAA's fractional-year equations give the solar declination and equation of time.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function subsolarPoint(timestamp) {
  const year = new Date(timestamp).getUTCFullYear();
  const startOfYear = Date.UTC(year, 0, 1);
  const yearLength = (Date.UTC(year + 1, 0, 1) - startOfYear) / day;
  const gamma = TAU * ((timestamp - startOfYear) / day - .5) / yearLength;
  const cosGamma = Math.cos(gamma);
  const sinGamma = Math.sin(gamma);
  const cosDouble = Math.cos(2 * gamma);
  const sinDouble = Math.sin(2 * gamma);
  const equationOfTime = 229.18 * (.000075 + .001868 * cosGamma - .032077 * sinGamma
    - .014615 * cosDouble - .040849 * sinDouble);
  const latitude = .006918 - .399912 * cosGamma + .070257 * sinGamma
    - .006758 * cosDouble + .000907 * sinDouble - .002697 * Math.cos(3 * gamma)
    + .00148 * Math.sin(3 * gamma);
  const utcMinutes = ((timestamp % day) + day) % day / minute;
  const longitude = (720 - utcMinutes - equationOfTime) * radians / 4;
  return {longitude, latitude};
}

function smoothstep(low, high, value) {
  const t = clampUnit((value - low) / (high - low));
  return t * t * (3 - 2 * t);
}

export function satelliteOpacity(radius) {
  return 1 - smoothstep(1.02, 1.21, radius / globeView.radius);
}

function projectSun(timestamp, view) {
  const sun = subsolarPoint(Math.floor(timestamp / minute) * minute);
  return projectOnGlobe(sun.longitude, sun.latitude, view);
}

export function projectOnGlobe(longitude, latitude, view) {
  const delta = longitude - view.longitude;
  const cosLatitude = Math.cos(latitude);
  const sinLatitude = Math.sin(latitude);
  const cosCenter = Math.cos(view.latitude);
  const sinCenter = Math.sin(view.latitude);
  const depth = sinLatitude * sinCenter + cosLatitude * cosCenter * Math.cos(delta);
  return {
    x: cosLatitude * Math.sin(delta),
    y: sinCenter * cosLatitude * Math.cos(delta) - cosCenter * sinLatitude,
    depth
  };
}

export function createGlobeRenderer(land, cityLights, earthSurface, regionalSurface) {
  const map = document.createElement('canvas');
  const width = map.width = 1440;
  const textureHeight = width / 2;
  const mapContext = map.getContext('2d', {willReadFrequently: true});
  function readTexture(image, textureWidth, height) {
    if (!image) return null;
    map.width = textureWidth;
    map.height = height;
    mapContext.drawImage(image, 0, 0, textureWidth, height);
    return mapContext.getImageData(0, 0, textureWidth, height).data;
  }
  const surfacePixels = readTexture(earthSurface, width, textureHeight);
  const lightPixels = readTexture(cityLights, width, textureHeight);
  const tileWidth = regionalSurface?.naturalWidth ?? 0;
  const tileHeight = regionalSurface?.naturalHeight ?? 0;
  const tileScale = tileWidth / 64;
  const tile = readTexture(regionalSurface, tileWidth, tileHeight);
  const landHeight = 680;
  const landTop = (textureHeight - landHeight) / 2;
  let landPixels;
  if (!surfacePixels) {
    map.width = width;
    map.height = landHeight;
    mapContext.scale(2, 2);
    mapContext.fill(land, 'evenodd');
    landPixels = mapContext.getImageData(0, 0, width, landHeight).data;
  }

  function frame(frameWidth, height) {
    const canvas = document.createElement('canvas');
    canvas.width = frameWidth;
    canvas.height = height;
    const context = canvas.getContext('2d');
    return {canvas, context, pixels: context.createImageData(frameWidth, height)};
  }
  const size = matchMedia('(pointer: coarse)').matches ? 260 : 340;
  const globe = frame(size, size);
  let flyover;
  const sample = new Float32Array(3);
  const detailSample = new Float32Array(3);

  function sampleColor(source, stride, height, x, y, output) {
    const left = Math.floor(x);
    const top = Math.floor(y);
    const right = (left + 1) % stride;
    const bottom = Math.min(height - 1, top + 1);
    const row = top * stride;
    const nextRow = bottom * stride;
    const dx = x - left;
    const dy = y - top;
    for (let i = 0; i < 3; i++) {
      const near = source[(row + left) * 4 + i] * (1 - dx) + source[(row + right) * 4 + i] * dx;
      const far = source[(nextRow + left) * 4 + i] * (1 - dx) + source[(nextRow + right) * 4 + i] * dx;
      output[i] = near * (1 - dy) + far * dy;
    }
  }

  function renderFrame(target, view, timestamp, centerX, centerY, radius, zoomRadius = radius) {
    const {canvas, context, pixels} = target;
    const {data} = pixels;
    const sun = projectSun(timestamp, view);
    const sinCenter = Math.sin(view.latitude);
    const cosCenter = Math.cos(view.latitude);
    // Local daylight helps the clearing read, then gives way to the current Sun as the horizon comes into view.
    const ambient = .83 * smoothstep(235, 2200, zoomRadius);
    const regionalDetail = tile ? smoothstep(850, 2500, zoomRadius) : 0;
    const inverseRadius = 1 / radius;
    data.fill(0);
    for (let y = 0; y < canvas.height; y++) {
      const ny = (centerY - y - .5) * inverseRadius;
      const rowRadius = 1 - ny * ny;
      if (rowRadius <= 0) continue;
      const halfWidth = Math.sqrt(rowRadius) * radius;
      const first = Math.max(0, Math.ceil(centerX - halfWidth - .5));
      const last = Math.min(canvas.width - 1, Math.floor(centerX + halfWidth - .5));
      for (let x = first; x <= last; x++) {
        const nx = (x + .5 - centerX) * inverseRadius;
        const depth = Math.sqrt(Math.max(0, rowRadius - nx * nx));
        const lat = Math.asin(clampUnit((ny * cosCenter + depth * sinCenter + 1) / 2) * 2 - 1);
        const lon = view.longitude + Math.atan2(nx, depth * cosCenter - ny * sinCenter);
        const mapX = ((lon / radians + 180) * 4 % width + width) % width;
        const mapY = Math.min(textureHeight - 1, (90 - lat / radians) * 4);
        const texel = (Math.floor(mapY) * width + Math.floor(mapX)) * 4;
        const altitude = nx * sun.x - ny * sun.y + depth * sun.depth;
        const daylight = smoothstep(-.12, .10, altitude);
        const light = Math.max(ambient, daylight * (.69 + .35 * Math.max(0, altitude)));
        const haze = .4 * (1 - depth) ** 3 * (.24 + .76 * daylight);
        const glow = lightPixels && altitude < -.04
          ? Math.sqrt(clampUnit((lightPixels[texel] - 8) / 247))
            * (1 - smoothstep(-.21, -.04, altitude)) * (.5 + .5 * depth) * (1 - ambient)
          : 0;
        const at = (y * canvas.width + x) * 4;
        if (surfacePixels) {
          sampleColor(surfacePixels, width, textureHeight, mapX, mapY, sample);
          if (regionalDetail) {
            // NASA regional crop spans 164°E–180°E and 30°S–49°S.
            const tileX = (mapX - 1376) * tileScale;
            const tileY = (mapY - 480) * tileScale;
            const edge = Math.min(tileX, tileWidth - 1 - tileX, tileY, tileHeight - 1 - tileY);
            if (edge > 0) {
              sampleColor(tile, tileWidth, tileHeight, tileX, tileY, detailSample);
              const weight = regionalDetail * smoothstep(0, tileScale * 4, edge);
              for (let channel = 0; channel < 3; channel++) {
                sample[channel] += (detailSample[channel] - sample[channel]) * weight;
              }
            }
          }
          data[at] = 5 + (.08 + .91 * light) * sample[0] + 8 * light + 69 * haze + 238 * glow;
          data[at + 1] = 10 + (.08 + .92 * light) * sample[1] + 13 * light + 107 * haze + 182 * glow;
          data[at + 2] = 22 + (.09 + .91 * light) * sample[2] + 20 * light + 119 * haze + 102 * glow;
        } else {
          const landY = Math.floor(mapY) - landTop;
          const coverage = landY >= 0 && landY < landHeight
            ? landPixels[(landY * width + Math.floor(mapX)) * 4 + 3] / 255 : 0;
          data[at] = 7 + 10 * coverage + (36 + 97 * coverage) * light + 69 * haze + 238 * glow;
          data[at + 1] = 17 + 15 * coverage + (98 + 39 * coverage) * light + 107 * haze + 182 * glow;
          data[at + 2] = 32 + 13 * coverage + (93 - 42 * coverage) * light + 119 * haze + 102 * glow;
        }
        data[at + 3] = clampUnit(depth * depth * radius) * 255;
      }
    }
    context.putImageData(pixels, 0, 0);
    return canvas;
  }

  let previousLongitude;
  let previousLatitude;
  let previousMinute;
  function renderGlobe(view, timestamp = Date.now()) {
    const {longitude, latitude} = view;
    const currentMinute = Math.floor(timestamp / minute);
    if (longitude === previousLongitude && latitude === previousLatitude && currentMinute === previousMinute) return globe.canvas;
    previousLongitude = longitude;
    previousLatitude = latitude;
    previousMinute = currentMinute;
    return renderFrame(globe, view, timestamp, size / 2, size / 2, size / 2);
  }
  renderGlobe.flyover = (view, {timestamp, x, y, width: viewportWidth, height, radius}) => {
    const factor = .60;
    flyover ??= frame(Math.round(viewportWidth * factor), Math.round(height * factor));
    return renderFrame(flyover, view, timestamp, x * factor, y * factor, radius * factor, radius);
  };
  return renderGlobe;
}

let starSeed = 714;
function starRandom() {
  starSeed = (Math.imul(starSeed, 1664525) + 1013904223) >>> 0;
  return starSeed / 4294967296;
}
const stars = Array.from({length: 560}, (_, index) => {
  const longitude = starRandom() * TAU;
  const z = starRandom() * 2 - 1;
  const ring = Math.sqrt(1 - z * z);
  return {
    x: ring * Math.cos(longitude),
    y: ring * Math.sin(longitude),
    z,
    size: index % 29 === 0 ? 2.45 : .55 + starRandom() ** 2 * 1.25,
    light: .23 + starRandom() * .61
  };
});

function drawBackdrop(context, x, y, radius, view) {
  const {width, height} = context.canvas;
  context.fillStyle = '#0a1723';
  context.fillRect(0, 0, width, height);
  const halo = context.createRadialGradient(x, y, radius * .62, x, y, radius + 85);
  halo.addColorStop(0, '#67988f55');
  halo.addColorStop(1, '#182d3e00');
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);
  const sinLon = Math.sin(view.longitude);
  const cosLon = Math.cos(view.longitude);
  const sinLat = Math.sin(view.latitude);
  const cosLat = Math.cos(view.latitude);
  const starVisibility = 1 - smoothstep(globeView.radius * 1.18, globeView.radius * 2.2, radius);
  context.save();
  if (starVisibility > 0) for (const star of stars) {
    const radial = star.x * cosLon + star.y * sinLon;
    const depth = radial * cosLat + star.z * sinLat;
    if (depth <= 0) continue;
    const starX = width / 2 + (star.y * cosLon - star.x * sinLon) * width * .63 / depth;
    const starY = height / 2 + (radial * sinLat - star.z * cosLat) * height * .98 / depth;
    if (starX < -4 || starX > width + 4 || starY < -4 || starY > height + 4) continue;
    context.globalAlpha = star.light * starVisibility;
    context.fillStyle = star.size > 2 ? '#fff5db' : '#d1e4fc';
    context.beginPath();
    context.arc(starX, starY, star.size * .56, 0, TAU);
    context.fill();
  }
  context.restore();
}

function drawSun(context, x, y, sunlight) {
  const length = Math.hypot(sunlight.x, sunlight.y);
  if (length < .08) return;
  const dx = sunlight.x / length;
  const dy = sunlight.y / length;
  const edge = Math.min((x - 54) / Math.abs(dx), (y - 33) / Math.abs(dy));
  const sunX = x + dx * edge;
  const sunY = y + dy * edge;
  const glow = context.createRadialGradient(sunX, sunY, 2, sunX, sunY, 63);
  glow.addColorStop(0, '#ffe69fff');
  glow.addColorStop(.13, '#ffc56cb3');
  glow.addColorStop(.37, '#eaa46d43');
  glow.addColorStop(1, '#df936200');
  context.save();
  context.globalAlpha = smoothstep(.08, .34, length);
  context.fillStyle = glow;
  context.fillRect(sunX - 63, sunY - 63, 126, 126);
  context.fillStyle = '#fff0c6';
  context.beginPath();
  context.arc(sunX, sunY, 10.5, 0, TAU);
  context.fill();
  context.restore();
}

function orbitPoint(orbit, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: orbit.u.x * cos + orbit.v.x * sin,
    y: orbit.u.y * cos + orbit.v.y * sin,
    depth: orbit.u.depth * cos + orbit.v.depth * sin
  };
}

function drawSatellite(context, x, y, bearing) {
  context.save();
  context.translate(x, y);
  context.rotate(bearing);
  context.strokeStyle = '#ccd8e5';
  context.lineWidth = .65;
  context.fillStyle = '#7295b8';
  for (const wing of [-10.5, 3.5]) {
    context.fillRect(wing, -2.1, 7, 4.2);
    context.strokeRect(wing, -2.1, 7, 4.2);
  }
  context.fillStyle = '#e6e7dd';
  context.fillRect(-3.4, -3, 6.8, 6);
  context.fillStyle = '#adbed0';
  context.fillRect(-2.6, -.7, 5.2, 2.4);
  context.restore();
}

function drawOrbits(context, x, y, orbitViews, opacity, front) {
  context.save();
  context.lineWidth = front ? 1 : .8;
  context.setLineDash([3, 4]);
  context.strokeStyle = '#a6bddd';
  for (const orbit of orbitViews) {
    let from = orbitPoint(orbit, 0);
    let tracing = false;
    context.globalAlpha = opacity * (front ? .29 : .23);
    context.beginPath();
    for (let step = 1; step <= 72; step++) {
      const to = orbitPoint(orbit, TAU * step / 72);
      if ((from.depth + to.depth >= 0) === front) {
        if (!tracing) context.moveTo(x + from.x * orbit.radius, y + from.y * orbit.radius);
        context.lineTo(x + to.x * orbit.radius, y + to.y * orbit.radius);
        tracing = true;
      } else {
        tracing = false;
      }
      from = to;
    }
    context.stroke();
  }
  context.setLineDash([]);
  for (const orbit of orbitViews) {
    const point = orbitPoint(orbit, orbit.angle);
    if ((point.depth >= 0) !== front) continue;
    const tangent = orbitPoint(orbit, orbit.angle + Math.PI / 2);
    context.globalAlpha = opacity * .88;
    drawSatellite(context, x + point.x * orbit.radius, y + point.y * orbit.radius, Math.atan2(tangent.y, tangent.x));
  }
  context.restore();
}

export function drawGlobeScene(context, texture, x, y, radius, scene) {
  drawBackdrop(context, x, y, radius, scene?.view ?? globeView);
  if (scene) drawSun(context, context.canvas.width / 2, context.canvas.height / 2, projectSun(scene.timestamp, scene.view));
  const opacity = scene ? satelliteOpacity(radius) : 0;
  const orbitViews = opacity ? orbits.map(orbit => ({
    u: projectOnGlobe(orbit.node, 0, scene.view),
    v: projectOnGlobe(orbit.node + Math.PI / 2, orbit.inclination, scene.view),
    radius: radius * orbit.height,
    angle: orbit.phase + scene.orbitalSeconds / orbit.period * TAU
  })) : [];
  if (opacity) drawOrbits(context, x, y, orbitViews, opacity, false);
  if (scene?.framed) {
    context.drawImage(texture, 0, 0, context.canvas.width, context.canvas.height);
  } else {
    context.drawImage(texture, x - radius, y - radius, radius * 2, radius * 2);
  }
  if (radius < context.canvas.width * 2) {
    context.strokeStyle = '#a2dac9a0';
    context.lineWidth = 1.15;
    context.beginPath();
    context.arc(x, y, radius, 0, TAU);
    context.stroke();
  }
  if (opacity) drawOrbits(context, x, y, orbitViews, opacity, true);
}
