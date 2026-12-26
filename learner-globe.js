export const radians = Math.PI / 180;
export const globeView = {longitude: 155 * radians, latitude: -24 * radians, radius: 145};
const TAU = 2 * Math.PI;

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

export function createGlobeRenderer(land) {
  const map = document.createElement('canvas');
  map.width = 1440;
  map.height = 680;
  const mapContext = map.getContext('2d', {willReadFrequently: true});
  mapContext.scale(2, 2);
  mapContext.fill(land, 'evenodd');
  const landPixels = mapContext.getImageData(0, 0, map.width, map.height).data;
  const size = matchMedia('(pointer: coarse)').matches ? 260 : 340;
  const globe = document.createElement('canvas');
  globe.width = globe.height = size;
  const globeContext = globe.getContext('2d');
  const pixels = globeContext.createImageData(size, size);
  const unitX = new Float32Array(size);
  const unitY = new Float32Array(size);
  const surface = new Float32Array(size * size);
  const illumination = new Float32Array(size * size);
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
      illumination[index] = Math.max(.30, Math.min(1.15, .48 + depth * .46 - unitX[x] * .23 + unitY[y] * .19));
      atmosphere[index] = .4 * (1 - depth) ** 3;
      pixels.data[index * 4 + 3] = Math.min(255, (1 - projectedRadius) * size * 125);
    }
  }

  let previousLongitude;
  let previousLatitude;
  return ({longitude, latitude}) => {
    if (longitude === previousLongitude && latitude === previousLatitude) return globe;
    previousLongitude = longitude;
    previousLatitude = latitude;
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
        const mapY = Math.floor((85 - lat / radians) * 4);
        const landCoverage = (landPixels[(mapY * map.width + mapX) * 4 + 3] || 0) / 255;
        const light = illumination[index];
        const haze = atmosphere[index];
        const at = index * 4;
        pixels.data[at] = (43 + 107 * landCoverage) * light + 69 * haze;
        pixels.data[at + 1] = (115 + 54 * landCoverage) * light + 107 * haze;
        pixels.data[at + 2] = (125 - 29 * landCoverage) * light + 119 * haze;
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
