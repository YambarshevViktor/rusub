(function(){
// Гирлянда для rusub: отдельный модуль (canvas, кнопка, состояние).
// Пресеты и логика из fairy-lights (MIT, github.com/shader-effects-inc/fairy-lights).
// 6 пресетов; пресет выбирается случайно при каждой загрузке, drop штатный
// из пресета (как на сайте оригинала, без --drop).
// Рендер на 2D-canvas (без WebGPU и зависимостей): провисающие нити-катенары,
// стеклянные лампочки с ореолом и отблеском на фоне, отклик на курсор.
const GARLAND_PRESETS = {
  rainbow: { strands:5, drop:170, variation:.69, icicles:false, colors:["#ff4a3a","#ffb02e","#38d47a","#3d8bff"], bulbSize:4.32, spacing:19.84, glow:.9, wallLight:.86, wireColor:"#424242", animation:"twinkle", speed:1 },
  icicle: { strands:4, drop:72, variation:.56, icicles:true, colors:["#8dcfff","#eeffff","#5c99ff","#b9f3ff"], bulbSize:3.19, spacing:29.08, glow:.93, wallLight:1.12, wireColor:"#435064", animation:"chase", speed:1 },
  candlelight: { strands:3, drop:177, variation:.49, icicles:false, colors:["#ffbc65","#ffe0a5","#ffab52","#ffd28b"], bulbSize:5.82, spacing:31.58, glow:.85, wallLight:.76, wireColor:"#463628", animation:"steady", speed:1 },
  "candy-cane": { strands:6, drop:136, variation:.1, icicles:false, colors:["#ff1231","#fff5e5","#e80724","#fff5e5"], bulbSize:5.12, spacing:23.27, glow:.65, wallLight:.89, wireColor:"#553438", animation:"chase", speed:1.12 },
  champagne: { strands:2, drop:208, variation:.75, icicles:false, colors:["#f0bb46","#fff0ce","#ffd585","#fff2dd"], bulbSize:3.19, spacing:12.74, glow:1.12, wallLight:.52, wireColor:"#705738", animation:"twinkle", speed:.76 },
  polar: { strands:7, drop:127, variation:.85, icicles:true, colors:["#9253ff","#537aff","#2dffd5","#88fcea"], bulbSize:3.74, spacing:40.44, glow:.76, wallLight:.98, wireColor:"#343447", animation:"twinkle", speed:.91 }
};
const GARLAND_PRESET_KEYS = Object.keys(GARLAND_PRESETS);
const GARLAND_PRESET_KEY = GARLAND_PRESET_KEYS[Math.floor(Math.random() * GARLAND_PRESET_KEYS.length)];
function loadGarlandOn(){
  try{ return localStorage.getItem("rusub-garland") !== "off"; }catch{ return true; }
}
let garlandOn = loadGarlandOn();
let garlandApi = null;

function setGarland(next){
  garlandOn = Boolean(next);
  try{ localStorage.setItem("rusub-garland", garlandOn ? "on" : "off"); }catch{}
  if(garlandApi) garlandApi.setVisible(garlandOn);
  document.querySelectorAll("[data-garland-toggle]").forEach(btn => {
    btn.classList.toggle("is-active", garlandOn);
    btn.setAttribute("aria-pressed", String(garlandOn));
  });
}

function initGarland(){
  const wrap = document.createElement("div");
  wrap.id = "garland-wrap";
  wrap.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  canvas.id = "garland-canvas";
  wrap.appendChild(canvas);
  document.body.appendChild(wrap);
  garlandApi = createGarland(canvas, wrap);
  garlandApi.setVisible(garlandOn, true);
}

function createGarland(canvas, wrap){
  const PRESET = GARLAND_PRESETS[GARLAND_PRESET_KEY];
  const ctx = canvas.getContext("2d");
  const view = window;
  const DEPTHS = [0.437, 1, 0.974, 0.786, 0.514, 0.84, 0.62, 0.92];
  const NODES = 36, MAX_BULBS = 208;
  const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const fract = x => x - Math.floor(x);

  // hash11 из шейдера (float32 → PCG), чтобы twinkle/chase совпадали с оригиналом.
  const hash11 = p => {
    f32[0] = p === 0 ? 0 : p;
    let v = u32[0];
    let x = Math.imul(v ^ (v >>> 16), 0x7feb352d) >>> 0;
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b) >>> 0;
    x = (x ^ (x >>> 16)) >>> 0;
    let state = (Math.imul(x, 747796405) + 2891336453) >>> 0;
    let word = Math.imul(((state >>> ((state >>> 28) + 4)) ^ state) >>> 0, 277803737) >>> 0;
    word = ((word >>> 22) ^ word) >>> 0;
    return (word >>> 8) * (1 / 16777216);
  };
  const rgb = hex => {
    const s = hex.replace("#", "");
    const n = parseInt(s.length === 3 ? s.split("").map(c => c + c).join("") : s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixRgb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const roundRect = (g, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };

  const motionQuery = view.matchMedia ? view.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let reduced = motionQuery ? motionQuery.matches : false;
  let width = 0, height = 0, dpr = 1;
  let layout = null, strands = [], sprites = null, low = null, lowCtx = null;
  let active = false, rafId = null, lastTs = 0, animTime = 0, entranceAge = 0;
  let entranceOn = true, entered = false, hideTimer = 0;
  const pointer = { x: 0, y: 0, lx: 0, ly: 0, has: false, over: false, prevOver: false };
  function resetPointer(){
    pointer.has = false;
    pointer.over = false;
    pointer.prevOver = false;
  }

  function makeLayout(){
    const w = Math.max(1, Math.round(canvas.clientWidth || view.innerWidth || 1));
    const scale = clamp(w / 1500, 0.62, 1);
    const strandsCount = clamp(Math.round(Math.max(w < 300 ? 1 : 2, Math.ceil(PRESET.strands * w / 1920))), 1, 8);
    const drop = clamp(Math.round(PRESET.drop * scale), 24, 300);
    const size = clamp(PRESET.bulbSize * (0.75 + 0.25 * scale), 1, 10);
    const spacing = clamp(PRESET.spacing * (0.75 + 0.25 * scale), 8, 100);
    const pitch = 16.066 * (0.65 + 0.35 * scale);
    const clearance = 1.16 * drop + (PRESET.icicles ? 6 * pitch : 0) + 10 * size + 4;
    const baseH = (GARLAND_PRESET_KEY === "rainbow" ? 320 : 277) * scale;
    const h = Math.max(Math.round(baseH), Math.ceil(clearance / 32) * 32);
    const speed = reduced ? 0 : PRESET.speed;
    const spread = Math.min(0.21, ((GARLAND_PRESET_KEY === "rainbow" ? 51.2 : 44.32) * (0.6 + 0.4 * scale)) / h);
    const halo = Math.min(size * 7.6, (PRESET.icicles ? 0.085 : 0.2) * h);
    const wireWidth = clamp((PRESET.icicles ? 0.0021 : 0.00278) * h, 0.8, 1.6);
    const aspect = w / h;
    const hooks = [];
    for(let i = 0; i <= strandsCount; i++){
      const even = i / strandsCount;
      let pos = even;
      if(i !== 0 && i !== strandsCount){
        pos = even + 0.155 * Math.sin(4.1 * i) / strandsCount;
        if(strandsCount === 5){
          const hk = [0, 0.1792, 0.33, 0.6315, 0.8036, 1];
          pos = hk[clamp(i, 0, 5)];
        }
        pos = mix(even, pos, PRESET.variation);
      }
      hooks.push(pos * aspect);
    }
    return {
      w, h, scale, drop, size, spacing, pitch, speed, aspect, hooks, strandsCount,
      animation: speed === 0 ? "steady" : PRESET.animation,
      spread, halo, wireWidth, reach: Math.max(0.06, spread) * h,
      icicles: PRESET.icicles, glow: clamp(PRESET.glow, 0, 1.6), wallLight: clamp(PRESET.wallLight, 0, 2),
      colors: PRESET.colors.map(rgb), wireColor: rgb(PRESET.wireColor)
    };
  }

  function drapeNorm(curve, t, fall){
    if(t <= 0) return { x: curve.left, y: 0 };
    if(t >= 1) return { x: curve.right, y: 0 };
    const arc = (2 * t - 1) * curve.z;
    const a = curve.a;
    let x = curve.x + a * Math.asinh(arc / a);
    if(fall < 1) x = mix(mix(curve.left, curve.right, t), x, fall);
    const y = Math.max(0, curve.w + a - Math.hypot(a, arc)) * fall;
    return { x, y };
  }
  function drapePx(curve, t, fall, unit){
    const p = drapeNorm(curve, t, fall);
    return { x: p.x * unit, y: p.y * unit };
  }
  function ropePoint(strand, t){
    const u = clamp(t, 0, 1) * NODES;
    const i = Math.min(NODES - 1, Math.floor(u));
    const f = u - i;
    const ra = strand.rest[i], rb = strand.rest[i + 1];
    const oa = strand.off[i], ob = strand.off[i + 1];
    return {
      x: ra.x + (rb.x - ra.x) * f + oa.x + (ob.x - oa.x) * f,
      y: ra.y + (rb.y - ra.y) * f + oa.y + (ob.y - oa.y) * f
    };
  }
  function dirFromS(s){
    s = clamp(s, -0.99, 0.99);
    return { x: s, y: Math.sqrt(1 - s * s), a: Math.asin(s) };
  }

  function buildScene(){
    const L = layout;
    strands = [];
    let first = 0;
    for(let r = 0; r < L.strandsCount; r++){
      const left = L.hooks[r], right = L.hooks[r + 1];
      const halfW = Math.max(0.5 * (right - left), 0.0001);
      const full = L.strandsCount === 1 ? 1 : mix(1, DEPTHS[clamp(r, 0, 7)], PRESET.variation);
      const depth = Math.min(Math.min(L.drop / L.h, 0.82) * full, halfW * 6);
      let lo = 0, hi = 5;
      for(let k = 0; k < 18; k++){
        const u = 0.5 * (lo + hi);
        if(halfW * (Math.cosh(u) - 1) < depth * u) lo = u; else hi = u;
      }
      const a = halfW / hi;
      const curve = { left, right, x: left + halfW, a, z: a * Math.sinh(hi), w: depth };
      const count = clamp(Math.round(2 * curve.z * L.h / L.spacing), 1, MAX_BULBS);
      const lamps = [];
      for(let slot = 0; slot < count; slot++){
        const id = first + slot;
        const extra = L.icicles ? 1 + Math.min(5, Math.floor(hash11(id * 5.72 + 4.3) * 6)) : 0;
        const rest = Math.sin((hash11(id * 3.17 + 1.3) - 0.5) * (L.icicles ? 0.055 : 0.4));
        lamps.push({
          id, t: (slot + 0.5) / count, extra, rest,
          omega: (L.icicles ? 11.5 : 14.5) + 3.5 * hash11(id + 0.5),
          tilt: rest, vel: 0, ax: null, ax2: null, ay: null,
          joints: L.icicles ? new Float32Array(6) : null,
          jVel: L.icicles ? new Float32Array(6) : null
        });
      }
      first += count;
      const restLine = [];
      for(let j = 0; j <= NODES; j++){
        const p = drapePx(curve, j / NODES, 1, L.h);
        restLine.push({ x: p.x, y: p.y });
      }
      strands.push({
        r, curve, lamps, rest: restLine,
        // Смещения узлов от покоя (локальная волна от курсора), покой = нули.
        off: restLine.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })),
        fall: entranceOn && !entered ? 0.31 : 1,
        awake: false
      });
    }
  }

  function makeSprite(cssSize, draw){
    const px = Math.max(2, Math.ceil(cssSize * dpr));
    const c = document.createElement("canvas");
    c.width = c.height = px;
    const g = c.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.translate(px / 2, px / 2);
    g.scale(px / cssSize, px / cssSize);
    draw(g, cssSize);
    return { canvas: c, size: px / dpr };
  }
  function makeWallSprite(tint){
    return makeSprite(64, g => {
      const r = 32;
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, rgba(tint, 1));
      gr.addColorStop(0.33, rgba(tint, 0.6));
      gr.addColorStop(0.66, rgba(tint, 0.13));
      gr.addColorStop(0.9, rgba(tint, 0.03));
      gr.addColorStop(1, rgba(tint, 0));
      g.fillStyle = gr;
      g.fillRect(-r, -r, r * 2, r * 2);
    });
  }
  function buildSprites(){
    const L = layout;
    const baseCss = (L.size * 1.9 + 2) * 2;
    const litCss = L.size * 2.7 + 2;
    const glowCss = L.halo * 2 + 2;
    const base = [], lit = [], glow = [], wall = [];
    for(let i = 0; i < 4; i++){
      const tint = L.colors[i % L.colors.length];
      base.push(makeSprite(baseCss, g => {
        const rx = L.size * 0.8, ry = L.size * 1.05;
        const cw = L.size * 0.64, ch = L.size * 0.52;
        g.fillStyle = rgba(mixRgb(L.wireColor, tint, 0.18), 1);
        roundRect(g, -cw / 2, -L.size * 1.17 - ch / 2, cw, ch, L.size * 0.12);
        g.fill();
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        g.fillStyle = rgba([tint[0] * 0.4 + 7, tint[1] * 0.4 + 7, tint[2] * 0.4 + 7], 1);
        g.fill();
        g.strokeStyle = rgba(mixRgb(tint, [255, 255, 255], 0.25), 0.3);
        g.lineWidth = Math.max(0.6, L.size * 0.09);
        g.stroke();
        g.save();
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        g.clip();
        const sx = -rx * 0.35, sy = -ry * 0.38;
        const sg = g.createRadialGradient(sx, sy, 0, sx, sy, rx * 1.15);
        sg.addColorStop(0, "rgba(255,255,255,.5)");
        sg.addColorStop(0.35, "rgba(255,255,255,.16)");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = sg;
        g.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);
        g.restore();
      }));
      lit.push(makeSprite(litCss, g => {
        const rx = L.size * 0.8, ry = L.size * 1.05;
        g.save();
        g.scale(rx, ry);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        const white = mixRgb(tint, [255, 255, 255], 0.5);
        gr.addColorStop(0, rgba(white, 1));
        gr.addColorStop(0.28, rgba(mixRgb(tint, [255, 255, 255], 0.2), 0.95));
        gr.addColorStop(0.62, rgba(tint, 0.8));
        gr.addColorStop(0.88, rgba(tint, 0.35));
        gr.addColorStop(1, rgba(tint, 0));
        g.fillStyle = gr;
        g.beginPath();
        g.arc(0, 0, 1, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }));
      glow.push(makeSprite(glowCss, g => {
        const r = L.halo;
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
        const k = L.glow;
        gr.addColorStop(0, rgba(tint, Math.min(1, 0.63 * k)));
        gr.addColorStop(0.13, rgba(tint, Math.min(1, 0.44 * k)));
        gr.addColorStop(0.26, rgba(tint, Math.min(1, 0.2 * k)));
        gr.addColorStop(0.53, rgba(tint, Math.min(1, 0.04 * k)));
        gr.addColorStop(1, rgba(tint, 0));
        g.fillStyle = gr;
        g.fillRect(-r, -r, r * 2, r * 2);
      }));
      wall.push(makeWallSprite(tint));
    }
    sprites = {
      base, lit, glow, wall,
      baseHalf: base[0].size / 2, litHalf: lit[0].size / 2,
      glowHalf: glow[0].size / 2, wallHalf: wall[0].size / 2
    };
  }

  function measure(){
    const w = Math.max(1, Math.round(canvas.clientWidth || view.innerWidth || 1));
    const nextDpr = Math.min(2, view.devicePixelRatio || 1);
    const nextReduced = motionQuery ? motionQuery.matches : false;
    if(layout && width === w && dpr === nextDpr && reduced === nextReduced) return;
    width = w;
    dpr = nextDpr;
    reduced = nextReduced;
    layout = makeLayout();
    height = layout.h;
    wrap.style.height = height + "px";
    canvas.style.height = height + "px";
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    low = document.createElement("canvas");
    low.width = Math.max(1, Math.ceil(width / 8));
    low.height = Math.max(1, Math.ceil(height / 8));
    lowCtx = low.getContext("2d", { willReadFrequently: true });
    entranceOn = layout.speed > 0;
    const keepEntered = entered;
    buildSprites();
    buildScene();
    if(entranceOn && !keepEntered){
      entered = false;
      entranceAge = 0;
    } else {
      entered = true;
      for(const s of strands) s.fall = 1;
    }
    resetPointer();
    if(!active && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Смещения узлов от покоя: пружина к катенаре + соседняя связь (волна).
  // Двигается только зона у курсора, плавно и без рывков всей верёвки.
  const WAVE_K = 120, WAVE_C = 160, WAVE_D = 8;
  function stepStrand(s, dt){
    let remaining = Math.min(dt, 0.05);
    while(remaining > 0){
      const h = Math.min(remaining, 1 / 60);
      remaining -= h;
      const off = s.off;
      for(let j = 1; j < NODES; j++){
        const o = off[j], l = off[j - 1], r = off[j + 1];
        const ax = -WAVE_K * o.x + WAVE_C * (l.x + r.x - 2 * o.x) - WAVE_D * o.vx;
        const ay = -WAVE_K * o.y + WAVE_C * (l.y + r.y - 2 * o.y) - WAVE_D * o.vy;
        o.vx += ax * h;
        o.vy += ay * h;
        o.x += o.vx * h;
        o.y += o.vy * h;
        const m = Math.hypot(o.x, o.y);
        if(m > 24){
          const k = 24 / m;
          o.x *= k; o.y *= k;
        }
      }
    }
  }
  function updateLamp(s, lamp, fall, dt){
    const L = layout;
    const p = entered ? ropePoint(s, lamp.t) : drapePx(s.curve, lamp.t, fall, L.h);
    if(!entered){
      lamp.tilt = lamp.rest;
      lamp.vel = 0;
      if(lamp.joints){ lamp.joints.fill(0); lamp.jVel.fill(0); }
      lamp.ax = p.x; lamp.ax2 = p.x; lamp.ay = p.y;
      return;
    }
    let accX = 0;
    if(!s.awake || lamp.ax == null){
      lamp.ax = p.x; lamp.ax2 = p.x; lamp.ay = p.y;
    } else {
      const vx = p.x - lamp.ax;
      const prevVx = lamp.ax - lamp.ax2;
      accX = clamp(vx - prevVx, -1.2, 1.2);
      lamp.ax2 = lamp.ax;
      lamp.ax = p.x;
      lamp.ay = p.y;
    }
    const w = lamp.omega;
    if(!L.icicles){
      lamp.vel = clamp(lamp.vel - accX * 0.35, -4, 4);
      const acc = -w * w * (lamp.tilt - lamp.rest) - 4.7 * lamp.vel;
      lamp.vel += acc * dt;
      lamp.tilt += lamp.vel * dt;
      if(lamp.tilt > 0.86){ lamp.tilt = 0.86; lamp.vel = -Math.abs(lamp.vel) * 0.35; }
      else if(lamp.tilt < -0.86){ lamp.tilt = -0.86; lamp.vel = Math.abs(lamp.vel) * 0.35; }
      if(!s.awake && Math.abs(lamp.tilt - lamp.rest) < 0.001 && Math.abs(lamp.vel) < 0.02){
        lamp.tilt = lamp.rest;
        lamp.vel = 0;
      }
    } else {
      lamp.vel = clamp(lamp.vel - accX * 0.22, -3.5, 3.5);
      for(let i = 0; i < 6; i++) lamp.jVel[i] = clamp(lamp.jVel[i] - accX * (i < 3 ? 0.24 : 0.16), -3.5, 3.5);
      lamp.vel += (-w * w * (lamp.tilt - lamp.rest) - 4.7 * lamp.vel) * dt;
      lamp.tilt += lamp.vel * dt;
      lamp.tilt = clamp(lamp.tilt, -0.86, 0.86);
      let settled = !s.awake && Math.abs(lamp.tilt - lamp.rest) < 0.001 && Math.abs(lamp.vel) < 0.02;
      for(let i = 0; i < 6; i++){
        lamp.jVel[i] += (-w * w * lamp.joints[i] - 4.7 * lamp.jVel[i]) * dt;
        lamp.jVel[i] = clamp(lamp.jVel[i], -3.5, 3.5);
        lamp.joints[i] += lamp.jVel[i] * dt;
        lamp.joints[i] = clamp(lamp.joints[i], -0.59, 0.59);
        if(Math.abs(lamp.joints[i]) >= 0.001 || Math.abs(lamp.jVel[i]) >= 0.02) settled = false;
      }
      if(settled){
        lamp.tilt = lamp.rest;
        lamp.vel = 0;
        lamp.joints.fill(0);
        lamp.jVel.fill(0);
      }
    }
  }

  function levelFor(id, b, L){
    const mode = L.animation;
    if(mode === "steady") return 1;
    if(mode === "twinkle"){
      const h1 = hash11(id * 1.618 + 0.37);
      const h2 = hash11(id * 2.414 + 7.1);
      const w1 = 0.5 + 0.5 * Math.sin(animTime * (0.8 + 1.86 * h1) + 6.2832 * h2);
      const w2 = 0.5 + 0.5 * Math.sin(animTime * (2.26 + 1.46 * h2) + 6.2832 * h1);
      return 0.045 + 0.955 * smoothstep(0, 0.35, w1 * w2);
    }
    const phase = fract(id / 15 - animTime * 0.48);
    if(L.icicles){
      const wave = fract(phase + b * 0.096);
      return 0.10 + 0.90 * smoothstep(0, 0.09, wave) * (1 - smoothstep(0.10, 0.42, wave));
    }
    return 0.14 + 0.86 * smoothstep(0, 0.14, phase) * (1 - smoothstep(0.2, 0.77, phase));
  }

  function brush(x, y, prevX, prevY){
    if(!active || !layout || layout.speed <= 0 || !entered) return;
    const rawDx = x - prevX, rawDy = y - prevY;
    const len2 = rawDx * rawDx + rawDy * rawDy;
    if(len2 < 0.25) return;
    const rawLen = Math.sqrt(len2);
    // Резкий рывок курсора ограничиваем: гирлянда качается плавно, без прыжков.
    const k = rawLen > 22 ? 22 / rawLen : 1;
    const dx = rawDx * k, dy = rawDy * k;
    const L = layout;
    for(const s of strands){
      const radius = L.icicles ? 0.11 * L.h : clamp(s.curve.w * 0.65, 0.055, 0.11) * L.h;
      const tapR = radius * 1.1;
      let hit = false;
      for(let j = 1; j < NODES; j++){
        const p = s.rest[j], o = s.off[j];
        const px = p.x + o.x, py = p.y + o.y;
        const t = clamp(((px - prevX) * rawDx + (py - prevY) * rawDy) / len2, 0, 1);
        const qx = prevX + rawDx * t, qy = prevY + rawDy * t;
        const dist = Math.hypot(px - qx, py - qy);
        if(dist < radius){
          const strength = 1 - smoothstep(radius * 0.1, radius, dist);
          o.vx = clamp(o.vx + dx * strength * 7.5, -150, 150);
          o.vy = clamp(o.vy + dy * strength * 7.5, -150, 150);
          hit = true;
        }
      }
      for(const lamp of s.lamps){
        const a = ropePoint(s, lamp.t);
        const t = clamp(((a.x - prevX) * rawDx + (a.y - prevY) * rawDy) / len2, 0, 1);
        const qx = prevX + rawDx * t, qy = prevY + rawDy * t;
        const dist = Math.hypot(a.x - qx, a.y - qy);
        if(dist < tapR){
          const strength = 1 - smoothstep(0, tapR, dist);
          if(!L.icicles){
            lamp.vel = clamp(lamp.vel + dx * strength * 0.16, -3, 3);
          } else {
            lamp.vel = clamp(lamp.vel + dx * strength * 0.05, -2, 2);
            const depth = (qy - a.y) / Math.max(1, L.pitch);
            for(let i = 0; i < 6; i++){
              const wgt = Math.exp(-0.5 * Math.pow((depth - (i + 0.5)) / 1.6, 2));
              lamp.jVel[i] = clamp(lamp.jVel[i] + dx * strength * (0.03 + 0.22 * wgt), -3, 3);
            }
          }
        }
      }
      if(hit) s.awake = true;
    }
  }

  function update(dt){
    const L = layout;
    if(dt <= 0) return;
    animTime += dt * L.speed;
    if(pointer.has){
      if(pointer.prevOver && pointer.over) brush(pointer.x, pointer.y, pointer.lx, pointer.ly);
      pointer.lx = pointer.x; pointer.ly = pointer.y;
      pointer.prevOver = pointer.over;
    }
    if(entranceOn && !entered){
      const duration = mix(0.52, 1, smoothstep(0.12, 0.45, L.drop / L.h));
      entranceAge = Math.min(2, entranceAge + clamp(dt, 0, 0.05) / duration);
      let all = true;
      for(const s of strands){
        const delay = 0.34 * s.r / Math.max(1, L.strandsCount - 1);
        s.fall = 0.31 + 0.69 * smoothstep(0, 0.60, entranceAge - delay);
        if(s.fall < 1) all = false;
      }
      if(all){
        entered = true;
        for(const s of strands) s.fall = 1;
      }
    }
    if(entered){
      for(const s of strands){
        if(!s.awake) continue;
        stepStrand(s, dt);
        let maxM = 0, maxV = 0;
        for(let j = 1; j < NODES; j++){
          const o = s.off[j];
          const m = Math.hypot(o.x, o.y);
          if(m > maxM) maxM = m;
          const v = Math.hypot(o.vx, o.vy);
          if(v > maxV) maxV = v;
        }
        if(maxM < 0.07 && maxV < 2.5){
          for(const o of s.off){ o.x = 0; o.y = 0; o.vx = 0; o.vy = 0; }
          s.awake = false;
        }
      }
    }
    for(const s of strands){
      for(const lamp of s.lamps) updateLamp(s, lamp, s.fall, dt);
    }
  }

  function draw(){
    if(!ctx || !layout) return;
    const L = layout, W = width, H = height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const bulbs = [], links = [], wirePaths = [];
    for(const s of strands){
      const partial = !entered;
      const fall = partial ? s.fall : 1;
      let pathPts;
      if(partial){
        pathPts = [];
        for(let i = 0; i <= 40; i++) pathPts.push(drapePx(s.curve, i / 40, fall, H));
      } else if(!s.awake){
        pathPts = s.rest;
      } else {
        pathPts = s.rest.map((p, i) => ({
          x: p.x + s.off[i].x,
          y: p.y + s.off[i].y
        }));
      }
      wirePaths.push(pathPts);
      for(const lamp of s.lamps){
        const attach = partial ? drapePx(s.curve, lamp.t, fall, H) : ropePoint(s, lamp.t);
        const d0 = dirFromS(lamp.tilt);
        const head = 1.95 * L.size;
        const px = attach.x, py = attach.y;
        let cx = px + d0.x * head, cy = py + d0.y * head;
        links.push(px, py, cx, cy);
        bulbs.push({ x: cx, y: cy, angle: d0.a, color: lamp.id & 3, level: levelFor(lamp.id, 0, L) });
        let prevX = cx, prevY = cy;
        for(let b = 1; b <= lamp.extra; b++){
          const db = dirFromS(lamp.joints ? lamp.joints[b - 1] : 0);
          cx = prevX + db.x * L.pitch;
          cy = prevY + db.y * L.pitch;
          links.push(prevX, prevY, cx, cy);
          bulbs.push({ x: cx, y: cy, angle: db.a, color: (lamp.id + b) & 3, level: levelFor(lamp.id, b, L) });
          prevX = cx; prevY = cy;
        }
      }
    }

    // Отблеск на «стене»: рисуем в низком разрешении, затем растягиваем.
    if(lowCtx && L.wallLight > 0){
      const lw = low.width, lh = low.height;
      const sx = lw / W, sy = lh / H;
      lowCtx.setTransform(1, 0, 0, 1, 0, 0);
      lowCtx.globalCompositeOperation = "source-over";
      lowCtx.globalAlpha = 1;
      lowCtx.clearRect(0, 0, lw, lh);
      lowCtx.globalCompositeOperation = "lighter";
      const wr = L.reach * 3 * sx;
      for(const b of bulbs){
        lowCtx.globalAlpha = clamp(b.level * 0.025, 0, 1);
        const spr = sprites.wall[b.color];
        lowCtx.drawImage(spr.canvas, b.x * sx - wr, b.y * sy - wr, wr * 2, wr * 2);
      }
      lowCtx.globalCompositeOperation = "source-over";
      lowCtx.globalAlpha = 1;
      // Насыщаем отблеск (как hue = radiance - .78*min в шейдере) и гасим к низу.
      const img = lowCtx.getImageData(0, 0, lw, lh);
      const data = img.data;
      for(let y = 0; y < lh; y++){
        const fade = 1 - smoothstep(0.57, 0.995, (y + 0.5) / lh);
        for(let x = 0; x < lw; x++){
          const i = (y * lw + x) * 4;
          const a = data[i + 3];
          if(!a) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const mn = Math.min(r, g, b);
          data[i] = r - 0.6 * mn;
          data[i + 1] = g - 0.6 * mn;
          data[i + 2] = b - 0.6 * mn;
          data[i + 3] = a * fade;
        }
      }
      lowCtx.putImageData(img, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(0.5 * L.wallLight, 0, 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(low, 0, 0, W, H);
      ctx.restore();
    }

    // Провода и цепочки.
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = rgba(L.wireColor, 1);
    ctx.lineWidth = L.wireWidth;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    for(const pts of wirePaths){
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for(let i = 1; i < pts.length - 1; i++){
        const p0 = pts[i], p1 = pts[i + 1];
        ctx.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
    if(links.length){
      ctx.beginPath();
      for(let i = 0; i < links.length; i += 4){
        ctx.moveTo(links[i], links[i + 1]);
        ctx.lineTo(links[i + 2], links[i + 3]);
      }
      ctx.stroke();
    }

    // Ореол — аддитивно под стеклом; сама колба и свет внутри — обычным блендом.
    ctx.globalCompositeOperation = "lighter";
    for(const b of bulbs){
      const spr = sprites.glow[b.color];
      ctx.globalAlpha = clamp(b.level, 0, 1);
      ctx.drawImage(spr.canvas, b.x - sprites.glowHalf, b.y - sprites.glowHalf, spr.size, spr.size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    for(const b of bulbs){
      const spr = sprites.base[b.color];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(-b.angle);
      ctx.drawImage(spr.canvas, -sprites.baseHalf, -sprites.baseHalf, spr.size, spr.size);
      ctx.restore();
    }
    for(const b of bulbs){
      const spr = sprites.lit[b.color];
      ctx.globalAlpha = clamp(b.level, 0, 1);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(-b.angle);
      ctx.drawImage(spr.canvas, -sprites.litHalf, -sprites.litHalf, spr.size, spr.size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function frame(ts){
    rafId = null;
    if(!active) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0, 0.05) : 0;
    lastTs = ts;
    update(dt);
    draw();
    if(active) rafId = view.requestAnimationFrame(frame);
  }
  function start(){
    if(active) return;
    active = true;
    lastTs = 0;
    rafId = view.requestAnimationFrame(frame);
  }
  function stop(){
    active = false;
    if(rafId != null) view.cancelAnimationFrame(rafId);
    rafId = null;
  }
  function resetIntro(){
    if(!layout) return;
    entranceOn = layout.speed > 0;
    entranceAge = 0;
    entered = !entranceOn;
    animTime = 0;
    buildScene();
  }
  function setVisible(on, instant){
    if(!layout) measure();
    if(hideTimer){ view.clearTimeout(hideTimer); hideTimer = 0; }
    const noAnim = instant || reduced;
    if(on){
      wrap.style.visibility = "";
      resetIntro();
      resetPointer();
      start();
      wrap.classList.remove("is-off");
    } else {
      resetPointer();
      wrap.classList.add("is-off");
      if(noAnim || !active){
        stop();
        wrap.style.visibility = "hidden";
      } else {
        hideTimer = view.setTimeout(() => {
          hideTimer = 0;
          stop();
          wrap.style.visibility = "hidden";
        }, 580);
      }
    }
  }

  function onPointerMove(e){
    if(!layout) return;
    // Полотно прибито к верху документа, поэтому координаты курсора — в координатах страницы.
    const x = e.clientX, y = e.clientY + (view.scrollY || 0);
    pointer.x = x; pointer.y = y;
    pointer.over = x >= -40 && x <= width + 40 && y >= -40 && y <= height + 120;
    if(!pointer.has){
      pointer.has = true;
      pointer.lx = x; pointer.ly = y;
      pointer.prevOver = pointer.over;
    }
  }
  view.addEventListener("pointermove", onPointerMove, { passive: true });
  if(motionQuery && motionQuery.addEventListener){
    motionQuery.addEventListener("change", () => measure());
  }
  if(typeof ResizeObserver !== "undefined"){
    new ResizeObserver(measure).observe(canvas);
  } else {
    view.addEventListener("resize", measure);
  }
  measure();

  return { setVisible };
}

const GARLAND_LABELS = { en: "Garland", ru: "Гирлянда" };
function garlandButtonHtml(lang){
  const label = GARLAND_LABELS[lang === "ru" ? "ru" : "en"];
  return `<button type="button" class="fx-toggle${garlandOn ? " is-active" : ""}" data-garland-toggle aria-pressed="${garlandOn}" aria-label="${label}" title="${label}">` +
    `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
      `<path d="M2 3.8c3.4 2.7 6.7 3.6 10 3.6s6.6-.9 10-3.6"/>` +
      `<path d="M12 7.4v1.3"/>` +
      `<rect x="9.2" y="8.7" width="5.6" height="3.2" rx="1.2"/>` +
      `<path d="M12 11.9c-2.4 0-4.1 1.9-4.1 4.3 0 2.1 1.5 3.6 4.1 3.6s4.1-1.5 4.1-3.6c0-2.4-1.7-4.3-4.1-4.3Z"/>` +
    `</svg>` +
  `</button>`;
}
document.addEventListener("click", e => {
  const btn = e.target && e.target.closest ? e.target.closest("[data-garland-toggle]") : null;
  if(btn) setGarland(!garlandOn);
});
if(document.body) initGarland(); else document.addEventListener("DOMContentLoaded", initGarland);
window.HolidaysGarland = { buttonHtml: garlandButtonHtml, setEnabled: setGarland, isEnabled: () => garlandOn };
})();
