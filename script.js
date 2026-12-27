const template = document.getElementById('card-template');
const fmt = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));

let currentUnit = 'C';
const toUnit = (c) => (currentUnit === 'F' ? Math.round((c * 9) / 5 + 32) : c);
const fmtWind = (kmh) => (currentUnit === 'F' ? `${Math.round(kmh * 0.621371)} mph` : `${kmh} km/h`);

/* ---------- Weather data (stored in Celsius & km/h) ---------- */
const DAY = {
  sunny: {
    city: 'Mumbai', temp: 31, hi: 33, lo: 26, cond: 'Sunny',
    hum: '42%', wind: 9, feels: 34, uv: '8 High', vis: '16 km', press: '1014 hPa',
    hours: [['Now', 'sun', 31], ['1 PM', 'sun', 32], ['2 PM', 'cloud-sun', 33], ['3 PM', 'sun', 32], ['4 PM', 'cloud-sun', 30]]
  },
  cloudy: {
    city: 'San Francisco', temp: 18, hi: 20, lo: 13, cond: 'Mostly Cloudy',
    hum: '68%', wind: 19, feels: 17, uv: '3 Mod', vis: '11 km', press: '1018 hPa',
    hours: [['Now', 'cloud', 18], ['1 PM', 'cloud', 19], ['2 PM', 'cloud-sun', 20], ['3 PM', 'cloud', 19], ['4 PM', 'cloud', 17]]
  },
  rainy: {
    city: 'London', temp: 14, hi: 16, lo: 11, cond: 'Light Rain',
    hum: '88%', wind: 18, feels: 12, uv: '2 Low', vis: '6 km', press: '1004 hPa',
    hours: [['Now', 'rain', 14], ['1 PM', 'rain', 14], ['2 PM', 'cloud', 15], ['3 PM', 'rain', 13], ['4 PM', 'rain', 12]]
  },
  snowy: {
    city: 'Zurich', temp: -3, hi: 0, lo: -6, cond: 'Snowfall',
    hum: '74%', wind: 12, feels: -8, uv: '1 Low', vis: '3 km', press: '1009 hPa',
    hours: [['Now', 'snow', -3], ['1 PM', 'snow', -2], ['2 PM', 'cloud', -1], ['3 PM', 'snow', -3], ['4 PM', 'snow', -4]]
  },
  stormy: {
    city: 'Miami', temp: 24, hi: 27, lo: 22, cond: 'Thunderstorm',
    hum: '94%', wind: 42, feels: 26, uv: '1 Low', vis: '4 km', press: '996 hPa',
    hours: [['Now', 'storm', 24], ['1 PM', 'storm', 24], ['2 PM', 'rain', 25], ['3 PM', 'storm', 23], ['4 PM', 'rain', 23]]
  }
};

const NIGHT = {
  sunny: {
    city: 'Mumbai', temp: 24, hi: 33, lo: 24, cond: 'Clear Night',
    hum: '68%', wind: 6, feels: 25, uv: '0 Low', vis: '14 km', press: '1015 hPa',
    hours: [['Now', 'moon', 24], ['10 PM', 'moon', 24], ['11 PM', 'cloud-moon', 23], ['12 AM', 'moon', 23], ['1 AM', 'moon', 22]]
  },
  cloudy: {
    city: 'San Francisco', temp: 14, hi: 20, lo: 12, cond: 'Overcast Night',
    hum: '76%', wind: 15, feels: 13, uv: '0 Low', vis: '9 km', press: '1019 hPa',
    hours: [['Now', 'cloud', 14], ['10 PM', 'cloud-moon', 14], ['11 PM', 'cloud', 13], ['12 AM', 'cloud', 13], ['1 AM', 'cloud', 12]]
  },
  rainy: {
    city: 'London', temp: 10, hi: 16, lo: 9, cond: 'Light Rain',
    hum: '91%', wind: 16, feels: 8, uv: '0 Low', vis: '5 km', press: '1003 hPa',
    hours: [['Now', 'rain', 10], ['10 PM', 'rain', 10], ['11 PM', 'cloud', 9], ['12 AM', 'rain', 9], ['1 AM', 'rain', 9]]
  },
  snowy: {
    city: 'Zurich', temp: -7, hi: 0, lo: -8, cond: 'Snowfall',
    hum: '80%', wind: 10, feels: -12, uv: '0 Low', vis: '2 km', press: '1010 hPa',
    hours: [['Now', 'snow', -7], ['10 PM', 'snow', -7], ['11 PM', 'cloud', -8], ['12 AM', 'snow', -8], ['1 AM', 'snow', -8]]
  },
  stormy: {
    city: 'Miami', temp: 22, hi: 27, lo: 21, cond: 'Thunderstorm',
    hum: '96%', wind: 46, feels: 23, uv: '0 Low', vis: '3 km', press: '995 hPa',
    hours: [['Now', 'storm', 22], ['10 PM', 'storm', 22], ['11 PM', 'rain', 21], ['12 AM', 'storm', 21], ['1 AM', 'rain', 21]]
  }
};

/* Particle settings for each weather */
const FX = {
  sunny:  { type: null,   count: 0,   wind: 0,    speed: 1 },
  cloudy: { type: 'mist', count: 24,  wind: 14,   speed: 1 },
  rainy:  { type: 'rain', count: 160, wind: -80,  speed: 1 },
  snowy:  { type: 'snow', count: 130, wind: 20,   speed: 1 },
  stormy: { type: 'rain', count: 300, wind: -300, speed: 1.35, lightning: true }
};

function swapText(node, text, delay = 0) {
  node.textContent = text;
  node.style.animationDelay = delay + 'ms';
  node.classList.remove('rise');
  void node.offsetWidth;
  node.classList.add('rise');
}

const controllers = [];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Single weather card ---------- */
function createWidget(widget) {
  widget.appendChild(template.content.cloneNode(true));
  const card = widget.querySelector('.card');
  const el = {};
  widget.querySelectorAll('[data-el]').forEach((n) => (el[n.dataset.el] = n));
  const { panel, seg, flash, fx: canvas } = el;
  const ctx = canvas.getContext('2d');
  const buttons = widget.querySelectorAll('.seg button');
  let isDark = widget.dataset.theme === 'dark';
  let current = 'sunny';
  let tempRaf = null;
  let rafId = null;

  // Build stars once; CSS shows them only in dark mode
  for (let i = 0; i < 70; i++) {
    const star = document.createElement('i');
    const size = Math.random() < 0.15 ? 2.2 : 1 + Math.random();
    star.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
      `--o:${0.4 + Math.random() * 0.6};animation-delay:${-Math.random() * 3}s;animation-duration:${2 + Math.random() * 3}s`;
    el.stars.appendChild(star);
  }

  el.date.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'short', day: 'numeric', month: 'short'
  });

  function updateModeChrome() {
    el.modeLabel.textContent = isDark ? 'Nighttime' : 'Daytime';
    buttons[0].innerHTML = isDark
      ? '<svg class="ico"><use href="#i-moon"/></svg>Clear'
      : '<svg class="ico"><use href="#i-sun"/></svg>Sunny';
  }

  function animateTemp(to) {
    if (tempRaf) cancelAnimationFrame(tempRaf);
    const from = Number(el.temp.dataset.value ?? to);
    const start = performance.now();
    el.temp.dataset.value = to;

    if (reduceMotion) {
      el.temp.textContent = fmt(to);
      return;
    }

    function step(now) {
      const p = Math.min((now - start) / 680, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.temp.textContent = fmt(Math.round(from + (to - from) * eased));
      if (p < 1) tempRaf = requestAnimationFrame(step);
    }
    tempRaf = requestAnimationFrame(step);
  }

  function renderHours(hours) {
    el.hours.innerHTML = hours.map(([time, icon, t], i) => `
      <div class="hour ${i === 0 ? 'now' : ''}" style="animation-delay:${80 + i * 50}ms">
        <span>${time}</span>
        <svg class="ico ico-${icon}"><use href="#i-${icon}"/></svg>
        <span class="t">${fmt(toUnit(t))}°</span>
      </div>`).join('');
  }

  function setWeather(type, { keepTextAnim = true } = {}) {
    const DATA = isDark ? NIGHT : DAY;
    const d = DATA[type];
    current = type;
    widget.dataset.weather = type;

    buttons.forEach((btn, i) => {
      const on = btn.dataset.weather === type;
      btn.classList.toggle('active', on);
      if (on) seg.style.setProperty('--i', i);
    });

    const hlText = `H:${fmt(toUnit(d.hi))}°  L:${fmt(toUnit(d.lo))}°`;
    const feelsText = `${fmt(toUnit(d.feels))}°${currentUnit}`;
    const windText = fmtWind(d.wind);

    animateTemp(toUnit(d.temp));
    if (keepTextAnim) {
      swapText(el.city, d.city);
      swapText(el.cond, d.cond, 50);
      swapText(el.hl, hlText, 90);
      swapText(el.hum, d.hum, 60);
      swapText(el.wind, windText, 110);
      swapText(el.feels, feelsText, 160);
      swapText(el.uv, d.uv, 80);
      swapText(el.vis, d.vis, 120);
      swapText(el.press, d.press, 160);
    } else {
      el.hl.textContent = hlText;
      el.wind.textContent = windText;
      el.feels.textContent = feelsText;
    }
    renderHours(d.hours);
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.weather !== current) setWeather(btn.dataset.weather);
    });
  });

  /* ---------- Canvas effects ---------- */
  let W = 0, H = 0, panelTop = 0, panelL = 0, panelR = 0;
  let particles = [];
  let splashes = [];
  let ripples = [];
  let bolts = [];
  let wind = 0;
  let nextBolt = 1.4;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = card.clientWidth;
    H = card.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    panelTop = panel.offsetTop;
    panelL = panel.offsetLeft;
    panelR = panelL + panel.offsetWidth;
  }

  function makeParticle(type, scatter) {
    const z = 0.35 + Math.random() * 0.65;
    const p = {
      type, z,
      x: Math.random() * (W + 160) - 80,
      y: scatter ? Math.random() * H : -20 - Math.random() * 80,
      alpha: 0,
      dying: false
    };
    if (type === 'rain') {
      p.len = 10 + 20 * z;
      p.vy = 650 + 700 * z;
      p.width = 0.6 + 0.9 * z;
    } else if (type === 'snow') {
      p.r = 0.8 + 2.6 * z;
      p.vy = 18 + 44 * z;
      p.phase = Math.random() * Math.PI * 2;
      p.sway = 8 + 18 * z;
    } else {
      // Soft atmospheric mist wisps for Cloudy
      p.r = 28 + 42 * z;
      p.vy = 3 + 5 * z;
      p.y = scatter ? Math.random() * (panelTop + 40) : Math.random() * (panelTop - 40);
      p.phase = Math.random() * Math.PI * 2;
    }
    return p;
  }

  const overGlass = (p) => (p.y > panelTop && p.x > panelL && p.x < panelR ? 0.55 : 1);

  function respawn(p) {
    p.x = p.type === 'mist' ? -80 : Math.random() * (W + 160) - 80;
    p.y = p.type === 'mist' ? Math.random() * (panelTop - 20) : -20 - Math.random() * 60;
  }

  function splash(x, y, z) {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      splashes.push({
        x, y,
        vx: (Math.random() - 0.5) * 160,
        vy: -(90 + Math.random() * 140) * z,
        r: 0.9 + Math.random() * 0.9,
        life: 1
      });
    }
    ripples.push({ x, y, life: 1 });
  }

  function makeBolt() {
    let x = W * (0.25 + Math.random() * 0.5);
    let y = 260;
    const end = panelTop - 6;
    const pts = [[x, y]];
    const branches = [];

    while (y < end) {
      y = Math.min(y + 10 + Math.random() * 18, end);
      x += (Math.random() - 0.5) * 34;
      pts.push([x, y]);

      if (Math.random() < 0.2) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        const b = [[x, y]];
        let bx = x, by = y;
        for (let i = 0; i < 3 + Math.random() * 4; i++) {
          bx += dir * (6 + Math.random() * 16);
          by += 8 + Math.random() * 14;
          b.push([bx, by]);
        }
        branches.push(b);
      }
    }
    return { pts, branches, life: 1 };
  }

  function strokePath(pts, width, alpha) {
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(235, 240, 255, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }

  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    const fx = FX[current];
    wind += (fx.wind - wind) * Math.min(dt * 2, 1);
    ctx.clearRect(0, 0, W, H);

    let alive = 0;
    for (const p of particles) if (!p.dying && p.type === fx.type) alive++;
    if (fx.type && alive < fx.count) {
      const n = Math.min(fx.count - alive, Math.ceil(fx.count * dt * 1.8));
      for (let i = 0; i < n; i++) particles.push(makeParticle(fx.type, true));
      alive += n;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.type !== fx.type) p.dying = true;

      p.alpha = p.dying ? p.alpha - dt * 2.5 : Math.min(1, p.alpha + dt * 2);
      if (p.dying && p.alpha <= 0) { particles.splice(i, 1); continue; }

      let out = false;

      if (p.type === 'rain') {
        const vy = p.vy * fx.speed;
        const prevY = p.y;
        p.y += vy * dt;
        p.x += wind * p.z * dt;

        if (p.z > 0.75 && prevY < panelTop && p.y >= panelTop && p.x > panelL + 12 && p.x < panelR - 12) {
          splash(p.x, panelTop, p.z);
          out = true;
        } else if (p.y - p.len > H) {
          out = true;
        }

        if (!out) {
          const dx = (wind * p.z) / vy * p.len;
          ctx.lineWidth = p.width;
          ctx.strokeStyle = `rgba(215, 228, 255, ${(0.15 + 0.5 * p.z) * p.alpha * overGlass(p)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - dx, p.y - p.len);
          ctx.stroke();
        }
      } else if (p.type === 'snow') {
        p.phase += dt * 1.3;
        p.y += p.vy * dt;
        p.x += (wind * p.z + Math.cos(p.phase) * p.sway) * dt;
        if (p.y - p.r > H) out = true;

        if (!out) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.3 + 0.65 * p.z) * p.alpha * overGlass(p)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        p.phase += dt * 0.4;
        p.x += (wind * p.z + Math.sin(p.phase) * 4) * dt;
        if (p.x - p.r > W + 40) out = true;
        if (!out) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(232, 240, 252, ${0.09 * p.alpha})`);
          grad.addColorStop(1, 'rgba(232, 240, 252, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (p.type !== 'mist') {
        if (p.x < -80) p.x += W + 160;
        else if (p.x > W + 80) p.x -= W + 160;
      }

      if (out) {
        if (p.dying || alive > fx.count) { particles.splice(i, 1); alive--; }
        else respawn(p);
      }
    }

    // Ripples
    ctx.lineWidth = 1;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.life -= dt * 3;
      if (r.life <= 0) { ripples.splice(i, 1); continue; }
      const size = (1 - r.life) * 9 + 2;
      ctx.strokeStyle = `rgba(235, 242, 255, ${r.life * 0.7})`;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, size, size * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Splashes
    ctx.fillStyle = 'rgb(235, 242, 255)';
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.vy += 900 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 2.2;
      if (s.life <= 0 || s.y > panelTop + 1) { splashes.splice(i, 1); continue; }
      ctx.globalAlpha = s.life * 0.95;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Lightning (gentle frequency for comfort)
    if (fx.lightning && !reduceMotion) {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        bolts.push(makeBolt());
        nextBolt = 2.8 + Math.random() * 3.2;
      }
    }

    let lit = 0;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(170, 195, 255, 0.95)';
    ctx.shadowBlur = 22;
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      const a = b.life * (0.55 + Math.random() * 0.45);
      strokePath(b.pts, 2.5, a);
      b.branches.forEach((br) => strokePath(br, 1.2, a * 0.7));
      lit = Math.max(lit, a);
      b.life -= dt * 2.8;
      if (b.life <= 0) bolts.splice(i, 1);
    }
    ctx.restore();

    flash.style.opacity = lit * 0.36;
    card.style.setProperty('--lit', lit.toFixed(3));

    if (!reduceMotion) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function setTheme(mode) {
    const nextDark = mode === 'dark';
    isDark = nextDark;
    widget.dataset.theme = mode;
    widget.classList.toggle('dark', isDark);
    document.documentElement.dataset.theme = mode;
    document.body.dataset.theme = mode;

    // Reset transient storm flash/bolts cleanly on mode switch without duplicating RAF
    bolts.length = 0;
    splashes.length = 0;
    ripples.length = 0;
    flash.style.opacity = 0;
    card.style.setProperty('--lit', '0');

    updateModeChrome();
    setWeather(current, { keepTextAnim: true });
    resize();
    if (!reduceMotion && rafId === null) {
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  controllers.push({
    refreshUnit: () => setWeather(current, { keepTextAnim: false }),
    setTheme
  });

  updateModeChrome();
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  document.body.dataset.theme = isDark ? 'dark' : 'light';
  setWeather('sunny');
  resize();
  new ResizeObserver(resize).observe(panel);
  window.addEventListener('resize', resize);
  if (!reduceMotion) {
    rafId = requestAnimationFrame(frame);
  }
}

createWidget(document.getElementById('weatherWidget'));

/* ---------- Global °C / °F toggle ---------- */
const unitSwitch = document.querySelector('.unit-switch');
const unitButtons = document.querySelectorAll('.unit-switch button');
unitButtons.forEach((btn, index) => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.unit;
    if (next === currentUnit) return;
    currentUnit = next;
    unitSwitch.style.setProperty('--i', String(index));
    unitButtons.forEach((b) => {
      const active = b.dataset.unit === currentUnit;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    controllers.forEach((c) => c.refreshUnit());
  });
});

/* ---------- Light / Dark mode toggle ---------- */
let currentView = 'light';
const themeSwitch = document.querySelector('.theme-switch');
const viewButtons = document.querySelectorAll('.theme-switch button');
viewButtons.forEach((btn, index) => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    if (view === currentView) return;
    currentView = view;
    themeSwitch.style.setProperty('--i', String(index));
    viewButtons.forEach((b) => {
      const active = b.dataset.view === view;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    controllers.forEach((c) => c.setTheme(view));
  });
});
