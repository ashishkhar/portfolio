/**
 * Continuous Scroll-Morphing 3D World Engine & Apple-White Interactive Controller
 * Drives ONE persistent native WebGL studio stage across 8 architectural chapters:
 *   00 Air-Gapped Appliance -> 01 WireOwned CS30 -> 02 Drone RGB/IR ->
 *   03 Enterprise SIEM + B300 -> 04 VulnSocial Relief -> 05 CISAI Spectrometer ->
 *   06 DSCI IoT 0-Day PCB -> 07 Mechanistic Interpretability Layer-23
 *
 * Also couples left-rail interactive `+` expandable keyword capsules directly to
 * live 3D engineering modes and subtle camera inspection focus.
 */
import * as THREE from '../vendor/three.module.min.js';
import { createStudioEnvironment } from './textures.js?v=26';
import {
  createSharedMaterials,
  buildSharedPlinth,
  buildSharedMorphLattice,
  buildActHero,
  buildActWireOwned,
  buildActDrone,
  buildActAgenticSoc,
  buildActVulnSocial,
  buildActNmapSoc,
  buildActIotRce,
  buildActRefusalInterp,
} from './world-scenes.js?v=26';

const ACTS = [
  {
    id: 'hero',
    num: '00',
    short: 'INTRO',
    plate: '00 / 07 · JOURNEY SO FAR',
    plateShort: '00 / 07 · JOURNEY SO FAR',
    cam: { azim: 0.0, elev: 0.04, dist: 8.9, target: [0.02, 0.0, 0], sway: 0.06 },
    modes: [],
    modesShort: [],
    accent: 0x9a7228,
  },
  {
    id: 'wireowned',
    num: '01',
    short: 'WIREOWNED',
    plate: '01 / 07 · WIREOWNED · GLOBAL LLM HONEYPOT RESPONDER',
    plateShort: '01 / 07 · WIREOWNED · LLM HONEYPOT',
    cam: { azim: 0.10, elev: 0.39, dist: 9.85, target: [0.12, -0.26, -0.06], sway: 0.13 },
    modes: ['Global LLM Replies', 'Cutaway & WORM Vault'],
    modesShort: ['LLM Replies', 'WORM Vault'],
    accent: 0x1d7a52,
  },
  {
    id: 'drone',
    num: '02',
    short: 'DRONE IR',
    plate: '02 / 07 · AERIAL VISION · 8×H200 → 60 FPS',
    plateShort: '02 / 07 · AERIAL VISION · 8×H200',
    cam: { azim: -0.52, elev: 0.40, dist: 9.2, target: [0.02, -0.22, 0.08], sway: 0.18 },
    modes: ['RGB Optic 1080p', 'Thermal IR (FLIR)'],
    modesShort: ['RGB 1080p', 'Thermal IR'],
    accent: 0x9a7228,
  },
  {
    id: 'agentic-soc',
    num: '03',
    short: 'SIEM SOC',
    plate: '03 / 07 · AGENTIC SOC · ENTERPRISE SIEM + B300 RACK',
    plateShort: '03 / 07 · AGENTIC SOC · SIEM + B300',
    cam: { azim: 0.18, elev: 0.23, dist: 9.0, target: [0.35, -0.14, -0.05], sway: 0.14 },
    modes: ['SIEM Triage · 200 EPS', 'Guardrail Intercept'],
    modesShort: ['SIEM Triage', 'Guardrail'],
    accent: 0x1d7a52,
  },
  {
    id: 'vulnsocial',
    num: '04',
    short: 'VULNSOCIAL',
    plate: '04 / 07 · SOLO PRODUCT · 49K CVES · 164K SIGNALS',
    plateShort: '04 / 07 · VULNSOCIAL · 49K CVES',
    cam: { azim: 0.18, elev: 0.36, dist: 8.8, target: [0, -0.20, -0.35], sway: 0.18 },
    modes: ['Live Attention Rank', 'Static CVSS Noise'],
    modesShort: ['Attention Rank', 'CVSS Noise'],
    accent: 0xc9372c,
  },
  {
    id: 'nmap-soc',
    num: '05',
    short: 'NMAP SOC',
    plate: '05 / 07 · CISAI · BANNER SPECTROMETER (+61%)',
    plateShort: '05 / 07 · CISAI · SEMANTIC NMAP',
    cam: { azim: 0.28, elev: 0.34, dist: 8.7, target: [0.05, -0.16, 0], sway: 0.22 },
    modes: ['Raw Unmatched (28%)', 'DBSCAN Clusters (+61%)'],
    modesShort: ['Raw (28%)', 'DBSCAN (+61%)'],
    accent: 0x9a7228,
  },
  {
    id: 'iot-rce',
    num: '06',
    short: 'IOT 0-DAY',
    plate: '06 / 07 · DSCI · CWE-306/639/862 (50,000+ PATCHED)',
    plateShort: '06 / 07 · DSCI · IOT 0-DAY RCE',
    cam: { azim: -0.46, elev: 0.52, dist: 8.3, target: [0, -0.32, 0], sway: 0.22 },
    modes: ['Exploit Path (0-Day)', 'Patched · 50k+ Units'],
    modesShort: ['Exploit 0-Day', 'Patched 50k+'],
    accent: 0xc9372c,
  },
  {
    id: 'refusal-interp',
    num: '07',
    short: 'LAYER 23',
    plate: '07 / 07 · INTERPRETABILITY · 0.06% NEURONS → 96% REMOVED',
    plateShort: '07 / 07 · LAYER 23 · 0.06% NEURONS',
    cam: { azim: 0.56, elev: 0.26, dist: 7.9, target: [0, 0.06, 0.25], sway: 0.18 },
    modes: ['Baseline Qwen', '0.06% Ablated'],
    modesShort: ['Baseline', 'Ablated'],
    accent: 0x9a7228,
  },
];

function lerp(a, b, t) { return a + (b - a) * t; }
// C2-continuous quintic smootherstep (zero velocity AND zero acceleration at endpoints!)
function smooth(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function initWorld() {
  const canvas = document.getElementById('world-canvas');
  const stageWrap = document.getElementById('world-stage');
  const experienceEl = document.getElementById('experience-world');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const plateHud = document.getElementById('hud-plate');
  const modesHud = document.getElementById('hud-modes');
  const resetBtn = document.getElementById('hud-reset');
  const focusBtn = document.getElementById('hud-focus');
  const progressBar = document.getElementById('timeline-fill');
  const timelineRail = document.querySelector('.timeline-rail');
  const scrubberBtns = [...document.querySelectorAll('[data-jump]')];

  if (!canvas || !stageWrap || !chapters.length) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
  } catch (err) {
    console.warn('WebGL unavailable:', err);
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  // Pure Apple Studio Cyclorama off-white matching .world-stage seamlessly
  scene.background = new THREE.Color(0xf7f7f9);
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(35, 1.4, 0.1, 120);

  // Bright Apple hardware gallery 3-point photographic lighting (ZERO AI blue)
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
  keyLight.position.set(7.5, 11.2, 8.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xf2f2f6, 1.18);
  fillLight.position.set(-9, 6.0, 6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xfff1dc, 1.25);
  rimLight.position.set(-4, 7.5, -10.5);
  scene.add(rimLight);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8df, 0.85));

  const accentLight = new THREE.PointLight(0x9a7228, 1.5, 13);
  accentLight.position.set(2.2, 2.8, 2.8);
  scene.add(accentLight);

  // Build shared materials, persistent porcelain plinth, 180-element morph lattice, and all 8 physical assemblies
  const mats = createSharedMaterials();
  const plinth = buildSharedPlinth(mats);
  scene.add(plinth.group);

  const morphLattice = buildSharedMorphLattice();
  scene.add(morphLattice.mesh);

  const builders = [
    buildActHero,
    buildActWireOwned,
    buildActDrone,
    buildActAgenticSoc,
    buildActVulnSocial,
    buildActNmapSoc,
    buildActIotRce,
    buildActRefusalInterp,
  ];
  const acts = builders.map((fn) => {
    const inst = fn(mats);
    scene.add(inst.root);
    return inst;
  });

  // Per-act interactive engineering mode state (null = driven automatically by scroll progress)
  const manualOverrides = new Array(ACTS.length).fill(null);
  const actModes = new Array(ACTS.length).fill(0);
  const modeBlends = new Array(ACTS.length).fill(0);
  let lastShownMode = -1;

  // Continuous scroll, interactive orbit, and expandable-capsule inspection camera offsets
  let rawScrollT = 0;
  let dampedT = 0;
  let activeActIdx = -1;
  let stageVisible = true;
  let focusMode = false;
  let lockedFocusT = null;
  let focusChangedAct = false;

  let dragging = false;
  let userAzim = 0;
  let userElev = 0;
  let targetUserAzim = 0;
  let targetUserElev = 0;
  let targetZoomMul = 1;
  let zoomMul = 1;

  // Smooth camera nudge driven by clicking `+` expandable keyword capsules on the left
  let inspectAzim = 0;
  let inspectElev = 0;
  let inspectZoom = 1;
  let targetInspectAzim = 0;
  let targetInspectElev = 0;
  let targetInspectZoom = 1;

  let hoverX = 0;
  let hoverY = 0;
  let lastX = 0;
  let lastY = 0;
  let elapsed = 0;
  let isCompactHud = window.innerWidth <= 640;
  let isCompactStage = false;

  function syncFocusButtonLabel() {
    if (!focusBtn) return;
    if (focusMode) {
      focusBtn.textContent = 'Done ✕';
    } else {
      focusBtn.textContent = window.innerWidth <= 480 ? '⤢' : 'Expand ⤢';
    }
    focusBtn.setAttribute('aria-pressed', String(focusMode));
  }
  syncFocusButtonLabel();

  /* --- Compute exact continuous scrollT ∈ [0, 7.35] from chapter DOM geometry --- */
  function measureScrollT() {
    const isStacked = window.innerWidth <= 1080;
    let midY;
    let centers;

    if (isStacked) {
      const stageBottom = focusMode
        ? Math.min(390, Math.max(296, window.innerHeight * 0.43))
        : stageWrap.getBoundingClientRect().bottom;
      const readingTop = Math.min(window.innerHeight * 0.56, Math.max(window.innerHeight * 0.28, stageBottom));
      midY = readingTop + 136;
      centers = chapters.map((el, idx) => {
        const r = el.getBoundingClientRect();
        // Keep Act 00 sharp & full-scale while reading Hero + mobile Journey list, then morph smoothly into WireOwned
        if (idx === 0) return Math.max(r.top + 136, r.bottom - 280);
        return r.top + Math.min(r.height * 0.35, 136);
      });
    } else {
      midY = window.innerHeight * 0.5;
      centers = chapters.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height * 0.5;
      });
    }

    if (midY <= centers[0]) return 0;
    const last = centers.length - 1;
    if (midY >= centers[last]) {
      // Allow Act 07 to sweep smoothly from Baseline Qwen (7.0) -> 0.06% Ablated (7.35)
      const lastRect = chapters[last].getBoundingClientRect();
      const extra = Math.max(0, Math.min(0.35, ((midY - centers[last]) / Math.max(1, lastRect.height * 0.48)) * 0.35));
      return last + extra;
    }

    for (let i = 0; i < last; i++) {
      if (midY >= centers[i] && midY <= centers[i + 1]) {
        const span = Math.max(1, centers[i + 1] - centers[i]);
        return i + (midY - centers[i]) / span;
      }
    }
    return 0;
  }

  function scrollToChapter(targetEl) {
    if (!targetEl) return;
    const idx = Number(targetEl.dataset.chapter);
    if (focusMode) {
      lockedFocusT = idx;
      focusChangedAct = true;
      return;
    }
    const behavior = reducedMotion ? 'auto' : 'smooth';
    if (window.innerWidth <= 1080) {
      if (idx === 0) {
        window.scrollTo({ top: 0, behavior });
      } else {
        const stageBottom = stageWrap.getBoundingClientRect().bottom;
        const y = window.scrollY + targetEl.getBoundingClientRect().top - stageBottom;
        window.scrollTo({ top: Math.max(0, y), behavior });
      }
    } else {
      targetEl.scrollIntoView({ behavior, block: 'center' });
    }
  }

  function syncModePills(idx) {
    if (!modesHud) return;
    const shown = modeBlends[idx] >= 0.48 ? 1 : 0;
    if (shown === lastShownMode && idx === activeActIdx) return;
    lastShownMode = shown;
    modesHud.querySelectorAll('.hud-pill').forEach((b, k) => {
      b.classList.toggle('is-active', k === shown);
      b.setAttribute('aria-pressed', String(k === shown));
    });
  }

  function setActModeManual(idx, mIdx) {
    if (idx < 0 || idx >= ACTS.length) return;
    manualOverrides[idx] = mIdx;
    if (mIdx !== null) {
      actModes[idx] = mIdx;
      if (idx === activeActIdx) {
        lastShownMode = mIdx;
        modesHud?.querySelectorAll('.hud-pill').forEach((b, k) => {
          b.classList.toggle('is-active', k === mIdx);
          b.setAttribute('aria-pressed', String(k === mIdx));
        });
      }
    }
  }

  function setInspectCamera(azim = 0, elev = 0, zoom = 1) {
    targetInspectAzim = azim;
    targetInspectElev = elev;
    targetInspectZoom = zoom;
  }

  function renderHudForAct(idx) {
    const cfg = ACTS[idx];
    if (!cfg) return;
    if (plateHud) plateHud.textContent = isCompactHud ? (cfg.plateShort || cfg.plate) : cfg.plate;

    // Render Apple-style segmented mode pills for this act
    if (modesHud) {
      modesHud.innerHTML = '';
      const modeLabels = isCompactHud && cfg.modesShort?.length ? cfg.modesShort : cfg.modes;
      modesHud.classList.toggle('is-empty', modeLabels.length === 0);
      modeLabels.forEach((label, mIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isOn = (modeBlends[idx] >= 0.48 ? 1 : 0) === mIdx;
        btn.className = 'hud-pill' + (isOn ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(isOn));
        btn.textContent = label;
        btn.addEventListener('click', () => {
          setActModeManual(idx, mIdx);
        });
        modesHud.appendChild(btn);
      });
    }
  }

  function updateActiveUI(idx) {
    if (idx === activeActIdx) return;
    // Clear manual mode override on the act we just left & relax capsule inspection camera
    if (activeActIdx >= 0) {
      manualOverrides[activeActIdx] = null;
      setInspectCamera(0, 0, 1);
    }
    activeActIdx = idx;
    lastShownMode = -1;
    renderHudForAct(idx);

    // Highlight active narrative chapter & scrubber button
    chapters.forEach((ch, i) => ch.classList.toggle('is-active', i === idx));
    scrubberBtns.forEach((b, i) => {
      const on = i === idx;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'step' : 'false');
    });

    // Auto-center active pill in mobile horizontal timeline rail without touching vertical page scroll
    if (timelineRail && window.innerWidth <= 1080) {
      const activeBtn = scrubberBtns[idx];
      if (activeBtn) {
        const targetLeft = activeBtn.offsetLeft - (timelineRail.clientWidth - activeBtn.clientWidth) * 0.5;
        timelineRail.scrollTo({ left: Math.max(0, targetLeft), behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }

    // Gently decay manual drag orbit when arriving on a new act
    if (!dragging) {
      targetUserAzim *= 0.25;
      targetUserElev *= 0.25;
    }
  }

  /* --- Pointer Drag-Orbit, Touch Pinch-Zoom, 3D Clickable Journey Cards & Wheel Zoom --- */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const activePointers = new Map();
  let downX = 0;
  let downY = 0;
  let touchAxisLock = null; // 'h' | 'v' | null for smooth vertical scroll passthrough on inline mobile stage
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  function pickJourneyCard(clientX, clientY) {
    if (activeActIdx !== 0 || !acts[0]?.pickTargets?.length) return null;
    const r = canvas.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return null;
    pointerNdc.x = ((clientX - r.left) / r.width) * 2 - 1;
    pointerNdc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const visibleTargets = acts[0].pickTargets.filter((m) => m.visible && m.parent?.visible !== false);
    const hits = raycaster.intersectObjects(visibleTargets, false);
    return hits.length ? hits[0].object.userData : null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger pinch-to-zoom in fullscreen Expand mode
    if (focusMode && activePointers.size === 2) {
      const pts = [...activePointers.values()];
      pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartZoom = targetZoomMul;
      dragging = false;
      return;
    }

    dragging = true;
    touchAxisLock = null;
    downX = e.clientX;
    downY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    // Avoid stealing pointer capture on inline touch so native vertical page scroll works cleanly
    if (e.pointerType !== 'touch' || focusMode) {
      canvas.setPointerCapture?.(e.pointerId);
    }
    canvas.classList.add('is-dragging');
  });

  canvas.addEventListener('keydown', (e) => {
    const step = 0.16;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const azim = targetInspectAzim + (e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0);
      const elev = Math.max(-0.45, Math.min(0.75, targetInspectElev + (e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0)));
      setInspectCamera(azim, elev, targetInspectZoom);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (focusMode && activePointers.size === 2 && pinchStartDist > 10) {
      const pts = [...activePointers.values()];
      const curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const ratio = pinchStartDist / Math.max(10, curDist);
      targetZoomMul = Math.max(0.55, Math.min(1.55, pinchStartZoom * ratio));
      return;
    }

    const r = canvas.getBoundingClientRect();
    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (e.pointerType === 'touch' && !focusMode) {
        if (!touchAxisLock) {
          const totalDx = Math.abs(e.clientX - downX);
          const totalDy = Math.abs(e.clientY - downY);
          if (totalDx > 6 || totalDy > 6) {
            touchAxisLock = totalDy > totalDx * 1.15 ? 'v' : 'h';
          }
        }
        if (touchAxisLock === 'v') {
          dragging = false;
          canvas.classList.remove('is-dragging');
          return;
        }
        targetUserAzim -= dx * 0.010;
      } else {
        const sens = e.pointerType === 'touch' ? 0.010 : 0.0085;
        targetUserAzim -= dx * sens;
        targetUserElev = Math.max(-0.45, Math.min(0.75, targetUserElev + dy * 0.0065));
      }
    } else if (e.pointerType !== 'touch') {
      hoverX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      hoverY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      const hit = pickJourneyCard(e.clientX, e.clientY);
      acts[0]?.setHover?.(hit ? hit.idx : -1);
      canvas.style.cursor = hit ? 'pointer' : '';
    }
  });

  const endDrag = (e) => {
    if (e) activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchStartDist = 0;

    const wasDragging = dragging;
    dragging = false;
    touchAxisLock = null;
    canvas.classList.remove('is-dragging');
    if (wasDragging && e && e.type === 'pointerup') {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      const tapThreshold = e.pointerType === 'touch' ? 12 : 6;
      if (moved < tapThreshold) {
        const hit = pickJourneyCard(e.clientX, e.clientY);
        if (hit?.url) {
          window.open(hit.url, '_blank', 'noopener,noreferrer');
        } else if (hit?.jumpAct !== undefined && chapters[hit.jumpAct]) {
          scrollToChapter(chapters[hit.jumpAct]);
        }
      }
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => {
    if (!dragging) {
      hoverX = 0;
      hoverY = 0;
      acts[0]?.setHover?.(-1);
      canvas.style.cursor = '';
    }
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!focusMode) return;
      e.preventDefault();
      targetZoomMul = Math.max(0.55, Math.min(1.55, targetZoomMul + e.deltaY * 0.0008));
    },
    { passive: false }
  );

  resetBtn?.addEventListener('click', () => {
    targetUserAzim = 0;
    targetUserElev = 0;
    targetZoomMul = 1;
    setInspectCamera(0, 0, 1);
    if (activeActIdx >= 0) manualOverrides[activeActIdx] = null;
  });

  function setFocusMode(on) {
    if (on === focusMode) return;
    if (on) {
      lockedFocusT = Math.max(0, Math.min(ACTS.length - 1, Math.round(dampedT)));
      focusChangedAct = false;
    }
    focusMode = on;
    experienceEl?.classList.toggle('is-focus', focusMode);
    document.body.classList.toggle('is-stage-focus', focusMode);
    syncFocusButtonLabel();
    if (!focusMode) {
      targetZoomMul = 1;
      const targetAct = lockedFocusT;
      const shouldSyncScroll = focusChangedAct;
      lockedFocusT = null;
      focusChangedAct = false;
      if (shouldSyncScroll && targetAct !== null && chapters[targetAct]) {
        requestAnimationFrame(() => scrollToChapter(chapters[targetAct]));
      }
    }
    requestAnimationFrame(resizeRenderer);
    setTimeout(resizeRenderer, 260);
  }

  focusBtn?.addEventListener('click', () => setFocusMode(!focusMode));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && focusMode) setFocusMode(false);
    if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
      targetUserAzim = 0;
      targetUserElev = 0;
      targetZoomMul = 1;
      setInspectCamera(0, 0, 1);
    }
  });

  // Chapter scrubber smooth jump
  scrubberBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jump);
      const targetEl = chapters[idx];
      if (!targetEl) return;
      scrollToChapter(targetEl);
    });
  });

  // Mobile native Journey So Far links (separate attribute so timeline scrubber state stays untouched)
  document.querySelectorAll('[data-jump-act]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jumpAct);
      const targetEl = chapters[idx];
      if (!targetEl) return;
      scrollToChapter(targetEl);
    });
  });

  /* --- Crisp Native Resize Handling --- */
  function resizeRenderer() {
    const r = stageWrap.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    isCompactStage = r.width < 560;
    acts[0]?.setCompact?.(isCompactStage);
    const nextCompactHud = window.innerWidth <= 640;
    if (nextCompactHud !== isCompactHud) {
      isCompactHud = nextCompactHud;
      if (activeActIdx >= 0) renderHudForAct(activeActIdx);
    }
    syncFocusButtonLabel();

    const dpr = Math.min(window.devicePixelRatio || 1, r.width < 560 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(Math.round(r.width), Math.round(r.height), false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }
  resizeRenderer();
  if ('ResizeObserver' in window) {
    new ResizeObserver(resizeRenderer).observe(stageWrap);
  }
  window.addEventListener('resize', resizeRenderer, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(resizeRenderer, 180), { passive: true });

  // Pause rendering when scrolled deep into Writing / Career / Contact below the 3D showcase
  if ('IntersectionObserver' in window && experienceEl) {
    new IntersectionObserver(
      (entries) => { stageVisible = entries[0].isIntersecting; },
      { rootMargin: '220px 0px 220px 0px', threshold: 0.01 }
    ).observe(experienceEl);
  }

  const accentA = new THREE.Color();
  const accentB = new THREE.Color();
  const targetVec = new THREE.Vector3();

  let lastTime = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || !stageVisible) {
      lastTime = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    if (!reducedMotion) elapsed += dt;

    rawScrollT = focusMode && lockedFocusT !== null ? lockedFocusT : measureScrollT();
    // Velvety Apple-inertia scroll damping for liquid-smooth camera & geometry choreography
    const scrollK = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.6);
    dampedT += (rawScrollT - dampedT) * scrollK;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.max(0.06, (dampedT + 0.4) / ACTS.length)})`;
    }

    const nearest = Math.max(0, Math.min(ACTS.length - 1, Math.round(dampedT)));
    updateActiveUI(nearest);

    // Automatic mid-chapter scroll-driven mode sweep (Phase A -> Phase B as you scroll through each act)
    const modeK = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.0);
    for (let i = 0; i < ACTS.length; i++) {
      let targetM = 0;
      if (manualOverrides[i] !== null) {
        targetM = manualOverrides[i];
      } else if (ACTS[i].modes.length > 1) {
        const local = Math.max(0, Math.min(1, (dampedT - (i + 0.02)) / 0.22));
        targetM = smooth(local);
      }
      actModes[i] = targetM;
      modeBlends[i] += (targetM - modeBlends[i]) * modeK;
    }
    syncModePills(nearest);

    // Interpolate camera keyframe seamlessly between Act A and Act B
    const aIdx = Math.max(0, Math.min(ACTS.length - 1, Math.floor(dampedT)));
    const bIdx = Math.min(ACTS.length - 1, aIdx + 1);
    const frac = aIdx === bIdx ? 0 : smooth(dampedT - aIdx);

    const camA = ACTS[aIdx].cam;
    const camB = ACTS[bIdx].cam;

    const orbitK = 1 - Math.exp(-dt * 7.0);
    userAzim += (targetUserAzim - userAzim) * orbitK;
    userElev += (targetUserElev - userElev) * orbitK;
    zoomMul += (targetZoomMul - zoomMul) * orbitK;

    inspectAzim += (targetInspectAzim - inspectAzim) * orbitK;
    inspectElev += (targetInspectElev - inspectElev) * orbitK;
    inspectZoom += (targetInspectZoom - inspectZoom) * orbitK;

    const swayAmp = lerp(camA.sway, camB.sway, frac);
    const sway = !dragging && Math.abs(targetUserAzim) < 0.02 && Math.abs(targetInspectAzim) < 0.01 && !reducedMotion
      ? Math.sin(elapsed * 0.34) * swayAmp
      : 0;

    const hAz = dragging ? 0 : hoverX * 0.07;
    const hEl = dragging ? 0 : -hoverY * 0.045;

    const azim = lerp(camA.azim, camB.azim, frac) + sway + userAzim + inspectAzim + hAz;
    const elev = Math.max(-0.2, Math.min(1.22, lerp(camA.elev, camB.elev, frac) + userElev + inspectElev + hEl));
    const transPull = Math.sin(frac * Math.PI) * 0.36;
    // Compensate horizontal FOV on portrait/narrow viewports (e.g., mobile Expand mode) with zero change on desktop
    const aspectComp = camera.aspect < 0.95
      ? Math.min(2.05, 0.95 / Math.max(0.42, camera.aspect))
      : 1.0;
    // On mobile inline stage, zoom Act 00 closer so the portrait & 3-card focus wheel are big and crisp
    const heroInlineMul = isCompactStage && !focusMode ? 0.66 : 1.0;
    const baseDistA = aIdx === 0 ? camA.dist * heroInlineMul : camA.dist;
    const baseDistB = bIdx === 0 ? camB.dist * heroInlineMul : camB.dist;
    const compactPad = isCompactStage && !focusMode && aIdx > 0 ? 1.06 : 1.0;
    const dist = (lerp(baseDistA, baseDistB, frac) + transPull) * zoomMul * inspectZoom * aspectComp * compactPad;

    targetVec.set(
      lerp(camA.target[0], camB.target[0], frac),
      lerp(camA.target[1], camB.target[1], frac),
      lerp(camA.target[2], camB.target[2], frac)
    );

    const cosE = Math.cos(elev);
    camera.position.set(
      targetVec.x + Math.sin(azim) * cosE * dist,
      targetVec.y + Math.sin(elev) * dist,
      targetVec.z + Math.cos(azim) * cosE * dist
    );
    camera.lookAt(targetVec);

    // Subtle accent light & turntable ring tint
    accentA.setHex(ACTS[aIdx].accent);
    accentB.setHex(ACTS[bIdx].accent);
    accentLight.color.copy(accentA).lerp(accentB, frac);
    plinth.ringOuter.material.color.copy(accentLight.color);

    // Update Shared 180-Element Precision Morph Lattice across ALL 8 acts
    morphLattice.update(Math.min(ACTS.length - 1, dampedT), elapsed, modeBlends);

    // Update each of the 8 physical assemblies using continuous overlap weights & scroll progress
    for (let i = 0; i < acts.length; i++) {
      const clampedT = Math.min(ACTS.length - 1, dampedT);
      let w;
      if (i === 0) {
        // Linear ramp fed directly into Act 00's internal quintic smootherstep (avoids double-easing dead zone!)
        w = 1 - Math.max(0, Math.min(1, (clampedT - 0.12) / 0.52));
      } else if (i === 1 && clampedT < 1) {
        // Linear ramp fed into WireOwned's staggered quintic bloom so the map rises right as Act 00 dissolves!
        w = Math.max(0, Math.min(1, (clampedT - 0.24) / 0.68));
      } else {
        const d = Math.abs(clampedT - i);
        w = Math.max(0, 1 - d * 1.18);
      }
      acts[i].update(w, elapsed, modeBlends[i], dt, clampedT);
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(tick);

  return {
    setActModeManual,
    setInspectCamera,
    getActiveAct: () => activeActIdx,
  };
}

/* =========================================================================
 * INTERACTIVE `+` EXPANDABLE KEYWORD CAPSULES (COUPLED TO 3D STAGE)
 * ========================================================================= */
function initExpandables(stageAPI) {
  const triggers = [...document.querySelectorAll('[data-expand-trigger]')];

  function setItemOpen(item, open) {
    const btn = item.querySelector('[data-expand-trigger]');
    const panel = item.querySelector('.exp-panel');
    item.classList.toggle('is-open', open);
    if (btn) {
      btn.setAttribute('aria-expanded', String(open));
      if (panel) {
        if (!panel.id) panel.id = 'panel-' + Math.random().toString(36).slice(2, 10);
        btn.setAttribute('aria-controls', panel.id);
      }
    }
    if (panel) {
      panel.toggleAttribute('hidden', !open);
      panel.setAttribute('aria-hidden', String(!open));
    }
  }

  triggers.forEach((btn) => {
    const item = btn.closest('.exp-item');
    if (item) setItemOpen(item, false);
    btn.addEventListener('click', () => {
      if (!item) return;
      const willOpen = !item.classList.contains('is-open');

      // Accordion behavior inside a 3D chapter keeps the left rail clean & Apple-minimal
      const group = item.closest('[data-accordion-group]');
      if (group && willOpen) {
        group.querySelectorAll('.exp-item.is-open').forEach((sibling) => {
          if (sibling !== item) setItemOpen(sibling, false);
        });
      }

      setItemOpen(item, willOpen);

      // Couple directly to the live 3D hardware stage when inside a chapter!
      const chapterEl = item.closest('[data-chapter]');
      if (chapterEl && stageAPI) {
        const actIdx = Number(chapterEl.dataset.chapter);
        if (willOpen) {
          if (btn.dataset.actMode !== undefined && btn.dataset.actMode !== '') {
            stageAPI.setActModeManual(actIdx, Number(btn.dataset.actMode));
          }
          const camAzim = btn.dataset.camAzim ? parseFloat(btn.dataset.camAzim) : 0;
          const camElev = btn.dataset.camElev ? parseFloat(btn.dataset.camElev) : 0;
          const camZoom = btn.dataset.camZoom ? parseFloat(btn.dataset.camZoom) : 1;
          stageAPI.setInspectCamera(camAzim, camElev, camZoom);
        } else {
          // If no capsule remains open in this chapter, release manual lock & camera nudge
          const anyStillOpen = chapterEl.querySelector('.exp-item.is-open');
          if (!anyStillOpen) {
            stageAPI.setActModeManual(actIdx, null);
            stageAPI.setInspectCamera(0, 0, 1);
          }
        }
      }
    });
  });

  // "Expand all / Collapse all" helper on the Career Record section
  const toggleAllBtn = document.getElementById('toggle-all-records');
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const rows = [...document.querySelectorAll('#record-list .exp-item')];
      const allOpen = rows.length > 0 && rows.every((r) => r.classList.contains('is-open'));
      rows.forEach((r) => setItemOpen(r, !allOpen));
      toggleAllBtn.textContent = allOpen ? 'Expand all roles +' : 'Collapse all −';
      toggleAllBtn.setAttribute('aria-pressed', String(!allOpen));
    });
  }
}

/* =========================================================================
 * AUXILIARY UI: COUNTERS, REVEALS & NAV SCROLL SPY
 * ========================================================================= */
function initAuxUI() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const counterEls = document.querySelectorAll('[data-count]');
  const animateCounter = (el) => {
    const end = parseFloat(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || '';
    const format = (v) =>
      decimals > 0
        ? v.toFixed(decimals) + suffix
        : Math.round(v).toLocaleString('en-US') + suffix;
    if (reduce) { el.textContent = format(end); return; }
    const t0 = performance.now();
    const dur = 900;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = format(end * ease);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            co.unobserve(e.target);
            animateCounter(e.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => co.observe(el));

    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            ro.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => ro.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = [...document.querySelectorAll('.site-nav__links a[href^="#"]')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          navLinks.forEach((a) =>
            a.classList.toggle('is-current', a.getAttribute('href') === `#${e.target.id}`)
          );
        });
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0 }
    );
    sections.forEach((s) => so.observe(s));
  }
}

function boot() {
  document.documentElement.classList.add('enhanced');
  const stageAPI = initWorld();
  initExpandables(stageAPI);
  initAuxUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
