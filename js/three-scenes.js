/* ==========================================================================
   AgriConnect — Interactive Three.js Agronomy 3D Lab
   Scenes: Crop Growth Stages | Soil Structure & Roots | Smart Farm & Tractor
   Features: Pointer/touch orbit, zoom, raycast hotspots, theme lighting,
             reduced-motion support, GLTF optional hook, WebGL fallback, dispose
   ========================================================================== */
(function (global) {
  'use strict';

  const HOTSPOT_INFO = {
    seed: {
      en: ['Seed Stage (Day 1–5)', 'Dormant seed absorbs soil moisture (imbibition) and activates germination enzymes.'],
      mr: ['बियाणे अवस्था (दिवस १–५)', 'बियाणे मातीतील ओलावा शोषून उगवणीस सुरुवात करते.'],
      hi: ['बीज अवस्था (दिन 1–5)', 'बीज मिट्टी से नमी सोखकर अंकुरण एंजाइम सक्रिय करता है।']
    },
    stem: {
      en: ['Vegetative Canopy', 'Healthy green leaves drive photosynthesis and nitrogen assimilation.'],
      mr: ['वाढ अवस्था व पाने', 'हिरवी पाने प्रकाशसंश्लेषण व अन्नद्रव्य निर्मितीचे मुख्य केंद्र असतात.'],
      hi: ['वानस्पतिक वृद्धि व पत्तियां', 'हरी पत्तियां प्रकाश संश्लेषण द्वारा पौधे का भोजन बनाती हैं।']
    },
    flower: {
      en: ['Flowering & Grain Head', 'Peak nutrient & water sensitivity stage — protect from dry spells and sucking pests.'],
      mr: ['फुलोरा व कणीस अवस्था', 'पाणी व खतांसाठी सर्वात संवेदनशील टप्पा; किडींपासून संरक्षण आवश्यक.'],
      hi: ['फूल व बाली अवस्था', 'पानी व पोषण के प्रति सबसे संवेदनशील चरण; कीट सुरक्षा जरूरी।']
    },
    topsoil: {
      en: ['Topsoil (Humus Layer)', 'Nutrient-rich dark layer (0–20 cm) hosting beneficial microbes and organic carbon.'],
      mr: ['वरचा थर (ह्युमस माती)', '०–२० सेमी सेंद्रिय कर्ब व उपयुक्त जिवाणूंनी समृद्ध सुपीक थर.'],
      hi: ['ऊपरी परत (ह्यूमस मिट्टी)', '0–20 सेमी जैविक कार्बन और लाभदायक सूक्ष्मजीवों से समृद्ध परत।']
    },
    subsoil: {
      en: ['Subsoil (Clay & Minerals)', 'Retains moisture reserves and supplies secondary minerals to deep taproots.'],
      mr: ['मधला थर (खनिजयुक्त माती)', 'ओलावा टिकवून ठेवणारा व खोल मुळांना खनिजे देणारा थर.'],
      hi: ['उप-मिट्टी (खनिज परत)', 'नमी संग्रहित कर गहरी जड़ों को खनिज उपलब्ध कराने वाली परत।']
    },
    bedrock: {
      en: ['Parent Rock & Water Table', 'Fractured basaltic base draining excess rainwater while anchoring aquifers.'],
      mr: ['मूळ खडक व भूजल पातळी', 'अतिरिक्त पावसाच्या पाण्याचा निचरा व भूजल साठ्याचा आधार.'],
      hi: ['आधार चट्टान व जल स्तर', 'अतिरिक्त जल की निकासी और भूजल संग्रहण का आधार।']
    },
    roots: {
      en: ['Active Root Network', 'Branching roots absorb NPK, calcium, and water while stabilizing topsoil.'],
      mr: ['कार्यक्षम मुळांचे जाळे', 'फांद्या असलेली मुळे पाणी व अन्नद्रव्ये शोषून मातीची धूप थांबवतात.'],
      hi: ['सक्रिय जड़ तंत्र', 'फैली जड़ें पानी और पोषक तत्व सोखती हैं व मिट्टी को थामती हैं।']
    },
    tractor: {
      en: ['Modern Farm Tractor', 'Precision tillage, seed drilling, and haulage cut peak-season labour by 40%.'],
      mr: ['आधुनिक ट्रॅक्टर यंत्रणा', 'अचूक नांगरणी, पेरणी व वाहतुकीमुळे वेळ आणि मजुरीचा खर्च वाचतो.'],
      hi: ['आधुनिक कृषि ट्रैक्टर', 'सटीक जुताई व बुवाई से समय और श्रम लागत में भारी बचत।']
    },
    sprinkler: {
      en: ['Rotary Sprinkler / Drip Zone', 'Uniform micro-irrigation reduces evaporation and maintains root-zone balance.'],
      mr: ['तुषार व ठिबक सिंचन', 'समप्रमाणात पाणी मिळून बाष्पीभवन कमी होते व पाणी बचत होते.'],
      hi: ['स्प्रिंकलर / ड्रिप सिंचाई', 'समान सिंचाई से वाष्पीकरण घटता है और पानी की बचत होती है।']
    },
    solar: {
      en: ['Solar Pump Station (PM-KUSUM)', 'Clean daytime solar energy powers irrigation without diesel expense.'],
      mr: ['सौर कृषी पंप (पीएम-कुसुम)', 'डिझेल खर्चाशिवाय दिवसा अखंड सिंचनासाठी स्वच्छ सौर ऊर्जा.'],
      hi: ['सोलर पंप स्टेशन (पीएम-कुसुम)', 'डीजल खर्च के बिना दिन में भरोसेमंद सिंचाई हेतु स्वच्छ ऊर्जा।']
    }
  };

  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  }

  function createLab(containerId) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return null;

    const canvasHost = wrap.querySelector('.three-canvas-host');
    const loaderEl = wrap.querySelector('.three-loader');
    const fallbackEl = wrap.querySelector('.three-fallback');
    const infoTitleEl = wrap.querySelector('[data-three-info-title]');
    const infoDescEl = wrap.querySelector('[data-three-info-desc]');
    const stageBar = wrap.querySelector('[data-three-stage-bar]');
    const stageSlider = wrap.querySelector('[data-three-stage-slider]');

    if (!window.THREE || !hasWebGL()) {
      if (loaderEl) loaderEl.style.display = 'none';
      if (fallbackEl) fallbackEl.style.display = 'flex';
      return { isFallback: true, dispose: () => {} };
    }

    const THREE = window.THREE;
    const isMobile = window.innerWidth < 768;
    const state = {
      sceneName: 'crop',
      stage: 3, // 0..4
      autoRotate: !(global.AgriAnimations && global.AgriAnimations.prefersReduced()),
      visible: true,
      theta: 0.65,
      phi: 1.08,
      radius: 7.4,
      targetTheta: 0.65,
      targetPhi: 1.08,
      targetRadius: 7.4,
      dragging: false,
      lastX: 0,
      lastY: 0,
      pinchDist: 0,
      selectedKey: null,
      disposed: false,
      rafId: null
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, Math.max(canvasHost.clientWidth, 1) / Math.max(canvasHost.clientHeight, 1), 0.1, 100);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
    } catch {
      if (loaderEl) loaderEl.style.display = 'none';
      if (fallbackEl) fallbackEl.style.display = 'flex';
      return { isFallback: true, dispose: () => {} };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(canvasHost.clientWidth || 600, canvasHost.clientHeight || 400);
    renderer.shadowMap.enabled = !isMobile;
    canvasHost.innerHTML = '';
    canvasHost.appendChild(renderer.domElement);

    // Lighting tailored to Light / Dark themes
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    const sunLight = new THREE.DirectionalLight(0xfff5dc, 1.15);
    sunLight.position.set(5, 9, 6);
    const fillLight = new THREE.DirectionalLight(0x7fe0a5, 0.42);
    fillLight.position.set(-6, 4, -5);
    scene.add(ambientLight, sunLight, fillLight);

    function syncThemeLighting() {
      const dark = global.AgriTheme.getEffective() === 'dark';
      ambientLight.intensity = dark ? 0.48 : 0.76;
      sunLight.color.setHex(dark ? 0xaedfb9 : 0xfff6dd);
      sunLight.intensity = dark ? 0.85 : 1.15;
      fillLight.color.setHex(dark ? 0xf0b14b : 0x8be2aa);
      fillLight.intensity = dark ? 0.45 : 0.38;
      scene.fog = new THREE.FogExp2(dark ? 0x0d1912 : 0xd9eee0, 0.032);
    }
    syncThemeLighting();

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const clickableMeshes = [];
    const animHooks = [];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function tagClickable(obj, key) {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.infoKey = key;
          clickableMeshes.push(child);
        }
      });
    }

    function clearRoot() {
      clickableMeshes.length = 0;
      animHooks.length = 0;
      while (rootGroup.children.length > 0) {
        const child = rootGroup.children[0];
        rootGroup.remove(child);
        child.traverse((node) => {
          if (node.geometry) node.geometry.dispose();
          if (node.material) {
            if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
            else node.material.dispose();
          }
        });
      }
    }

    function setInfo(key) {
      state.selectedKey = key;
      const lang = global.AgriLang.get();
      if (key && HOTSPOT_INFO[key]) {
        const [title, desc] = HOTSPOT_INFO[key][lang] || HOTSPOT_INFO[key].en;
        if (infoTitleEl) infoTitleEl.textContent = title;
        if (infoDescEl) infoDescEl.textContent = desc;
      } else {
        if (infoTitleEl) infoTitleEl.textContent = global.AgriLang.t('three.infoDefaultTitle');
        if (infoDescEl) infoDescEl.textContent = global.AgriLang.t('three.infoDefaultDesc');
      }
    }

    function buildHotspotDot(x, y, z, key) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xf0b14b });
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), mat);
      dot.position.set(x, y, z);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.2, 0.27, 20),
        new THREE.MeshBasicMaterial({ color: 0xf0b14b, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
      );
      ring.position.set(x, y, z);
      ring.lookAt(0, y, 10);
      tagClickable(dot, key);
      rootGroup.add(dot, ring);
      animHooks.push((t) => {
        const s = 1 + Math.sin(t * 3.5 + x) * 0.22;
        ring.scale.set(s, s, s);
      });
    }

    // ---------- SCENE 1: Crop Growth Stages ----------
    function buildCropScene() {
      clearRoot();
      const stageFactor = (state.stage + 1) / 5; // 0.2 .. 1.0

      // Soil platform
      const soil = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 2.7, 0.7, 28),
        new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.9 })
      );
      soil.position.y = -0.55;
      rootGroup.add(soil);

      const grassCap = new THREE.Mesh(
        new THREE.CylinderGeometry(2.42, 2.42, 0.14, 28),
        new THREE.MeshStandardMaterial({ color: 0x3b7a3d, roughness: 0.85 })
      );
      grassCap.position.y = -0.15;
      rootGroup.add(grassCap);

      // Seed pod at center
      const seedMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xd9a043, roughness: 0.65 })
      );
      seedMesh.scale.set(1.2, 0.7, 0.85);
      seedMesh.position.y = -0.05;
      tagClickable(seedMesh, 'seed');
      rootGroup.add(seedMesh);

      if (state.stage >= 1) {
        const plantGroup = new THREE.Group();
        const stemHeight = 0.7 + stageFactor * 2.3;
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.11, stemHeight, 10),
          new THREE.MeshStandardMaterial({ color: state.stage === 4 ? 0xb59f3c : 0x2f8f46, roughness: 0.7 })
        );
        stem.position.y = stemHeight / 2;
        plantGroup.add(stem);

        const leafCount = Math.min(2 + state.stage * 2, 10);
        for (let i = 0; i < leafCount; i++) {
          const hRatio = 0.22 + (i / leafCount) * 0.68;
          const angle = i * 2.1;
          const leafGeo = new THREE.SphereGeometry(0.45 * (0.65 + stageFactor * 0.5), 10, 8);
          leafGeo.scale(1.9, 0.18, 0.52);
          const leaf = new THREE.Mesh(
            leafGeo,
            new THREE.MeshStandardMaterial({ color: state.stage === 4 ? 0xc2aa44 : (i % 2 === 0 ? 0x3ea855 : 0x2e8544), roughness: 0.6 })
          );
          leaf.position.set(Math.cos(angle) * 0.45, stemHeight * hRatio, Math.sin(angle) * 0.45);
          leaf.rotation.y = -angle;
          leaf.rotation.z = -0.35;
          plantGroup.add(leaf);
        }
        tagClickable(plantGroup, 'stem');

        // Flowering / golden grain head
        if (state.stage >= 3) {
          const headGroup = new THREE.Group();
          headGroup.position.y = stemHeight + 0.12;
          const count = state.stage === 4 ? 9 : 5;
          for (let i = 0; i < count; i++) {
            const grain = new THREE.Mesh(
              new THREE.SphereGeometry(0.14, 10, 10),
              new THREE.MeshStandardMaterial({
                color: state.stage === 4 ? 0xf2b749 : 0xfff3b0,
                emissive: state.stage === 4 ? 0x5c3c00 : 0x000000,
                roughness: 0.45
              })
            );
            const a = (i / count) * Math.PI * 2;
            grain.position.set(Math.cos(a) * 0.22, (i % 3) * 0.16, Math.sin(a) * 0.22);
            headGroup.add(grain);
          }
          tagClickable(headGroup, 'flower');
          plantGroup.add(headGroup);
          buildHotspotDot(0.65, stemHeight + 0.25, 0.2, 'flower');
        }

        buildHotspotDot(-0.85, Math.max(0.8, stemHeight * 0.55), 0.3, 'stem');
        rootGroup.add(plantGroup);

        animHooks.push((t) => {
          plantGroup.rotation.z = Math.sin(t * 1.4) * 0.035;
        });
      }

      buildHotspotDot(0.55, 0.05, 0.65, 'seed');
      rootGroup.position.y = -0.65;
    }

    // ---------- SCENE 2: Soil Structure & Root Profile ----------
    function buildSoilScene() {
      clearRoot();

      // Layered earth cross-section cube
      const layers = [
        { h: 0.8, y: 1.0, color: 0x3f2a1d, key: 'topsoil' },
        { h: 1.2, y: 0.0, color: 0x7c4e2f, key: 'subsoil' },
        { h: 0.9, y: -1.05, color: 0x4b5358, key: 'bedrock' }
      ];

      layers.forEach((l) => {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, l.h, 3.0),
          new THREE.MeshStandardMaterial({ color: l.color, roughness: 0.9, transparent: true, opacity: 0.86 })
        );
        mesh.position.y = l.y;
        tagClickable(mesh, l.key);
        rootGroup.add(mesh);
      });

      // Grass cover
      const turf = new THREE.Mesh(
        new THREE.BoxGeometry(3.46, 0.16, 3.06),
        new THREE.MeshStandardMaterial({ color: 0x3c9148, roughness: 0.8 })
      );
      turf.position.y = 1.46;
      rootGroup.add(turf);

      // Stylized surface crop shoots
      for (let i = -1; i <= 1; i++) {
        const shoot = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 1.05, 7),
          new THREE.MeshStandardMaterial({ color: 0x45b85d, roughness: 0.65 })
        );
        shoot.position.set(i * 0.9, 2.02, 0);
        tagClickable(shoot, 'stem');
        rootGroup.add(shoot);
      }

      // 3D branching roots on front slice so users see clearly
      const rootMat = new THREE.MeshStandardMaterial({ color: 0xe6c89a, roughness: 0.7 });
      const rootsGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 1.4, 1.54),
          new THREE.Vector3((i - 2.5) * 0.45, 0.6 - (i % 2) * 0.25, 1.56),
          new THREE.Vector3((i - 2.5) * 0.62, -0.45 - (i % 3) * 0.25, 1.56)
        );
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.045, 8, false), rootMat);
        rootsGroup.add(tube);
      }
      tagClickable(rootsGroup, 'roots');
      rootGroup.add(rootsGroup);

      // Subtle rising moisture droplets
      const drops = [];
      const dropMat = new THREE.MeshBasicMaterial({ color: 0x58b4ec, transparent: true, opacity: 0.8 });
      for (let i = 0; i < 12; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), dropMat);
        d.position.set((Math.random() - 0.5) * 2.8, -1.2 + Math.random() * 2.4, 1.57);
        drops.push(d);
        rootGroup.add(d);
      }
      animHooks.push((t) => {
        drops.forEach((d, idx) => {
          d.position.y = -1.1 + ((t * 0.45 + idx * 0.35) % 2.4);
        });
      });

      buildHotspotDot(1.85, 1.0, 0.9, 'topsoil');
      buildHotspotDot(1.85, 0.0, 0.9, 'subsoil');
      buildHotspotDot(1.85, -1.05, 0.9, 'bedrock');
      buildHotspotDot(-0.6, 0.35, 1.72, 'roots');
      rootGroup.position.y = -0.25;
    }

    // ---------- SCENE 3: Smart Farm, Tractor & Solar Pump ----------
    function buildFarmScene() {
      clearRoot();

      // Base field pad
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.45, 4.4),
        new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.92 })
      );
      base.position.y = -0.3;
      rootGroup.add(base);

      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(5.64, 0.1, 4.44),
        new THREE.MeshStandardMaterial({ color: 0x3b8744, roughness: 0.86 })
      );
      lawn.position.y = -0.02;
      rootGroup.add(lawn);

      // Crop rows
      for (let r = 0; r < 5; r++) {
        const furrow = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.22, 0.38),
          new THREE.MeshStandardMaterial({ color: 0x4d311f, roughness: 0.95 })
        );
        furrow.position.set(-1.1, 0.12, -1.4 + r * 0.72);
        rootGroup.add(furrow);

        for (let c = 0; c < 6; c++) {
          const plant = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 8, 8),
            new THREE.MeshStandardMaterial({ color: c % 2 === 0 ? 0x46c264 : 0x2d9446, roughness: 0.7 })
          );
          plant.position.set(-2.15 + c * 0.42, 0.3, -1.4 + r * 0.72);
          rootGroup.add(plant);
        }
      }

      // Stylized Tractor
      const tractor = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a7f46, roughness: 0.4, metalness: 0.25 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x222624, roughness: 0.8 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 0.68), bodyMat);
      chassis.position.y = 0.46;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.62), new THREE.MeshStandardMaterial({ color: 0xd9a032, roughness: 0.35 }));
      cabin.position.set(-0.22, 0.92, 0);
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), darkMat);
      exhaust.position.set(0.32, 0.9, 0.18);
      tractor.add(chassis, cabin, exhaust);

      // Wheels
      const rearGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
      const frontGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.14, 16);
      [[-0.35, 0.32, 0.42, rearGeo], [-0.35, 0.32, -0.42, rearGeo], [0.42, 0.2, 0.38, frontGeo], [0.42, 0.2, -0.38, frontGeo]].forEach(([x, y, z, g]) => {
        const w = new THREE.Mesh(g, darkMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(x, y, z);
        tractor.add(w);
      });
      tractor.position.set(1.55, 0.02, 0.95);
      tractor.rotation.y = -0.35;
      tagClickable(tractor, 'tractor');
      rootGroup.add(tractor);

      // Sprinkler Irrigation Ring
      const sprinklerGroup = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.85, 8), new THREE.MeshStandardMaterial({ color: 0xadb9b2 }));
      pole.position.y = 0.42;
      const sprayRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.03, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0x58b4ec, transparent: true, opacity: 0.65 })
      );
      sprayRing.rotation.x = Math.PI / 2;
      sprayRing.position.y = 0.82;
      sprinklerGroup.add(pole, sprayRing);
      sprinklerGroup.position.set(-1.1, 0.02, 0.0);
      tagClickable(sprinklerGroup, 'sprinkler');
      rootGroup.add(sprinklerGroup);

      animHooks.push((t) => {
        const s = 0.7 + ((t * 0.6) % 0.85);
        sprayRing.scale.set(s, s, 1);
        sprayRing.material.opacity = Math.max(0.1, 0.85 - (s - 0.7));
      });

      // Solar Panel Station
      const solarGroup = new THREE.Group();
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.95, 8), darkMat);
      stand.position.y = 0.47;
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.07, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x1b4e8f, metalness: 0.65, roughness: 0.25 })
      );
      panel.position.y = 0.95;
      panel.rotation.x = 0.38;
      solarGroup.add(stand, panel);
      solarGroup.position.set(1.55, 0.02, -1.15);
      tagClickable(solarGroup, 'solar');
      rootGroup.add(solarGroup);

      buildHotspotDot(1.55, 1.55, 0.95, 'tractor');
      buildHotspotDot(-1.1, 1.25, 0.0, 'sprinkler');
      buildHotspotDot(1.55, 1.55, -1.15, 'solar');
      rootGroup.position.y = -0.35;
    }

    function setScene(name) {
      state.sceneName = name;
      if (stageBar) {
        const isCrop = name === 'crop';
        stageBar.classList.toggle('d-none', !isCrop);
        stageBar.classList.toggle('d-flex', isCrop);
      }
      if (name === 'crop') {
        state.targetRadius = 7.2;
        buildCropScene();
      } else if (name === 'soil') {
        state.targetRadius = 8.4;
        buildSoilScene();
      } else {
        state.targetRadius = 8.8;
        buildFarmScene();
      }
      setInfo(null);
      wrap.querySelectorAll('[data-three-scene]').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-three-scene') === name);
      });
    }

    function resetCamera() {
      state.targetTheta = 0.65;
      state.targetPhi = 1.08;
      state.targetRadius = state.sceneName === 'farm' ? 8.2 : 7.0;
    }

    function updateCamera() {
      state.theta += (state.targetTheta - state.theta) * 0.1;
      state.phi += (state.targetPhi - state.phi) * 0.1;
      state.radius += (state.targetRadius - state.radius) * 0.1;
      camera.position.set(
        state.radius * Math.sin(state.phi) * Math.sin(state.theta),
        state.radius * Math.cos(state.phi),
        state.radius * Math.sin(state.phi) * Math.cos(state.theta)
      );
      camera.lookAt(0, 0.35, 0);
    }

    // Pointer / Touch Controls
    let pointerDownPos = { x: 0, y: 0 };
    canvasHost.addEventListener('pointerdown', (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.targetTheta -= dx * 0.008;
      state.targetPhi = Math.max(0.35, Math.min(1.48, state.targetPhi - dy * 0.007));
    });

    window.addEventListener('pointerup', (e) => {
      if (!state.dragging) return;
      state.dragging = false;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6 && e.target === renderer.domElement) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0 && hits[0].object.userData.infoKey) {
          setInfo(hits[0].object.userData.infoKey);
        }
      }
    });

    canvasHost.addEventListener('wheel', (e) => {
      e.preventDefault();
      state.targetRadius = Math.max(4.4, Math.min(12.5, state.targetRadius + e.deltaY * 0.004));
    }, { passive: false });

    // Optional GLTF/GLB external model loader hook (graceful error handling)
    function loadCustomGLTF(url) {
      if (!THREE.GLTFLoader) {
        return Promise.reject(new Error('GLTFLoader plugin not loaded'));
      }
      return new Promise((resolve, reject) => {
        new THREE.GLTFLoader().load(url, (gltf) => {
          clearRoot();
          rootGroup.add(gltf.scene);
          resolve(gltf);
        }, undefined, reject);
      });
    }

    // Bind UI Controls
    wrap.querySelectorAll('[data-three-scene]').forEach((btn) => {
      btn.addEventListener('click', () => setScene(btn.getAttribute('data-three-scene')));
    });

    const resetBtn = wrap.querySelector('[data-three-reset]');
    if (resetBtn) resetBtn.addEventListener('click', resetCamera);

    const toggleRotBtn = wrap.querySelector('[data-three-toggle-rotate]');
    if (toggleRotBtn) {
      const syncRotLabel = () => {
        toggleRotBtn.innerHTML = state.autoRotate
          ? `<i class="bi bi-pause-fill"></i><span>${global.AgriLang.t('three.pause')}</span>`
          : `<i class="bi bi-play-fill"></i><span>${global.AgriLang.t('three.rotate')}</span>`;
      };
      syncRotLabel();
      toggleRotBtn.addEventListener('click', () => {
        state.autoRotate = !state.autoRotate;
        syncRotLabel();
      });
      document.addEventListener('agri:langchange', syncRotLabel);
    }

    if (stageSlider) {
      stageSlider.addEventListener('input', (e) => {
        state.stage = Number(e.target.value);
        if (state.sceneName === 'crop') buildCropScene();
      });
    }

    // Responsive resize observer
    const onResize = () => {
      if (state.disposed) return;
      const w = canvasHost.clientWidth || 600;
      const h = canvasHost.clientHeight || 400;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pause loop when offscreen
    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        state.visible = entries[0] ? entries[0].isIntersecting : true;
      }, { threshold: 0.05 });
      io.observe(wrap);
    }

    document.addEventListener('agri:themechange', syncThemeLighting);
    document.addEventListener('agri:langchange', () => setInfo(state.selectedKey));
    document.addEventListener('agri:motionchange', (e) => {
      if (e.detail.reduced) state.autoRotate = false;
    });

    // Build initial scene & start loop
    setScene('crop');
    if (loaderEl) loaderEl.style.display = 'none';

    const clock = new THREE.Clock();
    function animate() {
      if (state.disposed) return;
      state.rafId = requestAnimationFrame(animate);
      if (!state.visible) return;
      const elapsed = clock.getElapsedTime();
      if (state.autoRotate && !state.dragging) {
        state.targetTheta += 0.004;
      }
      animHooks.forEach((fn) => fn(elapsed));
      updateCamera();
      renderer.render(scene, camera);
    }
    animate();

    return {
      isFallback: false,
      setScene,
      resetCamera,
      loadCustomGLTF,
      dispose: () => {
        state.disposed = true;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        if (io) io.disconnect();
        window.removeEventListener('resize', onResize);
        clearRoot();
        renderer.dispose();
      }
    };
  }

  global.AgriThree = { createLab, hasWebGL };
})(window);
