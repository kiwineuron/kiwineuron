import {drawGlobeScene, globeView, projectOnGlobe, radians} from './learner-globe.js?v=flight-1';

const W = 720;
const H = 340;
const TAU = Math.PI * 2;
const earthRadius = 6_371_000;
const focalLength = 450;
const openingRadius = earthRadius * 69;
const clearingSite = {longitude: 172.33 * radians, latitude: -41.18 * radians};
const finalSpot = projectOnGlobe(clearingSite.longitude, clearingSite.latitude, globeView);
export const kiwiIntroDuration = 5.2;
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

function cameraAt(t) {
  const climb = ease(.88, kiwiIntroDuration, t);
  const radius = openingRadius * (globeView.radius / openingRadius) ** climb;
  const turn = 1 - ease(globeView.radius, 870, radius);
  const view = {
    longitude: mix(clearingSite.longitude, globeView.longitude, turn),
    latitude: mix(clearingSite.latitude, globeView.latitude, turn)
  };
  const clearing = projectOnGlobe(clearingSite.longitude, clearingSite.latitude, view);
  const groundX = mix(406, W / 2 + finalSpot.x * globeView.radius, climb);
  const groundY = mix(241, H / 2 + finalSpot.y * globeView.radius, climb);
  return {
    view, radius, groundX, groundY,
    x: groundX - clearing.x * radius,
    y: groundY - clearing.y * radius,
    altitude: focalLength * earthRadius / radius,
    scale: radius / earthRadius
  };
}

function makeCrown(seed, shade, highlight) {
  const canvas = makeCanvas(84, 84);
  const ctx = canvas.getContext('2d');
  const rng = randomSequence(seed);
  ellipse(ctx, 47, 49, 34, 32, wash(ctx, 44, 43, 36, '#102d2466', '#102d2400'));
  for (let i = 0; i < 19; i++) {
    const angle = rng() * TAU;
    const distance = Math.sqrt(rng()) * 22;
    const x = 39 + Math.cos(angle) * distance;
    const y = 39 + Math.sin(angle) * distance;
    const size = 9 + rng() * 8;
    ellipse(ctx, x, y, size, size * .8, wash(ctx, x - 3, y - 5, size * 1.53, highlight, shade), angle);
  }
  return canvas;
}

function makeGrove() {
  const rng = randomSequence(504);
  const crowns = [
    makeCrown(161, '#264a32', '#709457'),
    makeCrown(517, '#1a4938', '#567d4b'),
    makeCrown(122, '#2d5739', '#86a361')
  ];
  const trees = [];
  function plant(count, inner, outer, width, height) {
    for (let i = 0; i < count; i++) {
      const angle = rng() * TAU;
      const edge = outer * (.82 + .12 * Math.cos(angle * 3) + .06 * Math.sin(angle * 5));
      const distance = Math.sqrt(mix(inner * inner, edge * edge, rng()));
      trees.push({
        x: Math.cos(angle) * distance, y: Math.sin(angle) * distance,
        size: width * (.64 + rng() * .85),
        height: height * (.5 + rng() * .75),
        stamp: crowns[i % crowns.length]
      });
    }
  }
  plant(39, 4, 17, 2.1, .65);
  plant(148, 14, 91, 8.5, 8);
  plant(820, 75, 1100, 37, 20);
  return trees.sort((a, b) => a.height - b.height);
}

function makeGroundDetail() {
  const rng = randomSequence(725);
  const canvas = makeCanvas(720, 720);
  const ctx = canvas.getContext('2d');
  ctx.translate(360, 360);
  const earth = wash(ctx, -26, -63, 354, '#758651', '#40563800');
  ellipse(ctx, 0, 0, 354, 340, earth);
  for (let i = 0; i < 1500; i++) {
    const angle = rng() * TAU;
    const distance = Math.sqrt(rng()) * 325;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    const size = 1 + rng() * 4;
    ellipse(ctx, x, y, size, .4 + rng() * 1.8,
      ['#c0ae7655', '#153e326b', '#b6ca7370', '#50603987'][i % 4], angle);
  }
  const pond = new Path2D('M-93 7 C-82 -13 -43 -22 -8 -19 C31 -21 83 -14 99 1 C120 17 77 33 31 34 C-20 42 -89 29 -98 15 Q-103 11 -93 7Z');
  ctx.strokeStyle = '#554734';
  ctx.lineWidth = 5;
  ctx.stroke(pond);
  const water = ctx.createLinearGradient(0, -30, 0, 41);
  water.addColorStop(0, '#4b735e');
  water.addColorStop(.45, '#a0c7ad');
  water.addColorStop(1, '#3d6864');
  ctx.fillStyle = water;
  ctx.fill(pond);
  ctx.save();
  ctx.clip(pond);
  for (let i = 0; i < 23; i++) {
    const x = rng() * 190 - 95;
    const y = rng() * 53 - 19;
    ellipse(ctx, x, y, 5 + rng() * 20, .5 + rng(), i % 2 ? '#e1edc455' : '#2d61535c');
  }
  ctx.restore();
  return canvas;
}

function drawGround(ctx, camera, ground, t) {
  const {groundX: x, groundY: y, scale} = camera;
  if (scale < .0005) return;
  const groundReach = 1120 * scale;
  const terrain = ctx.createRadialGradient(x, y, groundReach * .10, x, y, groundReach);
  terrain.addColorStop(0, '#4b5e43');
  terrain.addColorStop(.48, '#374f3c97');
  terrain.addColorStop(1, '#3a503600');
  ctx.save();
  ctx.globalAlpha = ease(5, 130, groundReach);
  ctx.fillStyle = terrain;
  ctx.fillRect(x - groundReach, y - groundReach, groundReach * 2, groundReach * 2);
  ctx.restore();
  const artworkScale = scale / 69;
  if (artworkScale < .007) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(artworkScale, artworkScale);
  ctx.drawImage(ground, -360, -360);
  ctx.translate(-414, -245);
  kiwi(ctx, t);
  ctx.restore();
  splash(ctx, t, x, y, artworkScale);
}

function projectLocal(point, camera) {
  const distance = camera.altitude - point.height;
  if (distance <= 0) return null;
  const scale = focalLength / distance;
  const x = camera.groundX + point.x * scale;
  const y = camera.groundY + point.y * scale;
  const width = point.size * scale;
  if (width < .40 || x + width < 0 || x - width > W || y + width < 0 || y - width > H) return null;
  return {x, y, width};
}

function drawTrees(ctx, camera, trees) {
  ctx.save();
  for (const tree of trees) {
    const position = projectLocal(tree, camera);
    if (!position) continue;
    const {x, y, width} = position;
    ctx.globalAlpha = ease(.4, 3.7, width);
    ctx.drawImage(tree.stamp, x - width / 2, y - width / 2, width, width);
  }
  ctx.restore();
  for (const leaf of [
    {x: -3.8, y: 1.4, height: .7, size: 1.8, angle: -.6},
    {x: 2.8, y: 1.3, height: .85, size: 1.5, angle: .56},
    {x: -2.15, y: 1.52, height: .64, size: 1.12, angle: -.53},
    {x: 3.5, y: -1.8, height: .8, size: 1.4, angle: .8}
  ]) {
    const position = projectLocal(leaf, camera);
    if (!position) continue;
    fern(ctx, position.x, position.y, position.width / 63, leaf.angle, '#355a36', '#8ca360');
  }
}

function makeCloud() {
  const canvas = makeCanvas(208, 128);
  const ctx = canvas.getContext('2d');
  const rng = randomSequence(269);
  for (let i = 0; i < 16; i++) {
    const x = 37 + rng() * 131;
    const y = 33 + rng() * 62;
    const size = 24 + rng() * 18;
    ellipse(ctx, x, y, size, size * .74, wash(ctx, x - 6, y - 3, size, '#e0ede67d', '#e3efe600'));
  }
  return canvas;
}

const clouds = [
  {x: -1950, y: -820, height: 1640, size: 1850},
  {x: 1980, y: 690, height: 2590, size: 2900},
  {x: 850, y: -2150, height: 2310, size: 2600},
  {x: -190, y: 2600, height: 1870, size: 2230},
  {x: -3500, y: 1600, height: 3250, size: 2940},
  {x: 3950, y: -1620, height: 4170, size: 3310}
];

function drawClouds(ctx, camera, cloud) {
  for (const detail of clouds) {
    const position = projectLocal(detail, camera);
    if (!position) continue;
    const {x, y, width} = position;
    ctx.drawImage(cloud, x - width / 2, y - width * .32, width, width * .64);
  }
}

export function createKiwiIntro(canvas, renderGlobe) {
  const ctx = canvas.getContext('2d');
  const ground = makeGroundDetail();
  const trees = makeGrove();
  const cloud = makeCloud();
  const timestamp = Date.now();
  let lastRadius;
  let texture;
  return (seconds, orbitalSeconds) => {
    const t = clamp(seconds, 0, kiwiIntroDuration);
    const camera = cameraAt(t);
    if (camera.radius !== lastRadius) {
      lastRadius = camera.radius;
      texture = renderGlobe.flyover(camera.view, {...camera, timestamp, width: W, height: H});
    }
    drawGlobeScene(ctx, texture, camera.x, camera.y, camera.radius, {
      view: camera.view, timestamp, orbitalSeconds, framed: true
    });
    drawGround(ctx, camera, ground, t);
    drawTrees(ctx, camera, trees);
    drawClouds(ctx, camera, cloud);
  };
}
