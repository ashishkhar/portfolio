/**
 * Continuous 8-Act Scroll-Morphing 3D Hardware & Research Assemblies
 * Built for ONE persistent Three.js stage where scrolling smoothly morphs
 * one system's physical components into the next.
 *
 * Pure architectural obsidian, brushed steel, burnished brass, raw copper,
 * woven carbon fiber, FR-4 PCB, and real enterprise SIEM displays.
 * Zero AI blue. Zero floating sparkle dots.
 */
import * as THREE from '../vendor/three.module.min.js';
import {
  getBrushedMetalTextures,
  getOpticalBreadboardTextures,
  getCarbonFiberTextures,
  getVentGrilleTextures,
  getPCBTextures,
  getInstrumentDialTexture,
  getSiliconDieTexture,
  getCopperFinTextures,
  getHeroOledTexture,
  getSiemMainScreenTexture,
  getSiemGraphScreenTexture,
  getSiemGuardScreenTexture,
  getVulnSocialScreenTexture,
  getHexMeshTexture,
  getWireOwnedTerminalTexture,
  getWorldMapTextures,
  getProtocolCardTexture,
  getWeaponDetectCardTexture,
  getEditorialPortraitTexture,
  getSpiralStepTexture,
  getPortraitBackplateTexture,
  getContactShadowTexture,
} from './textures.js?v=26';

/* --- Shared Precision Helpers --- */
function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function smootherstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function makeHexBolt(radius = 0.06, height = 0.045, color = 0xc8a258) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.92, roughness: 0.24 });
  grp.add(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 6), mat));
  const socket = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, height * 0.4, 6),
    new THREE.MeshStandardMaterial({ color: 0x0b0b0d, metalness: 0.4, roughness: 0.8 })
  );
  socket.position.y = height * 0.36;
  grp.add(socket);
  return grp;
}

function makeGlass(tint = 0xe8e4dc, opacity = 0.16) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    metalness: 0.06,
    roughness: 0.05,
    transparent: true,
    opacity,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

function makeFresnel(colorHex = 0x1d7a52, opacity = 0.36) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(n, v)), 1.9);
        float scan = 0.88 + 0.12 * sin(vUv.y * 32.0 - uTime * 2.2);
        float alpha = clamp((fresnel * 0.78 + 0.16) * uOpacity * scan, 0.0, 0.85);
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

/* Shared PBR Material Palette (created once across all 8 acts!) */
export function createSharedMaterials() {
  const darkMetal = getBrushedMetalTextures('dark', [3, 3]);
  const tiMetal = getBrushedMetalTextures('titanium', [2, 2]);
  const silverMetal = getBrushedMetalTextures('silver', [2, 2]);
  const goldMetal = getBrushedMetalTextures('gold', [2, 2]);
  const walnut = getBrushedMetalTextures('walnut', [3, 2]);
  const copper = getCopperFinTextures([3, 1]);
  const vent = getVentGrilleTextures([4, 1]);
  const breadboard = getOpticalBreadboardTextures([4, 3]);
  const carbon = getCarbonFiberTextures([5, 5]);

  return {
    chassis: new THREE.MeshStandardMaterial({
      map: darkMetal.map,
      bumpMap: darkMetal.bumpMap,
      bumpScale: 0.015,
      roughnessMap: darkMetal.roughnessMap,
      metalness: 0.86,
      roughness: 0.34,
    }),
    steel: new THREE.MeshStandardMaterial({
      map: tiMetal.map,
      bumpMap: tiMetal.bumpMap,
      bumpScale: 0.01,
      metalness: 0.9,
      roughness: 0.26,
    }),
    silver: new THREE.MeshStandardMaterial({
      map: silverMetal.map,
      bumpMap: silverMetal.bumpMap,
      bumpScale: 0.01,
      metalness: 0.94,
      roughness: 0.22,
    }),
    brass: new THREE.MeshStandardMaterial({
      map: goldMetal.map,
      metalness: 0.95,
      roughness: 0.21,
    }),
    copper: new THREE.MeshStandardMaterial({
      map: copper.map,
      bumpMap: copper.bumpMap,
      bumpScale: 0.032,
      metalness: 0.9,
      roughness: 0.26,
    }),
    walnut: new THREE.MeshStandardMaterial({
      map: walnut.map,
      bumpMap: walnut.bumpMap,
      bumpScale: 0.015,
      roughnessMap: walnut.roughnessMap,
      metalness: 0.08,
      roughness: 0.68,
    }),
    vent: new THREE.MeshStandardMaterial({
      map: vent.map,
      bumpMap: vent.bumpMap,
      bumpScale: 0.03,
      metalness: 0.82,
      roughness: 0.42,
    }),
    breadboard: new THREE.MeshStandardMaterial({
      map: breadboard.map,
      bumpMap: breadboard.bumpMap,
      bumpScale: 0.025,
      roughnessMap: breadboard.roughnessMap,
      metalness: 0.62,
      roughness: 0.56,
    }),
    carbon: new THREE.MeshPhysicalMaterial({
      map: carbon.map,
      bumpMap: carbon.bumpMap,
      bumpScale: 0.018,
      roughnessMap: carbon.roughnessMap,
      metalness: 0.35,
      roughness: 0.38,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    }),
    icBody: new THREE.MeshStandardMaterial({ color: 0x151618, metalness: 0.22, roughness: 0.52 }),
  };
}

/**
 * APPLE WHITE GALLERY STUDIO TURNTABLE PLINTH + SOFT PHOTOGRAPHIC CONTACT SHADOW
 */
export function buildSharedPlinth(mats) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(6.2, 6.35, 0.14, 72),
    new THREE.MeshStandardMaterial({
      color: 0xf1f1f4,
      roughness: 0.72,
      metalness: 0.06,
    })
  );
  base.position.y = -1.78;
  g.add(base);

  // Subtle brushed aluminum perimeter chamfer edge
  const edgeRim = new THREE.Mesh(
    new THREE.TorusGeometry(6.22, 0.024, 12, 96),
    new THREE.MeshStandardMaterial({ color: 0xd2d3d8, metalness: 0.65, roughness: 0.35 })
  );
  edgeRim.rotation.x = Math.PI / 2;
  edgeRim.position.y = -1.71;
  g.add(edgeRim);

  // Soft photographic ambient occlusion contact shadow grounding hardware on white plinth
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.8, 8.8),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.704;
  g.add(shadowPlane);

  const ringOuter = new THREE.Mesh(
    new THREE.RingGeometry(5.68, 5.71, 96),
    new THREE.MeshBasicMaterial({ color: 0x9a7228, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  ringOuter.rotation.x = -Math.PI / 2;
  ringOuter.position.y = -1.702;
  g.add(ringOuter);

  const ringInner = new THREE.Mesh(
    new THREE.RingGeometry(3.65, 3.67, 96),
    new THREE.MeshBasicMaterial({ color: 0x1d1d1f, transparent: true, opacity: 0.07, side: THREE.DoubleSide })
  );
  ringInner.rotation.x = -Math.PI / 2;
  ringInner.position.y = -1.702;
  g.add(ringInner);

  return { group: g, ringOuter, ringInner };
}

/**
 * SHARED 180-ELEMENT PRECISION HARDWARE MORPH LATTICE
 * Physically morphs between every single act so the eye watches real elements
 * literally reorganize from one engineering system into the next!
 *
 * Act 0: Breadboard perimeter M6 pin-grid & cooling micro-posts
 * Act 1: WireOwned 8-protocol bus pins & WORM storage array cells
 * Act 2: Drone urban terrain lidar/telemetry elevation grid anchors
 * Act 3: Enterprise SIEM rack status array & desk architectural calibration pins
 * Act 4: VulnSocial 48+ surrounding CVE telemetry micro-bars & signal ticks
 * Act 5: CISAI 180 DBSCAN metallic ceramic vendor embedding spheres (exact 6 clusters!)
 * Act 6: DSCI IoT PCB gold solder vias & SMD component array
 * Act 7: Qwen Transformer 180 foreground residual-stream neurons (with golden Layer-23 markers!)
 */
export function buildSharedMorphLattice() {
  const count = 180;
  const geo = new THREE.BoxGeometry(0.068, 0.068, 0.068);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.72,
    roughness: 0.26,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);

  const targets = Array.from({ length: 8 }, () => ({
    pos: new Float32Array(count * 3),
    scale: new Float32Array(count * 3),
    col: new Float32Array(count * 3),
  }));

  const setItem = (act, i, x, y, z, sx, sy, sz, hex) => {
    const t = targets[act];
    t.pos[i * 3] = x;
    t.pos[i * 3 + 1] = y;
    t.pos[i * 3 + 2] = z;
    t.scale[i * 3] = sx;
    t.scale[i * 3 + 1] = sy;
    t.scale[i * 3 + 2] = sz;
    const c = new THREE.Color(hex);
    t.col[i * 3] = c.r;
    t.col[i * 3 + 1] = c.g;
    t.col[i * 3 + 2] = c.b;
  };

  // Precompute CISAI 6 DBSCAN cluster centers
  const clusters = [
    { x: 0.58, y: 0.52, z: 0.44, hex: 0xc8a258 },
    { x: 1.26, y: -0.44, z: 0.48, hex: 0x38a173 },
    { x: 0.76, y: 0.1, z: -0.52, hex: 0xd6453a },
    { x: 1.36, y: 0.48, z: -0.26, hex: 0xc97b50 },
    { x: 0.46, y: -0.48, z: -0.26, hex: 0xd8d3c8 },
    { x: 1.24, y: -0.06, z: 0.08, hex: 0x8a8780 },
  ];
  const rawNmapPos = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 15);
    const col = i % 15;
    const u = (col / 14 - 0.5) * 2;
    const v = (row / 11 - 0.5) * 2;
    const ang = (i / count) * Math.PI * 2;

    // ACT 0: Minimal Architectural Studio Base Micro-Ticks around portrait plinth (unwinds into WireOwned map!)
    const ringR = 2.05 + (i % 3) * 0.22;
    const sc = i % 6 === 0 ? 0.24 : 0.01;
    setItem(0, i, Math.cos(ang) * ringR, -1.68, Math.sin(ang) * ringR, sc, 0.10, sc, i % 12 === 0 ? 0x9a7228 : 0xb0b1b8);

    // ACT 1: WireOwned World Map Perimeter Cartographic Degree Studs (seated cleanly on map rim!)
    const perim = i / count;
    let mx, mz;
    if (perim < 0.32) {
      const f = perim / 0.32;
      mx = -2.92 + f * 5.0;
      mz = 1.54;
    } else if (perim < 0.64) {
      const f = (perim - 0.32) / 0.32;
      mx = -2.92 + f * 5.0;
      mz = -1.10;
    } else if (perim < 0.82) {
      const f = (perim - 0.64) / 0.18;
      mx = -2.92;
      mz = -1.10 + f * 2.64;
    } else {
      const f = (perim - 0.82) / 0.18;
      mx = 2.08;
      mz = -1.10 + f * 2.64;
    }
    setItem(1, i, mx, -1.33, mz, i % 4 === 0 ? 0.42 : 0.22, 0.22, i % 4 === 0 ? 0.42 : 0.22, i % 6 === 0 ? 0xc8a258 : 0x45464c);

    // ACT 2: Drone Perimeter Ground Range Markers
    const dr = 3.15 + (i % 3) * 0.12;
    setItem(2, i, Math.cos(ang) * dr, -1.5, Math.sin(ang) * dr, i % 6 === 0 ? 0.55 : 0.22, 0.25, 0.55, i % 15 === 0 ? 0xc8a258 : 0x3a3c40);

    // ACT 3: Enterprise SIEM Mechanical Keycaps & Rack Status Grid (physically seated on desk & rack!)
    if (i < 60) {
      const kr = Math.floor(i / 15);
      const kc = i % 15;
      setItem(3, i, -0.62 - 0.64 + kc * 0.072, -0.825, 0.22 + 0.35 + kr * 0.074, 0.72, 0.32, 0.72, (kc === 0 || kc === 14) ? 0xc8a258 : 0x26272b);
    } else {
      const rIdx = i - 60;
      const rx = 1.65 + (rIdx % 12) * 0.12;
      const rz = -1.1 + Math.floor(rIdx / 12) * 0.2;
      setItem(3, i, rx, -1.66, rz, 0.22, 0.16, 0.22, rIdx % 9 === 0 ? 0xc8a258 : 0x2a2b30);
    }

    // ACT 4: VulnSocial Outer Azimuth Tick Pins around the Observatory Dial
    const vr = 2.48 + (i % 3) * 0.14;
    const isMajor = i % 15 === 0;
    setItem(4, i, Math.cos(ang) * vr, -1.56, Math.sin(ang) * vr, 0.35, isMajor ? 1.45 : 0.42, 0.35, isMajor ? 0xd6453a : 0xc8a258);

    // ACT 5: CISAI 180 DBSCAN Vendor Embedding Spheres (6 tight constellations!)
    const cl = clusters[i % clusters.length];
    const th = (i * 2.39996) % (Math.PI * 2);
    const ph = Math.acos(1 - 2 * ((i * 0.61803) % 1));
    const rad = 0.06 + (((i * 19) % 100) / 100) * 0.22;
    setItem(
      5,
      i,
      cl.x + Math.sin(ph) * Math.cos(th) * rad,
      cl.y + Math.cos(ph) * rad,
      cl.z + Math.sin(ph) * Math.sin(th) * rad,
      0.92,
      0.92,
      0.92,
      cl.hex
    );
    rawNmapPos[i * 3] = 0.92 + Math.sin(i * 12.7) * 0.84;
    rawNmapPos[i * 3 + 1] = 0.04 + Math.cos(i * 7.3) * 0.78;
    rawNmapPos[i * 3 + 2] = Math.sin(i * 5.1) * 0.72;

    // ACT 6: DSCI IoT PCB Gold Solder Vias & Surface-Mount Micro-Resistors
    const px = Math.sin(i * 4.71) * 2.15;
    const pz = Math.cos(i * 3.19) * 1.58;
    const awayFromSoc = Math.abs(px) > 0.72 || Math.abs(pz) > 0.72;
    setItem(6, i, px, -0.61, pz, awayFromSoc ? 0.55 : 0.01, awayFromSoc ? 0.32 : 0.01, awayFromSoc ? 0.85 : 0.01, i % 4 === 0 ? 0xc8a258 : 0x35373c);

    // ACT 7: Mechanistic Interpretability: 180 Foreground Residual-Stream Neurons (Layer 23 highlighted!)
    const layer = i % 14;
    const nz = -2.6 + layer * 0.4;
    const nx = Math.sin(i * 17.31) * 1.52;
    const ny = 0.05 + Math.cos(i * 11.73) * 0.9;
    const isRefusal = layer === 10 && i % 14 === 10 && i < 168 && (Math.floor(i / 14) % 2 === 0);
    setItem(7, i, nx, ny, nz, isRefusal ? 1.25 : 0.44, isRefusal ? 1.25 : 0.44, isRefusal ? 1.25 : 0.44, isRefusal ? 0xf0c25d : 0x4c4a46);
  }

  const dummy = new THREE.Object3D();
  const tmpCol = new THREE.Color();
  const cRaw = new THREE.Color(0x5c5c62);
  const cDim = new THREE.Color(0x222225);

  function update(scrollT, elapsed, modeBlends) {
    const a = Math.max(0, Math.min(7, Math.floor(scrollT)));
    const b = Math.min(7, a + 1);
    const frac = smoothstep(0.06, 0.94, scrollT - a);
    const tA = targets[a];
    const tB = targets[b];

    const nmapRaw = (a === 5 ? 1 - frac : b === 5 ? frac : 0) * (1 - (modeBlends[5] || 0));
    const interpAblate = (a === 7 ? 1 - frac : b === 7 ? frac : 0) * (modeBlends[7] || 0);

    for (let i = 0; i < count; i++) {
      const k = i * 3;
      // Add subtle graceful arc lift mid-transition so elements visibly travel between hardware roles!
      const arc = Math.sin(frac * Math.PI) * (0.28 + (i % 7) * 0.05);

      let x = tA.pos[k] + (tB.pos[k] - tA.pos[k]) * frac;
      let y = tA.pos[k + 1] + (tB.pos[k + 1] - tA.pos[k + 1]) * frac + arc;
      let z = tA.pos[k + 2] + (tB.pos[k + 2] - tA.pos[k + 2]) * frac;

      if (nmapRaw > 0.001) {
        x += (rawNmapPos[k] - x) * nmapRaw;
        y += (rawNmapPos[k + 1] - y) * nmapRaw;
        z += (rawNmapPos[k + 2] - z) * nmapRaw;
      }

      let sx = tA.scale[k] + (tB.scale[k] - tA.scale[k]) * frac;
      let sy = tA.scale[k + 1] + (tB.scale[k + 1] - tA.scale[k + 1]) * frac;
      let sz = tA.scale[k + 2] + (tB.scale[k + 2] - tA.scale[k + 2]) * frac;

      tmpCol.setRGB(
        tA.col[k] + (tB.col[k] - tA.col[k]) * frac,
        tA.col[k + 1] + (tB.col[k + 1] - tA.col[k + 1]) * frac,
        tA.col[k + 2] + (tB.col[k + 2] - tA.col[k + 2]) * frac
      );

      if (nmapRaw > 0.001) tmpCol.lerp(cRaw, nmapRaw * 0.78);
      if (interpAblate > 0.001 && i % 14 === 10) {
        tmpCol.lerp(cDim, interpAblate);
        sx *= 1 - interpAblate * 0.55;
        sy *= 1 - interpAblate * 0.55;
        sz *= 1 - interpAblate * 0.55;
      }

      dummy.position.set(x, y, z);
      dummy.rotation.set(frac * Math.PI * 0.5, elapsed * 0.25 * (a === 5 || b === 5 ? 1 : 0), 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, tmpCol);
    }

    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }

  return { mesh, update };
}

/* =========================================================================
 * ACT 00: SMALLER CIRCULAR 3D PORTRAIT + VISUAL 3D EXPERIENCE PATH
 * Left: Clean, smaller circular 3D studio portrait (no golden ring).
 *   Back face quietly holds the obsidian philosophy note as a hidden Easter egg
 *   only if someone happens to drag 180 degrees behind it (never auto-shown).
 * Right: Crisp, ultra-professional 3D architectural stepped progression path
 *   (01 SOC -> 08 Drone Aerial Vision) with subtle live Carbon-Black highlight.
 * ========================================================================= */
export function buildActHero() {
  const root = new THREE.Group();

  // --- LEFT SIDE: SMALLER CLEAN CIRCULAR 3D PORTRAIT (NO GOLDEN CIRCLE!) ---
  const portraitGrp = new THREE.Group();
  portraitGrp.position.set(-1.66, 0.04, 0.14);
  portraitGrp.rotation.y = 0.10;

  const pRad = 0.94;

  // Slim matte anodized silver-white disc giving real 3D physical thickness on orbit
  const discCoreMat = new THREE.MeshStandardMaterial({ color: 0xe0e1e6, metalness: 0.55, roughness: 0.34, transparent: true, opacity: 1 });
  const discCore = new THREE.Mesh(
    new THREE.CylinderGeometry(pRad, pRad, 0.052, 72),
    discCoreMat
  );
  discCore.rotation.x = Math.PI / 2;

  // Front crisp circular studio portrait (smooth alpha fade on 00 -> 01 transition!)
  const portraitFrontMat = new THREE.MeshBasicMaterial({
    map: getEditorialPortraitTexture('assets/img/hero-portrait.webp'),
    transparent: true,
    opacity: 1,
  });
  const portraitFront = new THREE.Mesh(
    new THREE.CircleGeometry(pRad - 0.004, 72),
    portraitFrontMat
  );
  portraitFront.position.z = 0.028;

  // Quiet circular obsidian backplate (hidden Easter egg, NEVER auto-flipped or advertised!)
  const portraitBackMat = new THREE.MeshBasicMaterial({
    map: getPortraitBackplateTexture(),
    transparent: true,
    opacity: 1,
  });
  const portraitBack = new THREE.Mesh(
    new THREE.CircleGeometry(pRad - 0.004, 72),
    portraitBackMat
  );
  portraitBack.rotation.y = Math.PI;
  portraitBack.position.z = -0.028;

  // Soft studio gallery contact shadow beneath the circular portrait
  const floorShadowMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const floorShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.85),
    floorShadowMat
  );
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.set(0, -1.72, 0);

  portraitGrp.add(discCore, portraitFront, portraitBack, floorShadow);
  root.add(portraitGrp);

  // --- RIGHT SIDE: CLEAN 3D VISUAL JOURNEY SO FAR (01 SOC -> NOW MECHANISTIC INTERPRETABILITY) ---
  const pathGrp = new THREE.Group();
  pathGrp.position.set(0.92, 0.0, 0.0);

  const stepsData = [
    { step: '01', title: 'SOC', sub: 'Frontline triage & forensics', jumpAct: 5 },
    { step: '02', title: 'Nmap Automation', sub: 'Semantic banner & parser synthesis', jumpAct: 5 },
    { step: '03', title: 'VulnSocial', sub: 'Trending CVEs for your stack', badge: 'vulnsocial.com ↗', url: 'https://vulnsocial.com' },
    { step: '04', title: 'SOCMINT Automation', sub: 'OSINT feeds & STIX 2.1 graphs' },
    { step: '05', title: 'AI SOC', sub: 'Autonomous triage & guardrails', jumpAct: 3 },
    { step: '06', title: 'AI Honeypots', sub: 'WireOwned · LLM mimicking OS', jumpAct: 1 },
    { step: '07', title: 'Weapon Detection', sub: 'Zero-shot VLM -> 60 FPS loop', jumpAct: 2 },
    { step: '08', title: 'Drone Aerial Vision', sub: 'Paired RGB & FLIR perception', jumpAct: 2 },
    { step: 'NOW', title: 'Mechanistic Interpretability', sub: 'Currently researching · Layer 23', badge: 'RESEARCH', jumpAct: 7 },
  ];

  const cardW = 2.28;
  const cardH = 0.325;
  const spineX = -1.28;
  const topY = 1.44;
  const stepGap = 0.36;

  const spinePts = [];
  const nodeMatIdle = new THREE.MeshStandardMaterial({ color: 0xb6b8c0, metalness: 0.65, roughness: 0.32, transparent: true, opacity: 1 });
  const nodeMatActive = new THREE.MeshStandardMaterial({ color: 0x1d1d1f, metalness: 0.45, roughness: 0.25, transparent: true, opacity: 1 });
  const nodeMatNow = new THREE.MeshStandardMaterial({ color: 0x1d7a52, metalness: 0.45, roughness: 0.25, transparent: true, opacity: 1 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xd0d2d8, metalness: 0.6, roughness: 0.36, transparent: true, opacity: 1 });
  const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xe6e7ec, metalness: 0.4, roughness: 0.45, transparent: true, opacity: 1 });
  const pickTargets = [];

  const pathSteps = stepsData.map((sd, idx) => {
    const f = idx / (stepsData.length - 1);
    const y = topY - idx * stepGap;
    const zBase = Math.sin(f * Math.PI) * 0.28;
    const xOffset = Math.sin(f * Math.PI) * 0.14;
    const isNow = sd.step === 'NOW';

    const nodePos = new THREE.Vector3(spineX + xOffset * 0.35, y, zBase);
    spinePts.push(nodePos);

    // Precision circular timeline node cleanly along the left spine (ZERO wire over text!)
    const node = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.026, 20),
      isNow ? nodeMatNow : nodeMatIdle
    );
    node.rotation.x = Math.PI / 2;
    node.position.copy(nodePos);

    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.011, 0.011), stemMat);
    stem.position.set(nodePos.x + 0.10, y, zBase);

    // Sculpted 3D Apple Ceramic Card (slim aluminum depth + crisp desktop & large mobile textures)
    const texLight = getSpiralStepTexture(sd.step, sd.title, sd.sub, false, sd.badge || '', false);
    const texDark = getSpiralStepTexture(sd.step, sd.title, sd.sub, true, sd.badge || '', false);
    const texLightLg = getSpiralStepTexture(sd.step, sd.title, sd.sub, false, sd.badge || '', true);
    const texDarkLg = getSpiralStepTexture(sd.step, sd.title, sd.sub, true, sd.badge || '', true);
    const faceMat = new THREE.MeshBasicMaterial({ map: texLight, transparent: true, opacity: 1 });

    const cGrp = new THREE.Group();
    const cx = nodePos.x + 0.18 + cardW * 0.5;
    cGrp.position.set(cx, y, zBase);
    cGrp.rotation.y = -0.08;

    const cBacker = new THREE.Mesh(new THREE.BoxGeometry(cardW - 0.08, cardH - 0.05, 0.022), cardEdgeMat);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), faceMat);
    front.position.z = 0.013;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), faceMat);
    back.rotation.y = Math.PI;
    back.position.z = -0.013;

    // Make clickable steps raycastable in 3D (VulnSocial opens live site; chapters scroll cleanly!)
    if (sd.url || sd.jumpAct !== undefined) {
      front.userData = { idx, url: sd.url || null, jumpAct: sd.jumpAct };
      pickTargets.push(front);
    }

    cGrp.add(cBacker, front, back);

    pathGrp.add(node, stem, cGrp);
    return {
      cGrp,
      cBacker,
      node,
      stem,
      faceMat,
      texLight,
      texDark,
      texLightLg,
      texDarkLg,
      isNow,
      baseX: cx,
      baseY: y,
      baseZ: zBase,
      isFocused: false,
      lastCompact: null,
      curY: y,
      curZ: zBase,
      curScale: 1,
      idx,
    };
  });

  // Sleek continuous brushed-graphite timeline spine running cleanly down the left nodes
  const spineCurve = new THREE.CatmullRomCurve3(spinePts);
  const spineMat = new THREE.MeshStandardMaterial({ color: 0x8e9098, metalness: 0.72, roughness: 0.30, transparent: true, opacity: 1 });
  const spineTube = new THREE.Mesh(
    new THREE.TubeGeometry(spineCurve, 90, 0.011, 8, false),
    spineMat
  );
  pathGrp.add(spineTube);

  // Subtle bronze progress indicator bead gliding smoothly along the vertical path spine
  const progressBeadMat = new THREE.MeshStandardMaterial({ color: 0x9a7228, metalness: 0.85, roughness: 0.22, transparent: true, opacity: 1 });
  const progressBead = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 14, 14),
    progressBeadMat
  );
  pathGrp.add(progressBead);

  // Delicate architectural filament bridging Ashish's circular portrait cleanly to the path spine
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.70, 0.04, 0.14),
    new THREE.Vector3(-0.48, 0.04, 0.22),
    new THREE.Vector3(0.92 + spineX + 0.04, 0.04, 0.28),
  ]);
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xbec0c8, metalness: 0.65, roughness: 0.35, transparent: true, opacity: 1 });
  const bridgeTube = new THREE.Mesh(
    new THREE.TubeGeometry(bridgeCurve, 24, 0.008, 8, false),
    bridgeMat
  );
  root.add(bridgeTube);
  root.add(pathGrp);

  let hoveredIdx = -1;
  let compactMode = false;

  return {
    root,
    pickTargets,
    setHover(idx) {
      hoveredIdx = idx;
    },
    setCompact(flag) {
      compactMode = Boolean(flag);
    },
    update(w, elapsed, _modeBlend, dt = 0.016, scrollT = 0) {
      root.visible = w > 0.002;
      if (!root.visible) return;

      // C2-continuous silky fade & recession choreography (ZERO abrupt pop into Act 01!)
      const pFade = smootherstep(0.04, 0.88, w);
      const railFade = smootherstep(0.12, 0.84, w);
      const easeLerp = 1 - Math.exp(-dt * 12);

      // Calm progression highlight (hover overrides so pointing at VulnSocial highlights it immediately!)
      const act0Scroll = Math.max(0, Math.min(1, scrollT));
      const prog = (elapsed * 0.075 + act0Scroll * 0.65) % 1;
      const autoIdx = Math.min(pathSteps.length - 1, Math.floor(prog * pathSteps.length));
      const activeIdx = hoveredIdx >= 0 ? hoveredIdx : autoIdx;

      if (compactMode) {
        // MOBILE HIGH-LEGIBILITY HERO: big crisp circular portrait + large 3-card 3D focus wheel
        portraitGrp.position.set(
          -1.32 - (1 - pFade) * 0.34,
          0.02 + Math.sin(elapsed * 1.1) * 0.02 - (1 - pFade) * 0.36,
          0.14 - (1 - pFade) * 0.78
        );
        portraitGrp.scale.setScalar((0.68 + pFade * 0.22));
        portraitGrp.rotation.y = 0.08 + Math.sin(elapsed * 0.45) * 0.025 - (1 - pFade) * 0.22;

        portraitFrontMat.opacity = pFade;
        portraitBackMat.opacity = pFade;
        discCoreMat.opacity = pFade;
        floorShadowMat.opacity = 0.48 * pFade;

        // Hide cluttered 9-row spine on small phone canvas; keep clean portrait-to-card spotlight
        spineTube.visible = false;
        progressBead.visible = false;
        bridgeTube.visible = true;
        bridgeMat.opacity = railFade * 0.65;
        cardEdgeMat.opacity = railFade;

        const N = pathSteps.length;
        pathSteps.forEach((st) => {
          // Circular shortest offset (-1 = prev, 0 = active center, +1 = next)
          let diff = st.idx - activeIdx;
          if (diff > N / 2) diff -= N;
          if (diff < -N / 2) diff += N;

          const visibleInWheel = Math.abs(diff) <= 1;
          const isFocus = diff === 0;
          if (isFocus !== st.isFocused || st.lastCompact !== true) {
            st.isFocused = isFocus;
            st.lastCompact = true;
            st.faceMat.map = isFocus ? st.texDarkLg : st.texLightLg;
            st.faceMat.needsUpdate = true;
          }

          st.node.visible = false;
          st.stem.visible = false;
          st.cGrp.visible = visibleInWheel && pFade > 0.01;
          if (!st.cGrp.visible) return;

          const targetY = -diff * 0.78 - (1 - pFade) * 0.28;
          const targetZ = (isFocus ? 0.20 : -0.10) - (1 - pFade) * 0.50;
          const targetS = (isFocus ? 1.0 : 0.86) * (0.84 + pFade * 0.16);
          st.curY += (targetY - st.curY) * easeLerp;
          st.curZ += (targetZ - st.curZ) * easeLerp;
          st.curScale += (targetS - st.curScale) * easeLerp;

          // Center big mobile card crisply on right half (pathGrp.x = 0.92 -> world x = 0.84)
          st.cGrp.position.set(-0.08 + (1 - pFade) * 0.22, st.curY, st.curZ);
          st.cGrp.rotation.y = -0.04;
          // 1.09x width x 2.10x height matches 760x208 large texture aspect 1:1 with zero stretch
          st.cGrp.scale.set(
            Math.max(0.001, 1.09 * st.curScale),
            Math.max(0.001, 2.10 * st.curScale),
            1
          );
          const wheelAlpha = isFocus ? 1.0 : 0.56;
          st.faceMat.opacity = pFade * wheelAlpha;
          st.cBacker.visible = isFocus && pFade > 0.82;
        });
        return;
      }

      // DESKTOP FULL 9-STEP ARCHITECTURAL VISUAL PATH (100% UNCHANGED!)
      spineTube.visible = true;
      progressBead.visible = true;
      bridgeTube.visible = true;

      // Circular portrait glides smoothly back, gently shrinks, and dissolves cleanly
      portraitGrp.position.set(
        -1.66 - (1 - pFade) * 0.38,
        0.04 + Math.sin(elapsed * 1.1) * 0.024 - (1 - pFade) * 0.42,
        0.14 - (1 - pFade) * 0.85
      );
      portraitGrp.scale.setScalar(0.76 + pFade * 0.24);
      portraitGrp.rotation.y = 0.10 + Math.sin(elapsed * 0.45) * 0.03 - (1 - pFade) * 0.24;

      portraitFrontMat.opacity = pFade;
      portraitBackMat.opacity = pFade;
      discCoreMat.opacity = pFade;
      floorShadowMat.opacity = 0.52 * pFade;

      // Timeline spine, nodes, and bridge dissolve smoothly in tandem
      spineMat.opacity = railFade;
      bridgeMat.opacity = railFade;
      progressBeadMat.opacity = railFade;
      stemMat.opacity = railFade;
      nodeMatIdle.opacity = railFade;
      nodeMatActive.opacity = railFade;
      nodeMatNow.opacity = railFade;
      cardEdgeMat.opacity = railFade;

      spineCurve.getPoint(prog, progressBead.position);
      progressBead.position.z += 0.02;

      // Staggered domino cascade exit on all 9 journey cards (01 -> NOW glide away like silk!)
      pathSteps.forEach((st) => {
        const isFocus = st.idx === activeIdx;
        if (isFocus !== st.isFocused || st.lastCompact !== false) {
          st.isFocused = isFocus;
          st.lastCompact = false;
          st.faceMat.map = isFocus ? st.texDark : st.texLight;
          st.faceMat.needsUpdate = true;
          st.node.material = isFocus ? nodeMatActive : st.isNow ? nodeMatNow : nodeMatIdle;
        }

        st.node.visible = true;
        st.stem.visible = true;
        st.cGrp.visible = true;
        st.cGrp.rotation.y = -0.08;

        // Staggered exit window per step so cards cascade gracefully downward instead of dropping as one rigid wall
        const delay = (st.idx / (pathSteps.length - 1)) * 0.26;
        const cFade = smootherstep(delay, Math.min(1.0, delay + 0.68), w);

        const targetZ = st.baseZ + (isFocus ? 0.16 : 0) - (1 - cFade) * 0.55;
        st.curZ += (targetZ - st.curZ) * easeLerp;
        const targetS = (isFocus ? 1.035 : 1.0) * (0.82 + cFade * 0.18);
        st.curScale += (targetS - st.curScale) * easeLerp;
        st.curY = st.baseY;

        st.cGrp.position.set(
          st.baseX + (1 - cFade) * 0.24,
          st.baseY - (1 - cFade) * 0.34,
          st.curZ
        );
        st.cGrp.scale.setScalar(Math.max(0.001, st.curScale));
        st.faceMat.opacity = cFade;
        st.cBacker.visible = cFade > 0.82;
        st.node.scale.setScalar(Math.max(0.001, (isFocus ? 1.35 : st.isNow ? 1.15 : 1.0) * cFade));
        st.stem.scale.setScalar(Math.max(0.001, cFade));
      });
    },
  };
}

/* =========================================================================
 * ACT 01: WIREOWNED GLOBAL HONEYPOT RELIEF MAP & MULTI-PROTOCOL LLM RESPONDER
 * Mode 0: Global Attack Map + Live Outgoing Rendered Protocol Responses (HTML, SSH, SMB, RDP, MySQL, MQTT)
 * Mode 1: Faraday Dome Cutaway & Off-Host WORM Custody Vault via One-Way Optical Diode
 * ========================================================================= */
export function buildActWireOwned(mats) {
  const root = new THREE.Group();
  const worldMap = getWorldMapTextures();
  const hexTex = getHexMeshTexture([6, 2]);

  // --- REAR TILTED GLOBAL DECOY TELEMETRY CONSOLE (CS30 · "control is an illusion") ---
  const termGroup = new THREE.Group();
  termGroup.position.set(-0.42, 1.04, -1.66);
  termGroup.rotation.x = -0.10;

  const termTexLive = getWireOwnedTerminalTexture(false);
  const termTexCaptured = getWireOwnedTerminalTexture(true);
  const termScreenMat = new THREE.MeshBasicMaterial({ map: termTexLive });

  termGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.26, 1.38, 0.10), mats.chassis));
  const termBezel = new THREE.Mesh(new THREE.BoxGeometry(3.34, 1.46, 0.045), mats.steel);
  termBezel.position.z = -0.02;
  const termDisp = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.28), termScreenMat);
  termDisp.position.z = 0.056;
  termGroup.add(termBezel, termDisp);

  // Dual machined support posts anchored down to map table frame
  [-1.12, 1.12].forEach((tx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.78, 0.10), mats.steel);
    post.position.set(tx, -1.42, -0.04);
    termGroup.add(post);
  });
  root.add(termGroup);

  // --- ARCHITECTURAL RELIEF WORLD MAP TABLE ---
  const mapGroup = new THREE.Group();
  mapGroup.position.set(-0.42, 0, 0.22);

  const mapW = 4.96;
  const mapD = 2.48;
  const mapY = -1.34;

  // Heavy satin anodized aluminum map plinth & stepped pedestal
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(mapW + 0.24, 0.24, mapD + 0.24), mats.chassis);
  tableBase.position.y = -1.46;
  mapGroup.add(tableBase);

  const underSkirt = new THREE.Mesh(new THREE.BoxGeometry(mapW - 0.1, 0.10, mapD - 0.1), mats.steel);
  underSkirt.position.y = -1.62;
  mapGroup.add(underSkirt);

  // Machined antique brass perimeter bevel rails + 4 corner hex bolts
  const railFB = new THREE.BoxGeometry(mapW + 0.28, 0.055, 0.065);
  const railLR = new THREE.BoxGeometry(0.065, 0.055, mapD + 0.28);
  const rFront = new THREE.Mesh(railFB, mats.brass);
  rFront.position.set(0, -1.33, mapD / 2 + 0.10);
  const rBack = new THREE.Mesh(railFB, mats.brass);
  rBack.position.set(0, -1.33, -mapD / 2 - 0.10);
  const rLeft = new THREE.Mesh(railLR, mats.brass);
  rLeft.position.set(-mapW / 2 - 0.10, -1.33, 0);
  const rRight = new THREE.Mesh(railLR, mats.brass);
  rRight.position.set(mapW / 2 + 0.10, -1.33, 0);
  mapGroup.add(rFront, rBack, rLeft, rRight);

  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const bolt = makeHexBolt(0.055, 0.05, 0xc8a258);
    bolt.position.set(sx * (mapW / 2 + 0.09), -1.29, sz * (mapD / 2 + 0.09));
    mapGroup.add(bolt);
  });

  // Sculpted Raised-Relief World Map Plane (2048x1024 Color + Bump + Roughness)
  const mapSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(mapW, mapD),
    new THREE.MeshStandardMaterial({
      map: worldMap.map,
      bumpMap: worldMap.bumpMap,
      bumpScale: 0.065,
      roughnessMap: worldMap.roughnessMap,
      metalness: 0.28,
      roughness: 0.72,
    })
  );
  mapSurface.rotation.x = -Math.PI / 2;
  mapSurface.position.y = mapY + 0.002;
  mapGroup.add(mapSurface);

  // Exact equirectangular coordinate mapper matching getWorldMapTextures() (lon0 = 15°E, lat ∈ [-58°, 76°])
  const ll2v = (lon, lat, yOff = 0) => {
    let dl = lon - 15;
    while (dl > 180) dl -= 360;
    while (dl < -180) dl += 360;
    const x = (dl / 360) * mapW;
    const z = ((76 - lat) / 134 - 0.5) * mapD;
    return new THREE.Vector3(x, mapY + yOff, z);
  };

  // --- CENTRAL WIREOWNED LLM CORE HUB (Seated on Strategic Hub · 46°E, 25°N) ---
  const hubPos = ll2v(46, 25, 0);
  const hubGroup = new THREE.Group();
  hubGroup.position.copy(hubPos);

  const hubPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.09, 32), mats.steel);
  hubPlinth.position.y = 0.045;
  const hubBrassRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.022, 10, 48), mats.brass);
  hubBrassRing.rotation.x = Math.PI / 2;
  hubBrassRing.position.y = 0.09;
  const hubChassis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.54), mats.chassis);
  hubChassis.position.y = 0.17;
  const hubCopperFin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), mats.copper);
  hubCopperFin.position.y = 0.27;
  const qwenTex = getSiliconDieTexture('QWEN 27B', '#c8a258');
  const qwenDie = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.025, 0.36),
    new THREE.MeshStandardMaterial({ map: qwenTex.map, metalness: 0.78, roughness: 0.22 })
  );
  qwenDie.position.y = 0.315;
  const hubCoreRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.59, 48),
    new THREE.MeshBasicMaterial({ color: 0x38a173, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  hubCoreRing.rotation.x = -Math.PI / 2;
  hubCoreRing.position.y = 0.012;
  hubGroup.add(hubPlinth, hubBrassRing, hubChassis, hubCopperFin, qwenDie, hubCoreRing);

  // Miniature Architectural Hexagonal Brass Faraday Containment Dome (lifts cleanly in Mode 1!)
  const cageGroup = new THREE.Group();
  const hexMat = new THREE.MeshStandardMaterial({
    map: hexTex,
    transparent: true,
    opacity: 0.78,
    metalness: 0.9,
    roughness: 0.24,
    side: THREE.DoubleSide,
  });
  const cageWall = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 0.44, 6, 1, true), hexMat);
  cageWall.position.y = 0.28;
  const cageCap = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.02, 6), hexMat);
  cageCap.position.y = 0.50;
  const cageEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.525, 0.545, 0.45, 6)),
    new THREE.LineBasicMaterial({ color: 0xc8a258, transparent: true, opacity: 0.88 })
  );
  cageEdges.position.y = 0.28;
  cageGroup.add(cageWall, cageCap, cageEdges);
  hubGroup.add(cageGroup);
  mapGroup.add(hubGroup);

  // Secondary Strategic Site Brass Telemetry Pins (7 strategic sites representation)
  [
    [39.2, 21.5], [50.1, 26.3], [55.3, 25.2], [35.9, 31.9], [31.2, 30.0], [10.0, 50.1],
  ].forEach(([lon, lat]) => {
    const p = ll2v(lon, lat, 0);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.09, 10), mats.brass);
    pin.position.set(p.x, p.y + 0.045, p.z);
    mapGroup.add(pin);
  });

  // --- 6 GLOBAL ATTACK ORIGINS: INCOMING ATTACK ARCS + CLEANLY SEPARATED OUTGOING PROTOCOL CARDS ---
  const routesCfg = [
    // Quadrant 1 (Far West / North America): ACTUAL RENDERED HTML WEB PAGE GOING OUT!
    { lon: -102, lat: 41, kind: 'html', w: 1.02, h: 0.71, hIn: 0.68, hOut: 1.48, phase: 0.52, speed: 0.125, colOut: 0x1d7a52, zBias: -0.18 },
    // Quadrant 2 (South West / South America): WINDOWS SERVER 2022 RDP LOGIN GOING OUT!
    { lon: -56, lat: -22, kind: 'rdp', w: 0.94, h: 0.65, hIn: 0.62, hOut: 1.18, phase: 0.36, speed: 0.120, colOut: 0xc8a258, zBias: 0.30 },
    // Quadrant 3 (North Center / Europe): LIVE UBUNTU SSH SHELL GOING OUT!
    { lon: 22, lat: 60, kind: 'ssh', w: 0.88, h: 0.61, hIn: 0.52, hOut: 1.24, phase: 0.68, speed: 0.132, colOut: 0x38a173, zBias: -0.22 },
    // Quadrant 4 (Far East / East Asia): BINARY SMB 3.1.1 WINDOWS SHARE GOING OUT!
    { lon: 126, lat: 37, kind: 'smb', w: 0.94, h: 0.65, hIn: 0.66, hOut: 1.42, phase: 0.44, speed: 0.128, colOut: 0xc8a258, zBias: -0.10 },
    // Secondary Outer West (UK / Atlantic): MYSQL 8.0 QUERY TABLE GOING OUT!
    { lon: -10, lat: 51, kind: 'mysql', w: 0.68, h: 0.47, hIn: 0.46, hOut: 0.96, phase: 0.84, speed: 0.145, colOut: 0xc8a258, zBias: -0.10 },
    // Secondary South East (Australia): MQTT 5.0 SCADA BROKER GOING OUT!
    { lon: 138, lat: -28, kind: 'mqtt', w: 0.72, h: 0.50, hIn: 0.58, hOut: 1.08, phase: 0.18, speed: 0.138, colOut: 0x38a173, zBias: 0.24 },
  ];

  const attackRoutes = [];
  const probeGeo = new THREE.ConeGeometry(0.036, 0.13, 6);
  probeGeo.rotateX(Math.PI / 2); // align cone tip along +Z for lookAt()
  const probeMat = new THREE.MeshBasicMaterial({ color: 0xd6453a });

  routesCfg.forEach((rc) => {
    const orig = ll2v(rc.lon, rc.lat, 0);
    const hubTop = new THREE.Vector3(hubPos.x, mapY + 0.24, hubPos.z);

    // Physical Attacker Origin Needle + Concentric Target Ring seated on continent
    const needleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.18, 10), mats.chassis);
    needleStem.position.set(orig.x, orig.y + 0.09, orig.z);
    const needleTip = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), probeMat);
    needleTip.position.set(orig.x, orig.y + 0.19, orig.z);
    const origRing = new THREE.Mesh(
      new THREE.RingGeometry(0.075, 0.105, 24),
      new THREE.MeshBasicMaterial({ color: 0xc9372c, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    origRing.rotation.x = -Math.PI / 2;
    origRing.position.set(orig.x, orig.y + 0.01, orig.z);
    mapGroup.add(needleStem, needleTip, origRing);

    // INCOMING ATTACK TRAJECTORY (Origin -> WireOwned Core Hub)
    const midIn = orig.clone().lerp(hubTop, 0.5);
    midIn.y = mapY + rc.hIn;
    const inCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(orig.x, mapY + 0.18, orig.z),
      midIn,
      hubTop
    );
    const inTubeMat = new THREE.MeshBasicMaterial({ color: 0xc9372c, transparent: true, opacity: 0.62 });
    const inTube = new THREE.Mesh(
      new THREE.TubeGeometry(inCurve, 28, 0.011, 6, false),
      inTubeMat
    );
    mapGroup.add(inTube);

    // 2 Sleek Crimson Attack Probes gliding continuously Origin -> Hub
    const inProbes = [];
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(probeGeo, probeMat);
      mapGroup.add(m);
      inProbes.push({ mesh: m, offset: (rc.phase + k * 0.5) % 1 });
    }

    // OUTGOING LLM PROTOCOL RESPONSE TRAJECTORY (WireOwned Hub -> Origin, fanned cleanly toward outer continent!)
    const midOut = hubTop.clone().lerp(orig, 0.56);
    midOut.y = mapY + rc.hOut;
    midOut.z += rc.zBias || 0;

    const outCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(hubPos.x, mapY + 0.34, hubPos.z),
      midOut,
      new THREE.Vector3(orig.x, mapY + 0.22, orig.z)
    );
    const outTubeMat = new THREE.MeshBasicMaterial({ color: rc.colOut, transparent: true, opacity: 0.52 });
    const outTube = new THREE.Mesh(
      new THREE.TubeGeometry(outCurve, 32, 0.012, 6, false),
      outTubeMat
    );
    mapGroup.add(outTube);

    // SCULPTURAL 3D RENDERED PROTOCOL RESPONSE CARD (HTML Page, SSH Shell, SMB Share, RDP Screen, MySQL, MQTT)
    const cardGroup = new THREE.Group();
    const cardTex = getProtocolCardTexture(rc.kind);
    const faceMat = new THREE.MeshBasicMaterial({ map: cardTex });
    const bezelMat = rc.kind === 'html' ? mats.silver : mats.brass;

    // Thin machined aluminum/brass backing card slab
    const backing = new THREE.Mesh(new THREE.BoxGeometry(rc.w + 0.04, rc.h + 0.04, 0.022), bezelMat);
    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(rc.w, rc.h), faceMat);
    frontFace.position.z = 0.013;
    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(rc.w, rc.h), faceMat);
    backFace.rotation.y = Math.PI;
    backFace.position.z = -0.013;

    // Small machined mounting pin beneath card anchoring it cleanly to its flight arc
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), bezelMat);
    stem.position.y = -rc.h * 0.5 - 0.06;

    cardGroup.add(backing, frontFace, backFace, stem);
    mapGroup.add(cardGroup);

    attackRoutes.push({
      inCurve,
      outCurve,
      inTubeMat,
      outTubeMat,
      inProbes,
      cardGroup,
      origRing,
      cardHalfH: rc.h * 0.5 + 0.11,
      phase: rc.phase,
      speed: rc.speed,
    });
  });

  root.add(mapGroup);

  // --- RIGHT SIDE: ONE-WAY OPTICAL DATA DIODE -> SEALED WRITE-ONLY WORM QUARANTINE VAULT ---
  const vaultGroup = new THREE.Group();
  vaultGroup.position.set(2.68, -0.92, 0.05);
  vaultGroup.rotation.y = -0.32;

  vaultGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.48, 1.62), mats.chassis));
  const vaultCrown = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 1.68), mats.steel);
  vaultCrown.position.y = 0.76;
  vaultGroup.add(vaultCrown);

  [[-0.52, 0.60], [0.52, 0.60], [-0.52, -0.60], [0.52, -0.60]].forEach(([bx, by]) => {
    const bolt = makeHexBolt(0.052, 0.048, 0xc8a258);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(bx, by, 0.83);
    vaultGroup.add(bolt);
  });

  const cavity = new THREE.Mesh(new THREE.BoxGeometry(1.00, 1.06, 0.32), mats.icBody);
  cavity.position.set(0, 0, 0.68);
  vaultGroup.add(cavity);

  const specimenMats = [];
  for (let i = 0; i < 4; i++) {
    const sy = 0.34 - i * 0.23;
    const canister = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.22), mats.steel);
    canister.position.set(0, sy, 0.72);
    const sMat = new THREE.MeshBasicMaterial({ color: i < 2 ? 0xd6453a : 0xc8a258 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.042, 0.04), sMat);
    bar.position.set(-0.05, sy, 0.84);
    vaultGroup.add(canister, bar);
    specimenMats.push(sMat);
  }
  const vaultGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.12), makeGlass(0xd8d3c8, 0.16));
  vaultGlass.position.set(0, 0, 0.86);
  vaultGroup.add(vaultGlass);
  root.add(vaultGroup);

  // Physical One-Way Brass Optical Data Diode Conduit (Central Hub -> Right Map Edge -> WORM Vault)
  const hubWorldX = -0.42 + hubPos.x;
  const hubWorldZ = 0.22 + hubPos.z;
  const diodeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(hubWorldX + 0.42, -1.24, hubWorldZ + 0.08),
    new THREE.Vector3(1.55, -1.20, 0.06),
    new THREE.Vector3(2.15, -1.04, 0.08),
  ]);
  const diodeTube = new THREE.Mesh(new THREE.TubeGeometry(diodeCurve, 20, 0.044, 12, false), mats.brass);
  const diodePulse = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.11), new THREE.MeshBasicMaterial({ color: 0xd6453a }));
  root.add(diodeTube, diodePulse);

  let lastCaptured = false;
  const tmpPos = new THREE.Vector3();
  const tmpNext = new THREE.Vector3();

  return {
    root,
    update(w, elapsed, modeBlend) {
      root.visible = w > 0.002;
      if (!root.visible) return;
      // Liquid-silk C2-continuous staggered architectural bloom (ZERO pop at w = 0!)
      const mapK = smootherstep(0.0, 0.68, w);
      const hubK = smootherstep(0.14, 0.74, w);
      const termK = smootherstep(0.20, 0.86, w);
      const routesK = smootherstep(0.28, 0.90, w);
      const vaultK = smootherstep(0.30, 0.96, w);

      mapGroup.position.y = -(1 - mapK) * 0.82;
      mapGroup.rotation.x = (1 - mapK) * 0.14;
      mapGroup.scale.setScalar(Math.max(0.001, mapK));

      hubGroup.scale.setScalar(Math.max(0.001, hubK));

      termGroup.position.y = 1.04 - (1 - termK) * 0.95;
      termGroup.scale.setScalar(Math.max(0.001, termK));

      vaultGroup.position.set(2.68 + (1 - vaultK) * 0.95, -0.92 - (1 - vaultK) * 0.45, 0.05);
      vaultGroup.scale.setScalar(Math.max(0.001, vaultK));

      diodeTube.scale.setScalar(Math.max(0.001, vaultK));
      diodePulse.scale.setScalar(Math.max(0.001, vaultK));

      // Faraday Hexagonal Containment Dome lifts cleanly off the central LLM Core in Mode 1!
      cageGroup.position.y = modeBlend * 0.78;
      cageGroup.rotation.y = elapsed * 0.18 * (0.25 + modeBlend * 0.75);
      hexMat.opacity = (0.78 - modeBlend * 0.36) * hubK;

      hubCoreRing.scale.setScalar((1 + Math.sin(elapsed * 2.6) * 0.06) * Math.max(0.001, hubK));

      const isCaptured = modeBlend > 0.48;
      if (isCaptured !== lastCaptured) {
        lastCaptured = isCaptured;
        termScreenMat.map = isCaptured ? termTexCaptured : termTexLive;
        termScreenMat.needsUpdate = true;
      }

      // Animate all 6 global incoming attack probes & outgoing rendered LLM protocol cards smoothly!
      attackRoutes.forEach((rt, idx) => {
        rt.inTubeMat.opacity = 0.62 * routesK;
        rt.outTubeMat.opacity = 0.52 * routesK;

        // Incoming crimson probes gliding Origin -> WireOwned Core
        rt.inProbes.forEach((pr) => {
          const tIn = (elapsed * 0.36 + pr.offset) % 1;
          rt.inCurve.getPoint(tIn, tmpPos);
          rt.inCurve.getPoint(Math.min(0.999, tIn + 0.02), tmpNext);
          pr.mesh.position.copy(tmpPos);
          pr.mesh.lookAt(tmpNext);
          pr.mesh.scale.setScalar(Math.max(0.001, routesK));
        });

        // Subtle pulse on attacker origin ring
        const pulse = (0.92 + Math.sin(elapsed * 3.0 + idx * 1.1) * 0.14) * Math.max(0.001, mapK);
        rt.origRing.scale.setScalar(pulse);

        // Outgoing Rendered Protocol Response Card (HTML webpage, SSH, SMB, RDP, MySQL, MQTT)
        const tOut = (elapsed * rt.speed + rt.phase) % 1;
        rt.outCurve.getPoint(tOut, tmpPos);
        rt.cardGroup.position.set(tmpPos.x, tmpPos.y + rt.cardHalfH * 0.82, tmpPos.z);

        // Keep cards compact near the central hub, blooming to crisp full size out over their target continent!
        const emerge = smoothstep(0.06, 0.34, tOut);
        const land = 1 - smoothstep(0.78, 0.99, tOut);
        const s = Math.max(0.001, emerge * land * routesK * (1 - modeBlend * 0.16));
        rt.cardGroup.scale.setScalar(s);

        // Poised architectural camera-facing pitch so every HTML page / SSH / SMB / RDP card is crystal readable!
        rt.cardGroup.rotation.set(
          -0.20 + Math.sin(elapsed * 0.8 + idx) * 0.04,
          0.10 + (tOut - 0.5) * 0.14,
          Math.sin(tOut * Math.PI * 2) * 0.025
        );
      });

      // One-way brass optical diode pulses captured malware straight into WORM vault
      const dtPos = (elapsed * (isCaptured ? 0.95 : 0.36)) % 1;
      diodeCurve.getPoint(dtPos, diodePulse.position);
      diodePulse.position.y += 0.055;
      diodePulse.material.color.setHex(isCaptured ? 0xf05448 : 0xc8a258);

      specimenMats.forEach((sm, idx) => {
        const pulse = isCaptured && Math.sin(elapsed * 5 + idx * 1.3) > 0;
        sm.color.setHex(pulse ? 0xff6254 : idx < 2 ? 0xd6453a : 0xc8a258);
      });
    },
  };
}

/* =========================================================================
 * ACT 02: DRONE RGB/IR WEAPON LOCALIZATION (NAUSS · AERIAL VISION)
 * ========================================================================= */
export function buildActDrone(mats) {
  const root = new THREE.Group();

  // Topographic Urban Carpark Relief + Custom GLSL RGB / FLIR Ironbow Shader
  const terrainGeo = new THREE.PlaneGeometry(7.2, 7.2, 96, 96);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dist = Math.hypot(x, z);
    let y = Math.sin(x * 1.1) * Math.cos(z * 1.1) * 0.035;
    if (dist > 2.55) y += (dist - 2.55) * 0.14;
    posAttr.setY(i, y);
  }
  terrainGeo.computeVertexNormals();

  const terrainShader = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uThermal: { value: 0 },
      uScanPos: { value: new THREE.Vector2(0, 0) },
      uAlpha: { value: 1 },
    },
    transparent: true,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uThermal;
      uniform vec2 uScanPos;
      uniform float uAlpha;
      varying vec3 vWorldPos;

      vec3 ironbow(float t) {
        t = clamp(t, 0.0, 1.0);
        vec3 c0 = vec3(0.06, 0.03, 0.10);
        vec3 c1 = vec3(0.28, 0.06, 0.30);
        vec3 c2 = vec3(0.74, 0.16, 0.26);
        vec3 c3 = vec3(0.95, 0.50, 0.10);
        vec3 c4 = vec3(1.00, 0.96, 0.78);
        if (t < 0.25) return mix(c0, c1, t * 4.0);
        if (t < 0.52) return mix(c1, c2, (t - 0.25) / 0.27);
        if (t < 0.78) return mix(c2, c3, (t - 0.52) / 0.26);
        return mix(c3, c4, (t - 0.78) / 0.22);
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float rad = length(p);
        if (rad > 3.45) discard;

        vec2 grid = abs(fract(p * 1.25 - 0.5) - 0.5) / fwidth(p * 1.25);
        float gLine = 1.0 - min(min(grid.x, grid.y), 1.0);
        float bayLine = (abs(fract(p.x * 0.9) - 0.5) < 0.02 && abs(p.y) < 1.9) ? 1.0 : 0.0;
        float grain = fract(sin(dot(floor(p * 32.0), vec2(12.9898, 78.233))) * 43758.5453) * 0.03;

        vec3 rgbCol = vec3(0.082, 0.082, 0.086) + grain;
        rgbCol += vec3(0.18, 0.175, 0.165) * gLine * 0.28;
        rgbCol += vec3(0.62, 0.59, 0.53) * bayLine * 0.36;

        float heat = 0.14 + grain * 1.4;
        heat += exp(-dot(p - vec2(-1.55, 0.72), p - vec2(-1.55, 0.72)) * 2.2) * 0.68;
        heat += exp(-dot(p - vec2(1.52, -0.78), p - vec2(1.52, -0.78)) * 2.4) * 0.64;
        heat += exp(-dot(p - vec2(0.28, 0.62), p - vec2(0.28, 0.62)) * 7.0) * 0.96;
        heat += exp(-dot(p - vec2(-0.62, -0.42), p - vec2(-0.62, -0.42)) * 7.5) * 0.92;
        heat += exp(-dot(p - vec2(1.18, 0.16), p - vec2(1.18, 0.16)) * 8.0) * 0.84;
        vec3 flirCol = ironbow(heat);
        flirCol += vec3(0.22, 0.14, 0.20) * gLine * 0.2;

        vec3 col = mix(rgbCol, flirCol, uThermal);

        float dScan = length(p - uScanPos);
        float scanFill = smoothstep(1.45, 0.1, dScan) * 0.18;
        float scanRim = smoothstep(0.045, 0.0, abs(dScan - 1.36));
        vec3 hudCol = mix(vec3(0.22, 0.66, 0.46), vec3(0.95, 0.62, 0.20), uThermal);
        col += hudCol * (scanFill + scanRim * 0.82);

        float edge = smoothstep(3.45, 2.75, rad);
        gl_FragColor = vec4(col * edge, edge * uAlpha);
      }
    `,
  });

  const groundGroup = new THREE.Group();
  const terrain = new THREE.Mesh(terrainGeo, terrainShader);
  terrain.position.y = -1.55;
  groundGroup.add(terrain);

  const slabBezel = new THREE.Mesh(new THREE.TorusGeometry(3.44, 0.055, 16, 96), mats.chassis);
  slabBezel.rotation.x = Math.PI / 2;
  slabBezel.position.y = -1.54;
  groundGroup.add(slabBezel);

  const carMat = new THREE.MeshStandardMaterial({ color: 0x262629, emissive: 0x000000, metalness: 0.72, roughness: 0.36 });
  const addCar = (x, z, rot) => {
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 1.15), carMat);
    chassis.position.y = 0.12;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.15, 0.58), carMat);
    cabin.position.set(0, 0.27, -0.05);
    car.add(chassis, cabin);
    car.position.set(x, -1.52, z);
    car.rotation.y = rot;
    groundGroup.add(car);
  };
  addCar(-1.55, 0.72, 0.22);
  addCar(1.52, -0.78, -0.28);

  // --- DYNAMIC RGB <-> FLIR IRONBOW MATERIALS FOR PEOPLE & WEAPONS IN HAND ---
  // In FLIR Thermal IR, human body & hands radiate bright orange/yellow heat while cold steel weapons stay dark violet!
  const personBodyMat = new THREE.MeshStandardMaterial({ color: 0x2b2d34, emissive: 0x000000, metalness: 0.18, roughness: 0.72 });
  const personSkinMat = new THREE.MeshStandardMaterial({ color: 0x9b8673, emissive: 0x000000, metalness: 0.08, roughness: 0.65 });
  const personPantsMat = new THREE.MeshStandardMaterial({ color: 0x202228, emissive: 0x000000, metalness: 0.15, roughness: 0.78 });
  const weaponSteelMat = new THREE.MeshStandardMaterial({ color: 0x16181c, emissive: 0x000000, metalness: 0.88, roughness: 0.28 });

  const makeBBox = (w, h, d, color, fillOp = 0.10) => {
    const grp = new THREE.Group();
    grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color })));
    grp.add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, h * 0.96, d * 0.96), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: fillOp, depthWrite: false })));
    return grp;
  };

  // Sculptural Articulated 3D Human Subject Builder ('rifle' | 'pistol' | 'none')
  const buildSubject = (weaponType) => {
    const g = new THREE.Group();

    // Legs in natural stance seated cleanly at y = 0
    [-0.08, 0.08].forEach((lx, i) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.44, 12), personPantsMat);
      leg.position.set(lx, 0.22, i === 0 ? 0.035 : -0.035);
      leg.rotation.x = i === 0 ? -0.08 : 0.08;
      g.add(leg);
    });

    // Pelvis + Sculpted Torso + Shoulders + Neck + Head
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.105, 0.35, 14), personBodyMat);
    torso.scale.set(1.18, 1, 0.74);
    torso.position.y = 0.60;
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 10), personBodyMat);
    shoulders.scale.set(1.26, 0.48, 0.68);
    shoulders.position.y = 0.75;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.06, 10), personSkinMat);
    neck.position.y = 0.81;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 16), personSkinMat);
    head.position.y = 0.90;
    g.add(torso, shoulders, neck, head);

    let weaponAnchor = null;
    let weaponBox = null;

    if (weaponType === 'rifle') {
      // Arms bent forward gripping a detailed 3D rifle in BOTH hands!
      const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.033, 0.22, 10), personBodyMat);
      rUpper.position.set(0.16, 0.67, 0.07); rUpper.rotation.set(0.65, 0, -0.18);
      const rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.22, 10), personBodyMat);
      rFore.position.set(0.12, 0.60, 0.21); rFore.rotation.set(1.38, 0, 0.22);
      const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), personSkinMat);
      rHand.position.set(0.08, 0.61, 0.30);

      const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.033, 0.22, 10), personBodyMat);
      lUpper.position.set(-0.16, 0.68, 0.09); lUpper.rotation.set(0.75, 0, 0.22);
      const lFore = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.26, 10), personBodyMat);
      lFore.position.set(-0.06, 0.63, 0.28); lFore.rotation.set(1.42, 0, -0.45);
      const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), personSkinMat);
      lHand.position.set(0.06, 0.64, 0.44);
      g.add(rUpper, rFore, rHand, lUpper, lFore, lHand);

      // Detailed 3D Rifle / Carbine held in hands (Stock + Receiver + Barrel + Handguard + Curved Mag + Grip + Optic)
      const rifle = new THREE.Group();
      rifle.position.set(0.08, 0.65, 0.34);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.085, 0.20), weaponSteelMat);
      stock.position.set(0, -0.015, -0.22);
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.072, 0.24), weaponSteelMat);
      const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.054, 0.24), weaponSteelMat);
      handguard.position.set(0, 0.004, 0.22);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.26, 10), mats.steel);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.008, 0.42);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.145, 0.056), weaponSteelMat);
      mag.position.set(0, -0.09, 0.09); mag.rotation.x = 0.22;
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.095, 0.042), weaponSteelMat);
      grip.position.set(0, -0.068, -0.06); grip.rotation.x = -0.28;
      const optic = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 10), mats.steel);
      optic.rotation.x = Math.PI / 2; optic.position.set(0, 0.055, 0.02);
      rifle.add(stock, receiver, handguard, barrel, mag, grip, optic);

      // Tight Vermilion WEAPON detection bounding box locked directly around the rifle in hand!
      weaponBox = makeBBox(0.18, 0.26, 0.90, 0xf0483c, 0.16);
      weaponBox.position.set(0, -0.01, 0.12);
      rifle.add(weaponBox);
      g.add(rifle);
      weaponAnchor = new THREE.Vector3(0.08, 0.65, 0.44);

      // Outer subtle emerald PERSON bounding cage
      const pBox = makeBBox(0.54, 1.04, 0.56, 0x38a173, 0.04);
      pBox.position.set(0, 0.52, 0.06);
      g.add(pBox);
    } else if (weaponType === 'pistol') {
      // Right arm extended straight out holding a detailed 3D Handgun!
      const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.030, 0.42, 10), personBodyMat);
      rArm.position.set(0.14, 0.72, 0.22); rArm.rotation.x = Math.PI / 2 - 0.08;
      const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), personSkinMat);
      rHand.position.set(0.14, 0.73, 0.43);

      const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.030, 0.36, 10), personBodyMat);
      lArm.position.set(-0.16, 0.57, 0.03); lArm.rotation.z = 0.14;
      g.add(rArm, rHand, lArm);

      // Detailed 3D Handgun in outstretched hand (Slide + Barrel + Grip)
      const pistol = new THREE.Group();
      pistol.position.set(0.14, 0.75, 0.52);
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.052, 0.22), weaponSteelMat);
      const pBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), mats.steel);
      pBarrel.rotation.x = Math.PI / 2; pBarrel.position.set(0, 0.008, 0.12);
      const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.11, 0.048), weaponSteelMat);
      pGrip.position.set(0, -0.065, -0.065); pGrip.rotation.x = -0.24;
      pistol.add(slide, pBarrel, pGrip);

      // Tight Vermilion WEAPON detection box locked straight onto the handgun!
      weaponBox = makeBBox(0.18, 0.24, 0.36, 0xf0483c, 0.18);
      weaponBox.position.set(0, -0.02, 0.02);
      pistol.add(weaponBox);
      g.add(pistol);
      weaponAnchor = new THREE.Vector3(0.14, 0.75, 0.54);

      const pBox = makeBBox(0.52, 1.04, 0.52, 0xc8a258, 0.04);
      pBox.position.set(0, 0.52, 0.06);
      g.add(pBox);
    } else {
      // Unarmed Civilian Bystander (True Negative: arms down, emerald clear ground ring, NO weapon box!)
      [-0.17, 0.17].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.38, 10), personBodyMat);
        arm.position.set(ax, 0.56, 0);
        arm.rotation.z = ax > 0 ? -0.10 : 0.10;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), personSkinMat);
        hand.position.set(ax * 1.12, 0.36, 0);
        g.add(arm, hand);
      });
      const safeRing = new THREE.Mesh(
        new THREE.RingGeometry(0.24, 0.28, 32),
        new THREE.MeshBasicMaterial({ color: 0x38a173, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      safeRing.rotation.x = -Math.PI / 2;
      safeRing.position.y = 0.02;
      g.add(safeRing);
    }

    return { group: g, weaponAnchor, weaponBox };
  };

  // Place 3 Subjects across the open carpark scan zone
  const subjRifle = buildSubject('rifle');
  subjRifle.group.position.set(0.28, -1.52, 0.62);
  subjRifle.group.rotation.y = -0.62;
  groundGroup.add(subjRifle.group);

  const subjPistol = buildSubject('pistol');
  subjPistol.group.position.set(-0.62, -1.52, -0.42);
  subjPistol.group.rotation.y = 0.85;
  groundGroup.add(subjPistol.group);

  const subjClear = buildSubject('none');
  subjClear.group.position.set(1.18, -1.52, 0.16);
  subjClear.group.rotation.y = -1.9;
  groundGroup.add(subjClear.group);

  // Compute exact local target coordinates of both held weapons inside groundGroup for tether lines & laser!
  subjRifle.group.updateMatrixWorld(true);
  subjPistol.group.updateMatrixWorld(true);
  const rifleTargetLocal = subjRifle.weaponAnchor.clone().applyMatrix4(subjRifle.group.matrix);
  const pistolTargetLocal = subjPistol.weaponAnchor.clone().applyMatrix4(subjPistol.group.matrix);

  // --- FLOATING LIVE VLM ZOOMED WEAPON DETECTION CALLOUT CARDS (RGB <-> FLIR SYNCED!) ---
  const buildDetectCard = (kind, cardPos, targetPos) => {
    const texRGB = getWeaponDetectCardTexture(kind, false);
    const texIR = getWeaponDetectCardTexture(kind, true);
    const mat = new THREE.MeshBasicMaterial({ map: texRGB });

    const cGrp = new THREE.Group();
    cGrp.position.copy(cardPos);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.76, 0.026), mats.chassis);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(1.21, 0.71), mat);
    front.position.z = 0.015;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.21, 0.71), mat);
    back.rotation.y = Math.PI;
    back.position.z = -0.015;
    cGrp.add(frame, front, back);
    groundGroup.add(cGrp);

    // Hair-thin vermilion leader line anchoring the detection card straight to the weapon in hand!
    const elbow = new THREE.Vector3(
      cardPos.x * 0.60 + targetPos.x * 0.40,
      cardPos.y - 0.32,
      cardPos.z * 0.60 + targetPos.z * 0.40
    );
    const tetherCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cardPos.x, cardPos.y - 0.37, cardPos.z),
      elbow,
      targetPos,
    ]);
    const tether = new THREE.Mesh(
      new THREE.TubeGeometry(tetherCurve, 16, 0.009, 6, false),
      new THREE.MeshBasicMaterial({ color: 0xf0483c, transparent: true, opacity: 0.85 })
    );
    groundGroup.add(tether);

    return { grp: cGrp, mat, texRGB, texIR };
  };

  // Position cards cleanly flanking left and right with generous split-screen margin!
  const rifleCard = buildDetectCard('rifle', new THREE.Vector3(1.56, 0.02, 0.68), rifleTargetLocal);
  const pistolCard = buildDetectCard('pistol', new THREE.Vector3(-1.56, 0.04, -0.44), pistolTargetLocal);

  // Live Gimbal Targeting Laser Ray (connects hovering UAV dual-optic gimbal straight to detected weapon in hand!)
  const rayGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, -1, 0)]);
  const rayMat = new THREE.LineBasicMaterial({ color: 0xf0483c, transparent: true, opacity: 0.82 });
  const targetRay = new THREE.Line(rayGeo, rayMat);
  root.add(targetRay);

  root.add(groundGroup);

  // First-Responder Carbon Quadrotor UAV (with articulating folding arms during scroll transition!)
  const uav = new THREE.Group();
  const upperDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.12, 8), mats.carbon);
  upperDeck.scale.set(1.18, 1, 1.48);
  const lowerDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.4, 0.08, 8), mats.chassis);
  lowerDeck.scale.set(1.12, 1, 1.38); lowerDeck.position.y = -0.11;
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.16, 8), mats.carbon);
  canopy.scale.set(1.05, 1, 1.35); canopy.position.set(0, 0.12, -0.04);
  const gpsMast = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 12), mats.steel);
  gpsMast.position.set(0, 0.28, -0.22);
  const gpsPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.045, 24), mats.chassis);
  gpsPuck.position.set(0, 0.4, -0.22);
  const batt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.34), mats.chassis);
  batt.position.set(0, 0.02, -0.62);
  const battStripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.08), new THREE.MeshBasicMaterial({ color: 0xc8a258 }));
  battStripe.position.set(0, 0.06, -0.62);
  uav.add(upperDeck, lowerDeck, canopy, gpsMast, gpsPuck, batt, battStripe);

  [-0.44, 0.44].forEach((side) => {
    const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.56, 10), mats.carbon);
    legF.position.set(side * 0.85, -0.34, 0.28); legF.rotation.z = side > 0 ? -0.26 : 0.26;
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.56, 10), mats.carbon);
    legR.position.set(side * 0.85, -0.34, -0.28); legR.rotation.z = side > 0 ? -0.26 : 0.26;
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.12, 12), mats.carbon);
    skid.rotation.x = Math.PI / 2; skid.position.set(side, -0.58, 0);
    uav.add(legF, legR, skid);
  });

  const rotors = [];
  const arms = [];
  const armAngles = [Math.PI * 0.24, Math.PI * 0.76, -Math.PI * 0.24, -Math.PI * 0.76];
  armAngles.forEach((ang, idx) => {
    const armLen = 1.48;
    const armGrp = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, armLen, 14), mats.carbon);
    tube.rotation.z = Math.PI / 2; tube.position.set(armLen * 0.5 + 0.16, 0.01, 0);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.14, 16), mats.steel);
    collar.rotation.z = Math.PI / 2; collar.position.set(0.46, 0.01, 0);
    const tipX = armLen + 0.16;
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.08, 24), mats.chassis);
    mount.position.set(tipX, 0.03, 0);
    const coils = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.07, 24), mats.copper);
    coils.position.set(tipX, 0.095, 0);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.118, 0.055, 24), mats.steel);
    bell.position.set(tipX, 0.138, 0);
    const navLed = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), new THREE.MeshBasicMaterial({ color: idx < 2 ? 0x38a173 : 0xd6453a }));
    navLed.position.set(tipX, -0.025, 0);
    armGrp.add(tube, collar, mount, coils, bell, navLed);

    const prop = new THREE.Group();
    prop.position.set(tipX, 0.19, 0);
    prop.add(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.012, 0.085), mats.carbon));
    const blurDisc = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.58, 48),
      new THREE.MeshBasicMaterial({ color: 0xd8d4cc, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false })
    );
    blurDisc.rotation.x = -Math.PI / 2;
    prop.add(blurDisc);
    armGrp.add(prop);

    rotors.push({ mesh: prop, dir: idx % 2 === 0 ? 1 : -1 });
    arms.push({ grp: armGrp, targetAng: ang, foldedAng: ang > 0 ? Math.PI * 0.48 : -Math.PI * 0.48 });
    uav.add(armGrp);
  });

  // Dual-Optic Gimbal
  const gimbal = new THREE.Group();
  gimbal.position.set(0, -0.24, 0.42);
  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 12, 32, Math.PI), mats.steel);
  yoke.rotation.z = Math.PI;
  const camHousing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.24), mats.chassis);
  camHousing.position.y = -0.1;
  const rgbBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.09, 24), mats.steel);
  rgbBarrel.rotation.x = Math.PI / 2; rgbBarrel.position.set(-0.075, -0.1, 0.13);
  const rgbGlass = new THREE.Mesh(new THREE.SphereGeometry(0.056, 20, 20), new THREE.MeshPhysicalMaterial({ color: 0x181a1d, metalness: 0.35, roughness: 0.04, clearcoat: 1.0 }));
  rgbGlass.scale.set(1, 1, 0.45); rgbGlass.position.set(-0.075, -0.1, 0.17);
  const irBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.08, 24), mats.steel);
  irBarrel.rotation.x = Math.PI / 2; irBarrel.position.set(0.078, -0.1, 0.125);
  const irGlass = new THREE.Mesh(new THREE.SphereGeometry(0.048, 20, 20), new THREE.MeshPhysicalMaterial({ color: 0xc28638, metalness: 0.9, roughness: 0.12 }));
  irGlass.scale.set(1, 1, 0.42); irGlass.position.set(0.078, -0.1, 0.16);
  gimbal.add(yoke, camHousing, rgbBarrel, rgbGlass, irBarrel, irGlass);
  uav.add(gimbal);

  const coneMat = makeFresnel(0x38a173, 0.28);
  const scanCone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.36, 4, 1, true), coneMat);
  scanCone.position.set(0, -1.36, 0.42);
  scanCone.rotation.y = Math.PI / 4;
  uav.add(scanCone);
  root.add(uav);

  const tmpColRGB = new THREE.Color(0x38a173);
  const tmpColIR = new THREE.Color(0xe68c2e);
  const carCool = new THREE.Color(0x000000);
  const carHot = new THREE.Color(0x8c2818);

  // Authentic RGB <-> FLIR Ironbow colors for human bodies, warm hands, and cold steel weapons!
  const bodyRGB = new THREE.Color(0x2b2d34);
  const bodyIR = new THREE.Color(0xee741c);
  const bodyEmIR = new THREE.Color(0xa63a08);
  const skinRGB = new THREE.Color(0x9b8673);
  const skinIR = new THREE.Color(0xfff4b8);
  const skinEmIR = new THREE.Color(0xd99b2a);
  const pantsRGB = new THREE.Color(0x202228);
  const pantsIR = new THREE.Color(0xb82e38);
  const weapRGB = new THREE.Color(0x16181c);
  const weapIR = new THREE.Color(0x180a2a);
  const zeroCol = new THREE.Color(0x000000);
  let lastCardThermal = false;

  return {
    root,
    update(w, elapsed, modeBlend, dt) {
      root.visible = w > 0.005;
      if (!root.visible) return;
      const gK = smoothstep(0.0, 0.78, w);
      const uavK = smoothstep(0.18, 1.0, w);

      groundGroup.scale.setScalar(0.55 + gK * 0.45);
      groundGroup.position.y = -(1 - gK) * 0.9;
      terrainShader.uniforms.uAlpha.value = gK;
      terrainShader.uniforms.uTime.value = elapsed;
      terrainShader.uniforms.uThermal.value = modeBlend;

      const swayX = Math.sin(elapsed * 0.65) * 0.34 * uavK;
      const swayZ = Math.cos(elapsed * 0.48) * 0.28 * uavK;
      uav.position.set(swayX, 1.12 + Math.sin(elapsed * 1.8) * 0.05 + (1 - uavK) * 3.1, swayZ);
      uav.scale.setScalar(0.5 + uavK * 0.5);
      uav.rotation.z = -Math.cos(elapsed * 0.65) * 0.05 * uavK;
      uav.rotation.x = Math.sin(elapsed * 0.48) * 0.04 * uavK;

      // Arms smoothly unfold into flight configuration as Drone descends!
      arms.forEach((a) => {
        a.grp.rotation.y = a.foldedAng + (a.targetAng - a.foldedAng) * uavK;
      });

      terrainShader.uniforms.uScanPos.value.set(swayX, swayZ + 0.42);
      rotors.forEach((r) => { r.mesh.rotation.y += dt * (26 * uavK + 3) * r.dir; });

      coneMat.uniforms.uTime.value = elapsed;
      coneMat.uniforms.uOpacity.value = 0.24 * uavK;
      coneMat.uniforms.uColor.value.copy(tmpColRGB).lerp(tmpColIR, modeBlend);
      carMat.emissive.copy(carCool).lerp(carHot, modeBlend);
      carMat.emissiveIntensity = 0.85 * modeBlend;

      // Real FLIR Physics: human torso & hands glow hot orange/yellow while cold metal weapon stays dark!
      personBodyMat.color.copy(bodyRGB).lerp(bodyIR, modeBlend);
      personBodyMat.emissive.copy(zeroCol).lerp(bodyEmIR, modeBlend);
      personBodyMat.emissiveIntensity = 0.72 * modeBlend;

      personSkinMat.color.copy(skinRGB).lerp(skinIR, modeBlend);
      personSkinMat.emissive.copy(zeroCol).lerp(skinEmIR, modeBlend);
      personSkinMat.emissiveIntensity = 0.92 * modeBlend;

      personPantsMat.color.copy(pantsRGB).lerp(pantsIR, modeBlend);
      personPantsMat.emissive.copy(zeroCol).lerp(bodyEmIR, modeBlend * 0.55);
      personPantsMat.emissiveIntensity = 0.5 * modeBlend;

      weaponSteelMat.color.copy(weapRGB).lerp(weapIR, modeBlend);

      // Crisp camera-facing orientation on both floating zoomed weapon crop cards
      const isThermal = modeBlend > 0.48;
      if (isThermal !== lastCardThermal) {
        lastCardThermal = isThermal;
        rifleCard.mat.map = isThermal ? rifleCard.texIR : rifleCard.texRGB;
        rifleCard.mat.needsUpdate = true;
        pistolCard.mat.map = isThermal ? pistolCard.texIR : pistolCard.texRGB;
        pistolCard.mat.needsUpdate = true;
      }

      rifleCard.grp.rotation.set(-0.22, -0.58 + Math.sin(elapsed * 0.7) * 0.04, 0);
      rifleCard.grp.position.y = 0.02 + Math.sin(elapsed * 1.6) * 0.03;
      pistolCard.grp.rotation.set(-0.22, -0.52 + Math.cos(elapsed * 0.7) * 0.04, 0);
      pistolCard.grp.position.y = 0.04 + Math.cos(elapsed * 1.6) * 0.03;

      // Pulse detected weapon bounding boxes subtly so the eye locks straight onto the weapons in hand
      const boxPulse = 1 + Math.sin(elapsed * 5.2) * 0.04;
      if (subjRifle.weaponBox) subjRifle.weaponBox.scale.setScalar(boxPulse);
      if (subjPistol.weaponBox) subjPistol.weaponBox.scale.setScalar(1 + Math.cos(elapsed * 5.2) * 0.04);

      // Update live gimbal targeting laser beam alternating smoothly between both armed hands!
      const lockRifle = Math.sin(elapsed * 0.75) >= 0;
      const gScale = 0.55 + gK * 0.45;
      const gYOff = -(1 - gK) * 0.9;
      const tgt = lockRifle ? rifleTargetLocal : pistolTargetLocal;
      const posArr = targetRay.geometry.attributes.position.array;
      posArr[0] = uav.position.x;
      posArr[1] = uav.position.y - 0.34 * uav.scale.y;
      posArr[2] = uav.position.z + 0.42 * uav.scale.z;
      posArr[3] = tgt.x * gScale;
      posArr[4] = tgt.y * gScale + gYOff;
      posArr[5] = tgt.z * gScale;
      targetRay.geometry.attributes.position.needsUpdate = true;
      rayMat.opacity = 0.78 * uavK;
    },
  };
}

/* =========================================================================
 * ACT 03: AGENTIC SOC (ENTERPRISE TRIPLE-MONITOR SIEM DESK + B300 RACK)
 * ========================================================================= */
export function buildActAgenticSoc(mats) {
  const root = new THREE.Group();

  const deskGroup = new THREE.Group();
  deskGroup.position.set(-0.62, -0.96, 0.22);

  deskGroup.add(new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.12, 2.15), mats.walnut));
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(4.54, 0.05, 2.19), mats.chassis);
  deskTrim.position.y = -0.05;
  deskGroup.add(deskTrim);

  [-2.05, 2.05].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 1.75), mats.chassis);
    leg.position.set(lx, -0.38, 0);
    deskGroup.add(leg);
  });

  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 0.015, 0.82),
    new THREE.MeshStandardMaterial({ color: 0x121215, roughness: 0.92, metalness: 0.05 })
  );
  deskMat.position.set(0, 0.068, 0.45);
  const kbBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.045, 0.36), mats.steel);
  kbBody.position.set(-0.14, 0.095, 0.46); kbBody.rotation.x = 0.06;
  const dialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 28), mats.chassis);
  dialBase.position.set(0.74, 0.095, 0.48);
  const dialKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.06, 28), mats.brass);
  dialKnob.position.set(0.74, 0.135, 0.48);
  const statusBarMat = new THREE.MeshBasicMaterial({ color: 0x38a173 });
  const statusBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.022, 0.03), statusBarMat);
  statusBar.position.set(0, 0.06, -0.78);
  deskGroup.add(deskMat, kbBody, dialBase, dialKnob, statusBar);

  // Triple-Monitor Enterprise SIEM Rig (wings smoothly unfold on scroll entry!)
  const monitors = new THREE.Group();
  monitors.position.set(0, 1.05, -0.52);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 1.15, 20), mats.steel);
  column.position.set(0, -0.45, -0.22);
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.065, 0.08), mats.chassis);
  crossbar.position.set(0, 0.05, -0.18);
  monitors.add(column, crossbar);

  const mainTexNominal = getSiemMainScreenTexture(false);
  const mainTexGuard = getSiemMainScreenTexture(true);
  const mainScreenMat = new THREE.MeshBasicMaterial({ map: mainTexNominal });
  monitors.add(new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.34, 0.075), mats.chassis));
  const centerDisplay = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 1.23), mainScreenMat);
  centerDisplay.position.z = 0.042;
  monitors.add(centerDisplay);

  const leftMon = new THREE.Group();
  leftMon.position.set(-1.82, 0.02, 0.28);
  leftMon.add(new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.32, 0.07), mats.chassis));
  const leftDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.2), new THREE.MeshBasicMaterial({ map: getSiemGraphScreenTexture() }));
  leftDisp.position.z = 0.04;
  leftMon.add(leftDisp);
  monitors.add(leftMon);

  const guardTexNominal = getSiemGuardScreenTexture(false);
  const guardTexAlert = getSiemGuardScreenTexture(true);
  const guardScreenMat = new THREE.MeshBasicMaterial({ map: guardTexNominal });
  const rightMon = new THREE.Group();
  rightMon.position.set(1.82, 0.02, 0.28);
  rightMon.add(new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.32, 0.07), mats.chassis));
  const rightDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.2), guardScreenMat);
  rightDisp.position.z = 0.04;
  rightMon.add(rightDisp);
  monitors.add(rightMon);

  deskGroup.add(monitors);
  root.add(deskGroup);

  // Dedicated On-Prem NVIDIA B300 / A100 Model Rack (3B · 7B · 20B)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(2.38, -0.35, -0.35);
  rackGroup.rotation.y = -0.32;
  rackGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.52, 1.62), mats.chassis));

  const rackVent = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.28, 1.35), mats.vent);
  rackVent.position.set(0.75, 0, 0);
  const rackCrown = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.055, 1.66), mats.steel);
  rackCrown.position.y = 1.28;
  rackGroup.add(rackVent, rackCrown);

  const sledDefs = [
    { label: '20B', y: 0.72, accent: '#c8a258' },
    { label: '7B', y: 0.02, accent: '#b8b4aa' },
    { label: '3B', y: -0.68, accent: '#38a173' },
  ];
  const sledLeds = [];
  sledDefs.forEach((s, idx) => {
    const sled = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.52, 1.48), mats.steel);
    sled.position.set(0, s.y, 0.1);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.08), mats.copper);
    fin.position.set(-0.36, s.y, 0.85);
    const dTex = getSiliconDieTexture(s.label, s.accent);
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.38, 0.05),
      new THREE.MeshStandardMaterial({ map: dTex.map, metalness: 0.65, roughness: 0.28 })
    );
    plate.position.set(0.24, s.y, 0.84);
    const lMat = new THREE.MeshBasicMaterial({ color: 0x38a173 });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.04), lMat);
    led.position.set(0.58, s.y + 0.14, 0.86);
    rackGroup.add(sled, fin, plate, led);
    sledLeds.push({ mat: lMat, idx });
  });

  const nvlink = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.95, 0.06), mats.brass);
  nvlink.position.set(-0.63, 0.02, 0.84);
  const rackDoor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.38, 0.03), makeGlass(0xd8d3c8, 0.12));
  rackDoor.position.set(0, 0, 0.91);
  rackGroup.add(nvlink, rackDoor);
  root.add(rackGroup);

  // Armored Fiber Trunk connecting B300 Rack -> SIEM Console Desk
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.85, -1.56, 0.22),
    new THREE.Vector3(1.35, -1.58, 0.35),
    new THREE.Vector3(0.75, -1.52, -0.05),
    new THREE.Vector3(0.35, -0.96, -0.25),
  ]);
  const trunkMesh = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 24, 0.032, 10, false), mats.brass);
  const trunkPulse = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.14), new THREE.MeshBasicMaterial({ color: 0xc8a258 }));
  root.add(trunkMesh, trunkPulse);

  let lastGuard = false;

  return {
    root,
    update(w, elapsed, modeBlend) {
      root.visible = w > 0.005;
      if (!root.visible) return;
      const deskK = smoothstep(0.0, 0.72, w);
      const monK = smoothstep(0.22, 0.96, w);
      const rackK = smoothstep(0.16, 0.92, w);

      deskGroup.position.y = -0.96 - (1 - deskK) * 1.4;
      deskGroup.scale.setScalar(0.84 + deskK * 0.16);
      monitors.position.y = 1.05 - (1 - monK) * 0.9;
      leftMon.rotation.y = 0.42 * monK + (1 - monK) * 1.45;
      rightMon.rotation.y = -0.42 * monK - (1 - monK) * 1.45;

      rackGroup.position.set(2.38 + (1 - rackK) * 1.6, -0.35 - (1 - rackK) * 0.85, -0.35);
      rackGroup.scale.setScalar(0.72 + rackK * 0.28);

      const isGuard = modeBlend > 0.5;
      if (isGuard !== lastGuard) {
        lastGuard = isGuard;
        mainScreenMat.map = isGuard ? mainTexGuard : mainTexNominal;
        mainScreenMat.needsUpdate = true;
        guardScreenMat.map = isGuard ? guardTexAlert : guardTexNominal;
        guardScreenMat.needsUpdate = true;
        statusBarMat.color.setHex(isGuard ? 0xd6453a : 0x38a173);
      }

      sledLeds.forEach((l) => {
        const active = Math.sin(elapsed * (4.5 + l.idx * 1.4) + l.idx) > -0.25;
        l.mat.color.setHex(isGuard && l.idx === 0 ? 0xd6453a : active ? 0xc8a258 : 0x26262a);
      });

      const t = (elapsed * 0.55) % 1;
      trunkCurve.getPoint(t, trunkPulse.position);
      trunkPulse.position.y += 0.04;
      trunkPulse.material.color.setHex(isGuard ? 0xd6453a : 0xc8a258);
    },
  };
}

/* =========================================================================
 * ACT 04: VULNSOCIAL.COM & PREDICTIVE CVE ARCHITECTURAL RELIEF
 * Fixed flush curved monitor backing (zero floating arc rail!)
 * ========================================================================= */
export function buildActVulnSocial(mats) {
  const root = new THREE.Group();

  const dialGroup = new THREE.Group();
  const dialTex = getInstrumentDialTexture(
    ['EXPLOIT', 'PoC', 'CISA KEV', 'DISCLOSE', 'PATCH', '49K CVES', '164K SIG', '7-30D LEAD'],
    '#c8a258'
  );
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(2.85, 96),
    new THREE.MeshBasicMaterial({ map: dialTex, transparent: true, opacity: 0.96 })
  );
  dial.rotation.x = -Math.PI / 2;
  dial.position.y = -1.62;
  const ringBezel = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.065, 18, 96), mats.chassis);
  ringBezel.rotation.x = Math.PI / 2; ringBezel.position.y = -1.6;
  dialGroup.add(dial, ringBezel);

  [0.95, 1.62, 2.32].forEach((r) => {
    const rm = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 10, 96), mats.brass);
    rm.rotation.x = Math.PI / 2; rm.position.y = -1.59;
    dialGroup.add(rm);
  });
  root.add(dialGroup);

  // 48 Machined CVE Momentum Bars extruding hydraulically up from dial!
  const spires = [];
  const spireGeo = new THREE.BoxGeometry(0.16, 1, 0.16);
  spireGeo.translate(0, 0.5, 0);

  const ringDefs = [{ count: 8, r: 0.62 }, { count: 16, r: 1.28 }, { count: 24, r: 1.96 }];
  let idx = 0;
  ringDefs.forEach((rd, rIdx) => {
    for (let i = 0; i < rd.count; i++) {
      const ang = (i / rd.count) * Math.PI * 2 + rIdx * 0.22;
      const x = Math.cos(ang) * rd.r;
      const z = Math.sin(ang) * rd.r;

      const isHot = (rIdx === 0 && (i === 1 || i === 5)) || (rIdx === 1 && (i === 3 || i === 10)) || (rIdx === 2 && i === 7);
      const isWarm = !isHot && idx % 5 === 0;
      const hAttn = isHot ? 1.88 + (idx % 3) * 0.34 : isWarm ? 0.82 + (idx % 4) * 0.14 : 0.12 + (idx % 5) * 0.04;
      const hCvss = 1.02 + ((idx * 37) % 10) * 0.065;
      const colAttn = isHot ? 0xd6453a : isWarm ? 0xc8a258 : 0x303136;

      const mat = new THREE.MeshStandardMaterial({
        color: colAttn,
        emissive: isHot ? 0x6b1812 : isWarm ? 0x423012 : 0x000000,
        emissiveIntensity: isHot ? 0.55 : isWarm ? 0.25 : 0.0,
        metalness: isHot ? 0.42 : 0.78,
        roughness: isHot ? 0.24 : 0.36,
      });

      const mesh = new THREE.Mesh(spireGeo, mat);
      mesh.position.set(x, -1.6, z);
      mesh.rotation.y = -ang;
      root.add(mesh);

      let cap = null;
      if (isHot) {
        cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.18), mats.brass);
        cap.position.set(x, -1.6, z);
        cap.rotation.y = -ang;
        root.add(cap);
      }

      spires.push({
        mesh, mat, cap, hAttn, hCvss,
        colAttn: new THREE.Color(colAttn),
        colCvss: new THREE.Color(0x8f332c),
        isHot, isWarm, phase: idx * 0.43,
        stagger: (idx % 12) * 0.03,
      });
      idx++;
    }
  });

  // Clean Flush Curved Monitor Housing + Live VulnSocial Screen (mathematically matched cylinder backing!)
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 0.62, -2.6);

  const screenGeo = new THREE.CylinderGeometry(3.2, 3.2, 1.52, 40, 1, true, -0.5, 1.0);
  screenGeo.scale(-1, 1, 1);
  const screenMesh = new THREE.Mesh(
    screenGeo,
    new THREE.MeshBasicMaterial({ map: getVulnSocialScreenTexture(), side: THREE.DoubleSide })
  );
  screenMesh.rotation.y = Math.PI;
  screenMesh.position.z = 3.2;
  screenGroup.add(screenMesh);

  // Flush Brushed-Titanium Outer Curved Shell slightly behind the display (ZERO floating bar!)
  const backShellGeo = new THREE.CylinderGeometry(3.27, 3.27, 1.64, 40, 1, true, -0.52, 1.04);
  backShellGeo.scale(-1, 1, 1);
  const backShell = new THREE.Mesh(backShellGeo, mats.steel);
  backShell.rotation.y = Math.PI;
  backShell.position.z = 3.2;
  screenGroup.add(backShell);

  [-1.15, 1.15].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 1.54, 12), mats.chassis);
    strut.position.set(sx, -1.5, 0.34); strut.rotation.x = -0.18;
    const foot = makeHexBolt(0.075, 0.05, 0xc8a258);
    foot.position.set(sx, -2.2, 0.48);
    screenGroup.add(strut, foot);
  });
  root.add(screenGroup);

  return {
    root,
    update(w, elapsed, modeBlend) {
      root.visible = w > 0.005;
      if (!root.visible) return;
      const baseK = smoothstep(0.0, 0.72, w);
      const scrK = smoothstep(0.18, 0.96, w);

      dialGroup.scale.setScalar(0.58 + baseK * 0.42);
      dialGroup.position.y = -(1 - baseK) * 0.7;
      screenGroup.position.y = 0.62 - (1 - scrK) * 1.45;
      screenGroup.scale.setScalar(0.78 + scrK * 0.22);

      spires.forEach((s) => {
        const rise = smoothstep(s.stagger, Math.min(1, s.stagger + 0.62), w);
        const breathe = s.isHot ? 1 + Math.sin(elapsed * 2.2 + s.phase) * 0.04 * (1 - modeBlend) : 1;
        const h = Math.max(0.005, (s.hAttn * (1 - modeBlend) + s.hCvss * modeBlend) * breathe * rise);
        s.mesh.scale.y = h;
        s.mat.color.copy(s.colAttn).lerp(s.colCvss, modeBlend);
        s.mat.emissiveIntensity = (s.isHot ? 0.55 : s.isWarm ? 0.25 : 0.0) * (1 - modeBlend) + 0.14 * modeBlend;
        if (s.cap) {
          s.cap.visible = rise > 0.08;
          s.cap.position.y = -1.6 + h + 0.015;
        }
      });
    },
  };
}

/* =========================================================================
 * ACT 05: CISAI OPTICAL BANNER SPECTROMETER BENCH (Uses Shared 180-Sphere Lattice!)
 * ========================================================================= */
export function buildActNmapSoc(mats) {
  const root = new THREE.Group();

  const rail = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.2, 2.2), mats.breadboard);
  rail.position.y = -1.6;
  root.add(rail);
  [[-2.85, -0.92], [2.85, -0.92], [-2.85, 0.92], [2.85, 0.92]].forEach(([rx, rz]) => {
    const bolt = makeHexBolt(0.06, 0.045, 0xc8a258);
    bolt.position.set(rx, -1.48, rz);
    root.add(bolt);
  });

  // Left: Banner Collimator Tube
  const emitter = new THREE.Group();
  emitter.position.set(-2.48, 0.04, 0);
  const standL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 1.52, 20), mats.chassis);
  standL.position.y = -0.82;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.88, 28), mats.steel);
  barrel.rotation.z = Math.PI / 2;
  const brassFocus = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 28), mats.brass);
  brassFocus.rotation.z = Math.PI / 2; brassFocus.position.x = 0.26;
  const lensCap = new THREE.Mesh(new THREE.CircleGeometry(0.22, 28), new THREE.MeshBasicMaterial({ color: 0xe6d6b0 }));
  lensCap.rotation.y = Math.PI / 2; lensCap.position.x = 0.445;
  emitter.add(standL, barrel, brassFocus, lensCap);
  root.add(emitter);

  const beamIn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.052, 1.15, 16),
    new THREE.MeshBasicMaterial({ color: 0xb5862e, transparent: true, opacity: 0.58 })
  );
  beamIn.rotation.z = Math.PI / 2; beamIn.position.set(-1.52, 0.04, 0);
  root.add(beamIn);

  // Center-Left: Flint-Glass Diffraction Prism
  const prismGroup = new THREE.Group();
  prismGroup.position.set(-0.82, 0.04, 0);
  const prismStand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.84, 24), mats.chassis);
  prismStand.position.y = -1.16;
  const prismMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.32, 3), makeGlass(0xd5d6dc, 0.42));
  prismMesh.rotation.y = Math.PI / 6;
  prismGroup.add(prismStand, prismMesh);
  [-0.68, 0.68].forEach((py) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.71, 0.055, 3), mats.brass);
    cap.rotation.y = Math.PI / 6; cap.position.y = py;
    prismGroup.add(cap);
  });
  root.add(prismGroup);

  // Center-Right: Calibration Chamber Frame & 6 Brass DBSCAN Cluster Caliper Rings
  const chamberFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.92, 1.86, 1.72)),
    new THREE.LineBasicMaterial({ color: 0x3c3d42, transparent: true, opacity: 0.34 })
  );
  chamberFrame.position.set(0.92, 0.04, 0);
  root.add(chamberFrame);

  const clusterCenters = [
    [0.58, 0.52, 0.44, 0xc8a258],
    [1.26, -0.44, 0.48, 0x38a173],
    [0.76, 0.1, -0.52, 0xd6453a],
    [1.36, 0.48, -0.26, 0xc97b50],
    [0.46, -0.48, -0.26, 0xd8d3c8],
    [1.24, -0.06, 0.08, 0x8a8780],
  ];
  const caliperRings = clusterCenters.map(([x, y, z, col]) => {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.008, 10, 48),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.85, roughness: 0.25, transparent: true, opacity: 0.72 })
    );
    r.position.set(x, y, z);
    root.add(r);
    return r;
  });

  // Right: PCRE/CPE Parser Verification Aperture
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(2.55, 0.04, 0);
  const standR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 1.52, 20), mats.chassis);
  standR.position.y = -0.82;
  const apOuter = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.068, 18, 64), mats.steel);
  apOuter.rotation.y = Math.PI / 2;
  const apBrass = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.022, 12, 64), mats.brass);
  apBrass.rotation.y = Math.PI / 2;
  forgeGroup.add(standR, apOuter, apBrass);
  root.add(forgeGroup);

  return {
    root,
    update(w, elapsed, modeBlend) {
      root.visible = w > 0.005;
      if (!root.visible) return;
      const benchK = smoothstep(0.0, 0.72, w);
      const optK = smoothstep(0.2, 0.96, w);

      rail.position.y = -1.6 - (1 - benchK) * 0.9;
      emitter.position.set(-2.48 - (1 - optK) * 1.1, 0.04 - (1 - optK) * 0.6, 0);
      prismGroup.position.y = 0.04 - (1 - optK) * 1.25;
      prismGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.12;
      forgeGroup.position.set(2.55 + (1 - optK) * 1.1, 0.04 - (1 - optK) * 0.6, 0);
      apOuter.rotation.x = elapsed * 0.25;
      beamIn.scale.setScalar(optK);
      chamberFrame.scale.setScalar(0.5 + optK * 0.5);

      caliperRings.forEach((r, idx) => {
        r.rotation.y = elapsed * (0.3 + idx * 0.04);
        r.rotation.x = Math.PI * 0.25 + Math.sin(elapsed * 0.5 + idx) * 0.2;
        r.material.opacity = optK * modeBlend * 0.72;
        r.scale.setScalar(optK * (1.35 - modeBlend * 0.35));
      });
    },
  };
}

/* =========================================================================
 * ACT 06: DSCI IoT ZERO-DAY RCE (1024px FR-4 PBR PCB + OSCILLOSCOPE PROBES)
 * ========================================================================= */
export function buildActIotRce(mats) {
  const root = new THREE.Group();
  const pcbTex = getPCBTextures('iot');
  const socDie = getSiliconDieTexture('ARM SoC', '#d6453a');

  const pcbGroup = new THREE.Group();
  pcbGroup.position.y = -0.68;

  [[-2.2, -1.65], [2.2, -1.65], [-2.2, 1.65], [2.2, 1.65]].forEach(([sx, sz]) => {
    const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.85, 6), mats.brass);
    standoff.position.set(sx, -0.46, sz);
    const screw = makeHexBolt(0.08, 0.05, 0xc8a258);
    screw.position.set(sx, 0.09, sz);
    pcbGroup.add(standoff, screw);
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex.map,
    bumpMap: pcbTex.bumpMap,
    bumpScale: 0.025,
    roughnessMap: pcbTex.roughnessMap,
    emissiveMap: pcbTex.emissiveMap,
    emissive: new THREE.Color(0xd6453a),
    emissiveIntensity: 1.4,
    metalness: 0.28,
    roughness: 0.56,
  });
  pcbGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 3.9), pcbMat));

  // Hardware Components Sub-Group (drops crisply onto pads during scroll entry!)
  const hwGroup = new THREE.Group();
  const soc = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.14, 1.06),
    new THREE.MeshPhysicalMaterial({
      map: socDie.map, emissiveMap: socDie.emissiveMap, emissive: 0xd6453a, emissiveIntensity: 0.55,
      metalness: 0.55, roughness: 0.28, clearcoat: 0.65,
    })
  );
  soc.position.set(0, 0.13, 0);
  hwGroup.add(soc);

  const pinGeo = new THREE.BoxGeometry(0.032, 0.038, 0.1);
  for (let i = 0; i < 12; i++) {
    const off = -0.44 + i * 0.08;
    const pN = new THREE.Mesh(pinGeo, mats.silver); pN.position.set(off, 0.08, -0.57);
    const pS = new THREE.Mesh(pinGeo, mats.silver); pS.position.set(off, 0.08, 0.57);
    const pW = new THREE.Mesh(pinGeo, mats.silver); pW.rotation.y = Math.PI / 2; pW.position.set(-0.57, 0.08, off);
    const pE = new THREE.Mesh(pinGeo, mats.silver); pE.rotation.y = Math.PI / 2; pE.position.set(0.57, 0.08, off);
    hwGroup.add(pN, pS, pW, pE);
  }

  const flash = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.36), mats.icBody);
  flash.position.set(-0.22, 0.115, -1.25);
  hwGroup.add(flash);
  for (let i = 0; i < 4; i++) {
    const px = -0.36 + i * 0.095;
    [-1.46, -1.04].forEach((pz) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.08), mats.silver);
      p.position.set(px, 0.08, pz);
      hwGroup.add(p);
    });
  }

  const rfCan = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 1.32), mats.silver);
  rfCan.position.set(-1.58, 0.2, -0.22);
  const ant = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.92), mats.brass);
  ant.position.set(-2.28, 0.075, -0.22);
  const rj45 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.68), mats.silver);
  rj45.position.set(1.98, 0.33, -0.82);
  const rjSlot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.44), mats.icBody);
  rjSlot.position.set(2.32, 0.31, -0.82);
  const ethLedG = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0x38a173 }));
  ethLedG.position.set(2.34, 0.54, -0.6);
  const ethLedA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0xc8a258 }));
  ethLedA.position.set(2.34, 0.54, -1.04);
  hwGroup.add(rfCan, ant, rj45, rjSlot, ethLedG, ethLedA);

  const headerBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.18), mats.icBody);
  headerBase.position.set(1.52, 0.12, 1.25);
  hwGroup.add(headerBase);
  for (let i = 0; i < 4; i++) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8), mats.brass);
    pin.position.set(1.31 + i * 0.14, 0.25, 1.25);
    hwGroup.add(pin);
  }

  [[-1.65, 1.15], [-1.22, 1.15], [0.85, -1.28], [1.2, -1.28]].forEach(([cx, cz]) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 20), mats.chassis);
    cap.position.set(cx, 0.24, cz);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20), mats.silver);
    capTop.position.set(cx, 0.43, cz);
    hwGroup.add(cap, capTop);
  });
  const xtal = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.16), mats.silver);
  xtal.position.set(0.82, 0.1, 0.45);
  hwGroup.add(xtal);
  pcbGroup.add(hwGroup);

  // Two Articulated Oscilloscope Probes descending smoothly into contact!
  const probesGroup = new THREE.Group();
  const makeProbe = (tipPos, dirVec, accent) => {
    const grp = new THREE.Group();
    const len = 1.95;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.032, len, 16), mats.steel);
    body.position.y = len * 0.5 + 0.34;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: accent, metalness: 0.65, roughness: 0.28 })
    );
    collar.position.y = 0.85;
    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.36, 12), mats.brass);
    needle.rotation.x = Math.PI; needle.position.y = 0.18;
    grp.add(body, collar, needle);
    grp.position.set(...tipPos);
    grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dirVec).normalize());
    return grp;
  };
  probesGroup.add(
    makeProbe([-0.22, 0.16, -1.25], [-0.42, 0.82, -0.35], 0xc8a258),
    makeProbe([1.45, 0.42, 1.25], [0.46, 0.78, 0.42], 0xb26b47)
  );
  pcbGroup.add(probesGroup);

  const patchDomeMat = makeFresnel(0x38a173, 0.58);
  const patchDome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), patchDomeMat);
  patchDome.position.set(0, 0.08, 0);
  pcbGroup.add(patchDome);

  const exploitPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.58, 0.08, -0.1),
    new THREE.Vector3(-0.92, 0.08, -0.05),
    new THREE.Vector3(0, 0.21, 0),
    new THREE.Vector3(0.88, 0.08, 0.42),
    new THREE.Vector3(1.48, 0.18, 1.25),
  ]);
  const pulses = [];
  const pGeo = new THREE.BoxGeometry(0.08, 0.03, 0.08);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0xe64d3d }));
    pcbGroup.add(m);
    pulses.push({ mesh: m, offset: i / 6 });
  }

  root.add(pcbGroup);
  const colRed = new THREE.Color(0xd6453a);
  const colGrn = new THREE.Color(0x38a173);

  return {
    root,
    update(w, elapsed, modeBlend) {
      root.visible = w > 0.005;
      if (!root.visible) return;
      const boardK = smoothstep(0.0, 0.72, w);
      const hwK = smoothstep(0.18, 0.88, w);
      const probeK = smoothstep(0.36, 1.0, w);

      pcbGroup.position.y = -0.68 - (1 - boardK) * 1.1;
      pcbGroup.scale.setScalar(0.8 + boardK * 0.2);
      hwGroup.position.y = (1 - hwK) * 0.55;
      probesGroup.position.y = (1 - probeK) * 2.2;

      pcbMat.emissive.copy(colRed).lerp(colGrn, modeBlend);
      pcbMat.emissiveIntensity = (1.4 - modeBlend * 0.7) * boardK;

      patchDome.scale.setScalar((0.01 + modeBlend * 0.99) * hwK);
      patchDomeMat.uniforms.uOpacity.value = modeBlend * 0.62 * hwK;
      patchDomeMat.uniforms.uTime.value = elapsed;

      pulses.forEach((p) => {
        const t = (elapsed * 0.38 + p.offset) % 1;
        const cappedT = modeBlend > 0.35 ? Math.min(t, 0.24) : t;
        exploitPath.getPoint(cappedT, p.mesh.position);
        p.mesh.material.color.copy(colRed).lerp(colGrn, modeBlend * 0.75);
        p.mesh.visible = hwK > 0.4 && (modeBlend <= 0.35 || t < 0.32);
      });
    },
  };
}

/* =========================================================================
 * ACT 07: MECHANISTIC INTERPRETABILITY (QWEN LAYER-23 RESIDUAL STREAM)
 * ========================================================================= */
export function buildActRefusalInterp(mats) {
  const root = new THREE.Group();

  const layers = [];
  for (let i = 0; i < 14; i++) {
    const z = -2.6 + i * 0.4;
    const isL23 = i === 10;
    const grp = new THREE.Group();
    grp.position.set(0, 0.05, z);
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(3.4, 2.15)),
      new THREE.LineBasicMaterial({
        color: isL23 ? 0xa67920 : 0x3d3e44,
        transparent: true,
        opacity: isL23 ? 0.94 : 0.22,
      })
    );
    grp.add(frame);
    if (isL23) {
      grp.add(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.15), makeGlass(0xd4a853, 0.22)));
    }
    root.add(grp);
    layers.push({ grp, targetZ: z, idx: i });
  }

  const hyperplaneMat = makeFresnel(0xc9372c, 0.36);
  const hyperplane = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.35), hyperplaneMat);
  hyperplane.rotation.y = Math.PI / 2;
  hyperplane.position.set(0, 0.05, 0);
  root.add(hyperplane);

  // Fine background neuron field (crisp graphite micro-nodes on white studio!)
  const nCount = 780;
  const nGeo = new THREE.BoxGeometry(0.028, 0.028, 0.028);
  const nMat = new THREE.MeshBasicMaterial({ color: 0x56575e });
  const nInst = new THREE.InstancedMesh(nGeo, nMat, nCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < nCount; i++) {
    const layer = i % 14;
    const z = -2.6 + layer * 0.4;
    const x = Math.sin(i * 23.17) * 1.56;
    const y = 0.05 + Math.cos(i * 13.91) * 0.94;
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    nInst.setMatrixAt(i, dummy.matrix);
  }
  nInst.instanceMatrix.needsUpdate = true;
  root.add(nInst);

  const makeVectorArrow = (color) => {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 1, 14),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.65, metalness: 0.45, roughness: 0.25 })
    );
    shaft.position.y = 0.5;
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.092, 0.24, 16),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, metalness: 0.45, roughness: 0.2 })
    );
    head.position.y = 1.08;
    g.add(shaft, head);
    return { group: g, shaft, head };
  };

  const pieVec = makeVectorArrow(0x38a173);
  const bombVec = makeVectorArrow(0xd6453a);
  const uVec = makeVectorArrow(0xd4a853);
  root.add(pieVec.group, bombVec.group, uVec.group);

  const orientArrow = (arrow, start, end) => {
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = Math.max(0.001, dir.length());
    arrow.group.position.copy(start);
    arrow.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    arrow.shaft.scale.y = Math.max(0.01, len - 0.22);
    arrow.shaft.position.y = Math.max(0.01, len - 0.22) * 0.5;
    arrow.head.position.y = Math.max(0.1, len - 0.11);
  };

  const origin = new THREE.Vector3(0, -0.95, 1.4);
  const pieTip = new THREE.Vector3(-1.28, 0.85, 1.4);
  const bombTipBaseline = new THREE.Vector3(1.32, 0.88, 1.4);
  const bombTipAblated = new THREE.Vector3(-0.08, 0.88, 1.4);
  const curPie = new THREE.Vector3();
  const curBomb = new THREE.Vector3();
  const curU = new THREE.Vector3();

  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 20), mats.brass);
  pin.position.copy(origin);
  root.add(pin);

  return {
    root,
    update(w, elapsed, modeBlend) {
      root.visible = w > 0.005;
      if (!root.visible) return;
      const planeK = smoothstep(0.0, 0.8, w);
      const vecK = smoothstep(0.24, 1.0, w);

      // Transformer layer slices fan smoothly from flat stack into 3D residual stream depth!
      layers.forEach((l) => {
        l.grp.position.z = l.targetZ * planeK;
        l.grp.rotation.x = (1 - planeK) * (Math.PI * 0.48);
        l.grp.scale.setScalar(0.55 + planeK * 0.45);
      });
      nInst.scale.set(planeK, planeK, planeK);

      hyperplaneMat.uniforms.uTime.value = elapsed;
      hyperplaneMat.uniforms.uOpacity.value = 0.4 * planeK * (1 - modeBlend * 0.68);

      curPie.lerpVectors(origin, pieTip, vecK);
      orientArrow(pieVec, origin, curPie);
      pieVec.group.visible = vecK > 0.04;

      curBomb.lerpVectors(bombTipBaseline, bombTipAblated, modeBlend);
      curBomb.lerpVectors(origin, curBomb, vecK);
      orientArrow(bombVec, origin, curBomb);
      bombVec.group.visible = vecK > 0.04;

      const uStart = new THREE.Vector3(-0.05, 0.86, 1.4);
      const uEndTarget = new THREE.Vector3().lerpVectors(bombTipBaseline, new THREE.Vector3(-0.02, 0.86, 1.4), modeBlend);
      curU.lerpVectors(uStart, uEndTarget, vecK);
      orientArrow(uVec, uStart, curU);
      uVec.group.visible = vecK > 0.25 && modeBlend < 0.96;
    },
  };
}
