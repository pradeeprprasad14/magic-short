/* Magic Sorting Garden - Accurate, High-Detail Procedural Cartoon 3D Models & Baskets */
(function (GG) {
  const texCache = {};

  function mat(color, roughness, metalness, emissive, extra) {
    const opts = Object.assign({
      color: color,
      roughness: roughness !== undefined ? roughness : 0.5,
      metalness: metalness !== undefined ? metalness : 0.05
    }, extra || {});
    if (emissive) {
      opts.emissive = emissive;
      opts.emissiveIntensity = opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.22;
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  function texMat(texture, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      map: texture,
      roughness: roughness !== undefined ? roughness : 0.52,
      metalness: metalness !== undefined ? metalness : 0.04
    });
  }

  function canvasTex(key, w, h, drawFn, rx, ry, isLinearData) {
    if (texCache[key]) return texCache[key];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    drawFn(c, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = isLinearData ? THREE.LinearEncoding : THREE.sRGBEncoding;
    tex.anisotropy = 4;
    if (rx || ry) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx || 1, ry || 1);
    }
    texCache[key] = tex;
    return tex;
  }

  // Real pointed leaf with central midrib vein for fruits & veggies
  function makeRealLeaf(colorHex, length, width) {
    const l = length || 0.34, w = width || 0.14;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(w, l * 0.35, w * 0.72, l * 0.72);
    s.quadraticCurveTo(w * 0.25, l * 0.92, 0, l);
    s.quadraticCurveTo(-w * 0.25, l * 0.92, -w * 0.72, l * 0.72);
    s.quadraticCurveTo(-w, l * 0.35, 0, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004 });
    const leafGroup = new THREE.Group();
    add(leafGroup, geo, mat(colorHex || 0x2f9e44, 0.42, 0.02), 0, 0, 0);
    // Midrib vein
    const vein = add(leafGroup, new THREE.CylinderGeometry(0.005, 0.01, l * 0.9, 6), mat(0x52b85f, 0.5, 0), 0, l * 0.46, 0.014);
    vein.castShadow = false;
    return leafGroup;
  }

  function add(parent, geo, material, x, y, z, rx, ry, rz) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function lathe(pts, segs) {
    return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(0.002, p[0]), p[1])), segs || 22);
  }

  function roundRectCanvas(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function roundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    const rad = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    s.moveTo(x + rad, y);
    s.lineTo(x + w - rad, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad);
    s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad);
    s.quadraticCurveTo(x, y, x + rad, y);
    return s;
  }

  function makeRoundedBox(w, h, d, r, material) {
    const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, h, r || 0.08), {
      depth: Math.max(0.02, d - 0.06),
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03
    });
    geo.center();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function addEyes(g, xSpread, y, z, size, withBlush, smileColor) {
    const eyeMat = mat(0x1f1d2b, 0.18, 0.12);
    const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const s = size || 0.06;
    [-xSpread, xSpread].forEach((ex) => {
      add(g, new THREE.SphereGeometry(s, 10, 10), eyeMat, ex, y, z);
      add(g, new THREE.SphereGeometry(s * 0.38, 6, 6), shineMat, ex + s * 0.28, y + s * 0.28, z + s * 0.72);
    });
    if (withBlush) {
      const blushMat = mat(0xff8fab, 0.65, 0);
      [-xSpread * 1.48, xSpread * 1.48].forEach((bx) => {
        const b = add(g, new THREE.SphereGeometry(s * 0.9, 8, 8), blushMat, bx, y - s * 1.15, z - 0.01);
        b.scale.set(1.25, 0.65, 0.42);
      });
    }
    if (smileColor) {
      const sm = add(g, new THREE.TorusGeometry(s * 1.4, s * 0.22, 6, 14, Math.PI), new THREE.MeshBasicMaterial({ color: smileColor }), 0, y - s * 1.35, z + 0.01, 0, 0, Math.PI);
      sm.castShadow = false;
    }
  }

  // --- Shared Procedural Surface Textures ---
  const TEX = {
    appleSkin: () => canvasTex('appleSkin', 256, 256, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#d91f2e');
      grad.addColorStop(0.28, '#e62432');
      grad.addColorStop(0.68, '#b81422');
      grad.addColorStop(0.92, '#d4482a');
      grad.addColorStop(1.0, '#b89a35');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // Subtle vertical Honeycrisp / Gala stripes
      for (let x = 0; x < w; x += 6) {
        c.fillStyle = x % 12 === 0 ? 'rgba(255, 195, 95, 0.16)' : 'rgba(130, 8, 22, 0.18)';
        c.fillRect(x, 0, 3 + (x % 3), h);
      }
      // Fine natural lenticel speckles
      for (let i = 0; i < 190; i++) {
        c.fillStyle = 'rgba(255, 240, 190, 0.42)';
        c.beginPath();
        c.arc(Math.random() * w, 18 + Math.random() * (h - 36), 0.9 + Math.random() * 1.1, 0, Math.PI * 2);
        c.fill();
      }
    }, 1, 1),
    bananaSkin: () => canvasTex('bananaSkin', 256, 128, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0.0, '#5f6321');
      grad.addColorStop(0.08, '#c9c430');
      grad.addColorStop(0.22, '#f5d226');
      grad.addColorStop(0.75, '#ffd92b');
      grad.addColorStop(0.92, '#cfb828');
      grad.addColorStop(1.0, '#5c4b1a');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // Subtle fibrous ridge lines along the banana length
      for (let y = 0; y < h; y += 22) {
        c.fillStyle = 'rgba(180, 138, 0, 0.16)';
        c.fillRect(0, y, w, 4);
      }
      // Tiny authentic ripe sugar freckles
      for (let i = 0; i < 45; i++) {
        c.fillStyle = 'rgba(110, 72, 18, 0.32)';
        c.beginPath();
        c.arc(28 + Math.random() * (w - 56), Math.random() * h, 1 + Math.random() * 1.8, 0, Math.PI * 2);
        c.fill();
      }
    }, 1, 1),
    strawberrySkin: () => canvasTex('strawberrySkin', 256, 256, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#ff8e72');
      grad.addColorStop(0.14, '#e6223d');
      grad.addColorStop(0.65, '#c9122d');
      grad.addColorStop(1.0, '#990c21');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // Dimpled seed pockets
      for (let row = 0; row < 9; row++) {
        const y = 26 + row * 25;
        const off = (row % 2) * 14;
        for (let col = 0; col < 10; col++) {
          const x = (col * 28 + off) % w;
          c.fillStyle = 'rgba(105, 6, 22, 0.42)';
          c.beginPath(); c.ellipse(x, y, 4.5, 6.2, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffe16b';
          c.beginPath(); c.ellipse(x, y + 1, 2.2, 3.6, 0, 0, Math.PI * 2); c.fill();
        }
      }
    }, 1, 1),
    carrotSkin: () => canvasTex('carrotSkin', 256, 256, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#d9580c');
      grad.addColorStop(0.18, '#f56e14');
      grad.addColorStop(0.85, '#ff7d1c');
      grad.addColorStop(1.0, '#e05d0f');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // Authentic horizontal carrot growth rings / scars
      for (let i = 0; i < 42; i++) {
        const y = 14 + Math.random() * (h - 28);
        const x = Math.random() * w;
        const len = 18 + Math.random() * 52;
        c.strokeStyle = i % 2 === 0 ? 'rgba(165, 58, 4, 0.42)' : 'rgba(255, 170, 95, 0.3)';
        c.lineWidth = 2 + Math.random() * 2;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
      }
    }, 1, 1),
    broccoliBuds: () => canvasTex('broccoliBuds', 128, 128, (c, w, h) => {
      c.fillStyle = '#246b2c'; c.fillRect(0, 0, w, h);
      const shades = ['#2e8537', '#399c42', '#1d5c24', '#4eb350'];
      for (let i = 0; i < 240; i++) {
        c.fillStyle = shades[i % shades.length];
        c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 2.5 + Math.random() * 3.8, 0, Math.PI * 2); c.fill();
      }
    }, 2, 2),
    eggplantSkin: () => canvasTex('eggplantSkin', 128, 256, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#591e6e');
      grad.addColorStop(0.35, '#431157');
      grad.addColorStop(0.8, '#2d0b3d');
      grad.addColorStop(1.0, '#4f1666');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
    }, 1, 1),
    corn: () => canvasTex('corn', 256, 256, (c, w, h) => {
      c.fillStyle = '#c48a00'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 18) {
        const off = (y / 18) % 2 === 0 ? 0 : 9;
        for (let x = 0; x < w; x += 20) {
          const kx = (x + off) % w;
          const g = c.createRadialGradient(kx + 8, y + 6, 1, kx + 9, y + 8, 10);
          g.addColorStop(0, '#fff280');
          g.addColorStop(0.65, '#ffd426');
          g.addColorStop(1, '#d99800');
          c.fillStyle = g;
          roundRectCanvas(c, kx, y + 1, 17, 15, 5);
          c.fill();
        }
      }
    }, 2, 1),
    cornBump: () => canvasTex('cornBump', 256, 256, (c, w, h) => {
      c.fillStyle = '#202020'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 18) {
        const off = (y / 18) % 2 === 0 ? 0 : 9;
        for (let x = 0; x < w; x += 20) {
          const kx = (x + off) % w;
          c.fillStyle = '#efefef';
          roundRectCanvas(c, kx + 1, y + 2, 15, 13, 5);
          c.fill();
        }
      }
    }, 2, 1, true),
    orange: () => canvasTex('orange', 256, 256, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#ff9d2e');
      grad.addColorStop(0.5, '#ff7b14');
      grad.addColorStop(1.0, '#e65e05');
      c.fillStyle = grad; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        c.fillStyle = i % 2 === 0 ? 'rgba(196, 72, 0, 0.34)' : 'rgba(255, 204, 102, 0.25)';
        c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1.3 + Math.random() * 1.4, 0, Math.PI * 2); c.fill();
      }
    }, 1, 1),
    orangeBump: () => canvasTex('orangeBump', 256, 256, (c, w, h) => {
      c.fillStyle = '#a0a0a0'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        c.fillStyle = '#383838';
        c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1.4 + Math.random() * 1.2, 0, Math.PI * 2); c.fill();
      }
    }, 1, 1, true),
    cow: () => canvasTex('cow', 256, 128, (c, w, h) => {
      c.fillStyle = '#fcfbf7'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#252a36';
      [[45, 38, 30, 22], [130, 82, 34, 24], [205, 42, 28, 20], [82, 108, 24, 18], [18, 92, 18, 16]].forEach((p) => {
        c.beginPath(); c.ellipse(p[0], p[1], p[2], p[3], 0.3, 0, Math.PI * 2); c.fill();
      });
    }, 1, 1),
    giraffe: () => canvasTex('giraffe', 256, 256, (c, w, h) => {
      c.fillStyle = '#f6c945'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#b56522';
      for (let y = 18; y < h; y += 38) {
        for (let x = 16; x < w; x += 42) {
          c.beginPath();
          c.ellipse(x + ((y / 38) % 2) * 16, y, 13 + (x % 6), 10 + (y % 5), 0.4, 0, Math.PI * 2);
          c.fill();
        }
      }
    }, 1, 1),
    bee: () => canvasTex('bee', 128, 128, (c, w, h) => {
      c.fillStyle = '#ffd426'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#20222b';
      [20, 56, 92].forEach((y) => c.fillRect(0, y, w, 18));
    }, 1, 1),
    clownfish: () => canvasTex('clownfish', 256, 128, (c, w, h) => {
      c.fillStyle = '#ff7214'; c.fillRect(0, 0, w, h);
      [[54, 22], [134, 24], [212, 16]].forEach(([x, bw]) => {
        c.fillStyle = '#1b1d24'; c.fillRect(x - 4, 0, bw + 8, h);
        c.fillStyle = '#ffffff'; c.fillRect(x, 0, bw, h);
      });
    }, 1, 1),
    owlBelly: () => canvasTex('owl', 128, 128, (c, w, h) => {
      c.fillStyle = '#f5e1c3'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#9c6c46'; c.lineWidth = 4;
      for (let y = 16; y < h; y += 24) {
        for (let x = 0; x < w; x += 28) {
          const ox = (y / 24) % 2 === 0 ? 0 : 14;
          c.beginPath(); c.arc(x + ox, y, 12, 0.15, Math.PI - 0.15); c.stroke();
        }
      }
    }, 1, 1),
    sunflowerCenter: () => canvasTex('sunflower', 128, 128, (c, w, h) => {
      c.fillStyle = '#5c3114'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) {
        const a = i * 2.39996;
        const r = Math.sqrt(i) * 5.8;
        c.fillStyle = i % 2 === 0 ? '#3d1e0a' : '#8a5229';
        c.beginPath(); c.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 3.2, 0, Math.PI * 2); c.fill();
      }
    }, 1, 1),
    soccer: () => canvasTex('soccer', 256, 128, (c, w, h) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#202636';
      [[32, 32], [96, 64], [160, 32], [224, 64], [64, 102], [192, 102]].forEach(([x, y]) => {
        c.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          const px = x + Math.cos(a) * 18, py = y + Math.sin(a) * 18;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath(); c.fill();
      });
    }, 1, 1),
    balloonStripes: () => canvasTex('balloon', 256, 128, (c, w, h) => {
      const cols = ['#ff477e', '#ffd426', '#38b6ff', '#4ce06b', '#ff8c3b', '#9b5de5', '#ff477e', '#ffd426'];
      const sw = w / cols.length;
      cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(i * sw, 0, sw + 1, h); });
    }, 1, 1),
    sodaCan: () => canvasTex('soda', 256, 128, (c, w, h) => {
      c.fillStyle = '#e62e3d'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 44, w, 34);
      c.fillStyle = '#2b8aff'; c.fillRect(0, 70, w, 8);
      c.fillStyle = '#e62e3d';
      c.font = 'bold 28px Fredoka, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('FIZZ', 64, 60); c.fillText('FIZZ', 192, 60);
    }, 1, 1),
    cardboard: () => canvasTex('cardboard', 128, 128, (c, w, h) => {
      c.fillStyle = '#dfa05c'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(130, 82, 32, 0.14)';
      for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2);
      c.fillStyle = '#2c9c4a';
      c.font = 'bold 46px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('♻', 64, 68);
    }, 1, 1),
    sponge: () => canvasTex('sponge', 128, 128, (c, w, h) => {
      c.fillStyle = '#f2cc38'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) {
        c.fillStyle = i % 2 === 0 ? '#c4961a' : '#d9af23';
        c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 0, Math.PI * 2); c.fill();
      }
    }, 1, 1)
  };

  function makeCanvasLabelTexture(icon, text, accentHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 248;
    const c = canvas.getContext('2d');
    const pad = 12;
    const accentCss = '#' + accentHex.toString(16).padStart(6, '0');
    const bgGrad = c.createLinearGradient(0, pad, 0, 248 - pad);
    bgGrad.addColorStop(0, '#ffefaa');
    bgGrad.addColorStop(0.65, '#ffe078');
    bgGrad.addColorStop(1, '#ffc845');
    c.fillStyle = bgGrad;
    roundRectCanvas(c, pad, pad, 640 - pad * 2, 248 - pad * 2, 46);
    c.fill();

    c.save();
    roundRectCanvas(c, pad, pad, 640 - pad * 2, 248 - pad * 2, 46);
    c.clip();
    c.fillStyle = accentCss;
    c.globalAlpha = 0.16;
    c.fillRect(0, 0, 640, 74);
    c.restore();

    c.lineWidth = 18;
    c.strokeStyle = accentCss;
    roundRectCanvas(c, pad, pad, 640 - pad * 2, 248 - pad * 2, 46);
    c.stroke();

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '108px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    c.fillText(icon || '🧺', 106, 130);

    const displayText = String(text || '').trim();
    let fontSize = 78;
    c.font = `900 ${fontSize}px Fredoka, Nunito, "Trebuchet MS", sans-serif`;
    while (c.measureText(displayText).width > 395 && fontSize > 38) {
      fontSize -= 4;
      c.font = `900 ${fontSize}px Fredoka, Nunito, "Trebuchet MS", sans-serif`;
    }
    c.fillStyle = '#0f213d';
    c.fillText(displayText, 384, 128);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeWeaveTexture(hexColor) {
    return canvasTex('weave_' + hexColor.toString(16), 256, 128, (c) => {
      const base = new THREE.Color(hexColor);
      const light = base.clone().offsetHSL(0, -0.02, 0.08);
      const dark = base.clone().offsetHSL(0, 0.04, -0.1);
      c.fillStyle = '#' + base.getHexString();
      c.fillRect(0, 0, 256, 128);
      for (let y = 0; y < 128; y += 16) {
        for (let x = 0; x < 256; x += 32) {
          const shift = (y / 16) % 2 === 0 ? 0 : 16;
          c.fillStyle = '#' + light.getHexString();
          roundRectCanvas(c, (x + shift) % 256, y + 2, 26, 11, 4);
          c.fill();
          c.fillStyle = '#' + dark.getHexString();
          c.fillRect((x + shift + 25) % 256, y, 5, 16);
        }
      }
    }, 3, 1);
  }

  function makeStarGeometry(outerR, innerR, depth) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: depth || 0.14, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.04, bevelThickness: 0.04 });
    g.center();
    return g;
  }

  function makeHeartGeometry(size) {
    const s = size || 0.42;
    const shape = new THREE.Shape();
    shape.moveTo(0, -s * 0.65);
    shape.bezierCurveTo(s * 1.15, -s * 0.05, s * 0.95, s * 0.95, 0, s * 0.35);
    shape.bezierCurveTo(-s * 0.95, s * 0.95, -s * 1.15, -s * 0.05, 0, -s * 0.65);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.07, bevelThickness: 0.07 });
    g.center();
    return g;
  }

  function createBasket(category) {
    const g = new THREE.Group();
    const color = category.color || 0x2ec963;
    const weaveTex = makeWeaveTexture(color);

    // Big sturdy rich emerald-moss pad matching the enlarged basket (zero pale white disc!)
    const pad = add(g, new THREE.CylinderGeometry(1.42, 1.54, 0.16, 26), mat(0x2a8f40, 0.72, 0), 0, 0.08, 0);
    pad.receiveShadow = true;

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe45c, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.28, 1.62, 34), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.18;
    g.add(ring);

    // Larger, plumper woven basket body sized generously around the big label plaque
    const bodyMat = new THREE.MeshStandardMaterial({ map: weaveTex, roughness: 0.58, metalness: 0.04, side: THREE.DoubleSide });
    const body = add(g, new THREE.CylinderGeometry(1.24, 0.98, 1.22, 26, 1, true), bodyMat, 0, 0.76, 0);

    const innerMat = mat(new THREE.Color(color).lerp(new THREE.Color(0xffe099), 0.24).getHex(), 0.72, 0);
    add(g, new THREE.CylinderGeometry(0.98, 0.98, 0.08, 22), innerMat, 0, 0.2, 0);

    const rimColor = new THREE.Color(color).offsetHSL(0, 0.02, 0.12).getHex();
    const rim = add(g, new THREE.TorusGeometry(1.23, 0.125, 12, 30), mat(rimColor, 0.38, 0.05), 0, 1.35, 0, Math.PI / 2, 0, 0);
    add(g, new THREE.TorusGeometry(1.1, 0.048, 8, 30), mat(0xfff2c2, 0.48, 0), 0, 0.78, 0, Math.PI / 2, 0, 0);

    const handle = add(g, new THREE.TorusGeometry(1.18, 0.085, 10, 26, Math.PI), mat(0xe8a855, 0.5, 0.06), 0, 1.34, -0.22);
    handle.rotation.x = -0.32;

    const labelText = GG.I18n ? GG.I18n.categoryLabel(category) : category.label;
    const plaqueTex = makeCanvasLabelTexture(category.icon, labelText, color);
    const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });
    // Bright cheerful category-colored backing frame (zero black border!)
    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.98, 0.09), mat(color, 0.35, 0.1));
    plaqueFrame.position.set(0, 0.78, 1.24);
    plaqueFrame.rotation.x = -0.24;
    plaqueFrame.castShadow = true;
    g.add(plaqueFrame);

    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 0.84), plaqueMat);
    plaqueFace.position.set(0, 0, 0.05);
    plaqueFrame.add(plaqueFace);

    const slotGroup = new THREE.Group();
    slotGroup.position.set(0, 0.62, 0);
    g.add(slotGroup);

    g.userData = { type: 'basket', category, ring, ringMat, rim, body, plaqueFrame, slotGroup, baseY: 0, storedCount: 0, bounceTimer: 0, shakeTimer: 0 };
    return g;
  }

  function createPedestal(tintHex) {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.62, 0.72, 0.14, 18), mat(0x1f569c, 0.48, 0.08), 0, 0.07, 0);
    add(g, new THREE.TorusGeometry(0.66, 0.04, 8, 24), mat(0xffc81a, 0.3, 0.26), 0, 0.13, 0, Math.PI / 2, 0, 0);
    const glow = add(g, new THREE.RingGeometry(0.56, 0.74, 24), new THREE.MeshBasicMaterial({
      color: tintHex || 0xffd426, transparent: true, opacity: 0.58, side: THREE.DoubleSide
    }), 0, 0.15, 0, -Math.PI / 2, 0, 0);
    g.userData.glow = glow;
    return g;
  }

  function makeQuadruped(bodyColor, bellyColor, headScale, legLen, earType, bodyMatOverride) {
    const g = new THREE.Group();
    const bm = bodyMatOverride || mat(bodyColor, 0.62, 0);
    const lm = mat(bellyColor || bodyColor, 0.66, 0);
    const b = add(g, new THREE.SphereGeometry(0.32, 18, 14), bm, 0, 0.36, 0);
    b.scale.set(0.98, 0.85, 1.38);

    const h = new THREE.Group();
    h.position.set(0, 0.56, 0.36);
    const hs = headScale || 0.27;
    add(h, new THREE.SphereGeometry(hs, 18, 14), bm, 0, 0, 0);
    addEyes(h, hs * 0.38, hs * 0.16, hs * 0.86, hs * 0.15, true);
    add(h, new THREE.SphereGeometry(hs * 0.16, 10, 10), mat(0x2f201c, 0.25, 0.08), 0, -hs * 0.1, hs * 1.06);
    g.add(h);

    const hlen = legLen || 0.28;
    const pawMat = mat(new THREE.Color(bellyColor || bodyColor).multiplyScalar(0.85).getHex(), 0.7, 0);
    [[-0.17, 0.22], [0.17, 0.22], [-0.17, -0.22], [0.17, -0.22]].forEach((p) => {
      add(g, new THREE.CapsuleGeometry(0.062, Math.max(0.08, hlen - 0.1), 6, 8), lm, p[0], hlen * 0.55, p[1]);
      add(g, new THREE.SphereGeometry(0.072, 8, 8), pawMat, p[0], 0.06, p[1] + 0.03).scale.set(1.0, 0.65, 1.25);
    });

    if (earType === 'floppy') {
      [-0.22, 0.22].forEach((ex) => {
        const ear = add(h, new THREE.CapsuleGeometry(0.075, 0.22, 6, 10), mat(0x8a4d22, 0.68, 0), ex, -0.04, 0.02, 0.18, 0, ex > 0 ? -0.32 : 0.32);
        ear.scale.set(0.6, 1.0, 0.8);
      });
    } else if (earType === 'pointy') {
      [-0.16, 0.16].forEach((ex) => {
        add(h, new THREE.ConeGeometry(0.09, 0.22, 8), bm, ex, hs * 0.9, -0.02, 0, 0, ex > 0 ? -0.26 : 0.26);
        add(h, new THREE.ConeGeometry(0.052, 0.14, 6), mat(0xffa6bc, 0.6, 0), ex, hs * 0.88, 0.03, 0, 0, ex > 0 ? -0.26 : 0.26);
      });
    } else if (earType === 'round') {
      [-0.2, 0.2].forEach((ex) => {
        add(h, new THREE.SphereGeometry(0.1, 10, 10), bm, ex, hs * 0.78, -0.02);
        add(h, new THREE.SphereGeometry(0.058, 8, 8), mat(0xe6b595, 0.7, 0), ex, hs * 0.78, 0.045);
      });
    }
    return { g, h, bm, lm };
  }

  function makeTreeBase(trunkColor, trunkH, trunkR) {
    const g = new THREE.Group();
    add(g, lathe([[trunkR * 1.45, 0], [trunkR * 1.05, trunkH * 0.16], [trunkR * 0.85, trunkH * 0.7], [trunkR * 0.72, trunkH]], 12), mat(trunkColor || 0x8f562b, 0.82, 0), 0, 0, 0);
    return g;
  }

  function makeFlowerStem(height, flowerColor, centerMat, petalCount, petalW, petalL) {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.034, 0.046, height, 8), mat(0x2ea84e, 0.62, 0), 0, height / 2, 0);
    [-1, 1].forEach((dir) => {
      const leaf = add(g, new THREE.SphereGeometry(0.14, 10, 8), mat(0x3dc962, 0.56, 0), dir * 0.16, height * 0.38, 0, 0, 0, dir * -0.52);
      leaf.scale.set(1.5, 0.28, 0.72);
    });
    const head = new THREE.Group();
    head.position.set(0, height, 0);
    head.rotation.x = 0.42;
    g.add(head);
    const pm = mat(flowerColor, 0.46, 0);
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const p = add(head, new THREE.SphereGeometry(0.11, 10, 8), pm, Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0);
      p.scale.set(petalL || 1.45, petalW || 0.68, 0.32);
      p.rotation.z = a;
    }
    add(head, new THREE.SphereGeometry(0.18, 16, 12), centerMat, 0, 0, 0.04).scale.set(1.0, 1.0, 0.65);
    return g;
  }

  const BUILDERS = {
    // --- FRUITS & VEGETABLES (lifelike sculpted geometry + PBR textures & bump maps!) ---
    apple() {
      const g = new THREE.Group();
      const profile = [
        [0.01, 0.14], [0.09, 0.06], [0.22, 0.04], [0.33, 0.13],
        [0.40, 0.30], [0.42, 0.48], [0.38, 0.65], [0.28, 0.76],
        [0.14, 0.77], [0.06, 0.68], [0.01, 0.64]
      ];
      const skinMat = new THREE.MeshStandardMaterial({ map: TEX.appleSkin(), roughness: 0.24, metalness: 0.03 });
      const body = add(g, lathe(profile, 32), skinMat, 0, 0, 0);
      body.scale.set(1.03, 1.0, 0.98);
      // Tiny brown calyx tuft inside bottom dimple
      add(g, new THREE.CylinderGeometry(0.045, 0.03, 0.05, 6), mat(0x52391d, 0.9, 0), 0, 0.07, 0);
      // Curved woody stem rising naturally from top hollow
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.65, 0),
        new THREE.Vector3(0.015, 0.8, 0.01),
        new THREE.Vector3(0.05, 0.93, 0.02)
      ]);
      add(g, new THREE.TubeGeometry(stemCurve, 10, 0.026, 8, false), mat(0x5e3b1c, 0.86, 0), 0, 0, 0);
      // Pointed veined real apple leaf
      const leaf = makeRealLeaf(0x2f9e44, 0.32, 0.14);
      leaf.position.set(0.02, 0.78, 0);
      leaf.rotation.set(0.35, 0.2, -1.05);
      g.add(leaf);
      return g;
    },
    banana() {
      const g = new THREE.Group();
      // Graceful crescent Cavendish banana centerline
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.44, 0.42, 0),
        new THREE.Vector3(-0.26, 0.17, 0),
        new THREE.Vector3(0.02, 0.09, 0),
        new THREE.Vector3(0.29, 0.22, 0),
        new THREE.Vector3(0.45, 0.50, 0)
      ]);

      // Custom tapered, softly 5-ridged closed loft geometry (zero hollow pipe look!)
      const segs = 36;
      const radial = 20;
      const frames = curve.computeFrenetFrames(segs, false);
      const positions = [];
      const uvs = [];
      const indices = [];

      function bananaRadius(t) {
        if (t < 0.06) return 0.018 + (t / 0.06) * 0.032; // blossom tip nub
        if (t < 0.22) return 0.05 + Math.sin(((t - 0.06) / 0.16) * (Math.PI / 2)) * 0.072; // rapid swell
        if (t < 0.78) return 0.122 + Math.sin(((t - 0.22) / 0.56) * Math.PI) * 0.018; // plump belly
        if (t < 0.92) return 0.122 - ((t - 0.78) / 0.14) * 0.068; // gentle taper to neck
        return 0.054 - ((t - 0.92) / 0.08) * 0.016; // slim stem neck
      }

      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const p = curve.getPointAt(t);
        const N = frames.normals[i];
        const B = frames.binormals[i];
        const baseR = bananaRadius(t);
        // Stronger soft 5-ridge shape in the middle, rounder near stem/tip
        const ridgeAmp = 0.085 * Math.sin(t * Math.PI);

        for (let j = 0; j <= radial; j++) {
          const v = j / radial;
          const theta = v * Math.PI * 2;
          const r = baseR * (1 + ridgeAmp * Math.cos(theta * 5));
          const sinT = Math.sin(theta);
          const cosT = Math.cos(theta);
          const vx = p.x + r * (cosT * N.x + sinT * B.x);
          const vy = p.y + r * (cosT * N.y + sinT * B.y);
          const vz = p.z + r * (cosT * N.z + sinT * B.z);
          positions.push(vx, vy, vz);
          uvs.push(t, v);
        }
      }

      const stride = radial + 1;
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < radial; j++) {
          const a = i * stride + j;
          const b = (i + 1) * stride + j;
          const c = (i + 1) * stride + (j + 1);
          const d = i * stride + (j + 1);
          // Outward-facing CCW winding: (a -> d -> b) and (b -> d -> c)
          indices.push(a, d, b, b, d, c);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const skinMat = new THREE.MeshStandardMaterial({
        map: TEX.bananaSkin(),
        roughness: 0.38,
        metalness: 0.02
      });
      add(g, geo, skinMat, 0, 0.16, 0);

      // Tiny dark-brown closed blossom tip right at t=0
      const pStart = curve.getPointAt(0);
      const tStart = curve.getTangentAt(0).normalize();
      const tip = add(g, new THREE.SphereGeometry(0.036, 10, 8), mat(0x3f2a14, 0.92, 0), pStart.x - tStart.x * 0.015, pStart.y + 0.16 - tStart.y * 0.015, pStart.z);
      tip.scale.set(1.0, 0.85, 1.0);

      // Curved woody green-brown stem emerging smoothly from t=1 neck
      const pEnd = curve.getPointAt(1);
      const tEnd = curve.getTangentAt(1).normalize();
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(pEnd.x - tEnd.x * 0.02, pEnd.y + 0.16 - tEnd.y * 0.02, 0),
        new THREE.Vector3(pEnd.x + tEnd.x * 0.08, pEnd.y + 0.16 + tEnd.y * 0.08, 0),
        new THREE.Vector3(pEnd.x + tEnd.x * 0.16 + 0.02, pEnd.y + 0.16 + tEnd.y * 0.15 + 0.02, 0)
      ]);
      add(g, new THREE.TubeGeometry(stemCurve, 10, 0.032, 8, false), mat(0x696322, 0.86, 0), 0, 0, 0);
      // Dark cut top cap on stem
      const stemEnd = stemCurve.getPointAt(1);
      add(g, new THREE.SphereGeometry(0.033, 8, 6), mat(0x473318, 0.95, 0), stemEnd.x, stemEnd.y, stemEnd.z);
      return g;
    },
    orange() {
      const g = new THREE.Group();
      const skinMat = new THREE.MeshStandardMaterial({
        map: TEX.orange(),
        bumpMap: TEX.orangeBump(),
        bumpScale: 0.018,
        roughness: 0.46,
        metalness: 0.02
      });
      add(g, new THREE.SphereGeometry(0.39, 32, 26), skinMat, 0, 0.39, 0).scale.set(1.03, 0.95, 1.03);
      // Recessed 5-point green calyx star
      const cm = mat(0x3b6e26, 0.78, 0);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        add(g, new THREE.ConeGeometry(0.042, 0.1, 4), cm, Math.cos(a) * 0.048, 0.755, Math.sin(a) * 0.048, Math.PI / 2 + 0.12, a, 0);
      }
      add(g, new THREE.CylinderGeometry(0.022, 0.032, 0.1, 8), mat(0x526b26, 0.8, 0), 0, 0.79, 0);
      // Glossy veined citrus leaf
      const leaf = makeRealLeaf(0x288c3c, 0.3, 0.13);
      leaf.position.set(0.02, 0.78, 0);
      leaf.rotation.set(0.45, 0.25, -1.15);
      g.add(leaf);
      return g;
    },
    lemon() {
      const g = new THREE.Group();
      const profile = [
        [0.01, 0.0], [0.09, 0.06], [0.24, 0.18], [0.30, 0.4], [0.24, 0.62], [0.09, 0.74], [0.01, 0.8]
      ];
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0xffe11a,
        bumpMap: TEX.orangeBump(),
        bumpScale: 0.014,
        roughness: 0.38,
        metalness: 0.02
      });
      const m = add(g, lathe(profile, 28), skinMat, 0.4, 0.34, 0, 0, 0, Math.PI / 2);
      return g;
    },
    strawberry() {
      const g = new THREE.Group();
      const profile = [
        [0.01, 0.02], [0.10, 0.08], [0.22, 0.24], [0.32, 0.46],
        [0.35, 0.64], [0.28, 0.76], [0.14, 0.8], [0.01, 0.78]
      ];
      const skinMat = new THREE.MeshStandardMaterial({ map: TEX.strawberrySkin(), roughness: 0.28, metalness: 0.04 });
      add(g, lathe(profile, 32), skinMat, 0, 0, 0);
      // 7 curved pointed leafy green sepals radiating from top crown
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const sepal = makeRealLeaf(i % 2 === 0 ? 0x2a8f3e : 0x35a84a, 0.26, 0.085);
        sepal.position.set(Math.cos(a) * 0.04, 0.8, Math.sin(a) * 0.04);
        sepal.rotation.set(Math.PI * 0.42, -a + Math.PI / 2, 0.12);
        g.add(sepal);
      }
      add(g, new THREE.CylinderGeometry(0.024, 0.036, 0.16, 8), mat(0x2e8c3a, 0.72, 0), 0, 0.86, 0, 0, 0, -0.18);
      return g;
    },
    carrot() {
      const g = new THREE.Group();
      const profile = [
        [0.008, 0.0], [0.045, 0.1], [0.10, 0.28], [0.16, 0.50],
        [0.215, 0.70], [0.23, 0.82], [0.18, 0.9], [0.08, 0.92], [0.01, 0.88]
      ];
      const skinMat = new THREE.MeshStandardMaterial({ map: TEX.carrotSkin(), roughness: 0.62, metalness: 0.01 });
      add(g, lathe(profile, 28), skinMat, 0, 0, 0);
      // Feathery multi-stemmed green carrot tops
      const gm1 = mat(0x2ea348, 0.62, 0);
      const gm2 = mat(0x42bf59, 0.62, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const branch = new THREE.Group();
        branch.position.set(Math.cos(a) * 0.04, 0.88, Math.sin(a) * 0.04);
        branch.rotation.set(Math.sin(a) * 0.34, 0, -Math.cos(a) * 0.34);
        add(branch, new THREE.CylinderGeometry(0.012, 0.018, 0.36, 6), gm1, 0, 0.18, 0);
        [-1, 1].forEach((s) => {
          const lf = makeRealLeaf(i % 2 === 0 ? 0x2ea348 : 0x42bf59, 0.18, 0.055);
          lf.position.set(0, 0.2 + (s > 0 ? 0.05 : 0), 0);
          lf.rotation.set(0.2, a, s * 0.65);
          branch.add(lf);
        });
        const topLf = makeRealLeaf(0x42bf59, 0.18, 0.06);
        topLf.position.set(0, 0.33, 0);
        branch.add(topLf);
        g.add(branch);
      }
      return g;
    },
    broccoli() {
      const g = new THREE.Group();
      const stemMat = mat(0x6ebf5c, 0.62, 0);
      // Sturdy flared stalk with sub-branches
      add(g, lathe([[0.15, 0], [0.16, 0.18], [0.14, 0.38], [0.18, 0.46]], 14), stemMat, 0, 0, 0);
      const branches = [
        [0, 0.48, 0, 0, 0], [-0.17, 0.46, 0.08, 0.2, 0.45],
        [0.17, 0.46, 0.08, 0.2, -0.45], [-0.12, 0.46, -0.15, -0.35, 0.3],
        [0.12, 0.46, -0.15, -0.35, -0.3]
      ];
      branches.forEach(([x, y, z, rx, rz]) => {
        add(g, new THREE.CylinderGeometry(0.055, 0.085, 0.24, 8), stemMat, x, y, z, rx, 0, rz);
      });
      // Rich textured dome of organic florets
      const budMat = texMat(TEX.broccoliBuds(), 0.86, 0);
      const florets = [
        [0, 0.72, 0, 0.20], [-0.21, 0.62, 0.1, 0.17], [0.21, 0.62, 0.1, 0.17],
        [-0.16, 0.63, -0.17, 0.17], [0.16, 0.63, -0.17, 0.17],
        [0, 0.66, 0.22, 0.16], [0, 0.67, -0.22, 0.16],
        [-0.11, 0.75, 0.08, 0.14], [0.11, 0.75, 0.08, 0.14],
        [0, 0.77, -0.09, 0.14], [-0.28, 0.56, -0.04, 0.13], [0.28, 0.56, -0.04, 0.13]
      ];
      florets.forEach((f) => add(g, new THREE.IcosahedronGeometry(f[3], 1), budMat, f[0], f[1], f[2]));
      return g;
    },
    corn() {
      const g = new THREE.Group();
      const cobGeo = lathe([
        [0.04, 0.06], [0.15, 0.16], [0.195, 0.36], [0.19, 0.62],
        [0.145, 0.84], [0.065, 0.96], [0.01, 0.98]
      ], 28);
      const cobMat = new THREE.MeshStandardMaterial({
        map: TEX.corn(),
        bumpMap: TEX.cornBump(),
        bumpScale: 0.025,
        roughness: 0.34,
        metalness: 0.04
      });
      add(g, cobGeo, cobMat, 0, 0, 0);
      // Wispy golden corn silk peeking from the tip
      const silkMat = mat(0xd9b25f, 0.88, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        add(g, new THREE.CylinderGeometry(0.008, 0.012, 0.16, 5), silkMat, Math.cos(a) * 0.02, 1.0, Math.sin(a) * 0.02, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
      }
      // 4 peeled-back curved natural green husks
      const outerHusk = mat(0x3a9e42, 0.62, 0);
      const innerHusk = mat(0x7ac756, 0.65, 0);
      [0, Math.PI * 0.52, Math.PI * 1.08, Math.PI * 1.56].forEach((a, i) => {
        const husk = makeRealLeaf(i % 2 === 0 ? outerHusk.color.getHex() : innerHusk.color.getHex(), 0.72, 0.22);
        husk.position.set(Math.cos(a) * 0.08, 0.06, Math.sin(a) * 0.08);
        husk.rotation.set(0.45 + (i % 2) * 0.12, -a + Math.PI / 2, 0);
        g.add(husk);
      });
      return g;
    },
    eggplant() {
      const g = new THREE.Group();
      const profile = [
        [0.01, 0.03], [0.16, 0.07], [0.27, 0.18], [0.31, 0.34],
        [0.27, 0.54], [0.20, 0.72], [0.14, 0.86], [0.06, 0.92], [0.01, 0.92]
      ];
      const skinMat = new THREE.MeshStandardMaterial({ map: TEX.eggplantSkin(), roughness: 0.16, metalness: 0.1 });
      add(g, lathe(profile, 30), skinMat, 0, 0, 0);
      // Velvety sage-green 6-lobed calyx cap hugging the shoulder
      const capMat = mat(0x3f7d3a, 0.82, 0);
      add(g, new THREE.SphereGeometry(0.16, 16, 10), capMat, 0, 0.88, 0).scale.set(1.05, 0.52, 1.05);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const lobe = makeRealLeaf(0x3f7d3a, 0.28, 0.08);
        lobe.position.set(Math.cos(a) * 0.08, 0.9, Math.sin(a) * 0.08);
        lobe.rotation.set(Math.PI * 0.78, -a + Math.PI / 2, 0);
        g.add(lobe);
      }
      // Thick curved fibrous stem
      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.88, 0),
        new THREE.Vector3(0.02, 1.02, 0),
        new THREE.Vector3(0.08, 1.12, 0.02)
      ]);
      add(g, new THREE.TubeGeometry(stemCurve, 10, 0.044, 8, false), mat(0x396e32, 0.85, 0), 0, 0, 0);
      return g;
    },
    pumpkin() {
      const g = new THREE.Group();
      const pm = mat(0xff7214, 0.46, 0.02);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const lobe = add(g, new THREE.SphereGeometry(0.24, 12, 10), pm, Math.cos(a) * 0.18, 0.31, Math.sin(a) * 0.18);
        lobe.scale.set(0.92, 0.96, 0.92);
      }
      const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.54, 0), new THREE.Vector3(0.03, 0.7, 0.02), new THREE.Vector3(0.11, 0.78, 0)]);
      add(g, new THREE.TubeGeometry(stemCurve, 10, 0.052, 7, false), mat(0x4b7826, 0.78, 0), 0, 0, 0);
      return g;
    },
    wheat() {
      const g = new THREE.Group();
      const sm = mat(0xeab636, 0.52, 0.05);
      [-0.16, -0.06, 0.06, 0.16].forEach((ox, i) => {
        const stalk = new THREE.Group();
        stalk.position.set(ox, 0, (i % 2 - 0.5) * 0.06);
        stalk.rotation.z = (i - 1.5) * -0.14;
        add(stalk, new THREE.CylinderGeometry(0.022, 0.028, 0.88, 6), sm, 0, 0.44, 0);
        for (let k = 0; k < 5; k++) {
          add(stalk, new THREE.SphereGeometry(0.06, 8, 6), sm, (k % 2 === 0 ? -0.055 : 0.055), 0.52 + k * 0.095, 0).scale.set(0.7, 1.45, 0.65);
        }
        g.add(stalk);
      });
      add(g, new THREE.TorusGeometry(0.16, 0.036, 8, 16), mat(0xe63946, 0.48, 0), 0, 0.28, 0, Math.PI / 2, 0, 0);
      return g;
    },

    // --- ANIMALS ---
    dog() {
      const { g, h } = makeQuadruped(0xd99247, 0xc27b32, 0.27, 0.28, 'floppy');
      add(h, new THREE.SphereGeometry(0.12, 10, 10), mat(0xf5dbb8, 0.68, 0), 0, -0.08, 0.21).scale.set(1.1, 0.82, 0.95);
      add(h, new THREE.SphereGeometry(0.045, 8, 6), mat(0xff6b8b, 0.4, 0), 0, -0.15, 0.26).scale.set(0.85, 1.0, 0.5);
      add(g, new THREE.TorusGeometry(0.19, 0.038, 8, 18), mat(0xef3340, 0.35, 0), 0, 0.44, 0.22, Math.PI / 2 + 0.42, 0, 0);
      add(g, new THREE.CylinderGeometry(0.055, 0.055, 0.02, 10), mat(0xffd426, 0.25, 0.6), 0, 0.33, 0.36, Math.PI / 2, 0, 0);
      const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.4, -0.36), new THREE.Vector3(0, 0.58, -0.5), new THREE.Vector3(0, 0.72, -0.44)]);
      add(g, new THREE.TubeGeometry(tailCurve, 10, 0.045, 8, false), mat(0xd99247, 0.62, 0), 0, 0, 0);
      return g;
    },
    cat() {
      const { g, h } = makeQuadruped(0xff9a3c, 0xfff0d9, 0.26, 0.26, 'pointy');
      add(h, new THREE.SphereGeometry(0.04, 8, 8), mat(0xff7fa3, 0.45, 0), 0, -0.04, 0.26);
      const wm = mat(0x3a2e2c, 0.5, 0);
      [-1, 1].forEach((s) => {
        add(h, new THREE.CylinderGeometry(0.008, 0.008, 0.22, 4), wm, s * 0.19, -0.05, 0.23, 0, 0, Math.PI / 2 + s * 0.12);
        add(h, new THREE.CylinderGeometry(0.008, 0.008, 0.22, 4), wm, s * 0.19, -0.08, 0.23, 0, 0, Math.PI / 2 - s * 0.12);
      });
      const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.36, -0.38), new THREE.Vector3(0, 0.58, -0.56), new THREE.Vector3(0.08, 0.82, -0.46)]);
      add(g, new THREE.TubeGeometry(tailCurve, 12, 0.045, 8, false), mat(0xff9a3c, 0.58, 0), 0, 0, 0);
      return g;
    },
    bear() {
      const { g, h } = makeQuadruped(0x8d5229, 0x7a431f, 0.29, 0.26, 'round');
      add(g, new THREE.SphereGeometry(0.18, 12, 10), mat(0xd4a97d, 0.72, 0), 0, 0.32, 0.1);
      add(h, new THREE.SphereGeometry(0.13, 10, 10), mat(0xd4a97d, 0.7, 0), 0, -0.07, 0.21).scale.set(1.1, 0.82, 0.85);
      return g;
    },
    elephant() {
      const { g, h } = makeQuadruped(0x7ea2c9, 0x6c90b8, 0.31, 0.3, 'none');
      [-0.36, 0.36].forEach((ex) => {
        const ear = add(h, new THREE.SphereGeometry(0.25, 14, 12), mat(0x94b7db, 0.62, 0), ex, 0.04, -0.05);
        ear.scale.set(0.26, 1.02, 0.88);
        const inner = add(h, new THREE.SphereGeometry(0.18, 10, 10), mat(0xf2b5c4, 0.7, 0), ex * 0.96, 0.03, 0.01);
        inner.scale.set(0.22, 0.85, 0.7);
      });
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.02, 0.24),
        new THREE.Vector3(0, -0.22, 0.42),
        new THREE.Vector3(0, -0.34, 0.28)
      ]);
      add(h, new THREE.TubeGeometry(trunkCurve, 14, 0.072, 10, false), mat(0x7ea2c9, 0.58, 0), 0, 0, 0);
      // Cute ivory tusks
      [-0.1, 0.1].forEach((tx) => add(h, new THREE.ConeGeometry(0.034, 0.2, 8), mat(0xfff9e8, 0.35, 0.05), tx, -0.14, 0.28, 1.15, 0, tx > 0 ? -0.25 : 0.25));
      return g;
    },
    lion() {
      const { g, h } = makeQuadruped(0xf2b638, 0xe0a124, 0.25, 0.28, 'round');
      const maneMat = mat(0xb85214, 0.78, 0);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        add(h, new THREE.SphereGeometry(0.135, 10, 8), maneMat, Math.cos(a) * 0.23, Math.sin(a) * 0.23, -0.03);
      }
      add(h, new THREE.SphereGeometry(0.11, 10, 10), mat(0xf7dcab, 0.68, 0), 0, -0.07, 0.2);
      const tail = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.36, -0.38), new THREE.Vector3(0, 0.5, -0.56), new THREE.Vector3(0.05, 0.68, -0.52)]);
      add(g, new THREE.TubeGeometry(tail, 10, 0.03, 6, false), mat(0xe0a124, 0.7, 0), 0, 0, 0);
      add(g, new THREE.SphereGeometry(0.078, 8, 8), maneMat, 0.05, 0.7, -0.52);
      return g;
    },
    giraffe() {
      const g = new THREE.Group();
      const gm = texMat(TEX.giraffe(), 0.62, 0);
      const sm = mat(0x9e561c, 0.7, 0);
      add(g, new THREE.SphereGeometry(0.26, 16, 12), gm, 0, 0.44, -0.06).scale.set(0.95, 0.85, 1.32);
      [[-0.14, 0.14], [0.14, 0.14], [-0.14, -0.22], [0.14, -0.22]].forEach((p) => {
        add(g, new THREE.CylinderGeometry(0.044, 0.038, 0.46, 8), gm, p[0], 0.23, p[1]);
        add(g, new THREE.CylinderGeometry(0.046, 0.05, 0.05, 8), sm, p[0], 0.025, p[1]);
      });
      add(g, new THREE.CylinderGeometry(0.065, 0.11, 0.68, 12), gm, 0, 0.76, 0.14, 0.16, 0, 0);
      // Mane ridge along neck
      for (let i = 0; i < 4; i++) add(g, new THREE.SphereGeometry(0.04, 6, 6), sm, 0, 0.58 + i * 0.13, 0.04 + i * 0.02);
      const h = new THREE.Group();
      h.position.set(0, 1.1, 0.24);
      add(h, new THREE.SphereGeometry(0.15, 14, 12), mat(0xf6c945, 0.6, 0), 0, 0, 0).scale.set(0.95, 0.88, 1.32);
      addEyes(h, 0.075, 0.04, 0.14, 0.03, false);
      [-0.055, 0.055].forEach((ex) => {
        add(h, new THREE.CylinderGeometry(0.016, 0.018, 0.13, 6), sm, ex, 0.17, -0.02);
        add(h, new THREE.SphereGeometry(0.03, 6, 6), sm, ex, 0.24, -0.02);
      });
      g.add(h);
      return g;
    },
    cow() {
      const { g, h } = makeQuadruped(0xfafafa, 0xf2f2f2, 0.26, 0.26, 'none', texMat(TEX.cow(), 0.66, 0));
      add(h, new THREE.SphereGeometry(0.14, 12, 10), mat(0xffb5c2, 0.58, 0), 0, -0.08, 0.22).scale.set(1.25, 0.72, 0.78);
      add(h, new THREE.SphereGeometry(0.024, 6, 6), mat(0x52303a, 0.6, 0), -0.05, -0.06, 0.31);
      add(h, new THREE.SphereGeometry(0.024, 6, 6), mat(0x52303a, 0.6, 0), 0.05, -0.06, 0.31);
      [-0.14, 0.14].forEach((hx) => add(h, new THREE.ConeGeometry(0.042, 0.15, 8), mat(0xffe099, 0.45, 0), hx, 0.25, -0.02, 0, 0, hx > 0 ? -0.35 : 0.35));
      [-0.25, 0.25].forEach((ex) => add(h, new THREE.SphereGeometry(0.08, 8, 8), mat(0xfafafa, 0.65, 0), ex, 0.1, -0.02).scale.set(1.4, 0.55, 0.7));
      add(g, new THREE.SphereGeometry(0.11, 10, 8), mat(0xffb5c2, 0.6, 0), 0, 0.18, -0.14);
      return g;
    },
    sheep() {
      const g = new THREE.Group();
      const wool = mat(0xfffcf2, 0.92, 0);
      const skin = mat(0x3a3230, 0.72, 0);
      [[0, 0.42, 0, 0.28], [-0.18, 0.44, 0.1, 0.2], [0.18, 0.44, 0.1, 0.2], [0, 0.46, -0.2, 0.22], [0, 0.56, 0.02, 0.21], [-0.14, 0.52, -0.12, 0.18], [0.14, 0.52, -0.12, 0.18]].forEach((c) => {
        add(g, new THREE.SphereGeometry(c[3], 12, 10), wool, c[0], c[1], c[2]);
      });
      [[-0.14, 0.15], [0.14, 0.15], [-0.14, -0.18], [0.14, -0.18]].forEach((p) => {
        add(g, new THREE.CylinderGeometry(0.045, 0.038, 0.28, 8), skin, p[0], 0.14, p[1]);
      });
      const h = new THREE.Group();
      h.position.set(0, 0.5, 0.35);
      add(h, new THREE.SphereGeometry(0.18, 12, 10), skin, 0, 0, 0).scale.set(0.95, 0.98, 1.1);
      addEyes(h, 0.075, 0.04, 0.16, 0.036, false);
      [-0.19, 0.19].forEach((ex) => add(h, new THREE.SphereGeometry(0.08, 8, 8), skin, ex, 0.02, -0.02).scale.set(1.3, 0.55, 0.65));
      add(h, new THREE.SphereGeometry(0.11, 8, 8), wool, 0, 0.17, 0);
      g.add(h);
      return g;
    },
    pig() {
      const { g, h } = makeQuadruped(0xff9bb8, 0xff85a8, 0.28, 0.24, 'pointy');
      add(h, new THREE.CylinderGeometry(0.115, 0.115, 0.1, 14), mat(0xff6b97, 0.48, 0), 0, -0.05, 0.26, Math.PI / 2, 0, 0);
      [-0.042, 0.042].forEach((nx) => add(h, new THREE.SphereGeometry(0.024, 6, 6), mat(0x6b283c, 0.6, 0), nx, -0.05, 0.315));
      // Curly pig tail!
      add(g, new THREE.TorusGeometry(0.075, 0.024, 8, 16), mat(0xff7aa3, 0.55, 0), 0, 0.44, -0.44, 0, Math.PI / 2, 0);
      return g;
    },
    monkey() {
      const g = new THREE.Group();
      const bm = mat(0x8d5524, 0.68, 0);
      const fm = mat(0xf3c68a, 0.68, 0);
      add(g, new THREE.SphereGeometry(0.27, 14, 12), bm, 0, 0.34, 0).scale.set(0.95, 1.1, 0.9);
      add(g, new THREE.SphereGeometry(0.18, 12, 10), fm, 0, 0.32, 0.14).scale.set(0.9, 1.0, 0.55);
      const h = new THREE.Group();
      h.position.set(0, 0.68, 0.06);
      add(h, new THREE.SphereGeometry(0.24, 16, 12), bm, 0, 0, 0);
      add(h, new THREE.SphereGeometry(0.18, 12, 10), fm, 0, -0.03, 0.12);
      addEyes(h, 0.08, 0.04, 0.23, 0.036, true, 0x5c3415);
      [-0.25, 0.25].forEach((ex) => {
        add(h, new THREE.SphereGeometry(0.095, 10, 10), bm, ex, 0.03, -0.02);
        add(h, new THREE.SphereGeometry(0.058, 8, 8), fm, ex, 0.03, 0.02);
      });
      g.add(h);
      const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.22, -0.22), new THREE.Vector3(0.22, 0.32, -0.44), new THREE.Vector3(0.28, 0.58, -0.36), new THREE.Vector3(0.18, 0.64, -0.28)]);
      add(g, new THREE.TubeGeometry(tailCurve, 14, 0.036, 8, false), bm, 0, 0, 0);
      return g;
    },
    frog() {
      const g = new THREE.Group();
      const fm = mat(0x36c94c, 0.38, 0.05);
      add(g, new THREE.SphereGeometry(0.32, 16, 12), fm, 0, 0.28, 0).scale.set(1.12, 0.76, 1.04);
      add(g, new THREE.SphereGeometry(0.25, 12, 10), mat(0xd4f7b5, 0.58, 0), 0, 0.22, 0.16);
      [-0.17, 0.17].forEach((ex) => {
        add(g, new THREE.SphereGeometry(0.115, 12, 10), fm, ex, 0.52, 0.12);
        add(g, new THREE.SphereGeometry(0.075, 10, 8), mat(0xffd93d, 0.3, 0), ex, 0.53, 0.18);
        add(g, new THREE.SphereGeometry(0.048, 8, 8), mat(0x1f2430, 0.15, 0), ex, 0.53, 0.235);
      });
      // Folded back legs
      [-0.28, 0.28].forEach((lx) => add(g, new THREE.SphereGeometry(0.15, 10, 8), fm, lx, 0.16, -0.1).scale.set(0.65, 0.85, 1.25));
      return g;
    },

    // --- BIRDS & BUGS ---
    duck() {
      const g = new THREE.Group();
      const ym = mat(0xffd93d, 0.38, 0.02);
      const bm = mat(0xff8414, 0.38, 0);
      add(g, new THREE.SphereGeometry(0.3, 16, 12), ym, 0, 0.32, 0).scale.set(0.95, 0.85, 1.24);
      add(g, new THREE.ConeGeometry(0.12, 0.22, 10), ym, 0, 0.42, -0.34, -1.0, 0, 0); // upturned duck tail
      add(g, new THREE.SphereGeometry(0.22, 16, 12), ym, 0, 0.62, 0.18);
      // Wide flat duck bill (accurate!)
      add(g, new THREE.SphereGeometry(0.13, 12, 10), bm, 0, 0.56, 0.42).scale.set(1.18, 0.38, 1.2);
      addEyes(g, 0.09, 0.66, 0.35, 0.036, true);
      [-0.27, 0.27].forEach((wx) => add(g, new THREE.SphereGeometry(0.14, 10, 10), mat(0xffc31a, 0.42, 0), wx, 0.34, -0.02).scale.set(0.4, 0.8, 1.3));
      // Webbed feet
      [-0.12, 0.12].forEach((fx) => add(g, new THREE.BoxGeometry(0.14, 0.04, 0.2), bm, fx, 0.02, 0.08));
      return g;
    },
    owl() {
      const g = new THREE.Group();
      const bm = mat(0x7c5033, 0.72, 0);
      add(g, new THREE.SphereGeometry(0.32, 16, 14), bm, 0, 0.42, 0).scale.set(0.96, 1.18, 0.92);
      add(g, new THREE.SphereGeometry(0.23, 14, 12), texMat(TEX.owlBelly(), 0.72, 0), 0, 0.36, 0.15).scale.set(1.0, 1.12, 0.55);
      [-0.12, 0.12].forEach((ex) => {
        add(g, new THREE.SphereGeometry(0.105, 10, 10), mat(0xffd94a, 0.32, 0), ex, 0.58, 0.24);
        add(g, new THREE.SphereGeometry(0.056, 8, 8), mat(0x1f2430, 0.16, 0), ex, 0.58, 0.315);
        add(g, new THREE.ConeGeometry(0.072, 0.17, 6), bm, ex * 1.4, 0.79, 0, 0, 0, ex > 0 ? -0.25 : 0.25);
      });
      add(g, new THREE.ConeGeometry(0.056, 0.14, 6), mat(0xff9a1a, 0.42, 0), 0, 0.48, 0.34, Math.PI / 2 + 0.3, 0, 0);
      [-0.29, 0.29].forEach((wx) => add(g, new THREE.SphereGeometry(0.15, 10, 10), mat(0x5c3822, 0.72, 0), wx, 0.42, -0.02).scale.set(0.38, 1.15, 0.85));
      [-0.1, 0.1].forEach((fx) => add(g, new THREE.BoxGeometry(0.1, 0.04, 0.14), mat(0xffa01a, 0.5, 0), fx, 0.03, 0.08));
      return g;
    },
    parrot() {
      const g = new THREE.Group();
      const rm = mat(0xe62b3e, 0.42, 0);
      add(g, new THREE.CapsuleGeometry(0.19, 0.32, 8, 12), rm, 0, 0.44, 0);
      add(g, new THREE.SphereGeometry(0.19, 14, 12), rm, 0, 0.7, 0.06);
      add(g, new THREE.SphereGeometry(0.13, 10, 10), mat(0x2ecc71, 0.45, 0), -0.21, 0.46, -0.02).scale.set(0.42, 1.45, 1.1);
      add(g, new THREE.SphereGeometry(0.13, 10, 10), mat(0x2b8aff, 0.45, 0), 0.21, 0.46, -0.02).scale.set(0.42, 1.45, 1.1);
      add(g, new THREE.ConeGeometry(0.075, 0.22, 8), mat(0xffd426, 0.38, 0), 0, 0.66, 0.28, Math.PI / 2 + 0.42, 0, 0);
      addEyes(g, 0.085, 0.74, 0.2, 0.034, false);
      add(g, new THREE.ConeGeometry(0.09, 0.42, 8), mat(0x2b8aff, 0.45, 0), 0, 0.14, -0.22, -0.55, 0, 0);
      return g;
    },
    chicken() {
      const g = new THREE.Group();
      const wm = mat(0xffffff, 0.62, 0);
      add(g, new THREE.SphereGeometry(0.3, 16, 12), wm, 0, 0.34, 0).scale.set(0.95, 0.9, 1.2);
      add(g, new THREE.SphereGeometry(0.19, 14, 12), wm, 0, 0.62, 0.18);
      // 3-lobed red comb + wattle!
      const redM = mat(0xef233c, 0.45, 0);
      [-0.06, 0.0, 0.06].forEach((cz, i) => add(g, new THREE.SphereGeometry(0.06 - Math.abs(i - 1) * 0.01, 8, 8), redM, 0, 0.82, 0.14 + cz));
      add(g, new THREE.SphereGeometry(0.045, 8, 8), redM, 0, 0.51, 0.35);
      add(g, new THREE.ConeGeometry(0.065, 0.15, 8), mat(0xffaa00, 0.4, 0), 0, 0.58, 0.38, Math.PI / 2, 0, 0);
      addEyes(g, 0.08, 0.64, 0.33, 0.032, false);
      [-0.1, 0.1].forEach((fx) => add(g, new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), mat(0xff9a1a, 0.5, 0), fx, 0.08, 0.02));
      return g;
    },
    bee() {
      const g = new THREE.Group();
      add(g, new THREE.SphereGeometry(0.28, 18, 14), texMat(TEX.bee(), 0.42, 0.04), 0, 0.44, 0).scale.set(0.95, 0.92, 1.38);
      const wm = new THREE.MeshStandardMaterial({ color: 0xe8f9ff, transparent: true, opacity: 0.78, roughness: 0.18 });
      [-0.22, 0.22].forEach((wx, i) => add(g, new THREE.SphereGeometry(0.19, 10, 8), wm, wx, 0.72, -0.04, 0, 0, i === 0 ? 0.5 : -0.5).scale.set(1.25, 0.16, 0.78));
      add(g, new THREE.ConeGeometry(0.045, 0.16, 6), mat(0x20222b, 0.5, 0), 0, 0.44, -0.44, -Math.PI / 2, 0, 0);
      [-0.08, 0.08].forEach((ax) => add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), mat(0x20222b), ax, 0.68, 0.3, 0.45, 0, ax > 0 ? -0.3 : 0.3));
      addEyes(g, 0.1, 0.48, 0.34, 0.042, true);
      return g;
    },

    // --- WATER ANIMALS ---
    fish() {
      const g = new THREE.Group();
      const body = add(g, new THREE.SphereGeometry(0.32, 18, 14), texMat(TEX.clownfish(), 0.34, 0.06), 0, 0.44, 0);
      body.scale.set(0.62, 0.92, 1.38);
      const finMat = mat(0xff8414, 0.38, 0.05);
      // Forked tail fin
      const tailShape = new THREE.Shape();
      tailShape.moveTo(0, 0); tailShape.lineTo(0.34, 0.28); tailShape.lineTo(0.18, 0); tailShape.lineTo(0.34, -0.28); tailShape.closePath();
      const tg = new THREE.ExtrudeGeometry(tailShape, { depth: 0.04, bevelEnabled: false });
      tg.center();
      add(g, tg, finMat, 0, 0.44, -0.52, 0, Math.PI / 2, 0);
      add(g, new THREE.SphereGeometry(0.18, 10, 8), finMat, 0, 0.72, -0.02).scale.set(0.22, 0.85, 1.35);
      addEyes(g, 0.165, 0.48, 0.28, 0.044, false);
      return g;
    },
    whale() {
      const g = new THREE.Group();
      const bm = mat(0x2685e6, 0.34, 0.08);
      add(g, new THREE.SphereGeometry(0.36, 20, 14), bm, 0, 0.4, 0).scale.set(0.95, 0.82, 1.42);
      add(g, new THREE.SphereGeometry(0.28, 16, 12), mat(0xe6f5ff, 0.52, 0), 0, 0.26, 0.14).scale.set(0.94, 0.62, 1.15);
      add(g, new THREE.SphereGeometry(0.18, 10, 8), bm, -0.34, 0.32, 0.12, 0, 0.25, 0.35).scale.set(1.25, 0.25, 0.62);
      add(g, new THREE.SphereGeometry(0.18, 10, 8), bm, 0.34, 0.32, 0.12, 0, -0.25, -0.35).scale.set(1.25, 0.25, 0.62);
      add(g, new THREE.ConeGeometry(0.24, 0.38, 10), bm, 0, 0.44, -0.58, Math.PI / 2, 0, 0).scale.set(1.6, 0.35, 1.0);
      addEyes(g, 0.22, 0.44, 0.36, 0.042, true);
      add(g, new THREE.ConeGeometry(0.075, 0.24, 8), mat(0x9be7ff, 0.2, 0), -0.07, 0.8, 0.02, 0, 0, 0.35);
      add(g, new THREE.ConeGeometry(0.075, 0.24, 8), mat(0x9be7ff, 0.2, 0), 0.07, 0.8, 0.02, 0, 0, -0.35);
      return g;
    },
    octopus() {
      const g = new THREE.Group();
      const pm = mat(0xff5294, 0.38, 0.05);
      add(g, new THREE.SphereGeometry(0.32, 18, 14), pm, 0, 0.56, 0).scale.set(0.96, 1.08, 0.96);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const arm = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * 0.16, 0.34, Math.sin(a) * 0.16),
          new THREE.Vector3(Math.cos(a) * 0.34, 0.2, Math.sin(a) * 0.34),
          new THREE.Vector3(Math.cos(a) * 0.44, 0.08, Math.sin(a) * 0.44)
        ]);
        add(g, new THREE.TubeGeometry(arm, 10, 0.058, 8, false), pm, 0, 0, 0);
      }
      addEyes(g, 0.12, 0.54, 0.28, 0.05, true);
      return g;
    },
    crab() {
      const g = new THREE.Group();
      const rm = mat(0xef3b3b, 0.34, 0.08);
      add(g, new THREE.SphereGeometry(0.32, 18, 12), rm, 0, 0.3, 0).scale.set(1.28, 0.62, 0.92);
      // Curved pincer claws + 6 jointed walking legs
      [-1, 1].forEach((s) => {
        add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.24, 6), rm, s * 0.38, 0.34, 0.16, 0.4, 0, s * -0.9);
        add(g, new THREE.SphereGeometry(0.14, 10, 10), rm, s * 0.46, 0.42, 0.32).scale.set(1.05, 0.72, 1.2);
        [0, 1, 2].forEach((li) => {
          add(g, new THREE.CylinderGeometry(0.025, 0.02, 0.28, 6), rm, s * 0.44, 0.18, -0.14 + li * 0.14, 0, 0, s * 0.9);
        });
        add(g, new THREE.CylinderGeometry(0.026, 0.026, 0.22, 6), rm, s * 0.14, 0.52, 0.12);
        add(g, new THREE.SphereGeometry(0.065, 8, 8), mat(0x1f2430, 0.18, 0), s * 0.14, 0.64, 0.13);
      });
      return g;
    },

    // --- FLOWERS, TREES & NATURE ---
    sunflower() { return makeFlowerStem(0.7, 0xffd026, texMat(TEX.sunflowerCenter(), 0.75, 0), 14, 0.58, 1.6); },
    tulip() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.036, 0.044, 0.58, 8), mat(0x2ea84e, 0.6, 0), 0, 0.29, 0);
      add(g, new THREE.SphereGeometry(0.22, 14, 12), mat(0xff4785, 0.4, 0), 0, 0.7, 0).scale.set(0.9, 1.25, 0.9);
      const pm = mat(0xff6ba0, 0.42, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(g, new THREE.SphereGeometry(0.14, 10, 8), pm, Math.cos(a) * 0.1, 0.78, Math.sin(a) * 0.1, Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25).scale.set(0.55, 1.45, 0.85);
      }
      add(g, new THREE.SphereGeometry(0.16, 8, 8), mat(0x3dc962, 0.55, 0), 0.15, 0.28, 0, 0, 0, -0.52).scale.set(1.5, 0.28, 0.72);
      return g;
    },
    rose() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.036, 0.044, 0.58, 8), mat(0x289643, 0.62, 0), 0, 0.29, 0);
      const rm1 = mat(0xd91c3f, 0.36, 0.05);
      const rm2 = mat(0xff4265, 0.38, 0.04);
      add(g, new THREE.SphereGeometry(0.16, 12, 10), rm1, 0, 0.74, 0);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        add(g, new THREE.SphereGeometry(0.13, 10, 8), i % 2 === 0 ? rm2 : rm1, Math.cos(a) * 0.14, 0.72, Math.sin(a) * 0.14).scale.set(0.85, 1.05, 0.62);
      }
      add(g, new THREE.SphereGeometry(0.13, 8, 8), mat(0x2ea84e, 0.55, 0), -0.14, 0.34, 0, 0, 0, 0.55).scale.set(1.4, 0.26, 0.7);
      return g;
    },
    daisy() { return makeFlowerStem(0.64, 0xffffff, mat(0xffc926, 0.52, 0), 12, 0.55, 1.65); },
    pine_tree() {
      const g = makeTreeBase(0x875126, 0.36, 0.12);
      add(g, new THREE.ConeGeometry(0.44, 0.48, 12), mat(0x1b8f56, 0.68, 0), 0, 0.48, 0);
      add(g, new THREE.ConeGeometry(0.34, 0.42, 12), mat(0x26b06b, 0.68, 0), 0, 0.72, 0);
      add(g, new THREE.ConeGeometry(0.22, 0.36, 12), mat(0x3ad482, 0.68, 0), 0, 0.94, 0);
      return g;
    },
    oak_tree() {
      const g = makeTreeBase(0x8c5629, 0.52, 0.13);
      [[0, 0.74, 0, 0.36, 0x2ec955], [-0.22, 0.62, 0.1, 0.24, 0x45de60], [0.22, 0.62, -0.06, 0.25, 0x20a84c], [0, 0.64, -0.2, 0.23, 0x28b852]].forEach((c) => {
        add(g, new THREE.SphereGeometry(c[3], 14, 12), mat(c[4], 0.7, 0), c[0], c[1], c[2]);
      });
      return g;
    },
    apple_tree() {
      const g = BUILDERS.oak_tree();
      const am = mat(0xef293a, 0.32, 0);
      [[0.22, 0.68, 0.24], [-0.2, 0.74, 0.2], [0.06, 0.92, 0.22], [-0.08, 0.58, 0.28]].forEach((p) => add(g, new THREE.SphereGeometry(0.075, 10, 10), am, p[0], p[1], p[2]));
      return g;
    },
    palm_tree() {
      const g = new THREE.Group();
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.06, 0.4, 0), new THREE.Vector3(0.14, 0.82, 0)]);
      add(g, new THREE.TubeGeometry(curve, 12, 0.085, 8, false), mat(0xb88246, 0.78, 0), 0, 0, 0);
      // Coconuts!
      [[0.08, 0.76, 0.09], [0.2, 0.76, 0.06], [0.14, 0.75, -0.09]].forEach((p) => add(g, new THREE.SphereGeometry(0.075, 8, 8), mat(0x6e4320, 0.8, 0), p[0], p[1], p[2]));
      const fm = mat(0x36c459, 0.58, 0);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        add(g, new THREE.SphereGeometry(0.22, 10, 8), fm, 0.14 + Math.cos(a) * 0.26, 0.84, Math.sin(a) * 0.26, 0, -a, -0.48).scale.set(1.75, 0.18, 0.52);
      }
      return g;
    },
    rock() {
      const g = new THREE.Group();
      add(g, new THREE.DodecahedronGeometry(0.36, 1), mat(0x8893ad, 0.84, 0.04), 0, 0.26, 0).scale.set(1.22, 0.78, 1.0);
      add(g, new THREE.DodecahedronGeometry(0.19, 0), mat(0x6f7a94, 0.86, 0), 0.28, 0.15, 0.16);
      return g;
    },
    leaf() {
      const g = new THREE.Group();
      const s = new THREE.Shape();
      s.moveTo(0, -0.34); s.quadraticCurveTo(0.34, -0.08, 0, 0.44); s.quadraticCurveTo(-0.34, -0.08, 0, -0.34);
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 });
      geo.center();
      add(g, geo, mat(0x38c95f, 0.46, 0), 0, 0.46, 0, -0.25, 0, -0.22);
      add(g, new THREE.CylinderGeometry(0.018, 0.022, 0.65, 6), mat(0x21803c, 0.6, 0), -0.04, 0.34, 0.03, -0.25, 0, -0.22);
      return g;
    },
    shell() {
      const g = new THREE.Group();
      const sm = mat(0xffcfbf, 0.32, 0.1);
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 0.34;
        add(g, new THREE.CylinderGeometry(0.06, 0.12, 0.42, 8), sm, Math.sin(a) * 0.2, 0.28, 0, 0.3, 0, -a);
      }
      add(g, new THREE.CylinderGeometry(0.12, 0.16, 0.1, 8), mat(0xffad96, 0.4, 0), 0, 0.1, -0.06);
      return g;
    },
    mushroom() {
      const g = new THREE.Group();
      add(g, lathe([[0.16, 0], [0.18, 0.14], [0.12, 0.42]], 14), mat(0xfff4e0, 0.72, 0), 0, 0, 0);
      add(g, new THREE.SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xef2b3d, 0.38, 0), 0, 0.38, 0);
      [[0.16, 0.58, 0.16], [-0.18, 0.56, 0.14], [0, 0.68, -0.12], [0.06, 0.54, -0.24]].forEach((p) => add(g, new THREE.SphereGeometry(0.065, 8, 8), mat(0xffffff, 0.48, 0), p[0], p[1], p[2]));
      return g;
    },

    // --- FOOD & JUNK ---
    milk() {
      const g = new THREE.Group();
      const body = makeRoundedBox(0.44, 0.58, 0.36, 0.05, mat(0xffffff, 0.42, 0));
      body.position.y = 0.32;
      g.add(body);
      add(g, new THREE.ConeGeometry(0.28, 0.22, 4), mat(0x33a3ff, 0.42, 0), 0, 0.72, 0, 0, Math.PI / 4, 0);
      add(g, new THREE.BoxGeometry(0.46, 0.2, 0.38), mat(0x33a3ff, 0.42, 0), 0, 0.3, 0);
      add(g, new THREE.CylinderGeometry(0.06, 0.06, 0.07, 10), mat(0x1f75e6, 0.35, 0), 0.1, 0.74, 0.1, 0.5, 0, 0);
      return g;
    },
    donut() {
      const g = new THREE.Group();
      add(g, new THREE.TorusGeometry(0.28, 0.125, 14, 24), mat(0xe39a54, 0.62, 0), 0, 0.36, 0, 0.65, 0, 0);
      add(g, new THREE.TorusGeometry(0.28, 0.11, 14, 24), mat(0xff62a3, 0.26, 0.06), 0, 0.41, 0.04, 0.65, 0, 0);
      // Colorful sprinkles!
      const spCols = [0xffe033, 0x38b6ff, 0x4ce06b, 0xffffff, 0x9b5de5];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        add(g, new THREE.CapsuleGeometry(0.018, 0.055, 4, 6), mat(spCols[i % spCols.length], 0.35, 0), Math.cos(a) * 0.28, 0.46 + Math.sin(a) * 0.18, 0.11 + Math.sin(a) * 0.12, 0.65, 0, a * 1.7);
      }
      return g;
    },
    cupcake() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.29, 0.2, 0.36, 16), mat(0xe8b574, 0.68, 0), 0, 0.18, 0);
      add(g, new THREE.TorusGeometry(0.27, 0.12, 10, 20), mat(0xff85b8, 0.4, 0), 0, 0.4, 0, Math.PI / 2, 0, 0);
      add(g, new THREE.TorusGeometry(0.18, 0.1, 10, 18), mat(0xffa8cc, 0.4, 0), 0, 0.54, 0, Math.PI / 2, 0, 0);
      add(g, new THREE.SphereGeometry(0.12, 12, 10), mat(0xffc2db, 0.4, 0), 0, 0.66, 0);
      add(g, new THREE.SphereGeometry(0.085, 10, 10), mat(0xef233c, 0.2, 0.12), 0, 0.82, 0);
      return g;
    },
    fries() {
      const g = new THREE.Group();
      const box = makeRoundedBox(0.42, 0.44, 0.24, 0.05, mat(0xef2b3d, 0.36, 0));
      box.position.y = 0.24;
      g.add(box);
      const fm = mat(0xffcf26, 0.52, 0);
      [-0.14, -0.07, 0, 0.07, 0.14].forEach((ox, i) => {
        add(g, new THREE.BoxGeometry(0.058, 0.38 + (i % 2) * 0.1, 0.058), fm, ox, 0.54, (i % 2 - 0.5) * 0.05, 0, 0, (i - 2) * -0.08);
      });
      return g;
    },
    lollipop() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.032, 0.032, 0.56, 8), mat(0xffffff, 0.38, 0), 0, 0.28, 0);
      add(g, new THREE.CylinderGeometry(0.27, 0.27, 0.11, 22), mat(0xff4799, 0.2, 0.12), 0, 0.66, 0, Math.PI / 2, 0, 0);
      add(g, new THREE.TorusGeometry(0.18, 0.032, 8, 20), mat(0xfff59d, 0.25, 0.1), 0, 0.66, 0.05);
      add(g, new THREE.TorusGeometry(0.09, 0.028, 8, 16), mat(0xffffff, 0.25, 0.1), 0, 0.66, 0.055);
      return g;
    },
    pizza_slice() {
      const g = new THREE.Group();
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.44); shape.lineTo(-0.36, -0.28); shape.lineTo(0.36, -0.28); shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
      geo.center();
      add(g, geo, mat(0xffcf33, 0.52, 0), 0, 0.44, 0, -0.22, 0, 0);
      add(g, new THREE.CylinderGeometry(0.072, 0.072, 0.78, 12), mat(0xd99645, 0.68, 0), 0, 0.14, 0.08, 0, 0, Math.PI / 2);
      [[-0.09, 0.34], [0.11, 0.32], [0, 0.53]].forEach((p) => add(g, new THREE.CylinderGeometry(0.064, 0.064, 0.04, 12), mat(0xe62b3e, 0.46, 0), p[0], p[1], 0.09, Math.PI / 2 - 0.22, 0, 0));
      add(g, new THREE.SphereGeometry(0.055, 8, 6), mat(0x2eb84a, 0.55, 0), -0.02, 0.42, 0.1).scale.set(1.2, 0.45, 0.75);
      return g;
    },

    // --- SHAPES & TOYS ---
    ball() {
      const g = new THREE.Group();
      add(g, new THREE.SphereGeometry(0.36, 22, 18), texMat(TEX.soccer(), 0.35, 0.04), 0, 0.36, 0);
      return g;
    },
    circle_disc() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.38, 0.38, 0.16, 28), mat(0x38b6ff, 0.32, 0.12), 0, 0.42, 0, Math.PI / 2 - 0.25, 0, 0);
      add(g, new THREE.TorusGeometry(0.38, 0.05, 10, 28), mat(0x147fd4, 0.32, 0.12), 0, 0.42, 0, -0.25, 0, 0);
      return g;
    },
    cube_block() {
      const g = new THREE.Group();
      const b = makeRoundedBox(0.56, 0.56, 0.56, 0.08, mat(0xff9436, 0.38, 0.05));
      b.position.y = 0.34; b.rotation.y = 0.45; g.add(b);
      return g;
    },
    toy_block() {
      const g = new THREE.Group();
      const b = makeRoundedBox(0.54, 0.54, 0.54, 0.07, mat(0xff5c8a, 0.42, 0));
      b.position.y = 0.32; b.rotation.y = 0.3; g.add(b);
      add(g, new THREE.TorusGeometry(0.18, 0.032, 6, 16), mat(0xffe066, 0.38, 0), 0, 0.32, 0.28, 0, 0.3, 0);
      return g;
    },
    gift_box() {
      const g = new THREE.Group();
      const b = makeRoundedBox(0.54, 0.5, 0.54, 0.06, mat(0xff52a0, 0.38, 0.05));
      b.position.y = 0.28; g.add(b);
      add(g, new THREE.BoxGeometry(0.6, 0.12, 0.12), mat(0xffd426, 0.32, 0.12), 0, 0.28, 0);
      add(g, new THREE.BoxGeometry(0.12, 0.58, 0.6), mat(0xffd426, 0.32, 0.12), 0, 0.28, 0);
      add(g, new THREE.TorusGeometry(0.11, 0.036, 8, 14), mat(0xffd426, 0.32, 0.12), -0.1, 0.6, 0, 0, 0, 0.4);
      add(g, new THREE.TorusGeometry(0.11, 0.036, 8, 14), mat(0xffd426, 0.32, 0.12), 0.1, 0.6, 0, 0, 0, -0.4);
      return g;
    },
    dice() {
      const g = new THREE.Group();
      const b = makeRoundedBox(0.52, 0.52, 0.52, 0.08, mat(0xffffff, 0.28, 0.05));
      b.position.y = 0.32; b.rotation.set(0.15, 0.5, 0); g.add(b);
      const dm = mat(0x1f2430, 0.25, 0);
      // 3 on front, 1 on top, 2 on right
      [[-0.12, 0.12], [0, 0], [0.12, -0.12]].forEach(([x, y]) => add(b, new THREE.SphereGeometry(0.048, 8, 8), dm, x, y, 0.265));
      add(b, new THREE.SphereGeometry(0.052, 8, 8), dm, 0, 0.265, 0);
      [[-0.09, -0.09], [0.09, 0.09]].forEach(([y, z]) => add(b, new THREE.SphereGeometry(0.048, 8, 8), dm, 0.265, y, z));
      return g;
    },
    pyramid() {
      const g = new THREE.Group();
      add(g, new THREE.ConeGeometry(0.42, 0.72, 4), mat(0xff52a0, 0.35, 0.06), 0, 0.38, 0, 0, Math.PI / 4, 0);
      return g;
    },
    party_hat() {
      const g = new THREE.Group();
      add(g, new THREE.ConeGeometry(0.32, 0.76, 20), mat(0x9b5de5, 0.4, 0.05), 0, 0.38, 0);
      add(g, new THREE.SphereGeometry(0.1, 10, 10), mat(0xffd426, 0.32, 0.12), 0, 0.8, 0);
      add(g, new THREE.TorusGeometry(0.31, 0.04, 8, 22), mat(0xffd426, 0.38, 0), 0, 0.06, 0, Math.PI / 2, 0, 0);
      return g;
    },
    heart_red() {
      const g = new THREE.Group();
      add(g, makeHeartGeometry(0.44), mat(0xef233c, 0.25, 0.12), 0, 0.44, 0);
      return g;
    },
    blue_balloon() {
      const g = new THREE.Group();
      const profile = [[0.01, 0.0], [0.08, 0.08], [0.24, 0.26], [0.32, 0.48], [0.26, 0.68], [0.01, 0.76]];
      add(g, lathe(profile, 22), mat(0x2685ff, 0.2, 0.14), 0, 0.16, 0);
      add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), mat(0xffffff, 0.5, 0), 0, 0.08, 0);
      return g;
    },
    blue_gem() {
      const g = new THREE.Group();
      add(g, new THREE.OctahedronGeometry(0.34, 0), mat(0x1f8aff, 0.14, 0.35, 0x1055bb), 0, 0.44, 0).scale.set(0.92, 1.25, 0.92);
      return g;
    },
    star_gold() {
      const g = new THREE.Group();
      add(g, makeStarGeometry(0.42, 0.19, 0.14), mat(0xffd426, 0.22, 0.28, 0xffa800), 0, 0.44, 0);
      return g;
    },
    cup() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.26, 0.22, 0.48, 20), mat(0x38b6ff, 0.32, 0.06), 0, 0.26, 0);
      add(g, new THREE.CylinderGeometry(0.22, 0.21, 0.06, 18), mat(0x6b3e26, 0.3, 0), 0, 0.48, 0);
      add(g, new THREE.TorusGeometry(0.14, 0.042, 8, 16, Math.PI), mat(0x38b6ff, 0.32, 0.06), 0.24, 0.28, 0, 0, 0, -Math.PI / 2);
      return g;
    },

    // --- VEHICLES (highly recognizable silhouettes!) ---
    car() {
      const g = new THREE.Group();
      const body = makeRoundedBox(0.86, 0.26, 0.46, 0.06, mat(0xef3340, 0.28, 0.18));
      body.position.y = 0.24; g.add(body);
      const cabin = makeRoundedBox(0.44, 0.24, 0.4, 0.06, mat(0xef3340, 0.28, 0.18));
      cabin.position.set(-0.04, 0.48, 0); g.add(cabin);
      add(g, new THREE.BoxGeometry(0.46, 0.17, 0.42), mat(0x88dcff, 0.16, 0.25), -0.04, 0.48, 0);
      // Headlights & taillights
      [-0.14, 0.14].forEach((z) => {
        add(g, new THREE.SphereGeometry(0.055, 8, 8), mat(0xfff49c, 0.2, 0, 0xffe066), 0.44, 0.26, z);
        add(g, new THREE.SphereGeometry(0.045, 8, 8), mat(0xff6b6b, 0.2, 0, 0xff2222), -0.44, 0.26, z);
      });
      const wm = mat(0x22262e, 0.72, 0), hub = mat(0xdde4ec, 0.25, 0.6);
      [[-0.26, 0.25], [0.26, 0.25], [-0.26, -0.25], [0.26, -0.25]].forEach((p) => {
        add(g, new THREE.CylinderGeometry(0.115, 0.115, 0.08, 16), wm, p[0], 0.115, p[1], Math.PI / 2, 0, 0);
        add(g, new THREE.CylinderGeometry(0.055, 0.055, 0.09, 12), hub, p[0], 0.115, p[1], Math.PI / 2, 0, 0);
      });
      return g;
    },
    bus() {
      const g = new THREE.Group();
      const body = makeRoundedBox(0.98, 0.48, 0.46, 0.06, mat(0xffc928, 0.32, 0.1));
      body.position.y = 0.35; g.add(body);
      [-0.28, -0.06, 0.16, 0.38].forEach((wx) => add(g, new THREE.BoxGeometry(0.16, 0.16, 0.49), mat(0x88dcff, 0.16, 0.2), wx, 0.44, 0));
      add(g, new THREE.BoxGeometry(0.05, 0.14, 0.34), mat(0x3a4152, 0.5, 0.3), 0.5, 0.22, 0);
      const wm = mat(0x22262e, 0.72, 0), hub = mat(0xdde4ec, 0.25, 0.6);
      [[-0.28, 0.25], [0.28, 0.25], [-0.28, -0.25], [0.28, -0.25]].forEach((p) => {
        add(g, new THREE.CylinderGeometry(0.115, 0.115, 0.08, 16), wm, p[0], 0.115, p[1], Math.PI / 2, 0, 0);
        add(g, new THREE.CylinderGeometry(0.055, 0.055, 0.09, 12), hub, p[0], 0.115, p[1], Math.PI / 2, 0, 0);
      });
      return g;
    },
    train() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.18, 0.18, 0.54, 16), mat(0x2c6ef2, 0.32, 0.18), 0.12, 0.38, 0, 0, 0, Math.PI / 2);
      const base = makeRoundedBox(0.92, 0.14, 0.44, 0.03, mat(0x22262e, 0.5, 0.25));
      base.position.y = 0.2; g.add(base);
      const cab = makeRoundedBox(0.36, 0.44, 0.44, 0.05, mat(0xef3340, 0.32, 0.12));
      cab.position.set(-0.26, 0.48, 0); g.add(cab);
      add(g, new THREE.BoxGeometry(0.42, 0.05, 0.5), mat(0x22262e, 0.45, 0.2), -0.26, 0.72, 0);
      add(g, new THREE.BoxGeometry(0.2, 0.16, 0.46), mat(0x9be7ff, 0.15, 0.2), -0.26, 0.54, 0);
      add(g, new THREE.CylinderGeometry(0.09, 0.06, 0.24, 12), mat(0x2d3748, 0.42, 0.4), 0.28, 0.62, 0);
      add(g, new THREE.SphereGeometry(0.09, 8, 8), mat(0xffffff, 0.9, 0), 0.28, 0.82, 0);
      add(g, new THREE.SphereGeometry(0.065, 8, 8), mat(0xffe066, 0.2, 0, 0xffc400), 0.4, 0.42, 0);
      const wm = mat(0x22262e, 0.68, 0);
      [[-0.28, 0.24], [0.02, 0.24], [0.28, 0.24], [-0.28, -0.24], [0.02, -0.24], [0.28, -0.24]].forEach((p) => add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12), wm, p[0], 0.1, p[1], Math.PI / 2, 0, 0));
      return g;
    },
    boat() {
      const g = new THREE.Group();
      const hullShape = new THREE.Shape();
      hullShape.moveTo(-0.46, 0.22); hullShape.lineTo(0.46, 0.22); hullShape.lineTo(0.32, 0); hullShape.lineTo(-0.34, 0); hullShape.closePath();
      const hg = new THREE.ExtrudeGeometry(hullShape, { depth: 0.36, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
      hg.center();
      add(g, hg, mat(0xb5652d, 0.6, 0), 0, 0.14, 0);
      add(g, new THREE.CylinderGeometry(0.028, 0.032, 0.72, 8), mat(0x7c4d26, 0.7, 0), -0.02, 0.6, 0);
      const sail = new THREE.Shape();
      sail.moveTo(0, 0); sail.lineTo(0.4, 0); sail.lineTo(0, 0.56); sail.closePath();
      add(g, new THREE.ExtrudeGeometry(sail, { depth: 0.028, bevelEnabled: false }), mat(0xffffff, 0.45, 0), 0.01, 0.34, -0.014);
      const jib = new THREE.Shape();
      jib.moveTo(0, 0); jib.lineTo(-0.26, 0); jib.lineTo(0, 0.42); jib.closePath();
      add(g, new THREE.ExtrudeGeometry(jib, { depth: 0.024, bevelEnabled: false }), mat(0xffcf26, 0.45, 0), -0.05, 0.34, -0.012);
      add(g, new THREE.BoxGeometry(0.18, 0.08, 0.02), mat(0xef3340, 0.4, 0), 0.07, 0.94, 0);
      return g;
    },
    submarine() {
      const g = new THREE.Group();
      add(g, new THREE.CapsuleGeometry(0.22, 0.54, 10, 16), mat(0xffc928, 0.28, 0.22), 0, 0.34, 0, 0, 0, Math.PI / 2);
      add(g, new THREE.CylinderGeometry(0.12, 0.14, 0.22, 12), mat(0xffb703, 0.3, 0.22), 0, 0.56, 0);
      const peri = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.64, 0), new THREE.Vector3(0, 0.8, 0), new THREE.Vector3(0.08, 0.8, 0)]);
      add(g, new THREE.TubeGeometry(peri, 8, 0.025, 6, false), mat(0x2d3748, 0.4, 0.4), 0, 0, 0);
      add(g, new THREE.BoxGeometry(0.06, 0.24, 0.3), mat(0xff9a1a, 0.35, 0.2), -0.44, 0.34, 0);
      [-0.18, 0, 0.18].forEach((ox) => add(g, new THREE.CylinderGeometry(0.062, 0.062, 0.05, 10), mat(0x9be7ff, 0.14, 0.25), ox, 0.35, 0.21, Math.PI / 2, 0, 0));
      return g;
    },
    ship() {
      const g = new THREE.Group();
      const hull = makeRoundedBox(0.98, 0.2, 0.46, 0.06, mat(0x1f3c88, 0.42, 0.1));
      hull.position.y = 0.22; g.add(hull);
      add(g, new THREE.BoxGeometry(0.96, 0.1, 0.44), mat(0xd93838, 0.45, 0.08), 0, 0.1, 0);
      const deck1 = makeRoundedBox(0.68, 0.2, 0.4, 0.04, mat(0xffffff, 0.42, 0));
      deck1.position.y = 0.42; g.add(deck1);
      const deck2 = makeRoundedBox(0.46, 0.16, 0.34, 0.04, mat(0xffffff, 0.42, 0));
      deck2.position.y = 0.58; g.add(deck2);
      [-0.1, 0.14].forEach((fx) => {
        add(g, new THREE.CylinderGeometry(0.08, 0.085, 0.24, 12), mat(0xef3340, 0.38, 0), fx, 0.74, 0);
        add(g, new THREE.CylinderGeometry(0.082, 0.082, 0.06, 12), mat(0x22262e, 0.5, 0), fx, 0.84, 0);
      });
      return g;
    },
    airplane() {
      const g = new THREE.Group();
      add(g, new THREE.CapsuleGeometry(0.14, 0.64, 10, 14), mat(0xffffff, 0.28, 0.16), 0, 0.44, 0, 0, 0, Math.PI / 2);
      add(g, new THREE.SphereGeometry(0.135, 10, 10), mat(0x38b6ff, 0.2, 0.2), 0.38, 0.47, 0).scale.set(0.85, 0.6, 0.9);
      add(g, new THREE.BoxGeometry(0.24, 0.045, 0.96), mat(0x2b8aff, 0.3, 0.14), 0, 0.42, 0);
      [-0.26, 0.26].forEach((ez) => add(g, new THREE.CylinderGeometry(0.065, 0.065, 0.2, 10), mat(0x4a5568, 0.35, 0.4), 0.04, 0.36, ez, 0, 0, Math.PI / 2));
      add(g, new THREE.BoxGeometry(0.18, 0.28, 0.045), mat(0xef3340, 0.32, 0.12), -0.36, 0.58, 0, 0, 0, 0.32);
      add(g, new THREE.BoxGeometry(0.16, 0.04, 0.4), mat(0xef3340, 0.32, 0.12), -0.36, 0.46, 0);
      return g;
    },
    helicopter() {
      const g = new THREE.Group();
      add(g, new THREE.SphereGeometry(0.24, 16, 12), mat(0x38c95f, 0.32, 0.1), 0.06, 0.42, 0).scale.set(1.22, 0.95, 0.95);
      add(g, new THREE.SphereGeometry(0.18, 12, 10), mat(0x9be7ff, 0.18, 0.22), 0.2, 0.44, 0);
      add(g, new THREE.CylinderGeometry(0.045, 0.075, 0.54, 8), mat(0x2ca84d, 0.38, 0), -0.38, 0.44, 0, 0, 0, Math.PI / 2);
      add(g, new THREE.BoxGeometry(0.04, 0.2, 0.04), mat(0x2d3748, 0.4, 0.3), -0.62, 0.46, 0.06); // tail rotor
      add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), mat(0x2d3748, 0.4, 0.3), 0.04, 0.68, 0);
      add(g, new THREE.BoxGeometry(0.94, 0.03, 0.085), mat(0x2d3748, 0.38, 0.3), 0.04, 0.77, 0);
      add(g, new THREE.BoxGeometry(0.085, 0.03, 0.94), mat(0x2d3748, 0.38, 0.3), 0.04, 0.77, 0);
      // Landing skids
      [-0.18, 0.18].forEach((sz) => add(g, new THREE.CylinderGeometry(0.024, 0.024, 0.6, 8), mat(0x2d3748, 0.5, 0.3), 0.06, 0.14, sz, 0, 0, Math.PI / 2));
      return g;
    },
    hot_air_balloon() {
      const g = new THREE.Group();
      const profile = [[0.08, 0.0], [0.22, 0.16], [0.36, 0.38], [0.34, 0.58], [0.20, 0.72], [0.01, 0.76]];
      add(g, lathe(profile, 24), texMat(TEX.balloonStripes(), 0.44, 0.02), 0, 0.3, 0);
      const basket = makeRoundedBox(0.24, 0.2, 0.24, 0.03, mat(0xc68642, 0.72, 0));
      basket.position.set(0, 0.12, 0);
      g.add(basket);
      [[-0.08, 0.08], [0.08, 0.08], [-0.08, -0.08], [0.08, -0.08]].forEach((p) => add(g, new THREE.CylinderGeometry(0.01, 0.01, 0.26, 4), mat(0x8d5524, 0.8, 0), p[0], 0.26, p[1]));
      return g;
    },

    // --- FARM TOOLS ---
    tractor() {
      const g = new THREE.Group();
      const body = makeRoundedBox(0.72, 0.28, 0.42, 0.05, mat(0x2eb84a, 0.35, 0.12));
      body.position.set(0.06, 0.3, 0); g.add(body);
      const cab = makeRoundedBox(0.34, 0.34, 0.38, 0.05, mat(0x22993c, 0.35, 0.12));
      cab.position.set(-0.16, 0.56, 0); g.add(cab);
      add(g, new THREE.BoxGeometry(0.28, 0.18, 0.4), mat(0x9be7ff, 0.18, 0.2), -0.16, 0.58, 0);
      const tire = mat(0x22262e, 0.75, 0), rim = mat(0xffd426, 0.3, 0.2);
      [-0.24, 0.24].forEach((z) => {
        add(g, new THREE.CylinderGeometry(0.21, 0.21, 0.12, 16), tire, -0.18, 0.21, z, Math.PI / 2, 0, 0);
        add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.13, 12), rim, -0.18, 0.21, z, Math.PI / 2, 0, 0);
        add(g, new THREE.CylinderGeometry(0.115, 0.115, 0.1, 14), tire, 0.28, 0.115, z * 0.9, Math.PI / 2, 0, 0);
        add(g, new THREE.CylinderGeometry(0.055, 0.055, 0.11, 10), rim, 0.28, 0.115, z * 0.9, Math.PI / 2, 0, 0);
      });
      add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.28, 8), mat(0x4a5568, 0.38, 0.4), 0.28, 0.54, 0);
      return g;
    },
    watering_can() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.24, 0.26, 0.44, 18), mat(0x38b6ff, 0.3, 0.18), 0, 0.24, 0);
      add(g, new THREE.CylinderGeometry(0.05, 0.072, 0.48, 10), mat(0x38b6ff, 0.3, 0.18), 0.32, 0.38, 0, 0, 0, -0.78);
      add(g, new THREE.CylinderGeometry(0.115, 0.055, 0.08, 14), mat(0xffd426, 0.28, 0.22), 0.5, 0.56, 0, 0, 0, -0.78);
      add(g, new THREE.TorusGeometry(0.18, 0.036, 8, 16, Math.PI * 1.25), mat(0xffd426, 0.32, 0.18), -0.24, 0.3, 0, 0, 0, Math.PI * 0.42);
      return g;
    },
    bucket() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.32, 0.24, 0.52, 20), mat(0xff8c2b, 0.36, 0.12), 0, 0.26, 0);
      add(g, new THREE.TorusGeometry(0.32, 0.032, 8, 22), mat(0xe06b0d, 0.38, 0.12), 0, 0.52, 0, Math.PI / 2, 0, 0);
      add(g, new THREE.TorusGeometry(0.31, 0.025, 8, 20, Math.PI), mat(0xd5dde8, 0.25, 0.6), 0, 0.52, 0);
      return g;
    },

    // --- MAN-MADE / HOME ---
    chair() {
      const g = new THREE.Group();
      const wm = mat(0xe08e3d, 0.56, 0);
      const seat = makeRoundedBox(0.52, 0.07, 0.48, 0.03, wm);
      seat.position.set(0, 0.34, 0);
      g.add(seat);
      [-0.18, 0, 0.18].forEach((bx) => add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), wm, bx, 0.55, -0.2));
      const back = makeRoundedBox(0.52, 0.08, 0.07, 0.03, wm);
      back.position.set(0, 0.76, -0.2);
      g.add(back);
      [[-0.2, 0.18], [0.2, 0.18], [-0.2, -0.18], [0.2, -0.18]].forEach((p) => add(g, new THREE.CylinderGeometry(0.036, 0.032, 0.34, 8), wm, p[0], 0.17, p[1]));
      return g;
    },
    book() {
      const g = new THREE.Group();
      const b = makeRoundedBox(0.52, 0.66, 0.16, 0.03, mat(0x3b63e8, 0.42, 0));
      b.position.y = 0.38; b.rotation.set(-0.22, 0.2, 0); g.add(b);
      add(b, new THREE.BoxGeometry(0.42, 0.58, 0.12), mat(0xfff9eb, 0.85, 0), 0.05, 0, 0);
      add(b, new THREE.BoxGeometry(0.28, 0.12, 0.04), mat(0xffd426, 0.35, 0.15), 0, 0.12, 0.09);
      add(b, new THREE.BoxGeometry(0.06, 0.18, 0.04), mat(0xef3340, 0.4, 0), 0.06, -0.34, 0.02); // bookmark ribbon
      return g;
    },
    robot() {
      const g = new THREE.Group();
      const bm = mat(0x8cc8e6, 0.26, 0.42);
      const torso = makeRoundedBox(0.46, 0.4, 0.32, 0.05, bm);
      torso.position.y = 0.36; g.add(torso);
      add(torso, new THREE.SphereGeometry(0.048, 8, 8), mat(0xff476f, 0.25, 0, 0xff2244), -0.1, 0.05, 0.17);
      add(torso, new THREE.SphereGeometry(0.048, 8, 8), mat(0xffd426, 0.25, 0, 0xffaa00), 0.04, 0.05, 0.17);
      add(torso, new THREE.BoxGeometry(0.26, 0.07, 0.04), mat(0x283244, 0.4, 0.2), 0, -0.08, 0.16);
      const head = makeRoundedBox(0.38, 0.3, 0.3, 0.05, mat(0xc2e6f7, 0.24, 0.4));
      head.position.y = 0.72; g.add(head);
      add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), bm, 0, 0.92, 0);
      add(g, new THREE.SphereGeometry(0.062, 10, 10), mat(0xff476f, 0.2, 0, 0xff2244), 0, 1.02, 0);
      [-0.1, 0.1].forEach((ex) => add(head, new THREE.SphereGeometry(0.052, 8, 8), mat(0x38d6ff, 0.14, 0, 0x00c2ff), ex, 0.03, 0.16));
      [-0.3, 0.3].forEach((ax) => add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.28, 8), bm, ax, 0.36, 0));
      [-0.13, 0.13].forEach((fx) => add(g, new THREE.BoxGeometry(0.14, 0.14, 0.2), mat(0x5b7391, 0.35, 0.4), fx, 0.07, 0.02));
      return g;
    },

    // --- DAY & NIGHT ---
    sun() {
      const g = new THREE.Group();
      add(g, new THREE.SphereGeometry(0.32, 20, 16), mat(0xffcf26, 0.28, 0, 0xffa800), 0, 0.46, 0);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        add(g, new THREE.ConeGeometry(0.072, 0.24, 6), mat(0xff9f0a, 0.32, 0, 0xff8800), Math.cos(a) * 0.45, 0.46 + Math.sin(a) * 0.45, 0, 0, 0, a - Math.PI / 2);
      }
      addEyes(g, 0.1, 0.5, 0.29, 0.038, true, 0x994d00);
      return g;
    },
    rainbow() {
      const g = new THREE.Group();
      [0xff477e, 0xff8c3b, 0xffe033, 0x4ce06b, 0x38b6ff, 0x9b5de5].forEach((col, i) => {
        add(g, new THREE.TorusGeometry(0.5 - i * 0.055, 0.036, 8, 28, Math.PI), mat(col, 0.36, 0), 0, 0.16, 0);
      });
      return g;
    },
    sunglasses() {
      const g = new THREE.Group();
      const fm = mat(0x1f2430, 0.24, 0.22);
      [-0.22, 0.22].forEach((ox) => {
        add(g, new THREE.CylinderGeometry(0.18, 0.18, 0.08, 18), fm, ox, 0.42, 0, Math.PI / 2, 0, 0);
        add(g, new THREE.CylinderGeometry(0.145, 0.145, 0.09, 18), mat(0x28548c, 0.1, 0.55), ox, 0.42, 0.01, Math.PI / 2, 0, 0);
        add(g, new THREE.BoxGeometry(0.05, 0.05, 0.36), fm, ox * 1.72, 0.45, -0.18); // temple arms
      });
      add(g, new THREE.BoxGeometry(0.16, 0.05, 0.07), fm, 0, 0.46, 0);
      return g;
    },
    kite() {
      const g = new THREE.Group();
      const s = new THREE.Shape();
      s.moveTo(0, 0.48); s.lineTo(0.32, 0.08); s.lineTo(0, -0.32); s.lineTo(-0.32, 0.08); s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });
      geo.center();
      add(g, geo, mat(0xff4d94, 0.38, 0), 0, 0.58, 0);
      add(g, new THREE.BoxGeometry(0.036, 0.78, 0.07), mat(0xffd426, 0.38, 0), 0, 0.58, 0);
      add(g, new THREE.BoxGeometry(0.62, 0.036, 0.07), mat(0xffd426, 0.38, 0), 0, 0.66, 0);
      add(g, new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), mat(0xffffff, 0.6, 0), 0, 0.12, 0);
      [0x38b6ff, 0xffe033, 0x4ce06b].forEach((bc, i) => add(g, new THREE.BoxGeometry(0.12, 0.05, 0.03), mat(bc, 0.4, 0), (i % 2 === 0 ? -0.04 : 0.04), 0.18 - i * 0.09, 0));
      return g;
    },
    moon() {
      const g = new THREE.Group();
      const s = new THREE.Shape();
      s.absarc(0, 0, 0.42, 0.35, Math.PI * 2 - 0.35, false);
      s.absarc(0.2, 0.04, 0.34, Math.PI * 2 - 0.7, 0.7, true);
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 });
      geo.center();
      add(g, geo, mat(0xffe066, 0.28, 0.18, 0xffd000), 0, 0.46, 0, 0, 0, 0.25);
      return g;
    },
    lantern() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.19, 0.2, 0.08, 14), mat(0x2d3748, 0.45, 0.35), 0, 0.1, 0);
      add(g, new THREE.SphereGeometry(0.24, 16, 12), mat(0xffc928, 0.22, 0, 0xffaa00), 0, 0.38, 0).scale.set(1.0, 1.18, 1.0);
      add(g, new THREE.ConeGeometry(0.23, 0.16, 14), mat(0x2d3748, 0.45, 0.35), 0, 0.68, 0);
      add(g, new THREE.TorusGeometry(0.085, 0.022, 6, 16), mat(0xffd426, 0.28, 0.35), 0, 0.81, 0);
      return g;
    },
    pillow() {
      const g = new THREE.Group();
      const p = makeRoundedBox(0.74, 0.28, 0.52, 0.1, mat(0xa78bfa, 0.8, 0));
      p.position.y = 0.26; p.rotation.x = 0.24; g.add(p);
      add(p, new THREE.BoxGeometry(0.76, 0.06, 0.54), mat(0xf0e9ff, 0.86, 0), 0, 0, 0);
      return g;
    },

    // --- WASTE & RECYCLING ---
    plastic_bottle() {
      const g = new THREE.Group();
      const bm = new THREE.MeshStandardMaterial({ color: 0x70dcff, transparent: true, opacity: 0.78, roughness: 0.12, metalness: 0.1 });
      const profile = [[0.18, 0], [0.19, 0.16], [0.16, 0.26], [0.19, 0.38], [0.18, 0.52], [0.075, 0.68], [0.075, 0.76]];
      add(g, lathe(profile, 20), bm, 0, 0, 0);
      add(g, new THREE.CylinderGeometry(0.086, 0.086, 0.1, 14), mat(0x1f75ff, 0.32, 0), 0, 0.78, 0);
      add(g, new THREE.CylinderGeometry(0.196, 0.196, 0.18, 20), mat(0x1f75ff, 0.38, 0), 0, 0.32, 0);
      return g;
    },
    soda_can() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.58, 20), texMat(TEX.sodaCan(), 0.22, 0.48), 0, 0.3, 0);
      add(g, new THREE.CylinderGeometry(0.185, 0.2, 0.07, 20), mat(0xe2e8f0, 0.18, 0.72), 0, 0.6, 0);
      add(g, new THREE.CylinderGeometry(0.19, 0.2, 0.06, 20), mat(0xe2e8f0, 0.18, 0.72), 0, 0.03, 0);
      return g;
    },
    cardboard_box() {
      const g = new THREE.Group();
      const b = makeRoundedBox(0.58, 0.46, 0.52, 0.04, texMat(TEX.cardboard(), 0.82, 0));
      b.position.y = 0.25; g.add(b);
      add(g, new THREE.BoxGeometry(0.12, 0.04, 0.54), mat(0xedd6b2, 0.68, 0), 0, 0.49, 0);
      return g;
    },
    apple_core() {
      const g = new THREE.Group();
      add(g, lathe([[0.12, 0.18], [0.075, 0.36], [0.12, 0.54]], 14), mat(0xf6e6c1, 0.68, 0), 0, 0, 0);
      // Tiny dark apple seeds visible on core!
      [-0.06, 0.06].forEach((sx) => add(g, new THREE.SphereGeometry(0.025, 6, 6), mat(0x3b2210, 0.5, 0), sx, 0.36, 0.075).scale.set(0.8, 1.35, 0.6));
      add(g, new THREE.SphereGeometry(0.24, 14, 10), mat(0xe62938, 0.38, 0), 0, 0.6, 0).scale.set(1.0, 0.54, 1.0);
      add(g, new THREE.SphereGeometry(0.24, 14, 10), mat(0xe62938, 0.38, 0), 0, 0.16, 0).scale.set(1.0, 0.54, 1.0);
      add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.18, 6), mat(0x6d4226, 0.8, 0), 0, 0.78, 0);
      return g;
    },
    banana_peel() {
      const g = new THREE.Group();
      const ym = mat(0xf5cf2e, 0.52, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.42, 0),
          new THREE.Vector3(Math.cos(a) * 0.24, 0.34, Math.sin(a) * 0.24),
          new THREE.Vector3(Math.cos(a) * 0.38, 0.08, Math.sin(a) * 0.38)
        ]);
        add(g, new THREE.TubeGeometry(curve, 12, 0.062, 8, false), ym, 0, 0, 0);
        add(g, new THREE.SphereGeometry(0.045, 6, 6), mat(0x5c3e18, 0.8, 0), Math.cos(a) * 0.38, 0.08, Math.sin(a) * 0.38);
      }
      add(g, new THREE.CylinderGeometry(0.04, 0.06, 0.16, 8), mat(0x6b4f21, 0.8, 0), 0, 0.48, 0);
      return g;
    },
    candy_wrapper() {
      const g = new THREE.Group();
      add(g, new THREE.SphereGeometry(0.22, 12, 10), mat(0xff5294, 0.22, 0.38), 0, 0.34, 0).scale.set(1.3, 0.72, 0.8);
      add(g, new THREE.ConeGeometry(0.16, 0.26, 6), mat(0xffd426, 0.28, 0.32), -0.34, 0.34, 0, 0, 0, -Math.PI / 2);
      add(g, new THREE.ConeGeometry(0.16, 0.26, 6), mat(0xffd426, 0.28, 0.32), 0.34, 0.34, 0, 0, 0, Math.PI / 2);
      return g;
    },
    broken_cup() {
      const g = new THREE.Group();
      add(g, new THREE.CylinderGeometry(0.24, 0.17, 0.52, 16), mat(0xeef2f6, 0.82, 0), 0, 0.26, 0, 0, 0, 0.18);
      add(g, new THREE.BoxGeometry(0.12, 0.24, 0.1), mat(0x8a99ad, 0.88, 0), 0.16, 0.38, 0.14, 0, 0, 0.5);
      return g;
    },
    old_sponge() {
      const g = new THREE.Group();
      const s = makeRoundedBox(0.56, 0.24, 0.38, 0.06, texMat(TEX.sponge(), 0.92, 0));
      s.position.y = 0.22; g.add(s);
      add(g, new THREE.BoxGeometry(0.58, 0.09, 0.4), mat(0x3f7848, 0.92, 0), 0, 0.36, 0);
      return g;
    }
  };

  function createObjectModel(modelId) {
    const fn = BUILDERS[modelId] || BUILDERS.star_gold;
    const raw = fn();
    const wrapper = new THREE.Group();
    wrapper.add(raw);

    const box = new THREE.Box3().setFromObject(raw);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.01);
    const target = 1.06;
    const scale = Math.min(1.42, Math.max(0.75, target / maxDim));
    raw.scale.setScalar(scale);

    box.setFromObject(raw);
    raw.position.y += (0.04 - box.min.y);

    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.74, 10, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 0.52;
    wrapper.add(hit);
    wrapper.userData.hitMesh = hit;
    wrapper.userData.visual = raw;
    return wrapper;
  }

  GG.Models = {
    createBasket,
    createPedestal,
    createObjectModel,
    makeStarGeometry,
    makeRoundedBox
  };
})(window.GardenGame = window.GardenGame || {});
