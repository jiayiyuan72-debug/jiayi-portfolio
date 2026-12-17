'use strict';

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const resultScreen = document.getElementById('resultScreen');
const crashScreen = document.getElementById('crashScreen');
const touchControls = document.getElementById('touchControls');
const pauseScreen = document.getElementById('pauseScreen');
const gameTools = document.getElementById('gameTools');
const pauseBtn = document.getElementById('pauseBtn');
const W = 384;
const H = 216;
const GROUND = 158;
const TARGET_DISTANCE = 1764;
const PIG_W = 22;
const PIG_H = 20;
const MOVE_SPEED = 108;
const JUMP_SPEED = -176;
const GRAVITY = 470;
ctx.imageSmoothingEnabled = false;

const scenes = [
  { name: '大海', en: '浪花给你让路', start: 0, ground: ['buoy'], air: ['gull'] },
  { name: '沙滩', en: '沙子软乎乎', start: 4.3 / 18, ground: ['crab', 'bucket'], air: [] },
  { name: '雨林', en: '叶子在招手', start: 8.5 / 18, ground: ['stump'], air: ['vine'] },
  { name: '城市', en: '穿过小灯火', start: 12.6 / 18, ground: ['cone'], air: ['sign'] },
  { name: '日出', en: '太阳在前面', start: 16 / 18, ground: ['rock'], air: [] }
];
const obstacleNames = {
  buoy: '浮标', gull: '海鸥', crab: '螃蟹', bucket: '沙桶', stump: '树桩',
  vine: '藤条', cone: '路障锥', sign: '店铺招牌', rock: '石块'
};

let mode = 'title';
let time = 0;
let world = 0;
let viewWorld = 0;
let runClock = 0;
let sceneElapsed = 0;
let bumps = 0;
let sceneIndex = 0;
let obstacles = [];
let particles = [];
let spawnTimer = 0.7;
let invincible = 0;
let flash = 0;
let penaltyNotice = 0;
let shake = 0;
let slow = 0;
let crashTimer = 0;
let jumpQueued = false;
let oinkTimer = 3.2;
let lastFrame = performance.now();
const pig = { x: 42, y: GROUND - PIG_H, vy: 0, onGround: true, jumps: 0 };
const keys = { left: false, right: false };
const isTouch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
const NICK_KEY = 'xk-pig-runner-nickname';
let resultToken = 0;
let currentScoreMs = 0;
let submittingScore = false;

let audioCtx = null;
function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
function tone(freq, duration, type = 'square', volume = 0.055, endFreq = freq, delay = 0) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}
function pigGrunt(delay = 0, base = 150, volume = 0.055) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(base * 1.3, now);
  osc.frequency.exponentialRampToValueAtTime(base * 0.68, now + 0.12);
  filter.type = 'lowpass';
  filter.frequency.value = 620;
  filter.Q.value = 3.2;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
  osc.connect(filter).connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
  const length = Math.floor(audioCtx.sampleRate * 0.1);
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const noise = audioCtx.createBufferSource();
  const noiseFilter = audioCtx.createBiquadFilter();
  const noiseGain = audioCtx.createGain();
  noise.buffer = buffer;
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 430;
  noiseFilter.Q.value = 1.4;
  noiseGain.gain.setValueAtTime(volume * 0.55, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
  noise.connect(noiseFilter).connect(noiseGain).connect(audioCtx.destination);
  noise.start(now);
}
function pigSqueal() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const vibrato = audioCtx.createOscillator();
  const vibratoGain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(1380, now + 0.07);
  osc.frequency.exponentialRampToValueAtTime(910, now + 0.2);
  osc.frequency.exponentialRampToValueAtTime(390, now + 0.46);
  vibrato.frequency.value = 27;
  vibratoGain.gain.value = 85;
  vibrato.connect(vibratoGain).connect(osc.frequency);
  filter.type = 'lowpass';
  filter.frequency.value = 2600;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.105, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.065, now + 0.27);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
  osc.connect(filter).connect(gain).connect(audioCtx.destination);
  osc.start(now);
  vibrato.start(now);
  osc.stop(now + 0.52);
  vibrato.stop(now + 0.52);
  tone(980, 0.3, 'square', 0.025, 410, 0.04);
  pigGrunt(0.38, 115, 0.065);
}
const sfx = {
  jump(second = false) { tone(second ? 610 : 480, 0.1, 'square', 0.045, second ? 960 : 790); },
  oink() { pigGrunt(0, 165, 0.05); pigGrunt(0.15, 128, 0.045); },
  hit() { tone(145, 0.2, 'sawtooth', 0.055, 65); pigSqueal(); },
  scene() { tone(440, 0.18, 'sine', 0.035, 570); tone(660, 0.22, 'sine', 0.025, 720, 0.1); },
  finish() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'square', 0.045, f * 1.03, i * 0.15)); }
};

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function rand(a, b) { return a + Math.random() * (b - a); }
function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function text(str, x, y, size, color, align = 'left') {
  ctx.font = `${size}px PixelCN, monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(str, Math.round(x), Math.round(y));
}
function poly(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(Math.round(x), Math.round(y)) : ctx.moveTo(Math.round(x), Math.round(y)));
  ctx.closePath();
  ctx.fill();
}
function sky(top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GROUND);
}
function wrapX(base, speed, span = W + 100) {
  return ((base - viewWorld * speed) % span + span) % span - 50;
}
function hash(n) {
  const x = Math.sin(n * 91.731) * 43758.5453;
  return x - Math.floor(x);
}

function drawSea() {
  sky('#82BACB', '#F7D6A5');
  rect(0, 91, W, GROUND - 91, '#62A5B7');
  rect(0, 91, W, 3, '#D5E5D7');
  const layers = [
    { y: 105, c: '#83C4CA', s: 0.12, step: 28 },
    { y: 122, c: '#4E96AD', s: 0.2, step: 34 },
    { y: 140, c: '#77BBC2', s: 0.32, step: 24 }
  ];
  layers.forEach((l, li) => {
    for (let i = -2; i < 18; i++) {
      const x = wrapX(i * l.step + li * 13, l.s, W + l.step * 2);
      rect(x, l.y + (i % 2) * 3, 18, 3, l.c);
      rect(x + 5, l.y - 2 + (i % 2) * 3, 9, 2, '#D7E6D9');
    }
  });
  rect(0, GROUND, W, H - GROUND, '#9A684D');
  rect(0, GROUND, W, 6, '#E0AE72');
  for (let i = -1; i < 15; i++) {
    const x = wrapX(i * 34, 0.75, W + 40);
    rect(x, GROUND + 7, 3, H - GROUND - 7, '#795143');
    rect(x + 4, GROUND + 13, 23, 2, '#B9835B');
  }
}
function drawBeach() {
  sky('#92CBD6', '#FFE0AA');
  rect(0, 87, W, 25, '#82BCC3');
  rect(0, 87, W, 3, '#E4E7CE');
  for (let i = -2; i < 10; i++) {
    const x = wrapX(i * 70, 0.08, W + 120);
    poly([[x, 133], [x + 40, 105 + (i % 3) * 5], [x + 92, 133]], i % 2 ? '#D5B478' : '#E2C188');
  }
  rect(0, 132, W, GROUND - 132, '#E8C184');
  rect(0, GROUND, W, H - GROUND, '#DDA964');
  rect(0, GROUND, W, 6, '#F4D28D');
  for (let i = 0; i < 26; i++) {
    const x = wrapX(i * 29 + 7, 0.62, W + 40);
    const y = 169 + (i * 17 % 35);
    rect(x, y, i % 3 === 0 ? 4 : 2, 2, i % 2 ? '#C38D58' : '#F0C982');
  }
}
function drawForest() {
  sky('#719987', '#D4D3A0');
  for (let i = -2; i < 12; i++) {
    const x = wrapX(i * 53, 0.08, W + 100);
    rect(x + 18, 72, 8, 86, '#536C51');
    rect(x, 56 + (i % 3) * 8, 48, 32, '#53775A');
    rect(x + 8, 43 + (i % 3) * 8, 34, 25, '#648566');
    rect(x + 13, 51 + (i % 3) * 8, 25, 10, '#78936D');
  }
  for (let i = -2; i < 16; i++) {
    const x = wrapX(i * 38, 0.26, W + 70);
    rect(x + 10, 112, 5, 46, '#405B43');
    poly([[x, 142], [x + 9, 107], [x + 19, 142]], '#44694B');
    poly([[x + 13, 147], [x + 26, 117], [x + 32, 147]], '#587A50');
  }
  rect(0, GROUND, W, H - GROUND, '#42583D');
  rect(0, GROUND, W, 6, '#78945A');
  for (let i = 0; i < 32; i++) {
    const x = wrapX(i * 19, 0.75, W + 30);
    const y = 165 + (i * 13 % 39);
    rect(x, y, 3, 7, i % 2 ? '#69804D' : '#304C38');
    rect(x - 2, y, 2, 3, '#88A05D');
  }
}
function drawCity() {
  sky('#978BAC', '#F0AF91');
  for (let i = -2; i < 13; i++) {
    const bw = 39 + (i * 11 % 24 + 24) % 24;
    const bh = 52 + (i * 29 % 66 + 66) % 66;
    const x = wrapX(i * 51, 0.13, W + 100);
    const y = GROUND - bh;
    rect(x, y, bw, bh, i % 2 ? '#5F5A71' : '#6C6278');
    rect(x + 4, y - 5, bw - 12, 5, '#575367');
    for (let wy = y + 9, row = 0; wy < GROUND - 8; wy += 13, row++) {
      for (let wx = x + 6, col = 0; wx < x + bw - 5; wx += 11, col++) {
        const lit = hash(i * 83 + row * 11 + col * 7) > 0.57;
        rect(wx, wy, 5, 6, lit ? '#F5C876' : '#494B60');
      }
    }
  }
  rect(0, GROUND, W, 11, '#B37B6C');
  rect(0, GROUND + 11, W, H - GROUND - 11, '#50505B');
  rect(0, GROUND, W, 3, '#E0AE87');
  for (let i = -1; i < 12; i++) {
    const x = wrapX(i * 48, 0.9, W + 50);
    rect(x, 186, 26, 3, '#D9C9A5');
  }
}
function drawSunrise() {
  sky('#D97878', '#FFE9AC');
  const p = clamp((world / TARGET_DISTANCE - scenes[4].start) / (1 - scenes[4].start), 0, 1);
  const sy = lerp(GROUND - 8, 78, p);
  ctx.save();
  ctx.globalAlpha = 0.28;
  for (let i = -2; i < 8; i++) {
    const x = wrapX(i * 91 + 12, 0.025, W + 150);
    const y = 43 + (i % 3) * 27;
    rect(x, y, 55, 5, '#FFF1D0');
    rect(x + 12, y - 5, 31, 5, '#FFF1D0');
    rect(x + 21, y - 9, 16, 4, '#FFF1D0');
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.075 + p * 0.035;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + runClock * 0.025;
    const da = 0.055;
    poly([
      [278 + Math.cos(a - da) * 34, sy + Math.sin(a - da) * 34],
      [278 + Math.cos(a) * 145, sy + Math.sin(a) * 145],
      [278 + Math.cos(a + da) * 34, sy + Math.sin(a + da) * 34]
    ], '#FFF6C8');
  }
  ctx.restore();
  const glow = ctx.createRadialGradient(278, sy, 5, 278, sy, 76);
  glow.addColorStop(0, 'rgba(255,241,171,.78)');
  glow.addColorStop(0.45, 'rgba(255,205,116,.34)');
  glow.addColorStop(1, 'rgba(255,177,99,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(196, sy - 80, 164, 160);
  ctx.fillStyle = '#FFF0A0';
  ctx.beginPath();
  ctx.arc(278, sy, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF8C7';
  ctx.beginPath();
  ctx.arc(272, sy - 6, 18, 0, Math.PI * 2);
  ctx.fill();
  rect(259, sy - 13, 13, 3, 'rgba(255,255,226,.55)');
  for (let i = -2; i < 10; i++) {
    const x = wrapX(i * 79, 0.045, W + 140);
    poly([[x, GROUND], [x + 46, 105 + (i % 3) * 8], [x + 101, GROUND]], i % 2 ? '#D59A77' : '#E0AA80');
    poly([[x + 34, 119 + (i % 3) * 8], [x + 46, 105 + (i % 3) * 8], [x + 57, 119 + (i % 3) * 8]], '#F0BE8C');
  }
  for (let i = -2; i < 9; i++) {
    const x = wrapX(i * 91 + 28, 0.1, W + 150);
    poly([[x, GROUND], [x + 52, 126 + (i % 2) * 9], [x + 112, GROUND]], i % 2 ? '#9E755F' : '#AD8062');
  }
  const groundGradient = ctx.createLinearGradient(0, GROUND, 0, H);
  groundGradient.addColorStop(0, '#C98B5D');
  groundGradient.addColorStop(1, '#805047');
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, GROUND, W, H - GROUND);
  rect(0, GROUND, W, 5, '#F2BB74');
  poly([[265, GROUND], [291, GROUND], [337, H], [188, H]], 'rgba(255,201,115,.2)');
  for (let i = 0; i < 26; i++) {
    const x = wrapX(i * 31, 0.7, W + 40);
    const y = 169 + (i * 19 % 32);
    rect(x, y, 5 + (i % 4) * 3, 2, i % 2 ? '#E3A768' : '#9B654E');
  }
  for (let i = 0; i < 24; i++) {
    const x = wrapX(i * 27 + 5, 0.52, W + 40);
    const h = 5 + (i % 4) * 2;
    rect(x, GROUND - h, 2, h + 3, '#665345');
    rect(x - 2, GROUND - h, 3, 3, i % 3 ? '#E9A07C' : '#FFD08A');
    rect(x + 2, GROUND - h - 2, 3, 3, '#F7BE91');
  }
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const x = (i * 53 + runClock * (3 + i % 3)) % (W + 20) - 10;
    const y = 34 + (i * 37 % 112) + Math.sin(runClock * 1.4 + i) * 4;
    ctx.globalAlpha = 0.28 + (i % 4) * 0.12;
    rect(x, y, 2, 2, '#FFF4BC');
    if (i % 5 === 0) {
      rect(x - 2, y + 1, 6, 1, '#FFF4BC');
      rect(x + 1, y - 2, 1, 6, '#FFF4BC');
    }
  }
  ctx.restore();
}
const sceneDrawers = [drawSea, drawBeach, drawForest, drawCity, drawSunrise];
function drawScene(index, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  sceneDrawers[index]();
  ctx.restore();
}
function drawBackground() {
  if (sceneIndex > 0 && sceneElapsed < 0.65) {
    drawScene(sceneIndex - 1, 1);
    drawScene(sceneIndex, sceneElapsed / 0.65);
  } else {
    drawScene(sceneIndex, 1);
  }
}

function drawStreaks() {
  if (mode !== 'running') return;
  const p = world / TARGET_DISTANCE;
  const rush = posRush();
  ctx.save();
  ctx.globalAlpha = 0.2 + p * 0.16 + rush * 0.24;
  const count = 10 + Math.round(rush * 10);
  for (let i = 0; i < count; i++) {
    const x = wrapX(i * 61 + 17, 1.35 + (i % 3) * 0.2 + rush * 0.9, W + 90);
    const y = 34 + (i * 31 % 116);
    rect(x, y, 9 + (i % 4) * 5 + p * 8 + rush * 16, 2, '#FFF4D7');
  }
  ctx.restore();
}

function drawPig() {
  if (invincible > 0 && Math.floor(invincible * 16) % 2 === 0) return;
  const x = Math.round(pig.x);
  const y = Math.round(pig.y);
  const air = pig.onGround ? 0 : clamp((GROUND - PIG_H - pig.y) * 0.18, 0, 5);
  ctx.save();
  ctx.globalAlpha = 0.2;
  rect(x + 2, GROUND + 2, 24 - air, 4, '#3D2D32');
  ctx.restore();
  const phase = (runClock % 0.48) / 0.48;
  const legA = pig.onGround ? (phase < 0.5 ? 2 : -1) : -1;
  const legB = pig.onGround ? (phase < 0.5 ? -1 : 2) : 1;
  rect(x - 4, y + 8, 5, 3, '#8B4B53');
  rect(x - 6, y + 6, 3, 5, '#F3A1A7');
  rect(x + 1, y + 4, 22, 14, '#D97580');
  rect(x + 1, y + 2, 20, 14, '#F3A1A7');
  rect(x + 4, y + 4, 15, 9, '#F8B2B2');
  rect(x + 5, y + 16, 5, 6 + legA, '#C96A74');
  rect(x + 16, y + 16, 5, 6 + legB, '#C96A74');
  rect(x + 5, y + 20 + legA, 6, 3, '#6A4143');
  rect(x + 16, y + 20 + legB, 6, 3, '#6A4143');
  rect(x + 16, y, 11, 15, '#D97580');
  rect(x + 17, y + 1, 10, 13, '#F3A1A7');
  poly([[x + 16, y + 2], [x + 17, y - 5], [x + 23, y + 1]], '#D97580');
  poly([[x + 18, y + 1], [x + 18, y - 2], [x + 21, y + 1]], '#F8B2B2');
  rect(x + 24, y + 7, 7, 7, '#F7B1A8');
  rect(x + 28, y + 9, 2, 2, '#A65761');
  rect(x + 22, y + 4, 2, 3, '#493238');
  rect(x + 23, y + 4, 1, 1, '#FFF4DA');
}
function drawObstacle(o) {
  const x = Math.round(o.x);
  const y = Math.round(o.y);
  const w = o.w;
  const h = o.h;
  ctx.save();
  if (o.hit) ctx.globalAlpha = 0.42;
  switch (o.type) {
    case 'buoy':
      rect(x + 2, y + 3, w - 4, h - 3, '#B9514C');
      rect(x, y + h - 6, w, 6, '#773F43');
      rect(x + 2, y + Math.floor(h * 0.45), w - 4, 5, '#FFF0C9');
      rect(x + Math.floor(w / 2) - 1, y, 3, 5, '#6D4241');
      break;
    case 'gull': {
      const flap = Math.sin(runClock * 15 + o.x * 0.03) > 0 ? 0 : 4;
      rect(x + 6, y + 5, 8, 7, '#F6EBD9');
      poly([[x + 7, y + 7], [x, y + flap], [x + 3, y + 10], [x + 9, y + 11]], '#FFF8E8');
      poly([[x + 12, y + 7], [x + 18, y + flap], [x + 16, y + 10], [x + 11, y + 11]], '#D8D8CF');
      rect(x + 13, y + 5, 3, 3, '#FFF8E8');
      rect(x + 16, y + 7, 3, 2, '#D59B56');
      rect(x + 14, y + 5, 1, 1, '#3C3540');
      break;
    }
    case 'crab':
      rect(x + 2, y + 5, w - 4, h - 7, '#D96855');
      rect(x + 4, y + 2, w - 8, 6, '#ED8765');
      rect(x, y + 2, 5, 5, '#D96855');
      rect(x + w - 5, y + 2, 5, 5, '#D96855');
      rect(x + 4, y + h - 3, 3, 3, '#854344');
      rect(x + w - 7, y + h - 3, 3, 3, '#854344');
      rect(x + 5, y + 5, 2, 2, '#44343A');
      rect(x + w - 7, y + 5, 2, 2, '#44343A');
      break;
    case 'bucket':
      poly([[x + 2, y + 5], [x + w - 2, y + 5], [x + w - 5, y + h], [x + 5, y + h]], '#E9A64E');
      rect(x + 1, y + 4, w - 2, 4, '#FFE08A');
      rect(x + 4, y + 10, w - 8, 4, '#C77A48');
      ctx.strokeStyle = '#8D5B47';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 6, w / 2 - 2, Math.PI, 0);
      ctx.stroke();
      break;
    case 'stump':
      rect(x + 2, y + 4, w - 4, h - 4, '#83503D');
      rect(x, y + 2, w, 7, '#B47A51');
      rect(x + 4, y + 4, w - 8, 3, '#71483B');
      rect(x + 4, y + 11, 3, h - 11, '#A36748');
      rect(x + w - 5, y + 14, 3, 5, '#5F4038');
      break;
    case 'vine':
      rect(x + 7, 0, 4, y + 7, '#426745');
      for (let vy = y - 44; vy < y + 5; vy += 13) {
        rect(x + (vy % 2 ? 1 : 11), vy, 7, 4, '#628052');
      }
      rect(x + 2, y + 4, w - 4, h - 4, '#4F7148');
      rect(x, y + 7, 6, 4, '#789354');
      rect(x + w - 6, y + 2, 6, 4, '#789354');
      break;
    case 'cone':
      poly([[x + Math.floor(w / 2), y], [x + w, y + h], [x, y + h]], '#E8784E');
      rect(x + 3, y + Math.floor(h * 0.55), w - 6, 4, '#FFF0D1');
      rect(x - 2, y + h - 4, w + 4, 4, '#784747');
      break;
    case 'sign':
      rect(x + 3, 0, 3, y + 3, '#534654');
      rect(x + w - 6, 0, 3, y + 3, '#534654');
      rect(x, y, w, h, '#684554');
      rect(x + 2, y + 2, w - 4, h - 4, '#F1B866');
      text('店', x + w / 2, y + 2, 9, '#72434A', 'center');
      break;
    case 'rock':
      poly([[x, y + h], [x + 2, y + 8], [x + 7, y + 2], [x + w - 5, y], [x + w, y + 9], [x + w - 2, y + h]], '#75656A');
      poly([[x + 4, y + 8], [x + 8, y + 4], [x + w - 6, y + 3], [x + w - 8, y + 9]], '#A08A82');
      rect(x + 2, y + h - 4, w - 4, 4, '#594C55');
      break;
  }
  ctx.restore();
}

function drawHeart(x, y, filled) {
  const pattern = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
  const color = filled ? '#FF92A0' : 'rgba(80,54,63,.55)';
  pattern.forEach((row, ry) => [...row].forEach((v, rx) => {
    if (v === '1') rect(x + rx * 2, y + ry * 2, 2, 2, color);
  }));
  if (filled) rect(x + 4, y + 2, 2, 2, '#FFD5CE');
}
function posRush() {
  return clamp((pig.x - 42) / 200, 0, 1);
}
function speedBoost() {
  return 1 + posRush() * 0.12;
}
function viewRush() {
  return 1 + posRush() * 0.7;
}
function drawHUD() {
  for (let i = 0; i < 3; i++) drawHeart(10 + i * 18, 9, i < 3 - bumps);
  text(time.toFixed(2) + 's', W / 2, 8, 11, '#FFF5DA', 'center');
  if (penaltyNotice > 0) text('+0.5s', W / 2, 23, 7, '#FFD07A', 'center');
  const boostPercent = Math.round((speedBoost() - 1) * 100);
  if (mode === 'running' && boostPercent > 0) {
    text('冲刺 +' + boostPercent + '%', 12, H - 23, 8, '#FFF0A8', 'left');
    rect(12, H - 12, Math.round(46 * boostPercent / 12), 2, '#FFF0A8');
  }
  text(`${String(sceneIndex + 1).padStart(2, '0')} / ${scenes[sceneIndex].name}`, W - 104, 11, 8, '#FFF1D2', 'right');
  const bx = 12;
  const bw = W - 24;
  const by = H - 9;
  rect(bx - 2, by - 2, bw + 4, 8, 'rgba(58,39,45,.52)');
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, '#F38EA3');
  grad.addColorStop(1, '#FFB25E');
  ctx.fillStyle = grad;
  ctx.fillRect(bx, by, Math.round(bw * clamp(world / TARGET_DISTANCE, 0, 1)), 4);
  scenes.slice(1).forEach(s => rect(bx + bw * s.start, by - 1, 1, 6, 'rgba(255,246,220,.7)'));
}
function drawBanner() {
  const local = sceneElapsed;
  if (local >= 2.15 || mode === 'title') return;
  let a = 1;
  if (local < 0.45) a = local / 0.45;
  else if (local > 1.55) a = 1 - (local - 1.55) / 0.6;
  ctx.save();
  ctx.globalAlpha = clamp(a, 0, 1);
  rect(W / 2 - 62, 31, 124, 27, 'rgba(61,38,43,.78)');
  rect(W / 2 - 62, 31, 124, 2, '#FFE0A0');
  text(scenes[sceneIndex].name, W / 2, 35, 12, '#FFF1CD', 'center');
  text(scenes[sceneIndex].en, W / 2, 49, 7, '#EFC8AA', 'center');
  ctx.restore();
}
function nearestObstacle() {
  return obstacles.filter(o => !o.hit && o.x + o.w > pig.x && o.x - pig.x < 155).sort((a, b) => a.x - b.x)[0];
}
function drawWarnings() {
  if (mode !== 'running') return;
  const o = nearestObstacle();
  if (!o) return;
  const label = o.air ? '别跳' : '快跳';
  const cue = `! ${obstacleNames[o.type]} · ${label}`;
  const cw = o.type === 'sign' ? 116 : 100;
  ctx.save();
  ctx.globalAlpha = clamp((155 - (o.x - pig.x)) / 35, 0.45, 1);
  rect(W - cw - 8, 62, cw, 21, 'rgba(60,38,43,.78)');
  rect(W - cw - 8, 62, 4, 21, o.air ? '#91D3D5' : '#FFC566');
  text(cue, W - cw - 2, 67, 9, o.air ? '#BEE9E3' : '#FFE3A1');
  const wx = clamp(o.x + o.w / 2, 12, W - 12);
  const wy = Math.max(89, o.y - 17);
  rect(wx - 6, wy - 2, 12, 13, o.air ? '#4C7076' : '#9A4B45');
  text('!', wx, wy, 10, '#FFF2C9', 'center');
  ctx.restore();
}
function drawParticles() {
  particles.forEach(p => rect(p.x, p.y, p.size, p.size, p.color));
}

function spawnObstacle(startX = W + 22) {
  const scene = scenes[sceneIndex];
  const air = scene.air.length > 0 && Math.random() < 0.32;
  const list = air ? scene.air : scene.ground;
  const type = list[Math.floor(Math.random() * list.length)];
  const w = air ? 18 : Math.floor(rand(13, 22));
  const h = air ? 14 : Math.floor(rand(16, 27));
  obstacles.push({
    type, air, w, h, x: startX,
    y: air ? Math.floor(rand(96, 111)) : GROUND - h,
    hit: false
  });
}
function requestJump() {
  if (mode !== 'running') return;
  if (pig.onGround) pig.jumps = 0;
  if (pig.jumps >= 2) return;
  const second = !pig.onGround;
  pig.vy = second ? -168 : JUMP_SPEED;
  pig.onGround = false;
  pig.jumps++;
  sfx.jump(second);
  const dustY = second ? pig.y + PIG_H : GROUND;
  for (let i = 0; i < 5; i++) particles.push({ x: pig.x + rand(2, 20), y: dustY, vx: rand(-20, 8), vy: rand(-35, -12), life: 0.35, size: 2, color: second ? '#FFF0D0' : '#F7D6A0' });
}
function collide(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function hitObstacle(o) {
  o.hit = true;
  bumps++;
  time += 0.5;
  penaltyNotice = 0.9;
  sfx.hit();
  flash = 0.25;
  shake = 0.3;
  for (let i = 0; i < 10; i++) particles.push({ x: pig.x + 12, y: pig.y + 10, vx: rand(-65, 55), vy: rand(-80, 20), life: 0.5, size: 2 + (i % 2), color: i % 2 ? '#FFD089' : '#F28A87' });
  if (bumps >= 3) {
    mode = 'crashed';
    crashTimer = 1;
    crashScreen.hidden = false;
    gameTools.hidden = true;
    pauseScreen.hidden = true;
    touchControls.classList.remove('active');
  } else {
    invincible = 1.05;
    slow = 0.75;
  }
}
function sceneForProgress(progress) {
  let idx = 0;
  for (let i = 1; i < scenes.length; i++) if (progress >= scenes[i].start) idx = i;
  return idx;
}
function resultMessage(n) {
  if (n === 0) return '一路顺风，风都在偷偷推你一把';
  if (n === 1) return '小磕一下，鼻子还是翘翘的';
  if (n === 2) return '跌跌撞撞，也没把太阳跟丢';
  return '摔成小猪饼，太阳还是等到你啦';
}
function savedNickname() {
  try { return localStorage.getItem(NICK_KEY) || ''; } catch { return ''; }
}
function renderBoard(scores) {
  const list = document.getElementById('leaderboardList');
  list.textContent = '';
  if (!scores.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = '还没有名次，等你来写第一笔';
    list.appendChild(li);
    return;
  }
  scores.slice(0, 5).forEach((score, index) => {
    const li = document.createElement('li');
    const rank = document.createElement('span');
    const name = document.createElement('span');
    const ms = document.createElement('span');
    rank.textContent = String(index + 1).padStart(2, '0');
    name.textContent = score.nickname;
    name.className = 'name';
    ms.textContent = (score.ms / 1000).toFixed(2) + 's';
    ms.className = 'score';
    li.append(rank, name, ms);
    list.appendChild(li);
  });
}
async function fetchBoard() {
  const response = await fetch('/api/pig-run/leaderboard', { cache: 'no-store' });
  if (!response.ok) throw new Error('榜单暂时没连上');
  const json = await response.json();
  return json.data || [];
}
async function prepareLeaderboard(token) {
  const ask = document.getElementById('rankAsk');
  const status = document.getElementById('rankStatus');
  ask.hidden = true;
  document.getElementById('nickForm').hidden = true;
  status.textContent = '';
  try {
    const scores = await fetchBoard();
    if (token !== resultToken || mode !== 'finished') return;
    renderBoard(scores);
    const nickname = savedNickname();
    const mine = nickname
      ? scores.find(s => s.nickname.trim().toLowerCase() === nickname.trim().toLowerCase())
      : null;
    const qualifies = scores.length < 5 || currentScoreMs < scores[scores.length - 1].ms;
    const improves = !mine || currentScoreMs < mine.ms;
    if (qualifies && improves) {
      document.getElementById('rankQuestion').textContent = mine
        ? `比你的 ${(mine.ms / 1000).toFixed(2)}s 更快，要刷新「${nickname}」的成绩吗？`
        : nickname
          ? `这次能上榜，要用「${nickname}」留下成绩吗？`
          : '这次能上榜，要留下成绩吗？';
      ask.hidden = false;
    } else if (mine && !improves) {
      status.textContent = `你最快的一条是 ${(mine.ms / 1000).toFixed(2)}s，这次没有超过它`;
    } else {
      status.textContent = '离前五还差一点，再追一次试试';
    }
  } catch (error) {
    if (token !== resultToken || mode !== 'finished') return;
    renderBoard([]);
    status.textContent = '榜单暂时没连上，成绩先替你留在这一局';
  }
}
async function submitScore(nickname) {
  const name = nickname.trim();
  const status = document.getElementById('rankStatus');
  if (!name || name.length > 12) {
    status.textContent = '昵称写 1–12 个字符就好';
    return;
  }
  if (submittingScore) return;
  submittingScore = true;
  const token = resultToken;
  status.textContent = '正在把名字写上追光榜…';
  document.getElementById('rankYes').disabled = true;
  try {
    const response = await fetch('/api/pig-run/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: name, ms: currentScoreMs })
    });
    const json = await response.json();
    if (!response.ok) throw new Error(json.error || '上榜失败，请再试一次');
    try { localStorage.setItem(NICK_KEY, name); } catch {}
    if (token !== resultToken || mode !== 'finished') return;
    renderBoard(json.data || []);
    document.getElementById('rankAsk').hidden = true;
    document.getElementById('nickForm').hidden = true;
    if (json.updated === false) {
      status.textContent = `你已经有更快的 ${(json.bestMs / 1000).toFixed(2)}s，这次没有覆盖`;
    } else {
      status.textContent = json.rank ? `上榜啦，你是第 ${json.rank} 名` : '成绩收到啦，但这次刚好没进前五';
    }
  } catch (error) {
    if (token !== resultToken || mode !== 'finished') return;
    status.textContent = error.message;
    document.getElementById('rankAsk').hidden = true;
    document.getElementById('nickForm').hidden = false;
  } finally {
    submittingScore = false;
    document.getElementById('rankYes').disabled = false;
  }
}
function finishGame() {
  mode = 'finished';
  world = TARGET_DISTANCE;
  currentScoreMs = Math.round(time * 1000);
  const token = ++resultToken;
  touchControls.classList.remove('active');
  gameTools.hidden = true;
  pauseScreen.hidden = true;
  document.getElementById('resultMeta').textContent = `本次成绩 ${(currentScoreMs / 1000).toFixed(2)}s · 磕碰 ${bumps} 次${bumps ? ` · 罚时 +${(bumps * 0.5).toFixed(1)}s` : ''}`;
  document.getElementById('resultCopy').textContent = resultMessage(bumps);
  document.getElementById('leaderboardList').innerHTML = '<li class="empty">正在读取榜单…</li>';
  resultScreen.hidden = false;
  for (let i = 0; i < 38; i++) particles.push({
    x: rand(90, 340), y: rand(28, 92), vx: rand(-55, 55), vy: rand(-85, -20),
    life: rand(0.9, 1.8), size: 2 + (i % 2), color: ['#FFF0A5', '#FFC58E', '#F59AA5'][i % 3]
  });
  sfx.finish();
  prepareLeaderboard(token);
}
function togglePause() {
  if (mode === 'running') {
    mode = 'paused';
    keys.left = keys.right = false;
    jumpQueued = false;
    pauseScreen.hidden = false;
    pauseBtn.textContent = '继续';
    touchControls.classList.remove('active');
  } else if (mode === 'paused') {
    mode = 'running';
    pauseScreen.hidden = true;
    pauseBtn.textContent = '暂停';
    if (isTouch) touchControls.classList.add('active');
    canvas.focus({ preventScroll: true });
  }
}
function startGame() {
  initAudio();
  resultToken++;
  submittingScore = false;
  mode = 'running';
  time = 0;
  world = 0;
  viewWorld = 0;
  runClock = 0;
  sceneElapsed = 0;
  bumps = 0;
  sceneIndex = 0;
  obstacles = [];
  particles = [];
  spawnTimer = isTouch ? 1.75 : 1.4;
  invincible = 0;
  flash = 0;
  penaltyNotice = 0;
  shake = 0;
  slow = 0;
  crashTimer = 0;
  jumpQueued = false;
  oinkTimer = rand(2.8, 4.4);
  pig.x = 42;
  pig.y = GROUND - PIG_H;
  pig.vy = 0;
  pig.onGround = true;
  pig.jumps = 0;
  keys.left = keys.right = false;
  spawnObstacle(isTouch ? 265 : 245);
  spawnObstacle(isTouch ? 440 : 395);
  startScreen.hidden = true;
  resultScreen.hidden = true;
  crashScreen.hidden = true;
  pauseScreen.hidden = true;
  document.getElementById('rankAsk').hidden = true;
  document.getElementById('nickForm').hidden = true;
  document.getElementById('rankStatus').textContent = '';
  pauseBtn.textContent = '暂停';
  gameTools.hidden = false;
  if (isTouch) touchControls.classList.add('active');
  sfx.scene();
  canvas.focus({ preventScroll: true });
}
function updateParticles(dt) {
  particles.forEach(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 210 * dt;
    p.life -= dt;
  });
  particles = particles.filter(p => p.life > 0);
}
function update(dt) {
  if (mode === 'paused') return;
  runClock += dt;
  flash = Math.max(0, flash - dt);
  penaltyNotice = Math.max(0, penaltyNotice - dt);
  shake = Math.max(0, shake - dt);
  updateParticles(dt);
  if (mode === 'crashed') {
    crashTimer -= dt;
    if (crashTimer <= 0) startGame();
    return;
  }
  if (mode !== 'running') {
    world += dt * 8;
    viewWorld += dt * 8;
    return;
  }
  time += dt;
  sceneElapsed += dt;
  const progress = clamp(world / TARGET_DISTANCE, 0, 1);
  const nextScene = sceneForProgress(progress);
  if (nextScene !== sceneIndex) {
    sceneIndex = nextScene;
    sceneElapsed = 0;
    sfx.scene();
  }
  oinkTimer -= dt;
  if (oinkTimer <= 0) {
    sfx.oink();
    oinkTimer = rand(4.2, 6.8);
  }
  invincible = Math.max(0, invincible - dt);
  slow = Math.max(0, slow - dt);
  const speed = lerp(74, 122, progress) * speedBoost() * (slow > 0 ? 0.52 : 1);
  world += speed * dt;
  viewWorld += speed * viewRush() * dt;
  if (keys.left) pig.x -= MOVE_SPEED * dt;
  if (keys.right) pig.x += MOVE_SPEED * dt;
  pig.x = clamp(pig.x, 22, 242);
  if (jumpQueued) {
    requestJump();
    jumpQueued = false;
  }
  if (!pig.onGround) {
    pig.y += pig.vy * dt;
    pig.vy += GRAVITY * dt;
    if (pig.y >= GROUND - PIG_H) {
      pig.y = GROUND - PIG_H;
      pig.vy = 0;
      pig.onGround = true;
      pig.jumps = 0;
    }
  }
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnObstacle();
    spawnTimer = lerp(1.15, 0.78, progress) * (isTouch ? 1.3 : 1);
  }
  obstacles.forEach(o => { o.x -= speed * dt; });
  obstacles = obstacles.filter(o => o.x + o.w > -35);
  if (invincible <= 0) {
    const hitbox = { x: pig.x, y: pig.y, w: PIG_W, h: PIG_H };
    for (const o of obstacles) {
      if (!o.hit && collide(hitbox, o)) {
        hitObstacle(o);
        break;
      }
    }
  }
  if (world >= TARGET_DISTANCE && mode === 'running') finishGame();
}
function render() {
  ctx.save();
  if (shake > 0) ctx.translate(Math.round(rand(-2, 2)), Math.round(rand(-1, 1)));
  drawBackground();
  drawStreaks();
  obstacles.forEach(drawObstacle);
  drawParticles();
  drawPig();
  drawWarnings();
  drawHUD();
  drawBanner();
  ctx.restore();
  if (flash > 0) {
    ctx.fillStyle = `rgba(255,72,72,${flash / 0.25 * 0.28})`;
    ctx.fillRect(0, 0, W, H);
  }
}
function frame(now) {
  const dt = Math.min(0.04, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

const controlledKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', 'KeyA', 'KeyD', 'KeyW', 'Enter', 'KeyP', 'KeyR', 'Escape'];
window.addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea')) return;
  if (controlledKeys.includes(e.code)) e.preventDefault();
  if (e.code === 'Enter') {
    if (!e.repeat && (mode === 'title' || mode === 'finished')) startGame();
    return;
  }
  if (e.code === 'KeyR') {
    if (!e.repeat) startGame();
    return;
  }
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (!e.repeat) togglePause();
    return;
  }
  if (mode !== 'running') return;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && !e.repeat) jumpQueued = true;
});
window.addEventListener('keyup', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
});
window.addEventListener('blur', () => { keys.left = keys.right = false; });
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('againBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('resumeBtn').addEventListener('click', togglePause);
document.getElementById('rankYes').addEventListener('click', () => {
  const nickname = savedNickname();
  if (nickname) {
    submitScore(nickname);
  } else {
    document.getElementById('rankAsk').hidden = true;
    document.getElementById('nickForm').hidden = false;
    document.getElementById('nickInput').focus();
  }
});
document.getElementById('rankNo').addEventListener('click', () => {
  document.getElementById('rankAsk').hidden = true;
  document.getElementById('nickForm').hidden = true;
  document.getElementById('rankStatus').textContent = '好，这次成绩就自己收好啦';
});
document.getElementById('nickForm').addEventListener('submit', event => {
  event.preventDefault();
  submitScore(document.getElementById('nickInput').value);
});
function bindHold(id, key) {
  const btn = document.getElementById(id);
  const down = e => {
    e.preventDefault();
    btn.setPointerCapture?.(e.pointerId);
    keys[key] = true;
    btn.classList.add('pressed');
  };
  const up = e => {
    e.preventDefault();
    keys[key] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerdown', down);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => btn.addEventListener(type, up));
}
bindHold('leftBtn', 'left');
bindHold('rightBtn', 'right');
const jumpBtn = document.getElementById('jumpBtn');
jumpBtn.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (mode === 'running') jumpQueued = true;
  jumpBtn.classList.add('pressed');
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(type => jumpBtn.addEventListener(type, () => jumpBtn.classList.remove('pressed')));
requestAnimationFrame(frame);
