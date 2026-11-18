(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lite = navigator.connection?.saveData || (navigator.deviceMemory || 8) <= 4 || innerWidth < 720;

  /* clock — Riyadh */
  const clock = document.getElementById('clock');
  const tick = () => {
    if (!clock) return;
    const now = new Date();
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hour12: false
    }).format(now);
    const date = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Riyadh', day: '2-digit', month: 'short', year: 'numeric'
    }).format(now).toUpperCase().replace(',', '');
    clock.textContent = `${date} ${time}`;
    clock.dateTime = now.toISOString();
  };
  tick();
  setInterval(tick, 30000);

  /* hero + reveal */
  const name = document.querySelector('.nameplate');
  requestAnimationFrame(() => name?.setAttribute('data-revealed', ''));

  const targets = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.setAttribute('data-revealed', ''));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        entry.target.setAttribute('data-revealed', '');
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
    targets.forEach((el) => io.observe(el));
  }

  /* section heads */
  const blocks = document.querySelectorAll('.block');
  if (reduce || !('IntersectionObserver' in window)) {
    blocks.forEach((b) => b.classList.add('in'));
  } else {
    const bo = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); bo.unobserve(e.target); }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    blocks.forEach((b) => bo.observe(b));
  }

  /* counters */
  const counters = [...document.querySelectorAll('.count')];
  const runCounter = (el) => {
    const target = +el.dataset.count;
    const div = +(el.dataset.div || 1);
    const suffix = el.dataset.suffix || '';
    const show = (n) => {
      if (div > 1) el.textContent = (n / div).toFixed(1).replace(/\.0$/, '') + suffix;
      else el.textContent = Math.round(n).toLocaleString('en-GB') + suffix;
    };
    if (reduce) { show(target); return; }
    const start = performance.now();
    const dur = 900;
    const frame = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      show(target * eased);
      if (p < 1) requestAnimationFrame(frame);
    };
    show(0);
    requestAnimationFrame(frame);
    setTimeout(() => show(target), 1150);
  };
  if ('IntersectionObserver' in window && !reduce) {
    const co = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { co.unobserve(e.target); runCounter(e.target); }
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  } else counters.forEach(runCounter);

  /* qr mock */
  const qr = document.getElementById('qrgrid');
  if (qr) {
    let seed = 7;
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 121; i++) {
      const cell = document.createElement('i');
      const x = i % 11, y = (i / 11) | 0;
      const finder = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7);
      const ring = finder && (x === 0 || y === 0 || x === 2 || y === 2 || x === 10 || y === 10 || (x > 7 && (x === 8 || x === 10)) || (y > 7 && (y === 8 || y === 10)));
      if (ring || (!finder && rand() > 0.46)) cell.className = 'on';
      qr.append(cell);
    }
  }

  /* dot-matrix portrait */
  const cv = document.getElementById('dots');
  if (cv) {
    const img = cv.closest('.portrait')?.querySelector('img');
    const ctx = cv.getContext('2d', { alpha: true });
    const CELL = lite ? 5 : 6, STEP = lite ? 8 : 9;
    let cols = 0, rows = 0, mask = null, order = null, lum = null, maxD = 1, start = 0, raf = 0, last = 0, sized = false;

    const build = async () => {
      if (!img?.complete || !img.naturalWidth) return;
      const rect = cv.getBoundingClientRect();
      if (!rect.width) return;
      const bmp = await createImageBitmap(img);
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(rect.width * dpr);
      cv.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = getComputedStyle(root).getPropertyValue('--signal').trim() || '#E9C349';

      cols = Math.ceil(rect.width / STEP);
      rows = Math.ceil(rect.height / STEP);
      maxD = Math.hypot(cols, rows) / 2;

      const S = 72;
      const c = document.createElement('canvas');
      c.width = S; c.height = S;
      const g = c.getContext('2d', { willReadFrequently: true });
      const srcAspect = bmp.width / bmp.height;
      const dstAspect = rect.width / rect.height;
      let sw = bmp.width, sh = bmp.height, sx = 0, sy = 0;
      if (srcAspect > dstAspect) { sw = bmp.height * dstAspect; sx = (bmp.width - sw) / 2; }
      else { sh = bmp.width / dstAspect; sy = (bmp.height - sh) * 0.42; }
      g.drawImage(bmp, sx, sy, sw, sh, 0, 0, S, S);
      const data = g.getImageData(0, 0, S, S).data;

      let lo = 1, hi = 0;
      for (let i = 0; i < data.length; i += 4) {
        const v = (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 255;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      const span = Math.max(0.08, hi - lo);

      mask = new Uint8Array(cols * rows);
      order = new Float32Array(cols * rows);
      lum = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = Math.min(S - 1, ((x + 0.5) / cols * S) | 0);
          const py = Math.min(S - 1, ((y + 0.5) / rows * S) | 0);
          const i = py * S + px;
          const raw = (data[i * 4] * 0.2126 + data[i * 4 + 1] * 0.7152 + data[i * 4 + 2] * 0.0722) / 255;
          const luma = Math.min(1, Math.max(0, (raw - lo) / span));
          const k = y * cols + x;
          lum[k] = luma;
          mask[k] = luma > 0.46 ? 1 : (luma > 0.14 ? 2 : 0);
          order[k] = Math.hypot(x - cols / 2, y - rows / 2) / maxD + Math.random() * 0.14;
        }
      }
      sized = true;
    };

    const paint = (t) => {
      ctx.clearRect(0, 0, cols * STEP, rows * STEP);
      const cx = STEP / 2;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      for (let k = 0; k < mask.length; k++) {
        if (mask[k] !== 2 || order[k] > t) continue;
        const x = (k % cols) * STEP + cx, y = ((k / cols) | 0) * STEP + cx;
        ctx.moveTo(x + 1.1, y);
        ctx.arc(x, y, 1.1, 0, 6.2832);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      for (let k = 0; k < mask.length; k++) {
        if (mask[k] !== 1 || order[k] > t) continue;
        const x = (k % cols) * STEP + cx, y = ((k / cols) | 0) * STEP + cx;
        const r = 1.1 + lum[k] * 2.1;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 6.2832);
      }
      ctx.fill();
    };

    const frame = (now) => {
      if (now - last < 33) { raf = requestAnimationFrame(frame); return; }
      last = now;
      const t = Math.min(1, (now - start) / 900);
      paint(t);
      if (t < 1) raf = requestAnimationFrame(frame); else raf = 0;
    };

    const go = async () => {
      await build();
      if (!sized) return;
      if (reduce) { paint(1); return; }
      start = performance.now();
      paint(0);
      raf = requestAnimationFrame(frame);
      setTimeout(() => { if (performance.now() - start >= 850) paint(1); }, 1300);
    };

    if (img?.complete) go();
    else img?.addEventListener('load', go, { once: true });

    let rt = 0;
    new ResizeObserver(() => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (raf) cancelAnimationFrame(raf); go(); }, 160);
    }).observe(cv);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
  }

  /* cursor + magnetic */
  if (fine && !reduce) {
    document.body.classList.add('custom');
    const cur = document.querySelector('.cursor');
    if (cur) {
      const [v, h] = cur.children;
      let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
      addEventListener('pointermove', (e) => {
        tx = e.clientX; ty = e.clientY;
        const gap = e.target.closest('a,button') ? 10 : 4;
        v.style.height = h.style.width = `${gap * 2 + 5}px`;
      }, { passive: true });
      const loop = () => {
        x += (tx - x) * 0.4; y += (ty - y) * 0.4;
        v.style.left = h.style.left = `${x}px`;
        v.style.top = h.style.top = `${y}px`;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    document.querySelectorAll('.btn, .nav__list a').forEach((el) => {
      let raf = 0, cx = 0, cy = 0, tx = 0, ty = 0, box = null;
      const loop = () => {
        cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
        el.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`;
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05 ? requestAnimationFrame(loop) : 0;
      };
      el.addEventListener('pointerenter', () => { box = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', (e) => {
        if (!box) return;
        tx = Math.max(-5, Math.min(5, (e.clientX - box.left - box.width / 2) * 0.3));
        ty = Math.max(-4, Math.min(4, (e.clientY - box.top - box.height / 2) * 0.3));
        if (!raf) raf = requestAnimationFrame(loop);
      });
      el.addEventListener('pointerleave', () => { box = null; tx = ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
    });
  }
  /* dot projection plates */
  const art = {
    eye(g, w, h) {
      const cx = w / 2, cy = h / 2, rw = w * 0.36, rh = h * 0.24;
      g.beginPath();
      g.moveTo(cx - rw, cy);
      g.quadraticCurveTo(cx, cy - rh * 1.9, cx + rw, cy);
      g.quadraticCurveTo(cx, cy + rh * 1.9, cx - rw, cy);
      g.stroke();
      g.beginPath(); g.arc(cx, cy, Math.min(w, h) * 0.15, 0, 7); g.stroke();
      g.beginPath(); g.arc(cx, cy, Math.min(w, h) * 0.055, 0, 7); g.fill();
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.24;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * rw * 1.08, cy + Math.sin(a) * rh * 1.1);
        g.lineTo(cx + Math.cos(a) * rw * 1.32, cy + Math.sin(a) * rh * 1.6);
        g.stroke();
      }
    },
    honeypot(g, w, h) {
      const x = w * 0.2, bw = w * 0.52, bh = h * 0.13;
      for (let i = 0; i < 3; i++) {
        const y = h * 0.16 + i * h * 0.24;
        g.strokeRect(x, y, bw, bh);
        for (let p = 0; p < 4; p++) g.fillRect(x + bw - 12 - p * 5, y + bh / 2 - 1, 2, 2);
        g.fillRect(x + 6, y + bh / 2 - 1, bw * 0.28, 2);
      }
      g.beginPath(); g.moveTo(x - 8, h * 0.16); g.lineTo(x - 8, h * 0.64); g.stroke();
      g.beginPath(); g.moveTo(x + bw + 8, h * 0.16); g.lineTo(x + bw + 8, h * 0.64); g.stroke();
    },
    feed(g, w, h) {
      const base = h * 0.8, n = 6, bw = (w * 0.62) / n;
      g.beginPath(); g.moveTo(w * 0.18, base); g.lineTo(w * 0.82, base); g.stroke();
      const hs = [0.16, 0.3, 0.22, 0.42, 0.34, 0.52];
      hs.forEach((v, i) => { g.fillRect(w * 0.18 + i * bw + 3, base - h * v, bw - 6, h * v); });
      g.beginPath(); g.moveTo(w * 0.18, h * 0.16); g.lineTo(w * 0.82, h * 0.16); g.stroke();
    },
    graph(g, w, h) {
      const pts = [[0.22,0.34],[0.4,0.2],[0.58,0.36],[0.76,0.24],[0.34,0.66],[0.54,0.72],[0.72,0.6],[0.5,0.46]];
      const edges = [[0,1],[1,2],[2,3],[0,4],[4,7],[7,2],[7,5],[5,6],[6,3],[4,5]];
      edges.forEach(([a,b]) => {
        g.beginPath();
        g.moveTo(pts[a][0]*w, pts[a][1]*h);
        g.lineTo(pts[b][0]*w, pts[b][1]*h);
        g.stroke();
      });
      pts.forEach(([x,y], i) => { g.beginPath(); g.arc(x*w, y*h, i === 7 ? 3.2 : 2, 0, 7); g.fill(); });
    },
    doc(g, w, h) {
      g.strokeRect(w*0.24, h*0.14, w*0.34, h*0.68);
      for (let i = 0; i < 5; i++) g.fillRect(w*0.28, h*(0.24 + i*0.1), w*0.26, 1.4);
      g.strokeRect(w*0.5, h*0.52, w*0.28, h*0.24);
      g.fillRect(w*0.54, h*0.6, w*0.2, 1.4);
      g.fillRect(w*0.54, h*0.66, w*0.14, 1.4);
      g.beginPath(); g.moveTo(w*0.5, h*0.52); g.lineTo(w*0.24, h*0.3); g.stroke();
    },
    signal(g, w, h) {
      const mid = h * 0.40;
      let seed = 11;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      const trace = (off, amp, alpha) => {
        g.globalAlpha = alpha;
        g.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const spike = rnd() > 0.9 ? (rnd() - 0.5) * amp * 4 : 0;
          const y = mid + off + Math.sin(x * 0.09) * amp * 0.4 + spike;
          x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.stroke();
        g.globalAlpha = 1;
      };
      trace(0, h * 0.16, 1);
      trace(h * 0.06, h * 0.09, 0.45);
      for (let x = 6; x < w; x += 14) {
        g.beginPath(); g.moveTo(x, h * 0.70); g.lineTo(x, h * 0.70 + (x % 28 ? 2 : 5)); g.stroke();
      }
    },
    qr(g, w, h) {
      const s = Math.min(w, h) * 0.62, x = (w - s) / 2, y = (h - s) / 2, u = s / 11;
      const finder = (fx, fy) => {
        g.strokeRect(fx, fy, u*3, u*3);
        g.fillRect(fx + u, fy + u, u, u);
      };
      finder(x, y); finder(x + s - u*3, y); finder(x, y + s - u*3);
      let seed = 3;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) {
        if ((i < 4 && j < 4) || (i > 6 && j < 4) || (i < 4 && j > 6)) continue;
        if (rnd() > 0.52) g.fillRect(x + i*u, y + j*u, u*0.8, u*0.8);
      }
    }
  };

  const plates = [...document.querySelectorAll('.plate')];
  for (const plate of plates) {
    const cv = plate.querySelector('canvas');
    const g2 = cv.getContext('2d', { alpha: true });
    const kind = plate.dataset.plate;
    const artName = plate.dataset.art;
    const sig = getComputedStyle(root).getPropertyValue('--signal').trim() || '#E9C349';
    const dim = getComputedStyle(root).getPropertyValue('--rule-hot').trim() || '#3D4446';
    let mask = null, order = null, cols = 0, rows = 0, step = 7, raf = 0, start = 0, last = 0, done = false;

    const build = () => {
      const rect = cv.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      cv.width = Math.round(rect.width * dpr);
      cv.height = Math.round(rect.height * dpr);
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = rect.width < 360 ? 6 : 7;
      cols = Math.ceil(rect.width / step);
      rows = Math.ceil(rect.height / step);

      const layer = document.createElement('canvas');
      layer.width = cols; layer.height = rows;
      const lg = layer.getContext('2d', { willReadFrequently: true });
      lg.fillStyle = '#fff'; lg.strokeStyle = '#fff'; lg.lineWidth = 1; lg.lineJoin = 'round';
      (art[artName] || art.graph)(lg, cols, rows);
      const data = lg.getImageData(0, 0, cols, rows).data;

      mask = new Uint8Array(cols * rows);
      order = new Float32Array(cols * rows);
      let max = 1;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const k = y * cols + x;
        mask[k] = data[k * 4 + 3] > 40 ? 1 : 0;
        let v = 0;
        if (kind === 'scan') v = y / rows;
        else if (kind === 'sweep') v = x / cols;
        else if (kind === 'diagonal') v = (x + y) / (cols + rows);
        else if (kind === 'spiral') v = (Math.atan2(y - rows / 2, x - cols / 2) + Math.PI) / 6.283 + Math.hypot(x - cols / 2, y - rows / 2) / Math.max(cols, rows);
        else v = Math.hypot(x - cols / 2, y - rows / 2) / Math.hypot(cols, rows);
        order[k] = v + Math.random() * 0.05;
        if (order[k] > max) max = order[k];
      }
      for (let k = 0; k < order.length; k++) order[k] /= max;
    };

    const paint = (t) => {
      g2.clearRect(0, 0, cols * step, rows * step);
      const cx = step / 2;
      g2.fillStyle = dim; g2.globalAlpha = 0.32;
      g2.beginPath();
      for (let y = 0; y < rows; y += 2) for (let x = 0; x < cols; x += 2) {
        g2.moveTo(x * step + cx + 0.6, y * step + cx);
        g2.arc(x * step + cx, y * step + cx, 0.6, 0, 7);
      }
      g2.fill();
      g2.fillStyle = sig; g2.globalAlpha = 1;
      g2.beginPath();
      for (let k = 0; k < mask.length; k++) {
        if (!mask[k] || order[k] > t) continue;
        const x = (k % cols) * step + cx, y = ((k / cols) | 0) * step + cx;
        const r = 1.2 + (1 - order[k]) * 1.6;
        g2.moveTo(x + r, y);
        g2.arc(x, y, r, 0, 7);
      }
      g2.fill();
      g2.globalAlpha = 1;
    };

    const frame = (now) => {
      if (now - last < 33) { raf = requestAnimationFrame(frame); return; }
      last = now;
      const t = Math.min(1, (now - start) / 1250);
      paint(t);
      if (t < 1) raf = requestAnimationFrame(frame); else { raf = 0; done = true; }
    };

    const play = () => {
      build();
      if (!mask) return;
      if (reduce) { paint(1); return; }
      start = performance.now();
      paint(0);
      requestAnimationFrame(frame);
      setTimeout(() => { if (!done) paint(1); }, 1450);
    };

    if (reduce || !('IntersectionObserver' in window)) play();
    else {
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); play(); }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
      io.observe(plate);
    }

    let rt = 0;
    new ResizeObserver(() => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (done) { build(); paint(1); } }, 180);
    }).observe(plate);
  }
})();

