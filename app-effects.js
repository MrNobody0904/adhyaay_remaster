(() => {
  // 1. Dark Mode Toggle (persisted in localStorage)
  const STORAGE_KEY = 'adhyaay-theme';
  const root = document.documentElement;
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  if (savedTheme === 'dark') {
    root.setAttribute('data-theme', 'dark');
  }

  function updateToggleUI(btn) {
    const isDark = root.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.innerHTML = isDark
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><span>Light</span>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><span>Dark</span>`;
  }

  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    updateToggleUI(themeBtn);
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      localStorage.setItem(STORAGE_KEY, next);
      updateToggleUI(themeBtn);
    });
  }

  // 2. Touch/click dropdown support across all pages
  const dropdowns = document.querySelectorAll('.nav-dropdown');
  dropdowns.forEach((dd) => {
    const btn = dd.querySelector('.col-trigger');
    if (!btn || btn.tagName === 'A') return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = dd.classList.contains('is-open');
      dropdowns.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.col-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        dd.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', () => {
    dropdowns.forEach((dd) => {
      dd.classList.remove('is-open');
      const btn = dd.querySelector('.col-trigger');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dropdowns.forEach((dd) => {
        dd.classList.remove('is-open');
        const btn = dd.querySelector('.col-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // 3. Animated Flock of Ink-Wash Birds Flying in the Sky
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const birdsCanvas = document.getElementById('birds-canvas');
  if (reduceMotion || !birdsCanvas) return;

  const ctx = birdsCanvas.getContext('2d');
  if (!ctx) return;

  function resizeBirds() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    birdsCanvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
    birdsCanvas.height = Math.max(1, Math.round(window.innerHeight * 0.42 * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeBirds();
  window.addEventListener('resize', resizeBirds);

  // Create a V-formation + scattered smaller birds
  const birds = [
    { x: -0.05, y: 0.28, speed: 0.028, size: 11, phase: 0.0, amp: 5, freq: 4.2, opacity: 0.78 },
    { x: -0.09, y: 0.23, speed: 0.028, size: 9.5, phase: 1.1, amp: 4.5, freq: 4.4, opacity: 0.72 },
    { x: -0.10, y: 0.33, speed: 0.028, size: 9, phase: 2.2, amp: 4.2, freq: 4.1, opacity: 0.70 },
    { x: -0.14, y: 0.19, speed: 0.028, size: 8, phase: 0.6, amp: 4, freq: 4.6, opacity: 0.60 },
    { x: -0.15, y: 0.37, speed: 0.028, size: 7.5, phase: 1.7, amp: 3.8, freq: 4.5, opacity: 0.58 },
    { x: 0.35, y: 0.48, speed: 0.019, size: 6.5, phase: 3.0, amp: 3.2, freq: 5.0, opacity: 0.48 },
    { x: 0.31, y: 0.53, speed: 0.019, size: 6, phase: 4.1, amp: 3.0, freq: 5.1, opacity: 0.45 },
    { x: 0.72, y: 0.24, speed: 0.022, size: 7.5, phase: 2.5, amp: 3.6, freq: 4.7, opacity: 0.55 },
  ];

  let lastTime = performance.now();
  let rafId = null;
  function drawBirds(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    const t = now * 0.001;
    const w = window.innerWidth;
    const h = window.innerHeight * 0.42;

    ctx.clearRect(0, 0, w, h);
    const isDark = root.getAttribute('data-theme') === 'dark';
    const strokeRGB = isDark ? '234, 227, 222' : '17, 72, 84';

    birds.forEach((b) => {
      b.x += b.speed * dt;
      if (b.x > 1.15) b.x = -0.15;

      const px = b.x * w;
      const py = b.y * h + Math.sin(t * 1.4 + b.phase) * 6;
      const flap = Math.sin(t * b.freq + b.phase) * b.amp;
      const wing = b.size;

      ctx.save();
      ctx.translate(px, py);
      ctx.strokeStyle = `rgba(${strokeRGB}, ${b.opacity})`;
      ctx.lineWidth = Math.max(1.2, b.size * 0.14);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(-wing, -flap * 0.65);
      ctx.quadraticCurveTo(-wing * 0.45, -wing * 0.45 - flap * 0.3, 0, 0);
      ctx.quadraticCurveTo(wing * 0.45, -wing * 0.45 - flap * 0.3, wing, -flap * 0.65);
      ctx.stroke();
      ctx.restore();
    });

    rafId = requestAnimationFrame(drawBirds);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(drawBirds);
    }
  });
  rafId = requestAnimationFrame(drawBirds);
})();
