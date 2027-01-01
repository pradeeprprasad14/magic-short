/* Magic Sorting Garden - Animated 3D Intellia 360 Mascot (Rebuilt from Reference Image) */
(function (GG) {
  function drawStylized360(ctx, cx, cy, height, withOutline) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.round(height);
    ctx.font = `900 ${fontSize}px Fredoka, Nunito, "Trebuchet MS", sans-serif`;

    if (withOutline) {
      ctx.lineWidth = Math.max(4, fontSize * 0.12);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.strokeText('360', 0, 0);
    }

    // "3" in vibrant orange curling into blue "6" and "0" matching reference logo
    const step = fontSize * 0.56;
    const g3 = ctx.createLinearGradient(-step - fontSize * 0.25, -fontSize * 0.35, -step + fontSize * 0.25, fontSize * 0.35);
    g3.addColorStop(0.0, '#1478d6');
    g3.addColorStop(0.45, '#f26a00');
    g3.addColorStop(1.0, '#ff8514');
    ctx.fillStyle = g3;
    ctx.fillText('3', -step, 0);

    const g6 = ctx.createLinearGradient(-fontSize * 0.2, -fontSize * 0.35, fontSize * 0.22, fontSize * 0.35);
    g6.addColorStop(0.0, '#ff7d14');
    g6.addColorStop(0.5, '#1273d6');
    g6.addColorStop(1.0, '#0a63bf');
    ctx.fillStyle = g6;
    ctx.fillText('6', 0, 0);

    ctx.fillStyle = '#0e6fd4';
    ctx.fillText('0', step, 0);
    ctx.restore();
  }

  function makeCapFrontTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Transparent canvas so text hugs curved white cap cleanly with zero seam or strip
    ctx.clearRect(0, 0, 512, 512);

    // Subtle center panel stitching line like a real baseball cap
    ctx.strokeStyle = 'rgba(180, 196, 218, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(256, 40);
    ctx.lineTo(256, 470);
    ctx.stroke();

    // Bold dark navy lowercase "intellia"
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#071b3d';
    ctx.font = '800 94px Fredoka, Nunito, "Segoe UI", sans-serif';
    ctx.fillText('intellia', 256, 218);

    // Signature blue/orange "360" right beneath wordmark
    drawStylized360(ctx, 256, 318, 102, false);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeMedallionTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Warm radiant golden-white starburst center matching reference image
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 126);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.46, '#fff7de');
    grad.addColorStop(0.74, '#ffd973');
    grad.addColorStop(0.92, '#f5a818');
    grad.addColorStop(1.0, '#d17800');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 126, 0, Math.PI * 2);
    ctx.fill();

    // Bright starburst flare rays behind the 360 emblem
    ctx.save();
    ctx.translate(128, 128);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const len = i % 2 === 0 ? 114 : 78;
      const rg = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
      rg.addColorStop(0.0, 'rgba(255,255,255,0.85)');
      rg.addColorStop(0.55, 'rgba(255,224,110,0.45)');
      rg.addColorStop(1.0, 'rgba(255,180,20,0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = i % 2 === 0 ? 9 : 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    // Twinkle dots around rim
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    [[48, -56, 5], [-62, -40, 4], [70, 44, 5], [-54, 62, 4], [0, -82, 3.5]].forEach(([sx, sy, sr]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    drawStylized360(ctx, 128, 131, 90, true);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeFaceBlushTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f4f6fa';
    ctx.fillRect(0, 0, 512, 512);

    // Soft airbrushed rosy cheeks at exact front +Z UV coords (u = 0.25 -> x = 128 on SphereGeometry)
    function addCheek(cx, cy) {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      g.addColorStop(0.0, 'rgba(255, 138, 152, 0.62)');
      g.addColorStop(0.55, 'rgba(255, 162, 174, 0.28)');
      g.addColorStop(1.0, 'rgba(244, 246, 250, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    addCheek(94, 294);
    addCheek(162, 294);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeEarGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Deep midnight navy ear dish with soft golden halo glow around the inner ring
    ctx.fillStyle = '#04122d';
    ctx.fillRect(0, 0, 256, 256);
    const rg = ctx.createRadialGradient(128, 128, 56, 128, 128, 118);
    rg.addColorStop(0.0, 'rgba(4, 18, 45, 1)');
    rg.addColorStop(0.45, 'rgba(18, 42, 82, 0.9)');
    rg.addColorStop(0.68, 'rgba(255, 185, 24, 0.85)');
    rg.addColorStop(0.76, 'rgba(255, 232, 110, 1)');
    rg.addColorStop(0.84, 'rgba(255, 165, 10, 0.72)');
    rg.addColorStop(1.0, 'rgba(7, 30, 70, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSparkleGeo(size) {
    const s = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? size : size * 0.34;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: size * 0.24,
      bevelEnabled: true,
      bevelSize: size * 0.09,
      bevelThickness: size * 0.09,
      bevelSegments: 2
    });
    g.center();
    return g;
  }

  function makeSneaker(side, materials) {
    const shoe = new THREE.Group();
    const { whiteMat, orangeMat, navyMat } = materials;

    // Thick sculpted white rubber platform sole
    const soleShape = new THREE.Shape();
    soleShape.absellipse(0, 0, 0.175, 0.275, 0, Math.PI * 2, false, 0);
    const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.014,
      bevelSegments: 2
    });
    soleGeo.rotateX(Math.PI / 2);
    const sole = new THREE.Mesh(soleGeo, whiteMat);
    sole.position.set(0, 0.055, 0.06);
    sole.castShadow = true;
    sole.receiveShadow = true;
    shoe.add(sole);

    // Rounded white front rubber toe cap
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12), whiteMat);
    toe.scale.set(1.06, 0.62, 0.96);
    toe.position.set(0, 0.105, 0.21);
    toe.castShadow = true;
    shoe.add(toe);

    // Vibrant orange athletic upper body
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), orangeMat);
    upper.scale.set(1.02, 0.85, 1.48);
    upper.position.set(0, 0.155, 0.045);
    upper.castShadow = true;
    shoe.add(upper);

    // Deep navy tongue rising slightly above laces
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), navyMat);
    tongue.scale.set(0.95, 1.05, 0.68);
    tongue.position.set(0, 0.265, 0.09);
    tongue.rotation.x = -0.35;
    shoe.add(tongue);

    // Orange padded ankle collar rim
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.036, 10, 20), orangeMat);
    collar.rotation.x = Math.PI / 2 + 0.14;
    collar.position.set(0, 0.255, -0.025);
    shoe.add(collar);

    // Three slanted navy sporty racing stripes on outer side of sneaker
    const stripeX = side > 0 ? 0.158 : -0.158;
    [-0.06, 0.015, 0.09].forEach((sz, idx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.115, 0.036), navyMat);
      stripe.position.set(stripeX, 0.152 + idx * 0.008, sz);
      stripe.rotation.x = 0.42;
      shoe.add(stripe);
      // Mirror subtle navy accent strip on inner side too
      const innerStripe = stripe.clone();
      innerStripe.position.x = -stripeX;
      shoe.add(innerStripe);
    });

    // Dark navy heel patch
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.045), navyMat);
    heel.position.set(0, 0.145, -0.165);
    shoe.add(heel);

    // Crisp white crisscrossed laces on top of vamp
    [[0.16, 0.215, 0.26], [0.115, 0.238, -0.26], [0.075, 0.256, 0.22], [0.045, 0.27, -0.22]].forEach(([lz, ly, ry]) => {
      const lace = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.13, 4, 8), whiteMat);
      lace.position.set(0, ly, lz);
      lace.rotation.z = Math.PI / 2;
      lace.rotation.y = ry;
      shoe.add(lace);
    });

    return shoe;
  }

  // --- Smooth-Min Implicit SDF Helpers (sculpts true organic Pixar clay glove as ONE seamless mesh!) ---
  function smin(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0.0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  }

  function sdCapsule(px, py, pz, ax, ay, az, bx, by, bz, r) {
    const pax = px - ax, pay = py - ay, paz = pz - az;
    const bax = bx - ax, bay = by - ay, baz = bz - az;
    const denom = bax * bax + bay * bay + baz * baz;
    const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / denom));
    const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
  }

  function sdEllipsoid(px, py, pz, cx, cy, cz, rx, ry, rz) {
    const dx = (px - cx) / rx, dy = (py - cy) / ry, dz = (pz - cz) / rz;
    const k0 = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const k1 = Math.sqrt(ex * ex + ey * ey + ez * ez);
    return k1 > 1e-6 ? (k0 * (k0 - 1.0)) / k1 : -Math.min(rx, ry, rz);
  }

  // Naive Surface Nets mesher + volume-preserving Taubin smoothing for silky organic smoothness
  function meshSmoothSDF(sdfFn, minB, maxB, nx, ny, nz) {
    const dx = (maxB[0] - minB[0]) / (nx - 1);
    const dy = (maxB[1] - minB[1]) / (ny - 1);
    const dz = (maxB[2] - minB[2]) / (nz - 1);

    const vals = new Float32Array(nx * ny * nz);
    const idx = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k < nz; k++) {
      const z = minB[2] + k * dz;
      for (let j = 0; j < ny; j++) {
        const y = minB[1] + j * dy;
        for (let i = 0; i < nx; i++) {
          const x = minB[0] + i * dx;
          vals[idx(i, j, k)] = sdfFn(x, y, z);
        }
      }
    }

    const cellVert = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
    const cIdx = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
    const positions = [];

    const edgeCorners = [
      [0,1],[2,3],[4,5],[6,7],
      [0,2],[1,3],[4,6],[5,7],
      [0,4],[1,5],[2,6],[3,7]
    ];
    const cornerOff = [
      [0,0,0],[1,0,0],[0,1,0],[1,1,0],
      [0,0,1],[1,0,1],[0,1,1],[1,1,1]
    ];

    for (let k = 0; k < nz - 1; k++) {
      for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
          let mask = 0;
          const cv = new Array(8);
          for (let c = 0; c < 8; c++) {
            const v = vals[idx(i + cornerOff[c][0], j + cornerOff[c][1], k + cornerOff[c][2])];
            cv[c] = v;
            if (v < 0) mask |= (1 << c);
          }
          if (mask === 0 || mask === 255) continue;

          let sx = 0, sy = 0, sz = 0, cnt = 0;
          for (let e = 0; e < 12; e++) {
            const a = edgeCorners[e][0], b = edgeCorners[e][1];
            const va = cv[a], vb = cv[b];
            if ((va < 0) === (vb < 0)) continue;
            const t = va / (va - vb);
            const oa = cornerOff[a], ob = cornerOff[b];
            sx += oa[0] + (ob[0] - oa[0]) * t;
            sy += oa[1] + (ob[1] - oa[1]) * t;
            sz += oa[2] + (ob[2] - oa[2]) * t;
            cnt++;
          }
          cellVert[cIdx(i, j, k)] = positions.length / 3;
          positions.push(
            minB[0] + (i + sx / cnt) * dx,
            minB[1] + (j + sy / cnt) * dy,
            minB[2] + (k + sz / cnt) * dz
          );
        }
      }
    }

    const indices = [];
    function emitQuad(a, b, c, d, flip) {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) {
        indices.push(a, c, b, a, d, c);
      } else {
        indices.push(a, b, c, a, c, d);
      }
    }

    // X-directed interior edges
    for (let k = 1; k < nz - 1; k++) {
      for (let j = 1; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
          const in0 = vals[idx(i, j, k)] < 0;
          const in1 = vals[idx(i + 1, j, k)] < 0;
          if (in0 === in1) continue;
          emitQuad(
            cellVert[cIdx(i, j - 1, k - 1)],
            cellVert[cIdx(i, j,     k - 1)],
            cellVert[cIdx(i, j,     k)],
            cellVert[cIdx(i, j - 1, k)],
            !in0
          );
        }
      }
    }
    // Y-directed interior edges
    for (let k = 1; k < nz - 1; k++) {
      for (let j = 0; j < ny - 1; j++) {
        for (let i = 1; i < nx - 1; i++) {
          const in0 = vals[idx(i, j, k)] < 0;
          const in1 = vals[idx(i, j + 1, k)] < 0;
          if (in0 === in1) continue;
          emitQuad(
            cellVert[cIdx(i - 1, j, k - 1)],
            cellVert[cIdx(i - 1, j, k)],
            cellVert[cIdx(i,     j, k)],
            cellVert[cIdx(i,     j, k - 1)],
            !in0
          );
        }
      }
    }
    // Z-directed interior edges
    for (let k = 0; k < nz - 1; k++) {
      for (let j = 1; j < ny - 1; j++) {
        for (let i = 1; i < nx - 1; i++) {
          const in0 = vals[idx(i, j, k)] < 0;
          const in1 = vals[idx(i, j, k + 1)] < 0;
          if (in0 === in1) continue;
          emitQuad(
            cellVert[cIdx(i - 1, j - 1, k)],
            cellVert[cIdx(i,     j - 1, k)],
            cellVert[cIdx(i,     j,     k)],
            cellVert[cIdx(i - 1, j,     k)],
            !in0
          );
        }
      }
    }

    // Build adjacency lists for volume-preserving Taubin smoothing
    const vCount = positions.length / 3;
    const adj = Array.from({ length: vCount }, () => []);
    for (let t = 0; t < indices.length; t += 3) {
      const a = indices[t], b = indices[t + 1], c = indices[t + 2];
      adj[a].push(b, c);
      adj[b].push(a, c);
      adj[c].push(a, b);
    }

    const tmp = new Float32Array(positions.length);
    function smoothStep(weight) {
      for (let v = 0; v < vCount; v++) {
        const nb = adj[v];
        if (!nb.length) {
          tmp[v * 3] = positions[v * 3];
          tmp[v * 3 + 1] = positions[v * 3 + 1];
          tmp[v * 3 + 2] = positions[v * 3 + 2];
          continue;
        }
        let ax = 0, ay = 0, az = 0;
        for (let n = 0; n < nb.length; n++) {
          const ni = nb[n] * 3;
          ax += positions[ni];
          ay += positions[ni + 1];
          az += positions[ni + 2];
        }
        const inv = 1 / nb.length;
        const vi = v * 3;
        tmp[vi]     = positions[vi]     + weight * (ax * inv - positions[vi]);
        tmp[vi + 1] = positions[vi + 1] + weight * (ay * inv - positions[vi + 1]);
        tmp[vi + 2] = positions[vi + 2] + weight * (az * inv - positions[vi + 2]);
      }
      for (let i = 0; i < positions.length; i++) positions[i] = tmp[i];
    }

    for (let pass = 0; pass < 3; pass++) {
      smoothStep(0.5);
      smoothStep(-0.24);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  let openHandGeoCache = null;
  let hipHandGeoCache = null;
  let bodyGeoCache = null;

  function getSmoothBodyGeo() {
    if (bodyGeoCache) return bodyGeoCache;
    // ONE single continuous organic Pixar-clay body from shoulders, arms, torso, hips, legs all the way to ankles!
    bodyGeoCache = meshSmoothSDF((x, y, z) => {
      // Soft compact bean/pear onesie torso
      let d = sdEllipsoid(x, y, z, 0.0, 0.90, 0.0, 0.43, 0.49, 0.38);
      // Rounded shoulders & upper chest blending smoothly into torso
      d = smin(d, sdCapsule(x, y, z, -0.27, 1.23, 0.03, 0.27, 1.23, 0.03, 0.195), 0.18);
      // Short smooth neck tucking cleanly under the head
      d = smin(d, sdCapsule(x, y, z, 0.0, 1.30, 0.02, 0.0, 1.50, 0.04, 0.23), 0.14);

      // Character's RIGHT arm (viewer's LEFT): shoulder -> extended smooth welcoming arm ending at (-0.79, 1.11, 0.19)
      d = smin(d, sdCapsule(x, y, z, -0.32, 1.21, 0.05, -0.79, 1.11, 0.19, 0.118), 0.16);

      // Character's LEFT arm (viewer's RIGHT): shoulder -> rounded elbow with clean waist gap -> hip (0.52, 0.80, 0.16)
      let leftArm = sdCapsule(x, y, z, 0.32, 1.21, 0.04, 0.69, 1.01, 0.08, 0.116);
      leftArm = smin(leftArm, sdCapsule(x, y, z, 0.69, 1.01, 0.08, 0.52, 0.80, 0.16, 0.112), 0.11);
      d = smin(d, leftArm, 0.16);

      // Hips -> both chunky legs flowing seamlessly all the way down to the ankles (y = 0.18)
      d = smin(d, sdCapsule(x, y, z, -0.20, 0.62, 0.01, -0.22, 0.18, 0.04, 0.146), 0.17);
      d = smin(d, sdCapsule(x, y, z,  0.20, 0.62, 0.01,  0.22, 0.18, 0.04, 0.146), 0.17);

      return d;
    }, [-1.08, -0.04, -0.58], [0.90, 1.72, 0.58], 46, 44, 30);
    return bodyGeoCache;
  }

  function makeGloveHand(openWave, whiteMat) {
    let geo;
    if (openWave) {
      if (!openHandGeoCache) {
        // Liquid-smooth single-piece welcoming Pixar cartoon glove (wrist + palm + thumb + 4 plump fingers)
        openHandGeoCache = meshSmoothSDF((x, y, z) => {
          let d = sdEllipsoid(x, y, z, 0.0, -0.02, 0.0, 0.148, 0.142, 0.088);       // plump palm
          d = smin(d, sdCapsule(x, y, z, 0.0, -0.17, 0.0, 0.0, -0.05, 0.0, 0.095), 0.055); // wrist into cuff
          d = smin(d, sdCapsule(x, y, z, 0.095, -0.04, 0.015, 0.215, 0.04, 0.03, 0.050), 0.052); // thumb
          d = smin(d, sdCapsule(x, y, z, 0.085, 0.06, 0.0, 0.142, 0.205, 0.008, 0.046), 0.046);  // index
          d = smin(d, sdCapsule(x, y, z, 0.025, 0.085, 0.0, 0.035, 0.245, 0.006, 0.048), 0.044); // middle
          d = smin(d, sdCapsule(x, y, z, -0.038, 0.075, 0.0, -0.068, 0.222, 0.004, 0.045), 0.044); // ring
          d = smin(d, sdCapsule(x, y, z, -0.095, 0.035, 0.0, -0.168, 0.135, 0.0, 0.041), 0.046); // pinky
          return d;
        }, [-0.28, -0.32, -0.16], [0.33, 0.34, 0.16], 34, 36, 20);
      }
      geo = openHandGeoCache;
    } else {
      if (!hipHandGeoCache) {
        // Liquid-smooth single-piece plump curled glove resting playfully on hip
        hipHandGeoCache = meshSmoothSDF((x, y, z) => {
          let d = sdEllipsoid(x, y, z, 0.0, 0.0, 0.0, 0.148, 0.142, 0.108);
          d = smin(d, sdCapsule(x, y, z, 0.0, 0.14, -0.01, 0.0, 0.05, 0.0, 0.094), 0.05);
          d = smin(d, sdCapsule(x, y, z, -0.09, 0.02, 0.04, -0.14, -0.03, 0.06, 0.052), 0.052);
          d = smin(d, sdCapsule(x, y, z, -0.07, -0.07, 0.03, 0.07, -0.07, 0.02, 0.058), 0.055);
          return d;
        }, [-0.24, -0.24, -0.18], [0.24, 0.26, 0.18], 26, 26, 20);
      }
      geo = hipHandGeoCache;
    }

    const mesh = new THREE.Mesh(geo, whiteMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Exported as createBunny for full drop-in compatibility with existing game engine
  function createBunny() {
    const root = new THREE.Group();

    // Rich velvety materials matching the uploaded Intellia 360 mascot
    const navyMat   = new THREE.MeshStandardMaterial({ color: 0x071e46, roughness: 0.52, metalness: 0.06 });
    const navyDark  = new THREE.MeshStandardMaterial({ color: 0x04122d, roughness: 0.6, metalness: 0.08 });
    const strapMat  = new THREE.MeshStandardMaterial({ color: 0x3b4454, roughness: 0.62, metalness: 0.12 });
    const whiteMat  = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.44, metalness: 0.02 });
    const faceMat   = new THREE.MeshStandardMaterial({ map: makeFaceBlushTexture(), roughness: 0.5, metalness: 0.01 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff820d, roughness: 0.36, metalness: 0.04 });
    const goldMat   = new THREE.MeshStandardMaterial({ color: 0xffbe14, roughness: 0.2, metalness: 0.58, emissive: 0xff9400, emissiveIntensity: 0.38 });
    const glowGold  = new THREE.MeshStandardMaterial({ color: 0xffde59, roughness: 0.16, metalness: 0.4, emissive: 0xffaa00, emissiveIntensity: 0.92 });
    const eyeMat    = new THREE.MeshStandardMaterial({ color: 0x05132b, roughness: 0.08, metalness: 0.2 });
    const irisMat   = new THREE.MeshStandardMaterial({ color: 0x1673cf, roughness: 0.14, metalness: 0.12 });
    const shineMat  = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const noseMat   = new THREE.MeshStandardMaterial({ color: 0x0b1526, roughness: 0.18, metalness: 0.16 });
    const mouthMat  = new THREE.MeshStandardMaterial({ color: 0x4f121e, roughness: 0.55 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.48 });

    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // ONE silky-smooth sculpted navy onesie body from shoulders, arms, torso, hips to ankles!
    const smoothBody = new THREE.Mesh(getSmoothBodyGeo(), navyMat);
    smoothBody.castShadow = true;
    smoothBody.receiveShadow = true;
    bodyGroup.add(smoothBody);

    // Two thick dark charcoal-slate neck straps looping smoothly into the gold medallion bezel
    [-1, 1].forEach((side) => {
      const strapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.23, 1.44, 0.12),
        new THREE.Vector3(side * 0.26, 1.28, 0.30),
        new THREE.Vector3(side * 0.18, 1.13, 0.42)
      ]);
      const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 14, 0.042, 10, false), strapMat);
      strap.castShadow = true;
      bodyGroup.add(strap);
    });

    // Iconic giant glowing golden "360" chest medallion!
    const medalGroup = new THREE.Group();
    medalGroup.position.set(0, 0.90, 0.425);
    medalGroup.rotation.x = -0.05;
    const medalOuter = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.055, 16, 36), goldMat);
    medalOuter.castShadow = true;
    medalGroup.add(medalOuter);
    const medalInnerTrim = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.018, 8, 30), glowGold);
    medalInnerTrim.position.z = 0.025;
    medalGroup.add(medalInnerTrim);
    const medalBack = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.06, 30), goldMat);
    medalBack.rotation.x = Math.PI / 2;
    medalGroup.add(medalBack);
    const medalFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.258, 32),
      new THREE.MeshBasicMaterial({ map: makeMedallionTexture() })
    );
    medalFace.position.z = 0.036;
    medalGroup.add(medalFace);
    bodyGroup.add(medalGroup);

    // Chunky sporty orange/navy/white sneakers seated smoothly around the ankles!
    [
      { x: -0.22, rotY: 0.24, side: -1 },
      { x:  0.22, rotY: -0.20, side:  1 }
    ].forEach(({ x, rotY, side }) => {
      const sneaker = makeSneaker(side, { whiteMat, orangeMat, navyMat });
      sneaker.position.set(x, 0.0, 0.05);
      sneaker.rotation.y = rotY;
      bodyGroup.add(sneaker);
    });

    // Character's RIGHT wrist cuff + smooth SDF open welcoming wave glove!
    const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.038, 12, 24), orangeMat);
    rCuff.position.set(-0.79, 1.11, 0.19);
    rCuff.rotation.set(0.18, Math.PI / 2 - 0.28, 0.22);
    rCuff.castShadow = true;
    bodyGroup.add(rCuff);

    const rightHandPivot = new THREE.Group();
    rightHandPivot.position.set(-0.84, 1.11, 0.20);
    const rHand = makeGloveHand(true, whiteMat);
    rHand.position.set(-0.10, 0.06, 0.02);
    rHand.rotation.set(0.08, 0.18, 0.65);
    rightHandPivot.add(rHand);
    bodyGroup.add(rightHandPivot);

    // Character's LEFT wrist cuff + smooth SDF curled hip-resting glove!
    const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.036, 12, 22), orangeMat);
    lCuff.position.set(0.52, 0.80, 0.16);
    lCuff.rotation.set(0.45, Math.PI / 2, -0.48);
    lCuff.castShadow = true;
    bodyGroup.add(lCuff);

    const leftHandPivot = new THREE.Group();
    leftHandPivot.position.set(0.46, 0.77, 0.18);
    const lHand = makeGloveHand(false, whiteMat);
    lHand.rotation.set(0.2, -0.28, 0.45);
    leftHandPivot.add(lHand);
    bodyGroup.add(leftHandPivot);

    // === BIG ADORABLE CHIBI HEAD (matches reference proportions ~1.45x torso width!) ===
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.94, 0.05);
    bodyGroup.add(headGroup);

    // Rounded plush deep-navy hood framing the entire head
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.72, 32, 24), navyMat);
    hood.scale.set(1.06, 0.96, 0.95);
    hood.position.set(0, 0.02, -0.02);
    hood.castShadow = true;
    hood.receiveShadow = true;
    headGroup.add(hood);

    // Soft sculpted snow-white face oval with baked peachy-pink blush!
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.615, 32, 24), faceMat);
    face.scale.set(1.04, 0.88, 0.58);
    face.position.set(0, -0.10, 0.365);
    face.receiveShadow = true;
    headGroup.add(face);

    // Signature tiny soft navy widow's-peak forehead dip right under the visor!
    const peak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 16), navyMat);
    peak.scale.set(1.25, 1.0, 0.55);
    peak.rotation.x = Math.PI - 0.16;
    peak.position.set(0, 0.275, 0.625);
    headGroup.add(peak);

    // Giant iconic glowing bear ears with luminous golden inner halo rings!
    const earGlowTex = makeEarGlowTexture();
    function makeBearEar(side) {
      const ep = new THREE.Group();
      ep.position.set(side * 0.64, 0.49, -0.04);
      const outer = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), navyMat);
      outer.scale.set(1.02, 1.02, 0.56);
      outer.castShadow = true;
      ep.add(outer);

      // Seated strictly in front of outer sphere front surface (z = 0.32 * 0.56 = 0.179)
      const innerDish = new THREE.Mesh(
        new THREE.CircleGeometry(0.255, 28),
        new THREE.MeshBasicMaterial({ map: earGlowTex })
      );
      innerDish.position.z = 0.184;
      ep.add(innerDish);

      // Raised luminous golden halo ring
      const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.036, 12, 32), glowGold);
      goldRing.position.z = 0.194;
      ep.add(goldRing);

      headGroup.add(ep);
      return ep;
    }
    const leftEar = makeBearEar(-1);
    const rightEar = makeBearEar(1);

    // White baseball cap front crown panels (clean curve matching reference, tiny orange button on top!)
    const capFrontPhi = Math.PI * 0.56;
    const capWhitePanel = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 30, 20, Math.PI * 0.5 - capFrontPhi / 2, capFrontPhi, 0, Math.PI * 0.41),
      whiteMat
    );
    capWhitePanel.scale.set(1.06, 0.99, 1.0);
    capWhitePanel.position.set(0, 0.045, 0.0);
    capWhitePanel.castShadow = true;
    headGroup.add(capWhitePanel);

    // Crisp transparent "intellia 360" cap logo hugging the white front crown seamlessly
    const logoPhi = Math.PI * 0.44;
    const capLogo = new THREE.Mesh(
      new THREE.SphereGeometry(0.778, 28, 18, Math.PI * 0.5 - logoPhi / 2, logoPhi, Math.PI * 0.10, Math.PI * 0.25),
      new THREE.MeshBasicMaterial({
        map: makeCapFrontTexture(),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      })
    );
    capLogo.scale.set(1.06, 0.99, 1.0);
    capLogo.position.set(0, 0.045, 0.0);
    headGroup.add(capLogo);

    // Cute tiny orange button right at the top crown of the cap!
    const topBtn = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), orangeMat);
    topBtn.scale.set(1.15, 0.62, 1.15);
    topBtn.position.set(0, 0.805, 0.0);
    headGroup.add(topBtn);

    // Smooth curved navy baseball visor bill hugging the forehead cleanly above the eyebrows!
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(0.84, 28, 10, Math.PI * 0.5 - 0.74, 1.48, Math.PI * 0.34, 0.14),
      navyMat
    );
    visor.scale.set(1.04, 0.88, 1.02);
    visor.position.set(0, 0.055, 0.08);
    visor.rotation.x = 0.06;
    headGroup.add(visor);

    // Thick rounded protruding front lip of visor bill for authentic 3D baseball cap curve
    const lipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.31, 0.55),
      new THREE.Vector3(-0.30, 0.38, 0.77),
      new THREE.Vector3(0.0, 0.405, 0.86),
      new THREE.Vector3(0.30, 0.38, 0.77),
      new THREE.Vector3(0.56, 0.31, 0.55)
    ]);
    const visorLip = new THREE.Mesh(new THREE.TubeGeometry(lipCurve, 22, 0.042, 10, false), navyMat);
    visorLip.castShadow = true;
    headGroup.add(visorLip);

    // Curved visor underside filling cleanly back to forehead
    const billShape = new THREE.Shape();
    billShape.moveTo(-0.54, 0);
    billShape.quadraticCurveTo(-0.46, 0.32, 0, 0.36);
    billShape.quadraticCurveTo(0.46, 0.32, 0.54, 0);
    billShape.quadraticCurveTo(0, -0.09, -0.54, 0);
    const billFill = new THREE.Mesh(
      new THREE.ExtrudeGeometry(billShape, { depth: 0.045, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }),
      navyDark
    );
    billFill.rotation.x = Math.PI / 2 - 0.12;
    billFill.position.set(0, 0.33, 0.51);
    billFill.castShadow = true;
    headGroup.add(billFill);

    // HUGE sparkling expressive eyes matching reference image!
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.205, -0.03, 0.722);
    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.205, -0.03, 0.722);

    [leftEyeGroup, rightEyeGroup].forEach((eg) => {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.168, 18, 14), whiteMat);
      sclera.scale.set(0.92, 1.08, 0.42);
      eg.add(sclera);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), eyeMat);
      pupil.scale.set(0.94, 1.06, 0.52);
      pupil.position.set(0, -0.008, 0.034);
      eg.add(pupil);

      // Rich sky-ocean blue lower crescent iris
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.102, 14, 10), irisMat);
      iris.scale.set(0.9, 0.56, 0.38);
      iris.position.set(0, -0.056, 0.06);
      eg.add(iris);

      // Large crisp upper catchlight + tiny lower sparkle dot
      const shineBig = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), shineMat);
      shineBig.scale.set(0.88, 1.05, 0.5);
      shineBig.position.set(-0.042, 0.052, 0.102);
      eg.add(shineBig);

      const shineSmall = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), shineMat);
      shineSmall.position.set(0.044, -0.046, 0.104);
      eg.add(shineSmall);

      headGroup.add(eg);
    });

    // Cute thick short curved navy eyebrows tilted happily!
    [-0.22, 0.22].forEach((bx) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.095, 6, 10), navyMat);
      brow.position.set(bx, 0.185, 0.675);
      brow.rotation.z = Math.PI / 2 + (bx > 0 ? -0.34 : 0.34);
      headGroup.add(brow);
    });

    // Smooth glossy button oval nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 10), noseMat);
    nose.scale.set(1.32, 0.82, 0.78);
    nose.position.set(0, -0.155, 0.758);
    headGroup.add(nose);
    const noseShine = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), shineMat);
    noseShine.scale.set(1.4, 0.7, 0.5);
    noseShine.position.set(-0.022, -0.132, 0.808);
    headGroup.add(noseShine);

    // Sweet small open happy D-smile + coral-pink tongue
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.098, 16, Math.PI, Math.PI), mouthMat);
    mouth.position.set(0, -0.255, 0.722);
    headGroup.add(mouth);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), tongueMat);
    tongue.scale.set(1.18, 0.56, 0.45);
    tongue.position.set(0, -0.305, 0.73);
    headGroup.add(tongue);

    // Iconic warm golden 4-point floating diamond sparkles around mascot
    const sparkles = [];
    const sparkGeo = makeSparkleGeo(0.145);
    [[-1.08, 1.48, 0.16], [1.04, 1.24, 0.18]].forEach((p) => {
      const sp = new THREE.Mesh(sparkGeo, goldMat);
      sp.position.set(p[0], p[1], p[2]);
      sp.userData.baseY = p[1];
      sp.userData.phase = Math.random() * Math.PI * 2;
      bodyGroup.add(sp);
      sparkles.push(sp);
    });

    // Unlockable Royal Golden Crown for Grand Master!
    const crown = new THREE.Group();
    crown.position.set(0, 0.82, 0.0);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.15, 16), goldMat);
    crown.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), goldMat);
      spike.position.set(Math.cos(a) * 0.2, 0.16, Math.sin(a) * 0.2);
      crown.add(spike);
    }
    crown.visible = false;
    headGroup.add(crown);

    // Animation state (starts in iconic reference welcoming pose!)
    let mood = 'wave';
    let moodTimer = 0;
    let blinkTimer = 2.8;
    let time = 0;

    function setMood(nextMood, duration) {
      mood = nextMood;
      moodTimer = duration || 2.0;
    }

    function setCrown(visible) {
      crown.visible = !!visible;
    }

    function update(dt) {
      time += dt;
      if (mood !== 'idle' && mood !== 'wave' && mood !== 'celebrate') {
        moodTimer -= dt;
        if (moodTimer <= 0) mood = 'idle';
      }

      blinkTimer -= dt;
      let eyeScaleY = 1;
      if (blinkTimer < 0.14) {
        eyeScaleY = 0.12;
        if (blinkTimer <= 0) blinkTimer = 2.5 + Math.random() * 2.5;
      }
      leftEyeGroup.scale.y = eyeScaleY;
      rightEyeGroup.scale.y = eyeScaleY;

      let hopY = Math.abs(Math.sin(time * 2.0)) * 0.045;
      let squash = 1.0 + Math.sin(time * 2.0) * 0.018;
      // Playful welcoming tilt matching the reference photo!
      let headTilt = 0.11 + Math.sin(time * 1.6) * 0.035;
      let headNod = Math.sin(time * 2.0) * 0.025;
      let rArmZ = Math.sin(time * 2.8) * 0.1;   // friendly presenting hand bounce
      let lArmZ = Math.sin(time * 2.0) * 0.025; // subtle hip-hand sway
      let earWag = Math.sin(time * 2.4) * 0.045;

      if (mood === 'wave') {
        hopY = Math.abs(Math.sin(time * 2.5)) * 0.055;
        rArmZ = 0.06 + Math.sin(time * 6.2) * 0.14;
        lArmZ = 0.0;
        headTilt = 0.12 + Math.sin(time * 2.1) * 0.035;
        earWag = Math.sin(time * 3.4) * 0.06;
      } else if (mood === 'cheer') {
        hopY = Math.abs(Math.sin(time * 8.5)) * 0.56;
        squash = 1.0 + Math.sin(time * 8.5) * 0.07;
        rArmZ = -0.78 - Math.sin(time * 11.0) * 0.2;
        lArmZ = 0.92 + Math.sin(time * 11.0) * 0.2;
        headTilt = Math.sin(time * 6.0) * 0.1;
        earWag = Math.sin(time * 10.0) * 0.12;
      } else if (mood === 'think') {
        headTilt = 0.24 + Math.sin(time * 3.0) * 0.04;
        headNod = -0.05;
        rArmZ = -0.35;
        earWag = -0.07;
      } else if (mood === 'celebrate') {
        hopY = Math.abs(Math.sin(time * 7.2)) * 0.68;
        squash = 1.0 + Math.sin(time * 7.2) * 0.085;
        rArmZ = -0.88 - Math.sin(time * 11.0) * 0.26;
        lArmZ = 1.05 + Math.sin(time * 11.0) * 0.26;
        headTilt = Math.sin(time * 5.0) * 0.13;
        earWag = Math.sin(time * 9.0) * 0.14;
      }

      bodyGroup.position.y = hopY;
      bodyGroup.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      headGroup.rotation.z = headTilt;
      headGroup.rotation.x = headNod;
      rightHandPivot.rotation.z = rArmZ * 0.85;
      leftHandPivot.rotation.z = lArmZ * 0.3;
      leftEar.rotation.z = -earWag;
      rightEar.rotation.z = earWag;

      sparkles.forEach((sp) => {
        sp.position.y = sp.userData.baseY + Math.sin(time * 2.8 + sp.userData.phase) * 0.1;
        const sc = 0.88 + Math.sin(time * 4.0 + sp.userData.phase) * 0.18;
        sp.scale.setScalar(sc);
        sp.rotation.y = time * 1.4;
      });
      if (crown.visible) {
        crown.rotation.y = time * 0.8;
      }
    }

    return {
      group: root,
      setMood,
      setCrown,
      update
    };
  }

  GG.createBunny = createBunny;
})(window.GardenGame = window.GardenGame || {});
