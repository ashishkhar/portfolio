(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const log = document.getElementById('log');
  if (!log) return;
  const rows = [...log.children];
  const skip = document.getElementById('skip');
  const seen = sessionStorage.getItem('boot:done');
  let raf = 0, done = false;

  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    rows.forEach((row) => {
      const host = row.querySelector('[data-boot]');
      if (host) host.textContent = host.dataset.boot;
    });
    document.documentElement.classList.add('is-booted');
    sessionStorage.setItem('boot:done', '1');
  };

  if (reduce || seen) { finish(); return; }

  rows.forEach((row) => { const host = row.querySelector('[data-boot]'); if (host) host.textContent = ''; });

  // absolute plan in ms, built up front so dropped frames never stall the sequence
  let cursor = 130;
  const plan = rows.map((row) => {
    const host = row.querySelector('[data-boot]');
    if (!host) { cursor += 40; return { host, start: cursor, at: cursor, text: '' }; }
    const text = host.dataset.boot;
    const isCmd = row.classList.contains('log__line');
    const item = isCmd
      ? { host, start: cursor, at: Infinity, text }
      : { host, start: 0, at: cursor + 55, text };
    cursor += isCmd ? text.length * 17 + 45 : 65;
    return item;
  });
  const end = cursor + 260;

  let t0 = 0;
  const frame = (t) => {
    if (!t0) t0 = t;
    const elapsed = t - t0;

    for (const item of plan) {
      if (!item.host) continue;
      if (elapsed >= item.at) {
        if (item.host.textContent !== item.text) item.host.textContent = item.text;
      } else if (elapsed > item.start && item.start) {
        const n = Math.min(item.text.length, Math.ceil((elapsed - item.start) / 17));
        const next = item.text.slice(0, n);
        if (item.host.textContent !== next) item.host.textContent = next;
      }
    }

    if (elapsed < end) raf = requestAnimationFrame(frame);
    else finish();
  };

  raf = requestAnimationFrame(frame);
  setTimeout(() => { if (!done) finish(); }, 3200);

  skip?.addEventListener('click', finish);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !done) finish(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !done) finish(); });
})();
