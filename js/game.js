/* Magic Sorting Garden - Core 3D Engine, Drag-and-Drop & Gameplay */
(function (GG) {
  function createEngine(container, callbacks) {
    const cb = callbacks || {};

    // Ensure proper sRGB -> Linear conversion before creating any materials/colors (fixes Three.js r147 whiteness)
    if (THREE.ColorManagement) {
      THREE.ColorManagement.legacyMode = false;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x52a8f2, 72, 165);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 165);
    camera.position.set(0, 4.4, 9.8);
    camera.lookAt(0, 1.5, -2.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    // Use NoToneMapping so cartoon colors stay 100% pure, vivid, and crisp (ACESFilmic desaturates & muddies bright hues!)
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Vivid storybook sunlit lighting: punchy color contrast, zero milky white wash, zero dull shadows
    const hemi = new THREE.HemisphereLight(0x7fd4ff, 0x1e8f2a, 0.78);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff0c2, 1.06);
    sunLight.position.set(10, 16, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 42;
    const d = 13;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.radius = 2.5;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x5ec8ff, 0.28);
    fillLight.position.set(-10, 7, 8);
    scene.add(fillLight);

    // Build Garden & Bunny Mascot
    const garden = GG.buildGarden(scene);
    const bunny = GG.createBunny();
    bunny.group.position.set(0, 0, -4.4);
    bunny.group.scale.setScalar(1.05);
    scene.add(bunny.group);

    // Active level container
    const levelGroup = new THREE.Group();
    scene.add(levelGroup);

    // 3D Sparkle Particles
    const particles = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.14, 0);
    const sparkColors = [0xffe033, 0xff52a0, 0x3be070, 0x2ec4ff, 0xb06dff, 0xff8a2b, 0xffffff];

    function spawnBurst(pos, count, spread) {
      const n = count || 18;
      const spd = spread || 4.2;
      for (let i = 0; i < n; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: sparkColors[i % sparkColors.length],
          transparent: true,
          opacity: 1
        });
        const m = new THREE.Mesh(sparkGeo, mat);
        m.position.copy(pos);
        const angle = Math.random() * Math.PI * 2;
        const up = 2.6 + Math.random() * 4.2;
        const horiz = 1.0 + Math.random() * spd;
        scene.add(m);
        particles.push({
          mesh: m,
          vx: Math.cos(angle) * horiz,
          vy: up,
          vz: Math.sin(angle) * horiz,
          life: 0.75 + Math.random() * 0.45,
          age: 0,
          rotSpeed: (Math.random() - 0.5) * 10
        });
      }
    }

    // Engine State
    let mode = 'menu'; // 'menu' | 'play' | 'complete'
    let currentLevel = null;
    let baskets = [];
    let itemEntries = []; // { data, group, pedestal, homePos, state, anim, floatPhase, wiggleTimer }
    let sortedCount = 0;
    let mistakes = 0;
    let isLocked = false;

    // Pointer / Drag State
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2.25);
    const dragIntersect = new THREE.Vector3();
    let draggingEntry = null;
    let selectedEntry = null;
    let hoveredBasket = null;
    let pointerDownPos = { x: 0, y: 0 };
    let pointerMoved = false;

    // Camera transition targets
    const camPosTarget = new THREE.Vector3(0, 4.2, 8.8);
    const camLookTarget = new THREE.Vector3(0, 1.4, -3.5);
    const camLookCurrent = new THREE.Vector3(0, 1.4, -3.5);

    function isPortrait() {
      return window.innerWidth / Math.max(1, window.innerHeight) < 0.85;
    }

    function updateCameraTargets() {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      if (mode === 'menu') {
        const isNarrow = aspect < 0.85 || window.innerWidth <= 780;
        if (isNarrow) {
          camPosTarget.set(0, 2.55, 11.4);
          camLookTarget.set(0, 1.5, -2.6);
          bunny.group.position.set(0, 0, -2.6);
          bunny.group.rotation.y = 0;
          bunny.group.scale.setScalar(0.96);
        } else {
          camPosTarget.set(0, 2.5, 10.6);
          camLookTarget.set(0, 1.48, -2.6);
          bunny.group.position.set(0, 0, -2.6);
          bunny.group.rotation.y = 0;
          bunny.group.scale.setScalar(0.96);
        }
      } else {
        const count = baskets.length || 2;
        if (aspect < 0.85) {
          const zPull = count >= 4 ? 15.6 : (count === 3 ? 16.0 : 14.8);
          camPosTarget.set(0, 6.4, zPull);
          camLookTarget.set(0, 1.55, -0.3);
          bunny.group.position.set(0, 1.24, -4.6);
          bunny.group.rotation.y = 0;
          bunny.group.scale.setScalar(0.94);
        } else if (aspect < 1.25) {
          camPosTarget.set(0, 5.7, 13.6);
          camLookTarget.set(0, 1.6, -0.4);
          bunny.group.position.set(0, 1.24, -4.6);
          bunny.group.rotation.y = 0;
          bunny.group.scale.setScalar(0.94);
        } else {
          camPosTarget.set(0, 5.5, 12.6);
          camLookTarget.set(0, 1.6, -0.3);
          bunny.group.position.set(count >= 4 ? 0 : -5.5, count >= 4 ? 1.24 : 0.9, count >= 4 ? -4.7 : -3.2);
          bunny.group.rotation.y = count >= 4 ? 0 : 0.4;
          bunny.group.scale.setScalar(count >= 4 ? 0.94 : 1.0);
        }
      }
    }

    // Build crisp 3-tier stepped garden stage inside the level so Row 1, Row 2 & Baskets stand out clearly!
    function buildLevelTiers(portrait, bCount) {
      const stageGroup = new THREE.Group();
      const row2W = portrait ? 7.6 : 11.4;
      const row1W = portrait ? 7.8 : 11.8;
      const basketW = portrait ? (bCount === 4 ? 7.2 : 7.8) : 12.2;
      const basketDepth = portrait && bCount === 4 ? 4.4 : 2.9;
      const basketZ = portrait && bCount === 4 ? -1.85 : -2.1;

      // Strictly non-overlapping BoxGeometry tiers eliminate 100% of z-fighting blinking!
      function makeTierStep(w, totalH, d, x, topY, z, topCol, sideCol, trimCol) {
        const g = new THREE.Group();
        const capH = 0.1;
        const bodyH = Math.max(0.12, totalH - capH);

        // Side wall block strictly BELOW the top slab (zero shared face!)
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(w, bodyH, d),
          new THREE.MeshStandardMaterial({ color: sideCol, roughness: 0.78 })
        );
        body.position.set(x, topY - capH - bodyH / 2, z);
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);

        // Top deck slab: bottom meets body top cleanly, top surface sits EXACTLY at topY
        const top = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.14, capH, d + 0.14),
          new THREE.MeshStandardMaterial({ color: topCol, roughness: 0.7 })
        );
        top.position.set(x, topY - capH / 2, z);
        top.castShadow = true;
        top.receiveShadow = true;
        g.add(top);

        // Front trim strip pushed cleanly in front of top slab (zero overlap!)
        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.08, 0.065, 0.06),
          new THREE.MeshStandardMaterial({ color: trimCol, roughness: 0.36, metalness: 0.24 })
        );
        trim.position.set(x, topY - capH / 2, z + (d + 0.14) / 2 + 0.032);
        g.add(trim);
        return g;
      }

      // Tier 1 (front row): vivid kelly-lime deck on deep emerald forest side + bright golden trim
      stageGroup.add(makeTierStep(row1W, 0.26, 2.0, 0, 0.08, 3.0, 0x4ad13d, 0x166324, 0xffd000));
      // Tier 2 (middle elevated row): vivid emerald-teal deck on rich pine side + juicy amber trim
      stageGroup.add(makeTierStep(row2W, 0.7, 2.0, 0, 0.62, 1.05, 0x1dc272, 0x0e5e3f, 0xffa600));
      // Tier 3 (grand raised basket stage): rich warm honey-amber deck on deep mahogany-gold side
      stageGroup.add(makeTierStep(basketW, 1.32, basketDepth, 0, 1.24, basketZ, 0xeb9c26, 0x87440b, 0xffd400));

      // Grounded vivid royal-blue & bright gold podium right underneath the mascot
      const isCenteredMascot = (window.innerWidth / Math.max(1, window.innerHeight) < 1.25) || bCount >= 4;
      const mx = isCenteredMascot ? 0 : -5.5;
      const my = isCenteredMascot ? 1.24 : 0.9;
      const mz = isCenteredMascot ? -4.7 : -3.2;
      const pod = new THREE.Mesh(
        new THREE.CylinderGeometry(1.12, 1.25, my, 24),
        new THREE.MeshStandardMaterial({ color: 0x1662d4, roughness: 0.48 })
      );
      pod.position.set(mx, my / 2, mz);
      pod.castShadow = true;
      pod.receiveShadow = true;
      stageGroup.add(pod);
      const podRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.13, 0.055, 8, 28),
        new THREE.MeshStandardMaterial({ color: 0xffc024, roughness: 0.35, metalness: 0.4 })
      );
      podRim.rotation.x = Math.PI / 2;
      podRim.position.set(mx, my + 0.015, mz);
      stageGroup.add(podRim);

      levelGroup.add(stageGroup);
    }

    let tierGroupRef = null;

    function layoutLevelObjects() {
      if (!currentLevel) return;
      const portrait = isPortrait();
      const bCount = baskets.length;

      // Rebuild tiered stage platforms to match current viewport width/mode
      if (tierGroupRef) {
        levelGroup.remove(tierGroupRef);
        tierGroupRef = null;
      }
      const prevCount = levelGroup.children.length;
      buildLevelTiers(portrait, bCount);
      tierGroupRef = levelGroup.children[prevCount];

      const BASKET_Y = 1.24;
      const ROW2_Y = 0.62;
      const ROW1_Y = 0.08;

      // Position Baskets on Grand Top Stage (Tier 3)
      if (portrait && bCount === 4) {
        const positions = [
          [-1.62, -2.85], [1.62, -2.85],
          [-1.62, -0.85], [1.62, -0.85]
        ];
        baskets.forEach((b, i) => {
          b.position.set(positions[i][0], BASKET_Y, positions[i][1]);
          b.scale.setScalar(0.72);
        });
      } else {
        const spacing = portrait
          ? (bCount === 3 ? 2.38 : 3.05)
          : (bCount === 4 ? 2.75 : (bCount === 3 ? 3.55 : 4.6));
        const bScale = portrait ? (bCount === 3 ? 0.68 : 0.8) : (bCount === 4 ? 0.78 : (bCount === 3 ? 0.9 : 0.96));
        const startX = -((bCount - 1) * spacing) / 2;
        baskets.forEach((b, i) => {
          b.position.set(startX + i * spacing, BASKET_Y, -2.05);
          b.scale.setScalar(bScale);
        });
      }

      // Position Items cleanly on Tier 2 (back row) and Tier 1 (front row)
      const activeItems = itemEntries;
      const total = activeItems.length;
      const backCount = Math.ceil(total / 2);
      const frontCount = total - backCount;
      const rowZ1 = 1.05;
      const rowZ2 = 3.0;
      const xStepBack = portrait ? (backCount >= 5 ? 1.44 : 1.72) : (backCount >= 5 ? 2.02 : 2.32);
      const xStepFront = portrait ? (frontCount >= 5 ? 1.44 : 1.72) : (frontCount >= 5 ? 2.02 : 2.32);
      const itemScale = portrait ? 0.9 : 1.04;

      activeItems.forEach((entry, i) => {
        let row, col, countInRow, step, rz, ry;
        if (i < backCount) {
          row = 0; col = i; countInRow = backCount; step = xStepBack; rz = rowZ1; ry = ROW2_Y;
        } else {
          row = 1; col = i - backCount; countInRow = frontCount; step = xStepFront; rz = rowZ2; ry = ROW1_Y;
        }
        const x = -((countInRow - 1) * step) / 2 + col * step;
        entry.homePos.set(x, ry + 0.16, rz);
        entry.pedestal.position.set(x, ry, rz);
        entry.pedestal.scale.setScalar(itemScale * 0.92);
        if (entry.state === 'idle' || entry.state === 'selected') {
          entry.group.position.copy(entry.homePos);
          entry.group.scale.setScalar(itemScale);
        }
        entry.baseScale = itemScale;
      });
    }

    function clearLevelGroup() {
      while (levelGroup.children.length > 0) {
        levelGroup.remove(levelGroup.children[0]);
      }
      tierGroupRef = null;
      baskets = [];
      itemEntries = [];
      draggingEntry = null;
      selectedEntry = null;
      hoveredBasket = null;
    }

    function shuffleArray(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }

    function loadLevel(levelDef) {
      clearLevelGroup();
      currentLevel = levelDef;
      sortedCount = 0;
      mistakes = 0;
      isLocked = false;
      mode = 'play';

      // Create category baskets
      levelDef.categories.forEach((cat) => {
        const b = GG.Models.createBasket(cat);
        levelGroup.add(b);
        baskets.push(b);
      });

      // Create shuffled draggable 3D objects on cute garden pedestals
      const shuffled = shuffleArray(levelDef.items);
      shuffled.forEach((item, idx) => {
        const ped = GG.Models.createPedestal(0xffe066);
        levelGroup.add(ped);

        const obj = GG.Models.createObjectModel(item.model);
        levelGroup.add(obj);

        itemEntries.push({
          data: item,
          group: obj,
          pedestal: ped,
          homePos: new THREE.Vector3(),
          baseScale: 1.0,
          state: 'idle', // 'idle' | 'drag' | 'selected' | 'flying_in' | 'returning' | 'sorted'
          anim: null,
          floatPhase: idx * 0.9,
          wiggleTimer: 0
        });
      });

      layoutLevelObjects();
      updateCameraTargets();
      refreshGardenProgress();

      // Pop-in animation for items
      itemEntries.forEach((e, idx) => {
        e.group.scale.setScalar(0.01);
        e.anim = {
          type: 'pop_in',
          delay: idx * 0.055,
          t: 0,
          dur: 0.34
        };
      });

      bunny.setMood('wave', 2.4);
      if (cb.onLevelStarted) cb.onLevelStarted(levelDef);
    }

    function enterMenu() {
      clearLevelGroup();
      currentLevel = null;
      mode = 'menu';
      updateCameraTargets();
      refreshGardenProgress();
      bunny.setMood('wave', 999);
    }

    function refreshGardenProgress() {
      if (!GG.Progress) return;
      const totalStars = GG.Progress.getTotalStars();
      garden.applyUpgrades(totalStars);
      bunny.setCrown(totalStars >= 39 || GG.Progress.getCompletedCount() >= 15);
    }

    function applyGraphicsSettings() {
      const s = GG.Progress ? GG.Progress.getSettings() : { shadows: true };
      const on = !!s.shadows;
      renderer.shadowMap.enabled = on;
      sunLight.castShadow = on;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, on ? 2 : 1.25));
      renderer.shadowMap.needsUpdate = true;
    }

    function projectToScreen(vec3) {
      const v = vec3.clone().project(camera);
      return {
        x: (v.x * 0.5 + 0.5) * window.innerWidth,
        y: (-v.y * 0.5 + 0.5) * window.innerHeight
      };
    }

    function setPointerNDC(ev) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function pickItem() {
      raycaster.setFromCamera(pointerNDC, camera);
      const hitTargets = [];
      itemEntries.forEach((e) => {
        if (e.state === 'idle' || e.state === 'selected') {
          hitTargets.push(e.group.userData.hitMesh);
        }
      });
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        return itemEntries.find((e) => e.group.userData.hitMesh === hitMesh) || null;
      }
      return null;
    }

    function pickBasketAtPointer() {
      raycaster.setFromCamera(pointerNDC, camera);
      const targets = [];
      baskets.forEach((b) => {
        targets.push(b.userData.body);
        if (b.userData.plaqueFrame) targets.push(b.userData.plaqueFrame);
      });
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && obj.userData.type !== 'basket') obj = obj.parent;
        return obj || null;
      }
      return null;
    }

    function findClosestBasket(worldPos, maxDist) {
      let best = null;
      let bestD = maxDist;
      baskets.forEach((b) => {
        const dx = worldPos.x - b.position.x;
        const dz = worldPos.z - b.position.z;
        const d = Math.hypot(dx, dz);
        if (d < bestD) {
          bestD = d;
          best = b;
        }
      });
      return best;
    }

    function setBasketHover(target) {
      baskets.forEach((b) => {
        const active = b === target;
        b.userData.ringMat.opacity = active ? 0.92 : 0.0;
        b.userData.targetScale = active ? (b.scale.x < 0.9 ? 0.96 : 1.11) : null;
      });
      hoveredBasket = target;
    }

    function attemptDrop(entry, basket) {
      if (!entry || !basket || isLocked) return;
      const correct = entry.data.category === basket.userData.category.id;

      if (selectedEntry === entry) {
        selectedEntry = null;
      }
      if (cb.onObjectTag) cb.onObjectTag(null);

      if (correct) {
        // Animate gracefully into the basket!
        entry.state = 'flying_in';
        const slotIdx = basket.userData.storedCount++;
        const angle = (slotIdx / 5) * Math.PI * 2;
        const r = slotIdx === 0 ? 0 : 0.34;
        const dest = new THREE.Vector3(
          basket.position.x + Math.cos(angle) * r,
          basket.position.y + 0.92 + Math.min(slotIdx * 0.06, 0.28),
          basket.position.z + Math.sin(angle) * r
        );
        entry.anim = {
          type: 'fly_in',
          start: entry.group.position.clone(),
          end: dest,
          basket: basket,
          t: 0,
          dur: 0.42
        };
        entry.pedestal.userData.glow.visible = false;
        sortedCount++;
        if (GG.Progress) GG.Progress.recordCorrectSort();
        if (cb.onCorrect) {
          const sp = projectToScreen(dest);
          cb.onCorrect(entry.data, sortedCount, itemEntries.length, sp);
        }
      } else {
        // Friendly bounce back & gentle hint!
        mistakes++;
        basket.userData.shakeTimer = 0.45;
        entry.state = 'returning';
        entry.wiggleTimer = 0.65;
        entry.anim = {
          type: 'return',
          start: entry.group.position.clone(),
          end: entry.homePos.clone(),
          t: 0,
          dur: 0.48
        };
        bunny.setMood('think', 2.4);
        if (cb.onWrong) {
          cb.onWrong(entry.data, basket.userData.category);
        }
      }
    }

    function returnToHome(entry) {
      if (!entry) return;
      entry.state = 'returning';
      entry.anim = {
        type: 'return',
        start: entry.group.position.clone(),
        end: entry.homePos.clone(),
        t: 0,
        dur: 0.32
      };
    }

    // Hint system: wiggles one remaining unsorted item & asks Bunny to share a clue
    function triggerHint() {
      if (mode !== 'play' || isLocked) return;
      const remaining = itemEntries.filter((e) => e.state === 'idle' || e.state === 'selected');
      if (remaining.length === 0) return;
      const pick = remaining[Math.floor(Math.random() * remaining.length)];
      pick.wiggleTimer = 1.6;
      const burstPos = pick.group.position.clone();
      burstPos.y += 0.8;
      spawnBurst(burstPos, 10, 2.2);
      bunny.setMood('think', 2.4);
      if (cb.onHint) cb.onHint(pick.data);
    }

    // Pointer Events (works seamlessly for Mouse, Trackpad, Touch!)
    function onPointerDown(ev) {
      if (GG.Audio) GG.Audio.unlock();
      if (mode !== 'play' || isLocked) return;
      if (ev.button !== undefined && ev.button !== 0) return;

      setPointerNDC(ev);
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      pointerMoved = false;

      const hitItem = pickItem();
      if (hitItem) {
        draggingEntry = hitItem;
        hitItem.state = 'drag';
        hitItem.anim = null;
        if (GG.Audio) {
          const spokenName = GG.I18n ? GG.I18n.itemName(hitItem.data) : hitItem.data.name;
          GG.Audio.speakItemName(spokenName);
          GG.Audio.sfxPickup();
        }
        if (cb.onObjectTag) cb.onObjectTag(hitItem.data);
        try { renderer.domElement.setPointerCapture(ev.pointerId); } catch (e) {}
        return;
      }

      // If an item is already selected (tap-to-select mode), tapping a basket drops it there!
      if (selectedEntry) {
        const b = pickBasketAtPointer();
        if (b) {
          attemptDrop(selectedEntry, b);
        } else {
          // Deselect cleanly
          selectedEntry.state = 'idle';
          returnToHome(selectedEntry);
          selectedEntry = null;
          if (cb.onObjectTag) cb.onObjectTag(null);
        }
      }
    }

    function onPointerMove(ev) {
      if (mode !== 'play') return;
      setPointerNDC(ev);

      const dx = ev.clientX - pointerDownPos.x;
      const dy = ev.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 10) pointerMoved = true;

      if (draggingEntry) {
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
          draggingEntry.group.position.x = THREE.MathUtils.clamp(dragIntersect.x, -6.5, 6.5);
          draggingEntry.group.position.z = THREE.MathUtils.clamp(dragIntersect.z, -4.5, 4.8);
          draggingEntry.group.position.y = 2.72;
        }
        const nearBasket = findClosestBasket(draggingEntry.group.position, 2.05) || pickBasketAtPointer();
        setBasketHover(nearBasket);
        renderer.domElement.style.cursor = 'grabbing';
      } else {
        const hitItem = pickItem();
        renderer.domElement.style.cursor = hitItem ? 'grab' : (selectedEntry && pickBasketAtPointer() ? 'pointer' : 'default');
      }
    }

    function onPointerUp(ev) {
      if (!draggingEntry) return;
      const entry = draggingEntry;
      draggingEntry = null;
      try { renderer.domElement.releasePointerCapture(ev.pointerId); } catch (e) {}

      setPointerNDC(ev);
      const dropBasket = findClosestBasket(entry.group.position, 2.05) || pickBasketAtPointer();
      setBasketHover(null);
      renderer.domElement.style.cursor = 'default';

      if (!pointerMoved) {
        // Treat as tap-to-select for effortless mobile / kid play!
        if (selectedEntry && selectedEntry !== entry) {
          selectedEntry.state = 'idle';
          returnToHome(selectedEntry);
        }
        selectedEntry = entry;
        entry.state = 'selected';
        if (cb.onObjectTag) cb.onObjectTag(entry.data);
        return;
      }

      if (dropBasket) {
        attemptDrop(entry, dropBasket);
      } else {
        returnToHome(entry);
        if (cb.onObjectTag) cb.onObjectTag(null);
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Resize listener
    function onResize() {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (mode === 'play') layoutLevelObjects();
      updateCameraTargets();
    }
    window.addEventListener('resize', onResize);

    // Main Render Loop
    let clock = new THREE.Clock();
    let rafId = null;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const now = clock.elapsedTime;

      // Smooth camera glide
      camera.position.lerp(camPosTarget, Math.min(1, dt * 4.2));
      camLookCurrent.lerp(camLookTarget, Math.min(1, dt * 4.5));
      camera.lookAt(camLookCurrent);

      // Update lush garden & Bunny
      garden.update(dt);
      bunny.update(dt);

      // Update Baskets (bounce, shake, hover scale)
      baskets.forEach((b) => {
        const ud = b.userData;
        const baseScale = isPortrait()
          ? (baskets.length === 3 ? 0.68 : (baskets.length === 4 ? 0.72 : 0.8))
          : (baskets.length === 4 ? 0.78 : (baskets.length === 3 ? 0.9 : 0.96));
        let sx = baseScale, sy = baseScale, sz = baseScale;
        if (b === hoveredBasket) {
          sx *= 1.1; sy *= 1.1; sz *= 1.1;
        }
        if (ud.bounceTimer > 0) {
          ud.bounceTimer -= dt;
          const p = Math.sin(ud.bounceTimer * 24) * (ud.bounceTimer / 0.48) * 0.2;
          sy *= (1 + p);
          sx *= (1 - p * 0.5);
          sz *= (1 - p * 0.5);
        }
        if (ud.shakeTimer > 0) {
          ud.shakeTimer -= dt;
          b.rotation.z = Math.sin(ud.shakeTimer * 40) * 0.09 * (ud.shakeTimer / 0.45);
        } else {
          b.rotation.z = 0;
        }
        b.scale.lerp(new THREE.Vector3(sx, sy, sz), Math.min(1, dt * 12));
      });

      // Update Draggable Objects
      itemEntries.forEach((e) => {
        if (e.anim) {
          if (e.anim.delay && e.anim.delay > 0) {
            e.anim.delay -= dt;
            return;
          }
          e.anim.t += dt;
          const p = Math.min(1, e.anim.t / e.anim.dur);
          const ease = 1 - Math.pow(1 - p, 3);

          if (e.anim.type === 'pop_in') {
            const overshoot = p < 0.75 ? (p / 0.75) * 1.15 : 1.15 - ((p - 0.75) / 0.25) * 0.15;
            e.group.scale.setScalar(e.baseScale * overshoot);
            if (p >= 1) e.anim = null;
          } else if (e.anim.type === 'fly_in') {
            e.group.position.lerpVectors(e.anim.start, e.anim.end, ease);
            e.group.position.y += Math.sin(p * Math.PI) * 2.1;
            e.group.scale.setScalar(THREE.MathUtils.lerp(e.baseScale * 1.05, 0.54, ease));
            e.group.rotation.y += dt * 7;
            if (p >= 1) {
              const targetBasket = e.anim.basket;
              const burstPos = e.anim.end.clone();
              e.anim = null;
              e.state = 'sorted';
              targetBasket.userData.bounceTimer = 0.48;
              spawnBurst(burstPos, 20, 3.8);
              bunny.setMood('cheer', 1.7);
              if (sortedCount >= itemEntries.length && !isLocked) {
                isLocked = true;
                mode = 'complete';
                bunny.setMood('celebrate', 999);
                spawnBurst(new THREE.Vector3(0, 2.8, -1.5), 36, 5.5);
                setTimeout(() => {
                  if (cb.onLevelComplete) cb.onLevelComplete(currentLevel, mistakes);
                }, 650);
              }
            }
          } else if (e.anim.type === 'return') {
            e.group.position.lerpVectors(e.anim.start, e.anim.end, ease);
            e.group.position.y += Math.sin(p * Math.PI) * 1.05;
            e.group.scale.setScalar(e.baseScale);
            if (p >= 1) {
              e.anim = null;
              e.state = 'idle';
              e.group.position.copy(e.homePos);
            }
          }
        } else if (e.state === 'idle') {
          e.group.position.y = e.homePos.y + Math.sin(now * 2.4 + e.floatPhase) * 0.08;
          e.group.rotation.y = Math.sin(now * 0.9 + e.floatPhase) * 0.25;
          if (e.wiggleTimer > 0) {
            e.wiggleTimer -= dt;
            e.group.rotation.z = Math.sin(now * 26) * 0.2;
          } else {
            e.group.rotation.z = 0;
          }
        } else if (e.state === 'selected') {
          e.group.position.y = e.homePos.y + 0.62 + Math.sin(now * 5.2) * 0.1;
          e.group.rotation.y += dt * 1.8;
          e.group.scale.setScalar(e.baseScale * 1.18);
          e.pedestal.userData.glow.material.opacity = 0.92;
        } else if (e.state === 'drag') {
          e.group.scale.setScalar(e.baseScale * 1.22);
          e.group.rotation.y += dt * 1.2;
          e.group.rotation.z = 0;
        }

        if (e.state === 'idle' && e.pedestal.userData.glow) {
          e.pedestal.userData.glow.material.opacity = 0.42;
        }
      });

      // Update 3D Sparkle Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.age += dt;
        if (pt.age >= pt.life) {
          scene.remove(pt.mesh);
          pt.mesh.material.dispose();
          particles.splice(i, 1);
          continue;
        }
        pt.vy -= 9.8 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.rotation.x += pt.rotSpeed * dt;
        pt.mesh.rotation.y += pt.rotSpeed * dt;
        const fade = 1 - pt.age / pt.life;
        pt.mesh.scale.setScalar(fade);
        pt.mesh.material.opacity = fade;
      }

      renderer.render(scene, camera);
    }

    applyGraphicsSettings();
    refreshGardenProgress();
    animate();

    return {
      loadLevel,
      enterMenu,
      triggerHint,
      refreshGardenProgress,
      applyGraphicsSettings,
      celebrateBurst: () => spawnBurst(new THREE.Vector3(0, 3.0, -2.5), 42, 6.2),
      destroy: () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
      }
    };
  }

  GG.createEngine = createEngine;
})(window.GardenGame = window.GardenGame || {});
