/* Magic Sorting Garden - Lush 3D Cartoon Garden Environment & Upgrades */
(function (GG) {
  function makeGrassTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    // Rich vivid emerald & lime sunlit meadow grass with deep forest shadows
    ctx.fillStyle = '#2da32e';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 520; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = 3 + Math.random() * 14;
      const roll = Math.random();
      ctx.fillStyle = roll > 0.64
        ? 'rgba(104, 224, 52, 0.42)'
        : (roll > 0.32 ? 'rgba(38, 173, 45, 0.38)' : 'rgba(15, 97, 26, 0.4)');
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 244, 166, 0.5)' : (i % 3 === 1 ? 'rgba(255, 164, 202, 0.4)' : 'rgba(255, 224, 92, 0.45)');
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 12);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSkyDome() {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 256;
    const ctx = c.getContext('2d');
    // Crisp, vivid cartoon sky gradient (rich cerulean to electric sky blue — zero white wash!)
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#0077f5');
    grad.addColorStop(0.38, '#1fa0ff');
    grad.addColorStop(0.75, '#4fc4ff');
    grad.addColorStop(1.0, '#78dbff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(75, 24, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
    );
    return dome;
  }

  function makeCloud(scale) {
    const g = new THREE.Group();
    const cm = new THREE.MeshStandardMaterial({ color: 0xe6f2ff, roughness: 0.96, metalness: 0 });
    [[0, 0, 0, 1.15], [-1.05, -0.18, 0.1, 0.85], [1.05, -0.15, -0.1, 0.9], [0.45, 0.42, 0.05, 0.78], [-0.45, 0.35, -0.1, 0.72]].forEach((p) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(p[3], 12, 10), cm);
      s.position.set(p[0], p[1], p[2]);
      s.scale.set(1.15, 0.78, 0.9);
      g.add(s);
    });
    g.scale.setScalar(scale || 1);
    return g;
  }

  // Procedural tree bark texture with subtle vertical ridges
  let barkTex = null;
  function getBarkTexture() {
    if (barkTex) return barkTex;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6e472c';
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 6) {
      ctx.fillStyle = x % 12 === 0 ? 'rgba(54, 30, 14, 0.42)' : 'rgba(148, 102, 62, 0.25)';
      ctx.fillRect(x, 0, 3 + (x % 3), 128);
    }
    barkTex = new THREE.CanvasTexture(c);
    barkTex.wrapS = THREE.RepeatWrapping;
    barkTex.wrapT = THREE.RepeatWrapping;
    barkTex.encoding = THREE.sRGBEncoding;
    return barkTex;
  }

  // Deterministic pseudo-noise for organic sculpted mountain ridges & foliage
  function ridgeNoise(x, y, z) {
    return (
      Math.sin(x * 0.42 + z * 0.35) * 0.45 +
      Math.cos(x * 0.85 - z * 0.72) * 0.28 +
      Math.sin(x * 1.6 + y * 0.9 + z * 1.4) * 0.16
    );
  }

  // Soft, smooth painted alpine mountain (rounded summit + smooth shading, zero sharp spikes!)
  function makeMountain(x, z, radius, height, seedOffset) {
    const segR = 32, segH = 18;
    const geo = new THREE.ConeGeometry(radius, height, segR, segH, false);
    const pos = geo.attributes.position;
    const colors = [];
    const colForest = new THREE.Color(0x1f5939);
    const colSlate  = new THREE.Color(0x32567d);
    const colRock   = new THREE.Color(0x4c7199);
    const colSnow   = new THREE.Color(0xdbeeff);
    const colTemp   = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i);
      let vy = pos.getY(i);
      let vz = pos.getZ(i);

      const hNorm = THREE.MathUtils.clamp((vy + height / 2) / height, 0, 1);

      // Gentle rounded bell/alpine profile so peaks look soft & painterly rather than spiky
      if (hNorm > 0.02) {
        const roundTop = hNorm > 0.8 ? (1 - Math.pow((hNorm - 0.8) / 0.2, 2) * 0.14) : 1.0;
        const n = ridgeNoise(vx * 0.7 + seedOffset, vy * 0.5, vz * 0.7 + seedOffset * 0.7);
        const factor = (1 - Math.abs(hNorm - 0.45) * 1.4) * 0.12;
        const radialScale = Math.max(0.85, 1 + n * factor);
        vx *= radialScale;
        vz *= radialScale;
        vy = (vy + height / 2) * roundTop - height / 2;
        vy += n * height * 0.025 * (1 - hNorm * 0.65);
        pos.setXYZ(i, vx, vy, vz);
      }

      const snowWave = 0.72 + Math.sin(Math.atan2(vz, vx) * 4 + seedOffset) * 0.05;
      if (hNorm >= snowWave) {
        const t = THREE.MathUtils.clamp((hNorm - snowWave) / 0.12, 0, 1);
        colTemp.copy(colRock).lerp(colSnow, t);
      } else if (hNorm >= 0.36) {
        const t = THREE.MathUtils.clamp((hNorm - 0.36) / 0.3, 0, 1);
        colTemp.copy(colSlate).lerp(colRock, t);
      } else {
        const t = THREE.MathUtils.clamp(hNorm / 0.36, 0, 1);
        colTemp.copy(colForest).lerp(colSlate, t * t);
      }
      colors.push(colTemp.r, colTemp.g, colTemp.b);
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.0,
        flatShading: false
      })
    );
    mesh.position.set(x, height / 2 - 1.1, z);
    mesh.receiveShadow = true;
    return mesh;
  }

  // Smooth, lush, pillowy organic trees (zero sharp faceted edges!)
  function makeTree(x, z, scale, type) {
    const g = new THREE.Group();
    const barkMat = new THREE.MeshStandardMaterial({
      map: getBarkTexture(),
      roughness: 0.92,
      metalness: 0.0
    });

    const trunkPts = [
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.32, 0.35),
      new THREE.Vector2(0.24, 1.05),
      new THREE.Vector2(0.2, 1.85),
      new THREE.Vector2(0.14, 2.35)
    ];
    const trunk = new THREE.Mesh(new THREE.LatheGeometry(trunkPts, 14), barkMat);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const canopy = new THREE.Group();
    g.add(canopy);

    if (type === 'pine') {
      // Deep forest-emerald shadows to vivid lime-kelly sunlit pine tips
      const shades = [0x0f542a, 0x166e35, 0x1f873e, 0x2ca348, 0x3ec24f, 0x56d956];
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const r = 1.65 - t * 1.12;
        const h = 1.28 - t * 0.38;
        const cGeo = new THREE.ConeGeometry(r, h, 22, 3);
        const cp = cGeo.attributes.position;
        for (let vi = 0; vi < cp.count; vi++) {
          const vy = cp.getY(vi);
          if (vy < 0) {
            const vx = cp.getX(vi), vz = cp.getZ(vi);
            const ang = Math.atan2(vz, vx);
            cp.setY(vi, vy + Math.sin(ang * 6 + i * 1.2) * 0.065);
          }
        }
        cGeo.computeVertexNormals();
        const bough = new THREE.Mesh(
          cGeo,
          new THREE.MeshStandardMaterial({ color: shades[i], roughness: 0.88, flatShading: false })
        );
        bough.position.y = 1.48 + i * 0.6;
        bough.rotation.y = i * 0.52;
        bough.castShadow = true;
        bough.receiveShadow = true;
        canopy.add(bough);
      }
      // Soft rounded top cap so pine tree tip isn't needle-sharp
      const tipCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        new THREE.MeshStandardMaterial({ color: shades[5], roughness: 0.88 })
      );
      tipCap.position.y = 4.92;
      canopy.add(tipCap);
    } else {
      [[-0.55, 2.05, 0.25, 0.52], [0.58, 2.1, -0.18, -0.5], [0.1, 2.2, -0.52, 0.15]].forEach(([bx, by, bz, rz]) => {
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.25, 9), barkMat);
        br.position.set(bx * 0.62, by - 0.15, bz * 0.62);
        br.rotation.set(bz * 0.8, 0, rz);
        br.castShadow = true;
        g.add(br);
      });

      const isBlossom = type === 'blossom';
      const palette = isBlossom
        ? [0xd92b77, 0xf04894, 0xff6eb0, 0xff94c5]
        : [0x166122, 0x21852e, 0x33ad39, 0x5cd642]; // deep forest shadow -> popping kelly/lime crown!

      const clusters = [
        [0, 3.05, 0, 1.08, 3],
        [-0.95, 2.55, 0.35, 0.85, 1],
        [0.98, 2.58, -0.25, 0.86, 2],
        [0.12, 2.6, -0.88, 0.84, 0],
        [-0.35, 2.48, 0.82, 0.78, 2],
        [0.65, 2.5, 0.62, 0.76, 2],
        [-0.78, 2.95, -0.38, 0.72, 2],
        [0.72, 3.02, 0.22, 0.74, 3],
        [-0.25, 3.38, 0.15, 0.68, 3],
        [0.32, 3.32, -0.28, 0.64, 2],
        [-0.52, 2.28, -0.58, 0.64, 0],
        [0.42, 2.26, -0.68, 0.62, 0]
      ];
      clusters.forEach(([cx, cy, cz, r, shadeIdx], idx) => {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(r, 16, 12),
          new THREE.MeshStandardMaterial({ color: palette[shadeIdx], roughness: 0.86, flatShading: false })
        );
        puff.position.set(cx, cy, cz);
        puff.scale.set(1.12, 0.84 + (idx % 3) * 0.06, 1.06);
        puff.castShadow = true;
        puff.receiveShadow = true;
        canopy.add(puff);
      });
    }

    g.position.set(x, -0.06, z);
    g.scale.setScalar(scale || 1);
    g.userData.canopy = canopy;
    g.userData.swayPhase = Math.random() * Math.PI * 2;
    return g;
  }

  // Charming Storybook Animated Windmill
  function makeWindmill(x, z, scale) {
    const g = new THREE.Group();
    const stoneWall = new THREE.MeshStandardMaterial({ color: 0xebd7b0, roughness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x704220, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xc93b2e, roughness: 0.68 });
    const sailCanvas = new THREE.MeshStandardMaterial({ color: 0xfae6b9, roughness: 0.84, side: THREE.DoubleSide });

    // Tapered stone tower
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.72, 4.8, 18), stoneWall);
    tower.position.y = 2.4;
    tower.castShadow = true;
    tower.receiveShadow = true;
    g.add(tower);

    // Subtle stone base plinth
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.98, 0.5, 18), new THREE.MeshStandardMaterial({ color: 0x8f9aa8, roughness: 0.92 }));
    base.position.y = 0.25;
    base.receiveShadow = true;
    g.add(base);

    // Rounded terracotta conical roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.52, 1.8, 18), roofMat);
    roof.position.y = 5.65;
    roof.castShadow = true;
    g.add(roof);

    // Cozy wooden door & tiny glowing round window
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.15, 0.14), woodMat);
    door.position.set(0, 0.72, 1.56);
    g.add(door);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), new THREE.MeshStandardMaterial({ color: 0xffe484, emissive: 0xffaa00, emissiveIntensity: 0.45 }));
    win.position.set(0, 2.85, 1.44);
    g.add(win);

    // Spinning 4-blade windmill sails
    const sailHub = new THREE.Group();
    sailHub.position.set(0, 4.25, 1.42);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 14), woodMat);
    hub.rotation.x = Math.PI / 2;
    sailHub.add(hub);

    for (let i = 0; i < 4; i++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.05, 0.08), woodMat);
      spar.position.y = 1.52;
      spar.castShadow = true;
      bladePivot.add(spar);
      const canvas = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 2.45), sailCanvas);
      canvas.position.set(0.36, 1.72, 0.04);
      canvas.rotation.y = 0.12;
      canvas.castShadow = true;
      bladePivot.add(canvas);
      sailHub.add(bladePivot);
    }
    g.add(sailHub);

    g.position.set(x, -0.06, z);
    g.rotation.y = 0.38;
    g.scale.setScalar(scale || 1);
    g.userData.sailHub = sailHub;
    return g;
  }

  // Smooth rounded river stones & mossy garden boulder clusters
  function makeStoneCluster(x, z, scale) {
    const g = new THREE.Group();
    const tones = [0x8c96a3, 0xa8b0b8, 0x9c9284, 0x7a8594];
    [[0, 0.26, 0, 0.56, 1.35, 0.62, 1.1], [0.58, 0.18, 0.22, 0.36, 1.25, 0.68, 1.0], [-0.46, 0.14, 0.3, 0.28, 1.2, 0.65, 1.05]].forEach(([ox, oy, oz, r, sx, sy, sz], i) => {
      const st = new THREE.Mesh(
        new THREE.SphereGeometry(r, 14, 10),
        new THREE.MeshStandardMaterial({ color: tones[i % tones.length], roughness: 0.9 })
      );
      st.position.set(ox, oy, oz);
      st.scale.set(sx, sy, sz);
      st.castShadow = true;
      st.receiveShadow = true;
      g.add(st);
    });
    g.position.set(x, -0.04, z);
    g.scale.setScalar(scale || 1);
    return g;
  }

  // Cute Garden Wishing Well
  function makeWishingWell(x, z, scale) {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, roughness: 0.9 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8a562d, roughness: 0.82 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b8ea5, roughness: 0.68 });

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.04, 0.72, 16), stoneMat);
    ring.position.y = 0.36;
    ring.castShadow = true;
    ring.receiveShadow = true;
    g.add(ring);

    const water = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e9de0, roughness: 0.16, metalness: 0.18 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.68;
    g.add(water);

    [-0.78, 0.78].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 1.45, 8), woodMat);
      post.position.set(px, 1.38, 0);
      post.castShadow = true;
      g.add(post);
    });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.32, 0.82, 4), roofMat);
    roof.position.y = 2.42;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.18, 1.0, 0.85);
    roof.castShadow = true;
    g.add(roof);

    g.position.set(x, -0.06, z);
    g.rotation.y = -0.35;
    g.scale.setScalar(scale || 1);
    return g;
  }

  // Cozy Wooden Garden Bench
  function makeGardenBench(x, z, rotY) {
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0xc97f3c, roughness: 0.72 });
    const iron = new THREE.MeshStandardMaterial({ color: 0x243447, roughness: 0.5, metalness: 0.4 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.62), wood);
    seat.position.y = 0.52;
    seat.castShadow = true;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.09), wood);
    back.position.set(0, 0.88, -0.26);
    back.rotation.x = -0.14;
    back.castShadow = true;
    g.add(back);
    [-0.78, 0.78].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.54, 0.56), iron);
      leg.position.set(lx, 0.27, 0);
      leg.castShadow = true;
      g.add(leg);
    });
    g.position.set(x, -0.04, z);
    g.rotation.y = rotY || 0;
    return g;
  }

  // Soft rounded garden bush & tiny fairy toadstools
  function makeBush(x, z, scale) {
    const g = new THREE.Group();
    const greens = [0x1c6930, 0x26853c, 0x38a84a];
    [[0, 0.34, 0, 0.55], [-0.46, 0.26, 0.14, 0.4], [0.46, 0.28, -0.1, 0.42]].forEach(([ox, oy, oz, r], i) => {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(r, 14, 10),
        new THREE.MeshStandardMaterial({ color: greens[i], roughness: 0.88 })
      );
      puff.position.set(ox, oy, oz);
      puff.scale.set(1.12, 0.86, 1.0);
      puff.castShadow = true;
      puff.receiveShadow = true;
      g.add(puff);
    });
    g.position.set(x, -0.05, z);
    g.scale.setScalar(scale || 1);
    return g;
  }

  function makeToadstool(x, z, scale) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.28, 10), new THREE.MeshStandardMaterial({ color: 0xfff5e0, roughness: 0.82 }));
    stem.position.y = 0.14;
    g.add(stem);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), new THREE.MeshStandardMaterial({ color: 0xc94a44, roughness: 0.55 }));
    cap.position.y = 0.24;
    g.add(cap);
    [[0.08, 0.35, 0.08], [-0.09, 0.34, 0.05], [0, 0.39, -0.06]].forEach((p) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      dot.position.set(p[0], p[1], p[2]);
      g.add(dot);
    });
    g.position.set(x, -0.04, z);
    g.scale.setScalar(scale || 1);
    return g;
  }

  // Lush multi-bloom foreground flowering plant with fanned green leaves & rounded petals
  function makeFlowerPlant(x, z, color, scale) {
    const g = new THREE.Group();
    // Natural botanical leaves & true garden blossom hues
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x257d33, roughness: 0.7 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x247831, roughness: 0.7 });
    const petalMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.45 });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xffc824, roughness: 0.48 });

    // Lush fanned basal leaves curving outward from the ground
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat);
      leaf.scale.set(1.55, 0.24, 0.65);
      leaf.position.set(Math.cos(a) * 0.34, 0.16, Math.sin(a) * 0.34);
      leaf.rotation.set(0, -a, -0.35);
      leaf.castShadow = true;
      g.add(leaf);
    }

    // 4 varied-height cheerful blooms with 6 rounded petals each
    const blooms = [
      [0, 0.85, 0, 0.08], [-0.26, 0.62, 0.18, -0.2],
      [0.28, 0.68, 0.14, 0.22], [0.08, 0.56, -0.24, -0.15]
    ];
    blooms.forEach(([bx, h, bz, tilt]) => {
      const stemPivot = new THREE.Group();
      stemPivot.position.set(bx * 0.4, 0.05, bz * 0.4);
      stemPivot.rotation.set(tilt * 0.6, 0, tilt);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, h, 8), stemMat);
      stem.position.y = h / 2;
      stem.castShadow = true;
      stemPivot.add(stem);

      const head = new THREE.Group();
      head.position.y = h;
      head.rotation.x = 0.55;
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), petalMat);
        petal.scale.set(1.25, 0.9, 0.36);
        petal.position.set(Math.cos(pa) * 0.16, Math.sin(pa) * 0.16, 0);
        petal.rotation.z = pa;
        petal.castShadow = true;
        head.add(petal);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), centerMat);
      center.position.z = 0.035;
      head.add(center);
      stemPivot.add(head);
      g.add(stemPivot);
    });

    g.position.set(x, -0.05, z);
    g.scale.setScalar(scale || 1);
    g.userData.swayPhase = Math.random() * Math.PI * 2;
    return g;
  }

  function makeFlowerPatch(x, z, color) {
    const g = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x257d33, roughness: 0.7 });
    const petalMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.48 });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xffc824, roughness: 0.48 });
    const count = 4;
    for (let i = 0; i < count; i++) {
      const ox = (Math.random() - 0.5) * 1.1;
      const oz = (Math.random() - 0.5) * 1.1;
      const h = 0.35 + Math.random() * 0.25;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, h, 6), stemMat);
      stem.position.set(ox, h / 2, oz);
      g.add(stem);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), petalMat);
      head.scale.set(1.2, 0.42, 1.2);
      head.position.set(ox, h, oz);
      g.add(head);
      const mid = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), centerMat);
      mid.position.set(ox, h + 0.04, oz);
      g.add(mid);
    }
    g.position.set(x, 0, z);
    return g;
  }

  function makeButterfly(color) {
    const g = new THREE.Group();
    const wm = new THREE.MeshStandardMaterial({ color: color, roughness: 0.35, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.15 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.14, 4, 6), new THREE.MeshStandardMaterial({ color: 0x2d3748 }));
    body.rotation.x = Math.PI / 2;
    g.add(body);

    const wingGeo = new THREE.CircleGeometry(0.18, 12);
    const lWing = new THREE.Mesh(wingGeo, wm);
    lWing.position.set(-0.14, 0, 0);
    lWing.scale.set(1.15, 0.85, 1);
    lWing.rotation.x = -Math.PI / 2;
    const lPivot = new THREE.Group();
    lPivot.add(lWing);
    g.add(lPivot);

    const rWing = new THREE.Mesh(wingGeo, wm);
    rWing.position.set(0.14, 0, 0);
    rWing.scale.set(1.15, 0.85, 1);
    rWing.rotation.x = -Math.PI / 2;
    const rPivot = new THREE.Group();
    rPivot.add(rWing);
    g.add(rPivot);

    return {
      group: g,
      lPivot,
      rPivot,
      radius: 4.5 + Math.random() * 4.5,
      speed: 0.32 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      baseY: 2.3 + Math.random() * 2.1,
      centerX: (Math.random() - 0.5) * 4,
      centerZ: -2 + (Math.random() - 0.5) * 5
    };
  }

  function makeBird(color) {
    const g = new THREE.Group();
    const birdCol = color || 0x4ec5ff;
    const bm = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.55, side: THREE.DoubleSide });
    const wingGeo = new THREE.BoxGeometry(0.55, 0.04, 0.22);
    const lP = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, bm);
    lw.position.x = -0.26;
    lP.add(lw);
    const rP = new THREE.Group();
    const rw = new THREE.Mesh(wingGeo, bm);
    rw.position.x = 0.26;
    rP.add(rw);
    g.add(lP, rP);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: birdCol, roughness: 0.45 }));
    body.scale.set(0.8, 0.7, 1.4);
    g.add(body);
    return {
      group: g,
      lPivot: lP,
      rPivot: rP,
      speed: 0.22 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      radius: 13 + Math.random() * 6,
      baseY: 8.5 + Math.random() * 3.5
    };
  }

  function buildGarden(scene) {
    const root = new THREE.Group();
    scene.add(root);

    // Sky Dome
    root.add(makeSkyDome());

    // Cheerful distant glowing golden sun (warm amber, zero white glare)
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 22, 16),
      new THREE.MeshBasicMaterial({ color: 0xffc414, fog: false })
    );
    sunOrb.position.set(18, 19, -36);
    root.add(sunOrb);

    // Main grass ground plane
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(65, 48),
      new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 0.92, metalness: 0 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.06;
    ground.receiveShadow = true;
    root.add(ground);

    // Play stage mound: vivid sunlit kelly-emerald terrace with bright gold rim
    const stageMat = new THREE.MeshStandardMaterial({ color: 0x38c439, roughness: 0.72 });
    const stage = new THREE.Mesh(new THREE.CylinderGeometry(7.0, 7.6, 0.2, 44), stageMat);
    stage.position.set(0, -0.1, 0.35);
    stage.receiveShadow = true;
    root.add(stage);

    // Vivid golden border ring framing the sorting stage
    const stageTrim = new THREE.Mesh(
      new THREE.TorusGeometry(7.02, 0.11, 8, 48),
      new THREE.MeshStandardMaterial({ color: 0xffc800, roughness: 0.32, metalness: 0.25 })
    );
    stageTrim.rotation.x = Math.PI / 2;
    stageTrim.position.set(0, 0.01, 0.35);
    root.add(stageTrim);

    // Stepping stone path leading gently toward mascot
    const stoneColors = [0xf2cf91, 0xe8b288];
    [[-3.6, -2.5], [-2.9, -3.1], [-1.9, -3.5], [0, -3.6], [2.2, -3.5]].forEach((p, idx) => {
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.52, 0.08, 12),
        new THREE.MeshStandardMaterial({ color: stoneColors[idx % 2], roughness: 0.8 })
      );
      st.position.set(p[0], 0.04, p[1]);
      st.receiveShadow = true;
      root.add(st);
    });

    // Sweeping panoramic snow-capped alpine mountains in the distance for majestic depth!
    [
      [-26, -38, 16, 20, 1.2],
      [-10, -44, 19, 25, 3.7],
      [8,   -42, 21, 27, 6.4],
      [25,  -37, 16, 21, 9.1],
      [-38, -28, 15, 17, 11.8],
      [38,  -26, 15, 18, 14.3]
    ].forEach((m) => root.add(makeMountain(m[0], m[1], m[2], m[3], m[4])));

    // Rich vibrant rolling hills
    const hillColors = [0x2e8f3c, 0x24783a, 0x287066];
    [
      [-19, -20, 13, 4.4], [0, -24, 17, 5.2], [20, -19, 14, 4.5],
      [-26, -5, 11, 3.6], [26, -4, 12, 3.8]
    ].forEach((h, i) => {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(h[2], 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: hillColors[i % 3], roughness: 0.9 })
      );
      hill.scale.set(1.25, h[3] / h[2], 0.85);
      hill.position.set(h[0], -0.45, h[1]);
      hill.receiveShadow = true;
      root.add(hill);
    });

    // Cute warm ivory wooden picket fence with peach-gold caps
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xebd7b2, roughness: 0.68 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xd99b43, roughness: 0.52 });
    const postCount = 24;
    for (let i = 0; i <= postCount; i++) {
      const a = Math.PI * 1.12 + (i / postCount) * Math.PI * 0.76;
      const fx = Math.cos(a) * 11.2;
      const fz = Math.sin(a) * 10.2 - 1.2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.1, 0.14), fenceMat);
      post.position.set(fx, 0.55, fz);
      post.rotation.y = -a + Math.PI / 2;
      post.castShadow = true;
      root.add(post);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 4), capMat);
      cap.position.set(fx, 1.2, fz);
      cap.rotation.y = -a + Math.PI / 4;
      root.add(cap);
    }

    // Starter realistic trees framing the garden symmetrically (tracked for gentle wind sway!)
    const animatedTrees = [];
    [
      [-9.0, -5.6, 1.12, 'oak'], [9.2, -5.4, 1.08, 'oak'],
      [-11.8, -1.2, 0.96, 'pine'], [12.0, -0.9, 1.0, 'pine'],
      [-5.6, -10.5, 1.24, 'pine'], [5.8, -10.6, 1.2, 'oak'],
      [-13.5, -10.2, 1.38, 'oak'], [14.0, -10.0, 1.35, 'pine'],
      [-2.8, -13.5, 1.05, 'pine'], [2.9, -13.2, 1.08, 'pine']
    ].forEach((t) => {
      const tr = makeTree(t[0], t[1], t[2], t[3]);
      root.add(tr);
      animatedTrees.push(tr);
    });

    // Extra storybook garden landmarks: animated Windmill, Wishing Well, Stones, Bench, Bushes & Toadstools!
    const windmill = makeWindmill(-11.4, -14.0, 1.18);
    root.add(windmill);
    root.add(makeWishingWell(10.8, -11.4, 1.05));
    root.add(makeGardenBench(6.8, -6.2, -0.42));

    // Rounded river stone & boulder clusters framing meadow & fence
    [
      [-7.6, -4.0, 0.95], [6.4, -2.4, 0.85], [-8.8, -7.8, 1.25],
      [9.2, -7.6, 1.15], [-4.2, -8.8, 0.9], [4.6, -9.2, 1.0]
    ].forEach((s) => root.add(makeStoneCluster(s[0], s[1], s[2])));

    // Soft rounded garden bushes & fairy toadstools near tree bases
    [
      [-7.8, -7.4, 1.0], [7.8, -7.2, 0.95], [-10.4, -3.2, 1.1],
      [10.6, -3.0, 1.05], [-3.8, -10.6, 0.9], [3.9, -10.4, 0.9]
    ].forEach((b) => root.add(makeBush(b[0], b[1], b[2])));

    [
      [-8.1, -4.7, 1.1], [8.2, -4.6, 1.0], [-5.2, -9.2, 0.95],
      [5.4, -9.0, 1.05], [-6.1, -2.9, 0.9], [6.1, -1.8, 0.9]
    ].forEach((m) => root.add(makeToadstool(m[0], m[1], m[2])));

    // Starter flower patches
    // Vivid jewel-bright garden flowers
    const flowerColors = [0xff296c, 0xffcc00, 0x1492ff, 0xff6600, 0xa238ff, 0x00cca8];
    [[-6.8, 1.8], [6.8, 1.5], [-7.5, -3.2], [7.6, -3.0], [-4.8, -6.4], [4.9, -6.2]].forEach((p, i) => {
      root.add(makeFlowerPatch(p[0], p[1], flowerColors[i % flowerColors.length]));
    });

    // Lush foreground flowering plants framing the cover page sides (keeping center walkway & Tier 1 clear!)
    const animatedFlowers = [];
    const frontPlantSpecs = [
      [-5.6, 4.6, 0xff296c, 1.12],
      [-3.8, 5.2, 0xffcc00, 0.98],
      [-2.3, 5.5, 0x1492ff, 0.86],
      [2.3,  5.5, 0xff6600, 0.86],
      [3.8,  5.2, 0xa238ff, 0.98],
      [5.6,  4.6, 0xff296c, 1.12],
      [-6.8, 3.3, 0xffcc00, 1.04],
      [6.8,  3.3, 0x00cca8, 1.04],
      [-6.6, 1.9, 0xa238ff, 0.9],
      [6.6,  1.9, 0xff4238, 0.9]
    ];
    frontPlantSpecs.forEach(([fx, fz, col, sc]) => {
      const fp = makeFlowerPlant(fx, fz, col, sc);
      root.add(fp);
      animatedFlowers.push(fp);
    });

    // Animated Clouds
    const clouds = [];
    for (let i = 0; i < 6; i++) {
      const cl = makeCloud(0.95 + Math.random() * 0.7);
      cl.position.set(-28 + i * 11, 10 + Math.random() * 4.5, -18 - Math.random() * 14);
      cl.userData.speed = 0.4 + Math.random() * 0.45;
      root.add(cl);
      clouds.push(cl);
    }

    // Butterflies (starter 3 + extra unlocked)
    const butterflies = [];
    const bfColors = [0xff2e7a, 0xffcc00, 0x00a6ff, 0xa242ff, 0xff6a00, 0x1fd94e];
    for (let i = 0; i < 3; i++) {
      const bf = makeButterfly(bfColors[i]);
      root.add(bf.group);
      butterflies.push(bf);
    }

    // Birds circling peacefully high in the sky
    const birdColors = [0xe84d7e, 0x249cf2, 0xffbd24];
    const birds = [];
    for (let i = 0; i < 3; i++) {
      const b = makeBird(birdColors[i % birdColors.length]);
      root.add(b.group);
      birds.push(b);
    }

    // --- PROGRESSIVE UPGRADE GROUPS ---
    const upgrades = {};

    // Upgrade 1 (3+ stars): Extra Tulip & Daisy Beds
    const upFlowers = new THREE.Group();
    [[-8.2, 0.2], [8.2, 0.3], [-6.2, 3.8], [6.2, 3.6], [-2.5, -7.8], [2.4, -7.8], [-8.8, -5.0], [8.8, -5.0]].forEach((p, i) => {
      upFlowers.add(makeFlowerPatch(p[0], p[1], flowerColors[(i + 2) % flowerColors.length]));
    });
    upFlowers.visible = false;
    root.add(upFlowers);
    upgrades.flowers = upFlowers;

    // Upgrade 2 (6+ stars): Sparkling Lily Pond on right side
    const upPond = new THREE.Group();
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.1, 0.08, 28),
      new THREE.MeshStandardMaterial({ color: 0x169ce0, roughness: 0.12, metalness: 0.22, emissive: 0x0b5e91, emissiveIntensity: 0.18 })
    );
    water.position.set(8.4, 0.04, -1.8);
    upPond.add(water);
    const shore = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.22, 8, 28), new THREE.MeshStandardMaterial({ color: 0xdcb46e, roughness: 0.85 }));
    shore.rotation.x = Math.PI / 2;
    shore.position.set(8.4, 0.08, -1.8);
    upPond.add(shore);
    [[7.8, -1.4], [8.9, -2.2]].forEach((lp) => {
      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16, 0.25, Math.PI * 1.85), new THREE.MeshStandardMaterial({ color: 0x269e3e, side: THREE.DoubleSide }));
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(lp[0], 0.1, lp[1]);
      upPond.add(pad);
    });
    const lotus = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xeb4c86, emissive: 0xc22b62, emissiveIntensity: 0.16 }));
    lotus.scale.set(1.2, 0.6, 1.2);
    lotus.position.set(7.8, 0.16, -1.4);
    upPond.add(lotus);
    upPond.visible = false;
    root.add(upPond);
    upgrades.pond = upPond;

    // Upgrade 3 (10+ stars): Glowing Garden Lantern Posts
    const upLanterns = new THREE.Group();
    [[-5.2, -3.5], [5.2, -3.5], [-6.8, -6.5], [6.8, -6.5]].forEach((p) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x7a4e32, roughness: 0.72 }));
      post.position.set(p[0], 1.2, p[1]);
      post.castShadow = true;
      upLanterns.add(post);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffdf59, emissive: 0xff9f0a, emissiveIntensity: 0.85, roughness: 0.2 }));
      bulb.position.set(p[0], 2.52, p[1]);
      upLanterns.add(bulb);
    });
    upLanterns.visible = false;
    root.add(upLanterns);
    upgrades.lanterns = upLanterns;

    // Upgrade 4 (15+ stars): Extra Butterflies
    const extraButterflies = [];
    for (let i = 3; i < 6; i++) {
      const bf = makeButterfly(bfColors[i]);
      bf.group.visible = false;
      root.add(bf.group);
      extraButterflies.push(bf);
      butterflies.push(bf);
    }

    // Upgrade 5 (21+ stars): Giant Rainbow Arch!
    const upRainbow = new THREE.Group();
    const rbColors = [0xff2e59, 0xff7e00, 0xffd000, 0x1fd64c, 0x0094ff, 0x8d3dff];
    rbColors.forEach((col, i) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(13.5 - i * 0.42, 0.24, 10, 48, Math.PI),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88, fog: false })
      );
      arc.position.set(0, 0.5, -16);
      upRainbow.add(arc);
    });
    upRainbow.visible = false;
    root.add(upRainbow);
    upgrades.rainbow = upRainbow;

    // Upgrade 6 (27+ stars): Floating Fireflies
    const ffGeo = new THREE.BufferGeometry();
    const ffCount = 28;
    const ffPos = new Float32Array(ffCount * 3);
    for (let i = 0; i < ffCount; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 18;
      ffPos[i * 3 + 1] = 1.0 + Math.random() * 4.5;
      ffPos[i * 3 + 2] = -7 + Math.random() * 10;
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const fireflies = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: 0xffda47, size: 0.28, transparent: true, opacity: 0.92 }));
    fireflies.visible = false;
    root.add(fireflies);
    upgrades.fireflies = fireflies;

    // Upgrade 7 (33+ stars): Cherry Blossom Trees
    const upBlossoms = new THREE.Group();
    [[-8.2, -8.6, 1.05], [8.2, -8.4, 1.08], [0.2, -12.6, 1.15]].forEach((t) => {
      const bt = makeTree(t[0], t[1], t[2], 'blossom');
      upBlossoms.add(bt);
      animatedTrees.push(bt);
    });
    upBlossoms.visible = false;
    root.add(upBlossoms);
    upgrades.blossom = upBlossoms;

    // Upgrade 8 (39+ stars): Golden Archway behind Bunny
    const upGazebo = new THREE.Group();
    const goldM = new THREE.MeshStandardMaterial({ color: 0xf2be24, roughness: 0.25, metalness: 0.55, emissive: 0xc98800, emissiveIntensity: 0.16 });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 10, 32, Math.PI), goldM);
    arch.position.set(0, 1.2, -7.2);
    upGazebo.add(arch);
    [-3.4, 3.4].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.8, 10), new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.6 }));
      col.position.set(px, 1.4, -7.2);
      upGazebo.add(col);
    });
    const topStar = new THREE.Mesh(GG.Models.makeStarGeometry(0.55, 0.25, 0.16), goldM);
    topStar.position.set(0, 4.9, -7.2);
    upGazebo.add(topStar);
    upGazebo.visible = false;
    root.add(upGazebo);
    upgrades.gazebo = upGazebo;

    function applyUpgrades(totalStars) {
      upgrades.flowers.visible = totalStars >= 3;
      upgrades.pond.visible = totalStars >= 6;
      upgrades.lanterns.visible = totalStars >= 10;
      extraButterflies.forEach((bf) => { bf.group.visible = totalStars >= 15; });
      upgrades.rainbow.visible = totalStars >= 21;
      upgrades.fireflies.visible = totalStars >= 27;
      upgrades.blossom.visible = totalStars >= 33;
      upgrades.gazebo.visible = totalStars >= 39;
    }

    let time = 0;
    function update(dt) {
      time += dt;
      // Clouds drift lazily across the bright sky
      clouds.forEach((cl) => {
        cl.position.x += cl.userData.speed * dt;
        if (cl.position.x > 34) cl.position.x = -34;
      });
      // Butterflies flutter along figure-8 garden arcs
      butterflies.forEach((bf) => {
        if (!bf.group.visible) return;
        const a = time * bf.speed + bf.phase;
        const nx = bf.centerX + Math.sin(a) * bf.radius;
        const nz = bf.centerZ + Math.sin(a * 2) * (bf.radius * 0.42);
        const ny = bf.baseY + Math.sin(time * 2.8 + bf.phase) * 0.35;
        bf.group.lookAt(nx, ny, nz);
        bf.group.position.set(nx, ny, nz);
        const flap = Math.sin(time * 18 + bf.phase) * 0.85;
        bf.lPivot.rotation.z = flap;
        bf.rPivot.rotation.z = -flap;
      });
      // Birds soar in wide peaceful circles
      birds.forEach((b) => {
        const a = time * b.speed + b.phase;
        const nx = Math.cos(a) * b.radius;
        const nz = Math.sin(a) * b.radius - 6;
        const ny = b.baseY + Math.sin(time * 1.4 + b.phase) * 0.4;
        b.group.lookAt(nx - Math.sin(a), ny, nz + Math.cos(a));
        b.group.position.set(nx, ny, nz);
        const flap = Math.sin(time * 7 + b.phase) * 0.55;
        b.lPivot.rotation.z = flap;
        b.rPivot.rotation.z = -flap;
      });
      // Spin storybook windmill sails gently in the breeze
      if (windmill && windmill.userData.sailHub) {
        windmill.userData.sailHub.rotation.z -= dt * 0.45;
      }
      // Gentle natural breeze swaying tree canopies & front flower plants
      animatedTrees.forEach((tr) => {
        if (tr.userData.canopy) {
          tr.userData.canopy.rotation.z = Math.sin(time * 0.9 + tr.userData.swayPhase) * 0.028;
        }
      });
      animatedFlowers.forEach((fp) => {
        fp.rotation.z = Math.sin(time * 1.45 + fp.userData.swayPhase) * 0.045;
      });
      // Fireflies gently bob
      if (upgrades.fireflies.visible) {
        upgrades.fireflies.position.y = Math.sin(time * 1.6) * 0.25;
      }
      if (upgrades.gazebo.visible) {
        topStar.rotation.y = time * 1.1;
      }
    }

    return {
      root,
      applyUpgrades,
      update
    };
  }

  GG.buildGarden = buildGarden;
})(window.GardenGame = window.GardenGame || {});
