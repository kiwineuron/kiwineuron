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

export function createGlobeRenderer(land, cityLights, earthSurface) {
  const map = document.createElement('canvas');
  map.width = 1440;
  const landHeight = 680;
  const textureHeight = map.width / 2;
  const landTop = (textureHeight - landHeight) / 2;
  const mapContext = map.getContext('2d', {willReadFrequently: true});

  function readTexture(image) {
    if (!image) return null;
    map.height = textureHeight;
    mapContext.drawImage(image, 0, 0, map.width, textureHeight);
    return mapContext.getImageData(0, 0, map.width, textureHeight).data;
  }

  const surfacePixels = readTexture(earthSurface);
  const lightPixels = readTexture(cityLights);
  let landPixels;
  if (!surfacePixels) {
    map.height = landHeight;
    mapContext.scale(2, 2);
    mapContext.fill(land, 'evenodd');
    landPixels = mapContext.getImageData(0, 0, map.width, landHeight).data;
  }
  const size = matchMedia('(pointer: coarse)').matches ? 260 : 340;
  const globe = document.createElement('canvas');
  globe.width = globe.height = size;
  const globeContext = globe.getContext('2d');
  const pixels = globeContext.createImageData(size, size);
  const unitX = new Float32Array(size);
  const unitY = new Float32Array(size);
  const surface = new Float32Array(size * size);
  const atmosphere = new Float32Array(size * size);
  for (let x = 0; x < size; x++) unitX[x] = (x + .5) * 2 / size - 1;
  for (let y = 0; y < size; y++) unitY[y] = 1 - (y + .5) * 2 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = y * size + x;
      const projectedRadius = Math.hypot(unitX[x], unitY[y]);
      if (projectedRadius >= 1) continue;
      const depth = Math.sqrt(1 - projectedRadius * projectedRadius);
      surface[index] = depth;
      atmosphere[index] = .4 * (1 - depth) ** 3;
      pixels.data[index * 4 + 3] = Math.min(255, (1 - projectedRadius) * size * 125);
    }
  }

  let previousLongitude;
  let previousLatitude;
  let previousMinute;
  return ({longitude, latitude}, timestamp = Date.now()) => {
    const currentMinute = Math.floor(timestamp / minute);
    if (longitude === previousLongitude && latitude === previousLatitude && currentMinute === previousMinute) return globe;
    previousLongitude = longitude;
    previousLatitude = latitude;
    previousMinute = currentMinute;
    const sunInView = projectSun(timestamp, {longitude, latitude});
    const sinCenter = Math.sin(latitude);
    const cosCenter = Math.cos(latitude);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = y * size + x;
        const depth = surface[index];
        if (!depth) continue;
        const ny = unitY[y];
        const lat = Math.asin(Math.max(-1, Math.min(1, ny * cosCenter + depth * sinCenter)));
        const lon = longitude + Math.atan2(unitX[x], depth * cosCenter - ny * sinCenter);
        const mapX = (Math.floor((lon / radians + 180) * 4) % map.width + map.width) % map.width;
        const mapY = Math.min(textureHeight - 1, Math.floor((90 - lat / radians) * 4));
        const texel = (mapY * map.width + mapX) * 4;
        const altitude = unitX[x] * sunInView.x - ny * sunInView.y + depth * sunInView.depth;
        const daylight = smoothstep(-.12, .10, altitude);
        const light = daylight * (.69 + .35 * Math.max(0, altitude));
        const haze = atmosphere[index] * (.24 + .76 * daylight);
        const glow = lightPixels && altitude < -.04
          ? Math.sqrt(clampUnit((lightPixels[texel] - 8) / 247))
            * (1 - smoothstep(-.21, -.04, altitude)) * (.5 + .5 * depth)
          : 0;
        const at = index * 4;
        if (surfacePixels) {
          // A little reflected light leaves coastlines visible under the night lights.
          const red = surfacePixels[texel];
          const green = surfacePixels[texel + 1];
          const blue = surfacePixels[texel + 2];
          pixels.data[at] = 5 + (.08 + .91 * light) * red + 8 * light + 69 * haze + 238 * glow;
          pixels.data[at + 1] = 10 + (.08 + .92 * light) * green + 13 * light + 107 * haze + 182 * glow;
          pixels.data[at + 2] = 22 + (.09 + .91 * light) * blue + 20 * light + 119 * haze + 102 * glow;
        } else {
          const landY = mapY - landTop;
          const coverage = landY >= 0 && landY < landHeight
            ? landPixels[(landY * map.width + mapX) * 4 + 3] / 255 : 0;
          pixels.data[at] = 7 + 10 * coverage + (36 + 97 * coverage) * light + 69 * haze + 238 * glow;
          pixels.data[at + 1] = 17 + 15 * coverage + (98 + 39 * coverage) * light + 107 * haze + 182 * glow;
          pixels.data[at + 2] = 32 + 13 * coverage + (93 - 42 * coverage) * light + 119 * haze + 102 * glow;
        }
      }
    }
    globeContext.putImageData(pixels, 0, 0);
    return globe;
  };
}

function drawBackdrop(context, x, y, radius) {
  const {width, height} = context.canvas;
  context.fillStyle = '#0a1723';
  context.fillRect(0, 0, width, height);
  const halo = context.createRadialGradient(x, y, radius * .62, x, y, radius + 85);
  halo.addColorStop(0, '#67988f55');
  halo.addColorStop(1, '#182d3e00');
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);
  context.save();
  context.fillStyle = '#d1e4fc';
  for (let i = 1; i <= 117; i++) {
    const size = i % 19 === 0 ? 1.9 : .65 + (i % 7) * .12;
    const starX = (i * 137.51 + Math.sin(i * 2.31) * 33 + width) % width;
    const starY = (i * 91.79 + Math.sin(i * 5.3) * 41 + height) % height;
    context.globalAlpha = size > 1.8 ? .76 : .25 + (i % 6) * .048;
    context.fillRect(starX, starY, size, size);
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
  drawBackdrop(context, x, y, radius);
  if (scene) drawSun(context, x, y, projectSun(scene.timestamp, scene.view));
  const opacity = scene ? satelliteOpacity(radius) : 0;
  const orbitViews = opacity ? orbits.map(orbit => ({
    u: projectOnGlobe(orbit.node, 0, scene.view),
    v: projectOnGlobe(orbit.node + Math.PI / 2, orbit.inclination, scene.view),
    radius: radius * orbit.height,
    angle: orbit.phase + scene.orbitalSeconds / orbit.period * TAU
  })) : [];
  if (opacity) drawOrbits(context, x, y, orbitViews, opacity, false);
  context.drawImage(texture, x - radius, y - radius, radius * 2, radius * 2);
  context.strokeStyle = '#a2dac9a0';
  context.lineWidth = 1.15;
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.stroke();
  if (opacity) drawOrbits(context, x, y, orbitViews, opacity, true);
}
