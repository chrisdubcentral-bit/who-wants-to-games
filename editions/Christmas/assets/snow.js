/* Christmas edition: falling snow on the front page. Draws on a canvas inside the [data-snow] element (index.html).
   Stops whenever the front page isn't showing or the tab is hidden, and holds still if the device asks for less motion. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // Three depths: far flakes are small, slow and faint; near ones are bigger, softer and quicker
  const LAYERS = [
    { share: 0.58, r: [0.9, 1.8], speed: [16, 30], alpha: [0.45, 0.8], sway: 8 },
    { share: 0.32, r: [2, 3.6], speed: [32, 54], alpha: [0.6, 0.92], sway: 16 },
    { share: 0.10, r: [4.4, 7.5], speed: [58, 92], alpha: [0.28, 0.5], sway: 28 },
  ];
  const rand = (a, b) => a + Math.random() * (b - a);

  // One soft white dot, drawn at every size
  const dot = document.createElement('canvas');
  dot.width = dot.height = 48;
  const d = dot.getContext('2d');
  const g = d.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, '#fff'); g.addColorStop(0.45, 'rgba(255,255,255,.92)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  d.fillStyle = g; d.fillRect(0, 0, 48, 48);

  const el = document.querySelector('[data-snow]');
  if (el) {
    const canvas = document.createElement('canvas');
    el.append(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, flakes = [], last = 0, raf = 0;

    const make = (layer) => ({
      layer, x: Math.random() * w, y: Math.random() * h, r: rand(...layer.r), speed: rand(...layer.speed),
      alpha: rand(...layer.alpha), phase: rand(0, 6.28), turn: rand(0.4, 1.1),
    });

    function fit() {
      const nw = el.clientWidth, nh = el.clientHeight;
      if (!nw || !nh || (nw === w && nh === h)) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      // Keep the flakes where they were, stretched to the new size
      for (const f of flakes) { f.x *= nw / (w || nw); f.y *= nh / (h || nh); }
      w = nw; h = nh;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(30, Math.min(420, Math.round((w * h) / 5200)));
      flakes = LAYERS.flatMap((l) => {
        const have = flakes.filter((f) => f.layer === l).slice(0, Math.round(count * l.share));
        while (have.length < Math.round(count * l.share)) have.push(make(l));
        return have;
      });
      draw(0);
    }

    function draw(now) {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const x = f.x + Math.sin(now / 1000 * f.turn + f.phase) * f.layer.sway;
        const s = f.r * 2.6;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(dot, x - s / 2, f.y - s / 2, s, s);
      }
    }

    function step(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // A breeze that comes and goes
      const wind = Math.sin(now / 9000) * 10 + Math.max(0, Math.sin(now / 5300)) * 14;
      for (const f of flakes) {
        f.x += (wind * f.r * 0.45) * dt;
        f.y += f.speed * dt;
        const m = 34;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + m) f.x = -m; else if (f.x < -m) f.x = w + m;
      }
      draw(now);
      raf = requestAnimationFrame(step);
    }

    function run() {
      cancelAnimationFrame(raf);
      if (!el.clientWidth) return; // another screen is showing
      if (still.matches || document.hidden) { draw(0); return; }
      last = performance.now();
      raf = requestAnimationFrame(step);
    }

    new ResizeObserver(() => { fit(); run(); }).observe(el); // also fires when the front page comes and goes
    document.addEventListener('visibilitychange', run);
    still.addEventListener('change', run);
  }
})();
