const W = 720;
const H = 340;
const TAU = Math.PI * 2;
const radians = Math.PI / 180;
const globeCenter = {longitude: 155 * radians, latitude: -24 * radians};
const islandCenter = {longitude: 173 * radians, latitude: -41.5 * radians};
const longitudeDelta = islandCenter.longitude - globeCenter.longitude;
const islandSin = Math.sin(islandCenter.latitude);
const islandCos = Math.cos(islandCenter.latitude);
const globeSin = Math.sin(globeCenter.latitude);
const globeCos = Math.cos(globeCenter.latitude);
const islandOnGlobe = {
  x: islandCos * Math.sin(longitudeDelta),
  y: globeSin * islandCos * Math.cos(longitudeDelta) - globeCos * islandSin
};
const earthRadius = 126;
export const kiwiIntroDuration = 4;
const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (start, end, time) => {
  const t = clamp((time - start) / (end - start));
  return t * t * (3 - 2 * t);
};

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function ellipse(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fill();
}

function wash(ctx, x, y, radius, inner, outer) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  return gradient;
}

function layer(ctx, opacity, draw) {
  if (opacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  draw();
  ctx.restore();
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function fern(ctx, x, y, size, angle, color, light) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = light;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.quadraticCurveTo(25, -22, 39, -83);
  ctx.stroke();
  ctx.fillStyle = color;
  for (let i = 1; i <= 9; i++) {
    const t = i / 10;
    const vx = 48 * t - 9 * t * t;
    const vy = -36 * t - 47 * t * t;
    const leaf = Math.sin(t * Math.PI) * 24 + 3;
    for (const direction of [-1, 1]) {
      const tipX = vx + direction * leaf;
      const tipY = vy - leaf * .62 - (direction > 0 ? 5 : 0);
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(tipX * .87 + vx * .13, tipY + 7, tipX, tipY);
      ctx.quadraticCurveTo(tipX * .6 + vx * .4, tipY - 7, vx, vy);
      ctx.fill();
    }
  }
  ctx.restore();
}

function makeClearing() {
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const rng = randomSequence(940);
  const backdrop = ctx.createLinearGradient(0, 0, 0, H);
  backdrop.addColorStop(0, '#182f28');
  backdrop.addColorStop(.45, '#4d7652');
  backdrop.addColorStop(1, '#273d2b');
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 54; i++) {
    const x = rng() * W;
    const h = 147 + rng() * 86;
    const thickness = 4 + rng() * 22;
    ctx.fillStyle = ['#263f31', '#385540', '#5e7952', '#486648'][i % 4];
    ctx.beginPath();
    ctx.moveTo(x - thickness / 2, h);
    ctx.quadraticCurveTo(x + 8, h * .55, x - 25, -12);
    ctx.lineTo(x + thickness * .64, -12);
    ctx.quadraticCurveTo(x + thickness, h * .52, x + thickness / 2, h);
    ctx.fill();
  }
  ctx.fillStyle = wash(ctx, 394, 22, 285, '#f1dd8fb0', '#f1dd8f00');
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 190; i++) {
    const x = rng() * W;
    const y = 69 + rng() * 255;
    if (y > 185 && Math.abs(x - 384) < 174 && rng() < .87) continue;
    const size = 5 + rng() * 25;
    ellipse(ctx, x, y, size, size * .45, ['#254938', '#345e43', '#4a744c', '#678655', '#789052'][i % 5], rng() - .5);
  }
  for (let i = 0; i < 1950; i++) {
    const x = rng() * W;
    const y = 178 + rng() * 162;
    ellipse(ctx, x, y, 1 + rng() * 2.2, .35 + rng() * 1.2,
      ['#bad3802b', '#c7a26436', '#152f2955', '#e6d69822'][i % 4], rng() * TAU);
  }

  const puddle = new Path2D('M310 246C326 227 379 219 415 222C465 217 511 229 524 244C547 251 519 273 465 277C403 292 313 280 302 264C291 258 302 252 310 246Z');
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#463e2d';
  ctx.stroke(puddle);
  const water = ctx.createLinearGradient(0, 222, 0, 286);
  water.addColorStop(0, '#768d70');
  water.addColorStop(.45, '#91c3b3');
  water.addColorStop(1, '#486f66');
  ctx.fillStyle = water;
  ctx.fill(puddle);
  ctx.save();
  ctx.clip(puddle);
  for (let i = 0; i < 42; i++) {
    const x = 302 + rng() * 226;
    const y = 221 + rng() * 65;
    ellipse(ctx, x, y, 2 + rng() * 23, .45 + rng(), ['#eaf6cf77', '#d1ead162', '#2c615c62'][i % 3]);
  }
  ctx.restore();

  fern(ctx, 25, 240, 2.2, -.43, '#325c40', '#789858');
  fern(ctx, 132, 234, 1.5, -.64, '#457748', '#92ae62');
  fern(ctx, 652, 257, 2.12, .5, '#3e7047', '#89a765');
  fern(ctx, 692, 310, 2.1, .35, '#4c7850', '#a0af68');
  ctx.fillStyle = wash(ctx, 370, 152, 410, '#23352b00', '#102c27a6');
  ctx.fillRect(0, 0, W, H);
  return canvas;
}

function kiwi(ctx, t) {
  const jump = clamp((t - .46) / .43);
  const flight = Math.sin(jump * Math.PI);
  const look = Math.sin(t * 12) * (1 - jump);
  const x = mix(238, 414, ease(.46, .89, t));
  const y = 240 - flight * 80 - ease(0, .22, t) * 10;
  const landing = ease(.84, .9, t) - ease(.9, 1.05, t);
  const crouch = (ease(.31, .45, t) - ease(.45, .55, t)) * .16 + landing * .24;
  ellipse(ctx, x, 249, 27 - flight * 10, 6 - flight * 2, '#102f2670');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(mix(-.12, .21, jump) - flight * .16);
  ctx.scale(1 + crouch * .35, 1 - crouch);
  ctx.strokeStyle = '#c5a066';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const foot of [-13, 12]) {
    ctx.beginPath();
    ctx.moveTo(foot, -17);
    ctx.lineTo(foot - 4 + flight * 11, 0);
    ctx.lineTo(foot + 3 + flight * 11, 1);
    ctx.stroke();
  }
  const plumage = wash(ctx, -8, -51, 56, '#c8a073', '#57452f');
  ellipse(ctx, -9, -34, 33, 27, plumage, -.19);
  const flecks = randomSequence(24);
  for (let i = 0; i < 95; i++) {
    const a = flecks() * TAU;
    const radius = Math.sqrt(flecks()) * .91;
    ellipse(ctx, -9 + Math.cos(a) * 33 * radius, -34 + Math.sin(a) * 24 * radius,
      1 + flecks() * 2.2, .5 + flecks() * .8, i % 3 ? '#eac49042' : '#342c2460', a - 1.5);
  }
  ctx.translate(13 + look * 3, -53 + look * 2.4);
  ctx.rotate(look * .12);
  ellipse(ctx, 0, 0, 20, 19, wash(ctx, -2, -9, 30, '#d8ad79', '#796047'), -.12);
  ctx.fillStyle = '#ddb577';
  ctx.beginPath();
  ctx.moveTo(14, 2);
  ctx.quadraticCurveTo(39, 3, 52, 23);
  ctx.quadraticCurveTo(31, 14, 12, 10);
  ctx.closePath();
  ctx.fill();
  const blink = Math.abs(t - .29) < .032 ? .6 : 4.6;
  ellipse(ctx, 7.5 + look, -4, 4.7, blink, '#171f1d');
  if (blink > 1) ellipse(ctx, 8.5 + look, -5.4, 1.5, 1.35, '#fff2c9');
  ctx.restore();
}

function splash(ctx, t, x, y, scale) {
  const life = clamp((t - 1.01) / .69);
  if (!life || life >= 1) return;
  const rng = randomSequence(315);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#eafbec';
  for (let i = 0; i < 3; i++) {
    const p = clamp(life * 1.45 - i * .19);
    if (!p) continue;
    ctx.globalAlpha = (1 - p) * .9;
    ctx.lineWidth = 2.3 - p;
    ctx.beginPath();
    ctx.ellipse(0, 4, 5 + p * 80, 2 + p * 21, 0, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 34; i++) {
    const spread = (rng() - .5) * 150;
    const lift = 26 + rng() * 85;
    const radius = 1.3 + rng() * 3.5;
    ctx.globalAlpha = (1 - life) * .9;
    ellipse(ctx, spread * life * 1.8, -lift * Math.sin(life * Math.PI) + life * 12,
      radius * (1 - life * .65), radius, i % 3 ? '#def5e8' : '#a0d9ce', spread * .015);
  }
  ctx.restore();
}

function makeCanopy() {
  const canopy = makeCanvas(1760, 1760);
  const ctx = canopy.getContext('2d');
  const rng = randomSequence(549);
  ctx.fillStyle = '#344f3f';
  ctx.fillRect(0, 0, canopy.width, canopy.height);
  ctx.translate(canopy.width / 2, canopy.height / 2);
  ellipse(ctx, -19, -8, 98, 63, '#809264', -.13);
  ellipse(ctx, 0, 0, 37, 22, '#4a766b', -.20);
  ellipse(ctx, -2, -2, 29, 15, '#a5c7ab', -.20);
  for (let i = 0; i < 345; i++) {
    const a = rng() * TAU;
    const d = 75 + Math.sqrt(rng()) * (i < 115 ? 265 : 740);
    const x = Math.cos(a) * d - 19;
    const y = Math.sin(a) * d - 8;
    const size = 12 + rng() * 29;
    if (Math.hypot(x + 19, (y + 8) * 1.4) < 101) continue;
    ellipse(ctx, x + 9, y + 13, size * 1.05, size * .9, '#16382c77');
    const color = ['#234f39', '#376748', '#4e7850', '#638756', '#7c995b'][i % 5];
    for (let crown = 0; crown < 4; crown++) {
      const angle = crown * 1.7 + a;
      ellipse(ctx, x + Math.cos(angle) * size * .43, y + Math.sin(angle) * size * .46,
        size * .71, size * .64, color, angle);
    }
    ellipse(ctx, x - size * .13, y - size * .22, size * .66, size * .39, '#cde78a23', -.32);
  }
  return canopy;
}

function overhead(ctx, canopy, t, x, y) {
  const climb = ease(1.13, 2.35, t);
  const scale = 3.1 * Math.pow(.48 / 3.1, climb);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(mix(-.03, .12, climb));
  ctx.scale(scale, scale * mix(.53, 1, climb));
  ctx.drawImage(canopy, -canopy.width / 2, -canopy.height / 2);
  ctx.restore();
}

function clouds(ctx, t) {
  const pass = ease(1.79, 3.18, t);
  const rng = randomSequence(609);
  for (let i = 0; i < 23; i++) {
    const x = rng() * W;
    const drift = rng() * 180 - 90;
    const y = rng() * H;
    const radius = 55 + rng() * 108;
    const xpos = x + drift * pass * 2;
    const ypos = y + (y - H / 2) * pass * 1.8;
    const puff = wash(ctx, xpos, ypos, radius, '#f1f7dbca', '#e3f1dd00');
    ellipse(ctx, xpos, ypos, radius, radius * .71, puff);
  }
}

function makeGlobe(land) {
  const map = makeCanvas(W, H);
  const mapContext = map.getContext('2d', {willReadFrequently: true});
  mapContext.fill(land, 'evenodd');
  const landMask = mapContext.getImageData(0, 0, W, H).data;
  const size = 320;
  const globe = makeCanvas(size, size);
  const ctx = globe.getContext('2d');
  const pixels = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + .5) / (size / 2) - 1;
      const ny = 1 - (y + .5) / (size / 2);
      const rho = Math.hypot(nx, ny);
      if (rho >= 1) continue;
      const z = Math.sqrt(1 - rho * rho);
      const lat = Math.asin(ny * globeCos + z * globeSin);
      const lon = globeCenter.longitude + Math.atan2(nx, z * globeCos - ny * globeSin);
      const mx = Math.floor((lon / radians + 540) * 2) % W;
      const my = Math.floor((85 - lat / radians) * 2);
      const terrain = (landMask[(my * W + mx) * 4 + 3] || 0) / 255;
      const shade = clamp(.42 + z * .49 - nx * .21 + ny * .19, .31, 1.14);
      const rim = Math.pow(1 - z, 3) * .36;
      const texture = Math.sin(x * 2.7 + y * 4.1) * 1.2 + Math.sin(
        x * .11 - y * .13 + Math.sin(x * .03 + y * .08) * 2.5
      ) * 1.6;
      const i = (y * size + x) * 4;
      pixels.data[i] = mix(42, 153, terrain) * shade + 71 * rim + texture;
      pixels.data[i + 1] = mix(119, 167, terrain) * shade + 108 * rim + texture;
      pixels.data[i + 2] = mix(126, 94, terrain) * shade + 117 * rim + texture;
      pixels.data[i + 3] = Math.min(255, (1 - rho) * size * 115);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return globe;
}

function drawGlobe(ctx, globe, t, camera) {
  const {radius, targetX, targetY} = camera;
  const x = targetX - islandOnGlobe.x * radius;
  const y = targetY - islandOnGlobe.y * radius;
  const unfurl = ease(3.51, 4, t);
  ctx.fillStyle = `rgb(${mix(16, 142, unfurl)} ${mix(41, 188, unfurl)} ${mix(51, 177, unfurl)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = wash(ctx, x, y, radius + 105, '#61a8a487', '#17384200');
  ctx.fillRect(0, 0, W, H);
  const rng = randomSequence(490);
  for (let i = 0; i < 76; i++) {
    const sx = rng() * W;
    const sy = rng() * H;
    const star = .35 + rng() * .58;
    ellipse(ctx, sx, sy, star, star, '#e6f3da77');
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(mix(1, 2.65, unfurl), mix(1, .88, unfurl));
  ctx.drawImage(globe, -radius, -radius, radius * 2, radius * 2);
  ctx.strokeStyle = '#b4e4d787';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// Natural Earth outlines for the North Island, South Island and nearby islands.
const newZealand = new Path2D("M1,-2.5 2,-2.5 3,-3.5 4,-4 5,-5 6.5,-6 7,-6.5 8,-6.5 8.5,-7 9,-7 8.5,-6 8,-6 8,-5.5 8,-5 7.5,-4.5 8,-3.5 7,-2.5 8,-3 8.5,-4 8,-4 8.5,-5 9,-5 9,-5.5 9,-6 9.5,-6 10,-6 10.5,-6 11,-6 11,-5.5 11.5,-6 11.5,-5 11,-4.5 11,-4 10,-3.5 9.5,-3 10,-3 11.5,-4 12.5,-5 12.5,-3.5 11.5,-3 11,-2.5 10.5,-2 10,-1.5 9.5,-1 9.5,-0.5 10,0 10.5,0.5 10,2 10.5,2 11,2 11.5,3 11,4 9.5,6 9,7 8,7.5 8,8.5 7.5,9.5 5.5,11.5 5,12 3,16 2,17.5 1.5,18.5 0.5,18.5 -1,19.5 -1.5,20.5 -2.5,21 -3.5,21.5 -3,22 -2.5,22.5 -2.5,23 -3.5,23 -4,23 -4.5,23.5 -3,23.5 -2.5,23.5 -2.5,24 -2,24.5 -1.5,25.5 -0.5,26 0.5,26 1,26.5 1,27.5 1,28 0.5,28.5 0,28.5 -0.5,28.5 -1.5,28.5 -2.5,28 -4,28 -4.5,28 -3.5,27.5 -4.5,27 -4.5,26.5 -5,27 -5.5,27.5 -5.5,28 -6,28.5 -6.5,28.5 -7,28 -7.5,27 -8.5,26.5 -8.5,27 -8,28 -7.5,29 -8.5,29.5 -9,30 -10,30 -10.5,30.5 -11.5,31 -12,31.5 -13.5,31.5 -14,31.5 -14,32.5 -14.5,33 -16,33 -15.5,33.5 -15,33.5 -16,36.5 -16,37.5 -16,39 -16.5,41 -18,41 -17,41.5 -17,42.5 -18,44 -18.5,44.5 -19,46.5 -19.5,48 -20.5,50 -20.5,50.5 -20.5,51 -20,51.5 -20,52 -20,52.5 -20.5,52.5 -21,52.5 -23,53.5 -24,54 -24.5,55 -25.5,56 -27.5,58 -29,60 -29.5,60.5 -30,60.5 -33,61.5 -35,61.5 -36.5,61.5 -37.5,61 -38,61 -39.5,61 -40,61.5 -41,61 -41.5,61.5 -42,61 -42,60.5 -42,60 -42,59.5 -42.5,59 -43,58.5 -43.5,58.5 -44.5,58 -46,58.5 -46.5,58.5 -47.5,56.5 -48,56.5 -49,56 -49.5,56 -50.5,56.5 -50.5,57 -53,57 -55.5,56.5 -56.5,56.5 -56.5,55.5 -54.5,53.5 -55.5,54 -56.5,54.5 -57,54.5 -56.5,53.5 -56.5,53 -56.5,52.5 -57.5,53.5 -58.5,53.5 -58.5,53 -58.5,52 -58.5,51.5 -55.5,51.5 -54.5,51 -54,50.5 -55.5,50.5 -56,49.5 -55.5,49 -54,48.5 -55,48.5 -56.5,48.5 -56.5,47.5 -56,47 -54.5,47 -55,46.5 -55,45.5 -53.5,46.5 -52.5,47 -53,46 -52.5,45.5 -52,45.5 -53,45 -53.5,44.5 -54,44 -54,43.5 -53,42.5 -52.5,43 -51.5,43 -52,42.5 -52.5,42 -52,41.5 -50.5,40 -50,41.5 -49.5,41 -49.5,40.5 -50,40 -50,39.5 -49.5,39.5 -49,39 -47.5,37.5 -47,37 -46.5,37.5 -46,38 -46,37.5 -46,37 -46.5,36 -45,34.5 -43,32.5 -41.5,31 -41,30.5 -39,29.5 -38,30 -37.5,30 -36,28.5 -35.5,28.5 -35,29 -34.5,29 -35,28 -34.5,27.5 -33,26.5 -31.5,25.5 -30,25 -29,24.5 -28.5,24.5 -28.5,24 -28.5,23.5 -28,23.5 -28.5,23 -27,22 -26,21 -25.5,21 -25.5,20.5 -25,20 -24.5,19.5 -24,20 -23.5,20 -23.5,19.5 -24.5,19.5 -23.5,19 -23,18.5 -22,18.5 -21.5,19 -22,18.5 -22.5,18 -21.5,17.5 -21,17.5 -20.5,18.5 -20.5,17.5 -20.5,17 -19.5,16 -18.5,14.5 -18,15 -18,16 -18,16.5 -17.5,16.5 -17.5,15.5 -18,14.5 -16.5,12 -16,11.5 -15.5,11.5 -15,11.5 -15.5,11 -15.5,9.5 -15,8.5 -15,7 -14,5.5 -13.5,3.5 -13,3 -12,3 -11.5,2.5 -10.5,2 -9.5,0.5 -9,-0.5 -8,-3.5 -7.5,-6.5 -6.5,-9 -5,-10.5 -3,-12 -2.5,-12 -1.5,-12 -0.5,-12 -2.5,-11.5 -2.5,-10.5 -2.5,-10 -2.5,-9.5 -2,-8.5 -1,-8 0,-8 0.5,-6.5 0.5,-5 0.5,-4 1,-2.5ZM8,-7.5 7,-7 7,-7.5 7.5,-8.5 8,-9 8.5,-9.5 8.5,-8.5 8,-7.5ZM-56.5,50 -56.5,50.5 -56.5,51 -57,50.5 -57.5,50.5 -58,50.5 -58,49.5 -57,49.5 -56.5,49.5 -56.5,50ZM-54,44 -54,45.5 -54.5,45.5 -55,45 -54.5,44 -54,44ZM-43.5,64.5 -43.5,65 -44.5,64.5 -44.5,65 -44,65.5 -43.5,66 -43,65.5 -42.5,66.5 -43,67 -43.5,67 -45,67.5 -46,68 -46.5,68 -47,68 -48,69 -49,69 -49.5,69 -49,68.5 -48.5,67.5 -48.5,67 -48,66.5 -47.5,66 -47.5,65.5 -47,65 -47,63.5 -47,62.5 -45.5,62.5 -43.5,64.5ZM23,-62.5 23,-62 22.5,-62 22,-62.5 21,-63 21,-63.5 21,-64.5 21.5,-65 22,-64.5 22.5,-64 23,-62.5ZM2.5,-79 2.5,-78 3,-78.5 3.5,-79 4,-80 4,-79 4.5,-78.5 6,-78 6.5,-77.5 7,-77 7.5,-77.5 8.5,-77.5 10,-76.5 10,-76 10,-75.5 10,-75 10.5,-74.5 11,-74.5 11.5,-75 12,-75 12.5,-74 12.5,-73.5 13,-73 13,-72.5 14,-71 14,-70.5 13.5,-70 14,-68.5 12.5,-68.5 13.5,-67.5 14,-66 14.5,-65 16,-62.5 16,-61.5 16,-60.5 16,-60 16.5,-58.5 16,-58 15.5,-56.5 15.5,-56 16,-56 16.5,-55.5 17,-55 17.5,-55.5 17.5,-56 18.5,-55 20,-54.5 20.5,-54 21,-53.5 21,-52 21.5,-51.5 22,-51.5 23,-51.5 23,-52 23,-53.5 22.5,-55.5 22.5,-56.5 22.5,-57 22.5,-57.5 22,-58.5 22,-59 21.5,-59.5 21.5,-60 22,-60.5 22.5,-59.5 23,-59 24,-57 25,-57 25,-56.5 25.5,-55.5 26,-54.5 26.5,-51.5 27,-49 28,-47.5 28,-47 27.5,-47.5 27.5,-47 28,-46.5 28.5,-46 29,-46 29.5,-46 32.5,-44 34,-43.5 37.5,-42 38.5,-42 39,-42 40,-42.5 41,-43 42,-44.5 42.5,-45.5 43.5,-46 44,-46.5 44.5,-47 45,-47.5 47.5,-47 48,-46.5 49.5,-46 50,-45.5 49.5,-45 49,-43.5 48.5,-42.5 48,-39.5 48,-36.5 47.5,-35.5 46.5,-34.5 46,-33.5 45,-33.5 44.5,-31.5 44,-29.5 44.5,-29 44.5,-28.5 44,-27 44,-27.5 43.5,-28.5 43,-28.5 42,-29 40.5,-29 39.5,-29 38.5,-28.5 37,-28 36.5,-27.5 36.5,-27 35.5,-25.5 35.5,-24 35.5,-23.5 35.5,-22.5 37,-22 35.5,-19 34.5,-16 34,-15.5 33,-14.5 32.5,-12.5 31.5,-11 30.5,-10 30,-9 29.5,-7.5 28,-5.5 27.5,-4.5 27,-3.5 25.5,-2 24,-1 22,0.5 21.5,1 21,1.5 20,1 20,0.5 19.5,-0.5 19.5,-1 18.5,-1.5 17,-1 17,-2.5 17,-3 17,-3.5 16.5,-3 16.5,-2.5 16,-2 15,-2 14.5,-2.5 15,-3 15,-3.5 16.5,-5.5 18,-8 19.5,-10.5 20,-12 20.5,-14.5 20,-15.5 19.5,-16.5 18,-18.5 16.5,-19.5 15,-20 14,-20 13,-21 12,-22.5 10.5,-23 8.5,-24 7.5,-25 7,-25.5 7,-26 7,-27 7,-27.5 7.5,-28 7.5,-28.5 9.5,-29.5 12,-30.5 12.5,-30.5 13,-31 14,-32 14.5,-32.5 14.5,-34.5 15,-37 15.5,-39.5 16.5,-41 16.5,-41.5 16,-43.5 16.5,-44 17,-44 17.5,-44.5 16.5,-46 15.5,-48 15.5,-48.5 15.5,-49.5 16,-50 15.5,-50 15,-50.5 14.5,-53 15,-53 15.5,-51.5 15.5,-52 16,-52.5 17,-53 17.5,-53 16,-54.5 15.5,-54.5 15,-54.5 14.5,-54 14,-54.5 13.5,-54.5 13,-55.5 12.5,-57 12.5,-57.5 10.5,-60 11,-60 12.5,-59 13,-59 13,-60 13,-60.5 12.5,-61 12,-61.5 12,-62 12.5,-62.5 12.5,-63 11.5,-64 11.5,-63.5 11.5,-63 9.5,-64.5 8.5,-66 8,-67 8,-66.5 8.5,-66 9,-64 10.5,-62.5 10.5,-62 10.5,-61.5 10,-61.5 9.5,-61.5 9,-63 8.5,-64 3.5,-71.5 4.5,-72.5 5.5,-73.5 5.5,-74 5,-74 4.5,-73.5 4,-73 3.5,-72 3,-72.5 2.5,-73 2.5,-73.5 2.5,-74 2,-74 1.5,-75 1,-75.5 1.5,-76.5 1.5,-78 1,-79 0.5,-80.5 -1.5,-82.5 -2.5,-84.5 -1,-85 0.5,-85 -0.5,-83.5 0,-83 0.5,-82 1.5,-80.5 1.5,-80 2,-79 2.5,-79Z");

function drawIsland(ctx, {radius, targetX, targetY}) {
  ctx.fillStyle = '#679d92';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = wash(ctx, 382, 204, 260, '#acd1a9', '#6d9f9300');
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(targetX, targetY);
  const longitudeScale = radius * radians / 9;
  const latitudeScale = radius * radians / 12;
  // Match the globe projection around New Zealand as the island dissolves into it.
  ctx.transform(
    islandCos * Math.cos(longitudeDelta) * longitudeScale,
    -globeSin * islandCos * Math.sin(longitudeDelta) * longitudeScale,
    islandSin * Math.sin(longitudeDelta) * latitudeScale,
    (globeSin * islandSin * Math.cos(longitudeDelta) + globeCos * islandCos) * latitudeScale,
    0, 0
  );
  const relief = ctx.createLinearGradient(-40, 31, 41, -38);
  relief.addColorStop(0, '#486c4c');
  relief.addColorStop(.53, '#789454');
  relief.addColorStop(1, '#9aaf62');
  ctx.strokeStyle = '#afd6ad';
  ctx.lineWidth = 1.25;
  ctx.stroke(newZealand);
  ctx.fillStyle = relief;
  ctx.fill(newZealand);
  ctx.strokeStyle = '#d2d6a080';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(-19, 38);
  ctx.quadraticCurveTo(2, 26, 18, 18);
  ctx.stroke();
  ctx.restore();
}

export function createKiwiIntro(canvas, land) {
  const ctx = canvas.getContext('2d');
  const clearing = makeClearing();
  const canopy = makeCanopy();
  const globe = makeGlobe(land);
  const foreground = makeCanvas(W, H);
  const leaves = foreground.getContext('2d');
  fern(leaves, 142, 294, 2.10, -.7, '#244c38', '#83a25c');
  fern(leaves, 231, 282, 1.36, -.65, '#355f3e', '#87a95f');
  fern(leaves, 93, 324, 2.25, -.9, '#1d4436', '#779052');
  fern(leaves, 648, 334, 2.37, .39, '#224d3a', '#92aa61');

  return seconds => {
    const t = clamp(seconds, 0, kiwiIntroDuration);
    const lift = ease(1.04, 2.13, t);
    const puddleX = mix(414, 375, lift);
    const puddleY = mix(245, 194, lift);
    const recede = ease(1.9, 3.62, t);
    const camera = {
      radius: 2180 * Math.pow(earthRadius / 2180, recede),
      targetX: mix(375, W / 2 + islandOnGlobe.x * earthRadius, recede),
      targetY: mix(194, H / 2 + islandOnGlobe.y * earthRadius, recede)
    };
    canvas.style.opacity = 1 - ease(3.49, kiwiIntroDuration, t);
    ctx.clearRect(0, 0, W, H);
    if (t < 1.57) {
      ctx.save();
      ctx.translate(puddleX, puddleY);
      const retreat = mix(1.08, 1.44, ease(1.04, 1.57, t));
      ctx.scale(retreat, retreat);
      ctx.translate(-414, -245);
      ctx.drawImage(clearing, 0, 0);
      kiwi(ctx, t / 1.15);
      ctx.drawImage(foreground, 0, 0);
      ctx.restore();
    }
    if (t < 2.43) layer(ctx, ease(1.06, 1.57, t), () => overhead(ctx, canopy, t, puddleX, puddleY));
    splash(ctx, t, puddleX, puddleY, mix(1.05, .55, lift));
    if (t < 3.08) layer(ctx, ease(1.83, 2.43, t), () => drawIsland(ctx, camera));
    layer(ctx, ease(2.48, 3.08, t), () => drawGlobe(ctx, globe, t, camera));
    layer(ctx, ease(1.66, 2.13, t) * (1 - ease(2.49, 3.14, t)), () => clouds(ctx, t));
  };
}
