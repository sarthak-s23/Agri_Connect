/* ==========================================================================
   AgriConnect — Ambient 3D Agricultural Background (All Pages)
   Theme-aware (Light & Dark) living farmland horizon, floating botanical
   particles & drifting 3D leaf prisms with subtle mouse/scroll parallax.
   ========================================================================== */
(function (global) {
  'use strict';

  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  }

  function createSoftSpriteTexture(THREE, hexColor) {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.32, hexColor);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function getPalette(isDark) {
    if (isDark) {
      return {
        fogColor: 0x0c1410,
        fogDensity: 0.036,
        surfaceColor: 0x10281b,
        surfaceOpacity: 0.56,
        wireColor: 0x44c477,
        wireOpacity: 0.24,
        ambientColor: 0x9fe6bc,
        ambientIntensity: 0.55,
        keyColor: 0x68d895,
        keyIntensity: 0.9,
        accentColor: 0xf0b14b,
        accentIntensity: 0.65,
        pollenPrimary: 0x58e091,
        pollenAccent: 0xf0b14b,
        pollenOpacity: 0.78,
        leafPrimary: 0x44c477,
        leafAccent: 0xf0b14b,
        leafOpacity: 0.34,
        spriteHex: 'rgba(110, 232, 160, 0.75)'
      };
    }
    return {
      fogColor: 0xf4f7f2,
      fogDensity: 0.032,
      surfaceColor: 0xcbe6d4,
      surfaceOpacity: 0.42,
      wireColor: 0x1a6b3c,
      wireOpacity: 0.16,
      ambientColor: 0xffffff,
      ambientIntensity: 0.85,
      keyColor: 0x2d9354,
      keyIntensity: 0.75,
      accentColor: 0xd98a1f,
      accentIntensity: 0.55,
      pollenPrimary: 0x1f8a4c,
      pollenAccent: 0xd98a1f,
      pollenOpacity: 0.52,
      leafPrimary: 0x2d9354,
      leafAccent: 0xd98a1f,
      leafOpacity: 0.24,
      spriteHex: 'rgba(45, 147, 84, 0.65)'
    };
  }

  function initBg3D() {
    if (document.getElementById('agri-3d-bg-canvas')) return;
    if (!window.THREE || !hasWebGL()) return;

    const THREE = window.THREE;
    const isMobile = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'low-power'
      });
    } catch {
      return;
    }

    const canvas = renderer.domElement;
    canvas.id = 'agri-3d-bg-canvas';
    canvas.className = 'agri-3d-bg-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / Math.max(window.innerHeight, 1), 0.1, 100);
    camera.position.set(0, 4.6, 15.5);
    camera.lookAt(0, -0.4, 0);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    const keyLight = new THREE.DirectionalLight(0x44c477, 0.85);
    keyLight.position.set(8, 12, 10);
    const accentLight = new THREE.DirectionalLight(0xf0b14b, 0.55);
    accentLight.position.set(-10, 6, -6);
    scene.add(ambient, keyLight, accentLight);

    // 1) Rolling Farmland Terrain (dual surface + contour wireframe)
    const segX = isMobile ? 20 : 34;
    const segZ = isMobile ? 14 : 24;
    const terrainGeo = new THREE.PlaneGeometry(48, 34, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const baseXZ = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      baseXZ[i * 2] = posAttr.getX(i);
      baseXZ[i * 2 + 1] = posAttr.getZ(i);
    }

    const surfaceMat = new THREE.MeshStandardMaterial({
      color: 0xcbe6d4,
      roughness: 0.9,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
      flatShading: true
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1a6b3c,
      wireframe: true,
      transparent: true,
      opacity: 0.16
    });

    const terrainGroup = new THREE.Group();
    const surfaceMesh = new THREE.Mesh(terrainGeo, surfaceMat);
    const wireMesh = new THREE.Mesh(terrainGeo, wireMat);
    wireMesh.position.y = 0.04;
    terrainGroup.add(surfaceMesh, wireMesh);
    terrainGroup.position.set(0, -4.4, -5.5);
    scene.add(terrainGroup);

    // 2) Floating Botanical Seed / Pollen Particles
    const particleCount = isMobile ? 55 : 115;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    const pPhases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 34;
      pPositions[i * 3 + 1] = -3 + Math.random() * 14;
      pPositions[i * 3 + 2] = -14 + Math.random() * 20;
      pSpeeds[i] = 0.22 + Math.random() * 0.36;
      pPhases[i] = Math.random() * Math.PI * 2;
    }

    const pollenGeo = new THREE.BufferGeometry();
    pollenGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const spriteTex = createSoftSpriteTexture(THREE, 'rgba(110, 232, 160, 0.7)');

    const pollenMat = new THREE.PointsMaterial({
      color: 0x1f8a4c,
      size: isMobile ? 0.34 : 0.4,
      map: spriteTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    const pollenPoints = new THREE.Points(pollenGeo, pollenMat);
    scene.add(pollenPoints);

    // Accent warm pollen / firefly motes
    const accentCount = isMobile ? 22 : 44;
    const aPositions = new Float32Array(accentCount * 3);
    const aSpeeds = new Float32Array(accentCount);
    for (let i = 0; i < accentCount; i++) {
      aPositions[i * 3] = (Math.random() - 0.5) * 30;
      aPositions[i * 3 + 1] = -2 + Math.random() * 12;
      aPositions[i * 3 + 2] = -12 + Math.random() * 18;
      aSpeeds[i] = 0.16 + Math.random() * 0.28;
    }
    const accentGeo = new THREE.BufferGeometry();
    accentGeo.setAttribute('position', new THREE.BufferAttribute(aPositions, 3));
    const accentMat = new THREE.PointsMaterial({
      color: 0xd98a1f,
      size: isMobile ? 0.28 : 0.36,
      map: spriteTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    const accentPoints = new THREE.Points(accentGeo, accentMat);
    scene.add(accentPoints);

    // 3) Subtle Drifting Low-Poly Leaf / Grain Prisms
    const leafCount = isMobile ? 10 : 20;
    const leafGeo = new THREE.OctahedronGeometry(0.28, 0);
    leafGeo.scale(1.65, 0.22, 0.68);
    const leafPrimaryMat = new THREE.MeshStandardMaterial({
      color: 0x2d9354,
      roughness: 0.55,
      transparent: true,
      opacity: 0.26
    });
    const leafAccentMat = new THREE.MeshStandardMaterial({
      color: 0xd98a1f,
      roughness: 0.5,
      transparent: true,
      opacity: 0.22
    });

    const leaves = [];
    const leafGroup = new THREE.Group();
    for (let i = 0; i < leafCount; i++) {
      const m = new THREE.Mesh(leafGeo, i % 3 === 0 ? leafAccentMat : leafPrimaryMat);
      m.position.set(
        (Math.random() - 0.5) * 26,
        -1.5 + Math.random() * 11,
        -10 + Math.random() * 14
      );
      const s = 0.65 + Math.random() * 0.85;
      m.scale.set(s, s, s);
      m.userData = {
        baseX: m.position.x,
        baseY: m.position.y,
        speed: 0.25 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2
      };
      leaves.push(m);
      leafGroup.add(m);
    }
    scene.add(leafGroup);

    // Theme synchronization (Light / Dark)
    function applyThemePalette() {
      const isDark = global.AgriTheme
        ? global.AgriTheme.getEffective() === 'dark'
        : document.documentElement.getAttribute('data-theme') === 'dark';
      const p = getPalette(isDark);

      scene.fog = new THREE.FogExp2(p.fogColor, p.fogDensity);
      surfaceMat.color.setHex(p.surfaceColor);
      surfaceMat.opacity = p.surfaceOpacity;
      wireMat.color.setHex(p.wireColor);
      wireMat.opacity = p.wireOpacity;
      ambient.color.setHex(p.ambientColor);
      ambient.intensity = p.ambientIntensity;
      keyLight.color.setHex(p.keyColor);
      keyLight.intensity = p.keyIntensity;
      accentLight.color.setHex(p.accentColor);
      accentLight.intensity = p.accentIntensity;
      pollenMat.color.setHex(p.pollenPrimary);
      pollenMat.opacity = p.pollenOpacity;
      accentMat.color.setHex(p.pollenAccent);
      accentMat.opacity = p.pollenOpacity;
      leafPrimaryMat.color.setHex(p.leafPrimary);
      leafPrimaryMat.opacity = p.leafOpacity;
      leafAccentMat.color.setHex(p.leafAccent);
      leafAccentMat.opacity = Math.max(0.18, p.leafOpacity - 0.06);

      canvas.classList.toggle('is-dark', isDark);
      renderOnce(currentTime);
    }

    // Terrain wave deformation
    function updateTerrain(t) {
      for (let i = 0; i < posAttr.count; i++) {
        const x = baseXZ[i * 2];
        const z = baseXZ[i * 2 + 1];
        const y =
          Math.sin(x * 0.22 + t * 0.55) * 0.95 +
          Math.cos(z * 0.26 + t * 0.4) * 0.72 +
          Math.sin((x + z) * 0.14 - t * 0.25) * 0.55;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    // Smooth pointer & scroll parallax
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollTarget = 0;
    let scrollCurrent = 0;

    function onPointerMove(e) {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    }

    function onScroll() {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollTarget = Math.min(Math.max(window.scrollY / max, 0), 1);
    }

    function onResize() {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    // Motion & visibility control
    function isReduced() {
      if (global.AgriAnimations && typeof global.AgriAnimations.prefersReduced === 'function') {
        return global.AgriAnimations.prefersReduced();
      }
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    let rafId = null;
    let disposed = false;
    let currentTime = 0;
    const clock = new THREE.Clock();

    function renderOnce(t) {
      updateTerrain(t);
      camera.position.x = pointer.x * 1.15;
      camera.position.y = 4.6 - pointer.y * 0.55 - scrollCurrent * 1.1;
      terrainGroup.position.z = -5.5 + scrollCurrent * 2.4;
      camera.lookAt(0, -0.4 - scrollCurrent * 0.4, 0);
      renderer.render(scene, camera);
    }

    function animate() {
      if (disposed || document.hidden || isReduced()) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      currentTime += dt;

      // Smooth lerp parallax
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.06;

      // Drift pollen particles upward softly
      const pAttr = pollenGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let y = pAttr.getY(i) + pSpeeds[i] * dt;
        const x = pAttr.getX(i) + Math.sin(currentTime * 0.6 + pPhases[i]) * 0.008;
        if (y > 11.2) y = -3.0;
        pAttr.setXY(i, x, y);
      }
      pAttr.needsUpdate = true;

      const aAttr = accentGeo.attributes.position;
      for (let i = 0; i < accentCount; i++) {
        let y = aAttr.getY(i) + aSpeeds[i] * dt;
        if (y > 10.5) y = -2.2;
        aAttr.setY(i, y);
      }
      aAttr.needsUpdate = true;

      // Drift botanical leaves
      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];
        const ud = leaf.userData;
        leaf.position.x = ud.baseX + Math.sin(currentTime * ud.speed + ud.phase) * 1.4;
        leaf.position.y = ud.baseY + Math.cos(currentTime * ud.speed * 0.8 + ud.phase) * 0.8;
        leaf.rotation.x = currentTime * 0.38 + ud.phase;
        leaf.rotation.y = currentTime * 0.52 + ud.phase;
        leaf.rotation.z = Math.sin(currentTime * 0.4 + ud.phase) * 0.6;
      }

      renderOnce(currentTime);
    }

    function startLoop() {
      if (disposed || document.hidden || isReduced()) {
        renderOnce(currentTime);
        return;
      }
      if (!rafId) {
        clock.getDelta();
        animate();
      }
    }

    function onVisibility() {
      if (document.hidden) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      } else {
        startLoop();
      }
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      terrainGeo.dispose();
      surfaceMat.dispose();
      wireMat.dispose();
      pollenGeo.dispose();
      pollenMat.dispose();
      accentGeo.dispose();
      accentMat.dispose();
      leafGeo.dispose();
      leafPrimaryMat.dispose();
      leafAccentMat.dispose();
      spriteTex.dispose();
      renderer.dispose();
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('agri:themechange', applyThemePalette);
    document.addEventListener('agri:motionchange', () => {
      if (isReduced()) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        renderOnce(currentTime);
      } else {
        startLoop();
      }
    });
    window.addEventListener('pagehide', dispose);

    applyThemePalette();
    onScroll();
    startLoop();

    global.AgriBg3D = {
      isRunning: () => !!rafId,
      refreshTheme: applyThemePalette,
      dispose
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBg3D);
  } else {
    initBg3D();
  }
})(window);
