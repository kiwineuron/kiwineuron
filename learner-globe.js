export const radians = Math.PI / 180;
export const globeView = {longitude: 155 * radians, latitude: -24 * radians, radius: 132};
const TAU = 2 * Math.PI;
const minute = 60_000;
const day = 1440 * minute;
const clampUnit = value => Math.max(0, Math.min(1, value));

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

export function createGlobeRenderer(land, cityLights) {
  const map = document.createElement('canvas');
  map.width = 1440;
  const landHeight = 680;
  map.height = landHeight;
  const mapContext = map.getContext('2d', {willReadFrequently: true});
  mapContext.scale(2, 2);
  mapContext.fill(land, 'evenodd');
  const landPixels = mapContext.getImageData(0, 0, map.width, map.height).data;
  const lightHeight = map.width / 2;
  const landTop = (lightHeight - landHeight) / 2;
  let lightPixels;
  if (cityLights) {
    map.height = lightHeight;
    mapContext.drawImage(cityLights, 0, 0, map.width, lightHeight);
    lightPixels = mapContext.getImageData(0, 0, map.width, lightHeight).data;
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
    const sun = subsolarPoint(currentMinute * minute);
    const sunInView = projectOnGlobe(sun.longitude, sun.latitude, {longitude, latitude});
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
        const lightY = Math.min(lightHeight - 1, Math.floor((90 - lat / radians) * 4));
        const landY = lightY - landTop;
        const landCoverage = landY >= 0 && landY < landHeight
          ? landPixels[(landY * map.width + mapX) * 4 + 3] / 255 : 0;
        const altitude = unitX[x] * sunInView.x - ny * sunInView.y + depth * sunInView.depth;
        const daylight = smoothstep(-.12, .10, altitude);
        const light = daylight * (.69 + .35 * Math.max(0, altitude));
        const haze = atmosphere[index] * (.24 + .76 * daylight);
        const glow = lightPixels && altitude < -.04
          ? Math.sqrt(clampUnit((lightPixels[(lightY * map.width + mapX) * 4] - 8) / 247))
            * (1 - smoothstep(-.21, -.04, altitude)) * (.5 + .5 * depth)
          : 0;
        const at = index * 4;
        pixels.data[at] = 7 + 10 * landCoverage + (36 + 97 * landCoverage) * light + 69 * haze + 238 * glow;
        pixels.data[at + 1] = 17 + 15 * landCoverage + (98 + 39 * landCoverage) * light + 107 * haze + 182 * glow;
        pixels.data[at + 2] = 32 + 13 * landCoverage + (93 - 42 * landCoverage) * light + 119 * haze + 102 * glow;
      }
    }
    globeContext.putImageData(pixels, 0, 0);
    return globe;
  };
}

export function drawGlobeScene(context, texture, x, y, radius) {
  const {width, height} = context.canvas;
  context.fillStyle = '#102933';
  context.fillRect(0, 0, width, height);
  const halo = context.createRadialGradient(x, y, radius * .62, x, y, radius + 85);
  halo.addColorStop(0, '#77bbad67');
  halo.addColorStop(1, '#17384200');
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#b4cfbd66';
  for (let i = 1; i <= 62; i += 1) {
    const size = .55 + (i % 9) / 13;
    context.fillRect(i * 137.51 % width, i * 91.79 % height, size, size);
  }
  context.drawImage(texture, x - radius, y - radius, radius * 2, radius * 2);
  context.strokeStyle = '#a2dac9a0';
  context.lineWidth = 1.15;
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.stroke();
}
