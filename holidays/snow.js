// Снег для rusub: отдельный модуль (canvas, кнопка, состояние).
// Порт ядра react-snow (MIT, github.com/jasondecamp/react-snow).
(function(){
// Эффект как <Snow density={0.3} speed={80} speedVariation={0.2} wind={50}
// windVariation={0.55} size={[1, 8]} opacity={[0.2, 1]} groundTime={[20, 30]} />.
// Лишние опции библиотеки (svg/png-снежинки, rotate, twinkle, followPointer,
// цвет-диапазон) не переносил — здесь дефолтные белые точки.
const SNOW_OPTIONS = {
  density: 0.3,
  maxFlakes: 1000,
  speed: 80,
  speedVariation: 0.2,
  wind: 50,
  windVariation: 0.55,
  size: [1, 8],
  opacity: [0.2, 1],
  groundTime: [20, 30],
  color: "#fff"
};
function loadSnowOn(){
  try{ return localStorage.getItem("rusub-snow") !== "off"; }catch{ return true; }
}
let snowOn = loadSnowOn();
let snowApi = null;

function createSnow(canvas){
  const ctx = canvas.getContext("2d");
  const view = window;
  const O = SNOW_OPTIONS;
  const lerp = (a, b, t) => a + (b - a) * t;
  const depthFactor = d => 0.7 + 0.6 * d;
  const signed = () => Math.random() * 2 - 1;
  const maxStep = 0.1, areaUnit = 10000, groundCapPer100px = 2, minFallFraction = 0.15;
  const maxSwayAmplitude = 12, meltDuration = 0.75, midAirMeltRate = 0.02, maxRestOffset = 3;

  let width = 0, height = 0, pixelRatio = 1;
  let running = false, frame = null, lastTime = null;
  let sprite = null;
  let flakes = [], pool = [], landings = 0;
  let reducedMotion = false;
  const motionQuery = view.matchMedia ? view.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const onMotionChange = () => { reducedMotion = motionQuery ? motionQuery.matches : false; };
  onMotionChange();
  if(motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);

  // При prefers-reduced-motion react-snow режет скорость и ветер.
  const opts = () => reducedMotion
    ? { ...O, speed: Math.min(O.speed, 20), wind: Math.max(-10, Math.min(10, O.wind)) }
    : O;

  const flakeSize = f => lerp(O.size[0], O.size[1], f.depth);
  const targetCount = () => Math.min(O.maxFlakes, Math.round(O.density * width * height / areaUnit));
  const groundCap = () => Math.max(1, Math.round(groundCapPer100px * width / 100));
  const swayAmplitude = (f, o) => o.windVariation * maxSwayAmplitude * depthFactor(f.depth);
  const fallSpeed = (f, o) => {
    const base = o.speed * depthFactor(f.depth);
    return Math.max(base * minFallFraction, base * (1 + o.speedVariation * f.speedOffset));
  };
  const driftSpeed = (f, o) => (o.wind + o.windVariation * o.speed * 0.5 * f.windOffset) * depthFactor(f.depth);
  const groundY = f => height - f.restOffset - flakeSize(f) / 2;

  const spawn = (spread) => {
    const f = pool.pop() || {};
    f.depth = Math.random();
    f.speedOffset = signed();
    f.windOffset = signed();
    f.swayPhase = Math.random() * Math.PI * 2;
    f.swayRate = lerp(0.15, 0.45, Math.random()) * Math.PI * 2;
    f.restOffset = Math.random() * maxRestOffset;
    f.x = Math.random() * width;
    f.y = spread == null ? Math.random() * height : -flakeSize(f) - Math.random() * spread;
    f.state = "falling";
    f.airborne = true;
    f.timer = 0;
    f.meltDuration = 0;
    f.shrink = false;
    f.landedAt = 0;
    flakes.push(f);
  };

  const remove = (index) => {
    const last = flakes.pop();
    if(last == null) return;
    if(index < flakes.length){
      pool.push(flakes[index]);
      flakes[index] = last;
    } else {
      pool.push(last);
    }
  };

  const startMelting = f => {
    f.state = "melting";
    f.timer = 0;
    f.shrink = true;
    f.meltDuration = meltDuration;
  };

  const move = (f, dt, o) => {
    f.y += fallSpeed(f, o) * dt;
    f.x += driftSpeed(f, o) * dt;
    f.swayPhase += f.swayRate * dt;
    const margin = flakeSize(f) + swayAmplitude(f, o);
    if(f.x > width + margin) f.x = -margin;
    else if(f.x < -margin) f.x = width + margin;
  };

  const step = rawDt => {
    const o = opts();
    const dt = Math.min(Math.max(rawDt, 0), maxStep);
    if(running && width > 0 && height > 0){
      let falling = 0;
      for(const f of flakes) if(f.state === "falling") falling++;
      const target = targetCount();
      const deficit = target - falling;
      if(deficit > 0){
        const spread = height * (deficit / target);
        for(let i = 0; i < deficit; i++) spawn(spread);
      }
    }
    for(let i = flakes.length - 1; i >= 0; i--){
      const f = flakes[i];
      if(f.state === "falling"){
        move(f, dt, o);
        if(f.y >= groundY(f)){
          f.x += swayAmplitude(f, o) * Math.sin(f.swayPhase);
          f.y = groundY(f);
          f.state = "grounded";
          f.airborne = false;
          f.timer = lerp(O.groundTime[0], O.groundTime[1], Math.random());
          f.landedAt = ++landings;
          continue;
        }
        if(f.depth < 0.5 && Math.random() < midAirMeltRate * dt) startMelting(f);
      } else if(f.state === "grounded"){
        f.timer -= dt;
        if(f.timer <= 0) startMelting(f);
      } else {
        if(f.airborne) move(f, dt, o);
        f.timer += dt / f.meltDuration;
        if(f.timer >= 1) remove(i);
      }
    }
    let grounded = 0;
    for(const f of flakes) if(f.state === "grounded") grounded++;
    const cap = groundCap();
    while(grounded > cap){
      let oldest = null;
      for(const f of flakes){
        if(f.state === "grounded" && (oldest == null || f.landedAt < oldest.landedAt)) oldest = f;
      }
      if(oldest == null) break;
      startMelting(oldest);
      grounded--;
    }
  };

  const buildSprite = () => {
    const pixelSize = Math.max(2, Math.ceil(O.size[1] * pixelRatio * 2));
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = pixelSize;
    const sctx = sprite.getContext("2d");
    if(!sctx) return;
    const r = pixelSize / 2;
    sctx.fillStyle = O.color;
    sctx.beginPath();
    sctx.arc(r, r, r, 0, Math.PI * 2);
    sctx.fill();
    const mask = sctx.createRadialGradient(r, r, 0, r, r, r);
    mask.addColorStop(0, "rgba(255,255,255,1)");
    mask.addColorStop(0.55, "rgba(255,255,255,1)");
    mask.addColorStop(1, "rgba(255,255,255,0)");
    sctx.globalCompositeOperation = "destination-in";
    sctx.fillStyle = mask;
    sctx.fillRect(0, 0, pixelSize, pixelSize);
  };

  const draw = () => {
    if(!ctx) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if(!sprite) return;
    const o = opts();
    for(const f of flakes){
      const progress = f.state === "melting" ? Math.min(1, f.timer) : 0;
      const scale = f.shrink ? 1 - progress * 0.7 : 1;
      const alpha = lerp(O.opacity[0], O.opacity[1], f.depth) * (1 - progress);
      const size = flakeSize(f) * scale;
      if(alpha <= 0 || size <= 0) continue;
      const x = f.airborne ? f.x + swayAmplitude(f, o) * Math.sin(f.swayPhase) : f.x;
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, x - size / 2, f.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };

  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const pr = view.devicePixelRatio || 1;
    const ratioChanged = pr !== pixelRatio;
    pixelRatio = pr;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    if(!sprite || ratioChanged) buildSprite();
    draw();
  };

  if(typeof ResizeObserver !== "undefined"){
    new ResizeObserver(measure).observe(canvas);
  } else {
    view.addEventListener("resize", measure);
  }

  const tick = time => {
    frame = null;
    const dt = lastTime == null ? 0 : (time - lastTime) / 1000;
    lastTime = time;
    step(dt);
    draw();
    if(running) frame = view.requestAnimationFrame(tick);
  };

  const wake = () => {
    if(!running || frame != null) return;
    lastTime = null;
    frame = view.requestAnimationFrame(tick);
  };

  const stop = () => {
    if(frame != null) view.cancelAnimationFrame(frame);
    frame = null;
    flakes = [];
    pool = [];
    if(ctx){
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return {
    setRunning: (next) => {
      running = Boolean(next);
      if(running){
        canvas.style.display = "";
        measure();
        wake();
      } else {
        stop();
        canvas.style.display = "none";
      }
    }
  };
}

function setSnow(next){
  snowOn = Boolean(next);
  try{ localStorage.setItem("rusub-snow", snowOn ? "on" : "off"); }catch{}
  if(snowApi) snowApi.setRunning(snowOn);
  document.querySelectorAll("[data-snow-toggle]").forEach(btn => {
    btn.classList.toggle("is-active", snowOn);
    btn.setAttribute("aria-pressed", String(snowOn));
  });
}

function initSnow(){
  const canvas = document.createElement("canvas");
  canvas.id = "snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  snowApi = createSnow(canvas);
  snowApi.setRunning(snowOn);
}

const SNOW_LABELS = { en: "Snow", ru: "Снег" };
function snowButtonHtml(lang){
  const label = SNOW_LABELS[lang === "ru" ? "ru" : "en"];
  return `<button type="button" class="fx-toggle${snowOn ? " is-active" : ""}" data-snow-toggle aria-pressed="${snowOn}" aria-label="${label}" title="${label}">` +
    `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">` +
      `<path d="M12 2v20M12 6l-2.3-2.3M12 6l2.3-2.3M12 18l-2.3 2.3M12 18l2.3 2.3"/>` +
      `<path d="M12 2v20M12 6l-2.3-2.3M12 6l2.3-2.3M12 18l-2.3 2.3M12 18l2.3 2.3" transform="rotate(60 12 12)"/>` +
      `<path d="M12 2v20M12 6l-2.3-2.3M12 6l2.3-2.3M12 18l-2.3 2.3M12 18l2.3 2.3" transform="rotate(120 12 12)"/>` +
    `</svg>` +
  `</button>`;
}
document.addEventListener("click", e => {
  const btn = e.target && e.target.closest ? e.target.closest("[data-snow-toggle]") : null;
  if(btn) setSnow(!snowOn);
});
if(document.body) initSnow(); else document.addEventListener("DOMContentLoaded", initSnow);
window.HolidaysSnow = { buttonHtml: snowButtonHtml, setEnabled: setSnow, isEnabled: () => snowOn };
})();
