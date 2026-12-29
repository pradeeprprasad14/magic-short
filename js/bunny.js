/* Magic Sorting Garden - Animated 3D Intellia 360 Mascot */
(function (GG) {
  function makeCapLogoTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Fully transparent background so logo hugs the curved white cap seamlessly (no flat strip!)
    ctx.clearRect(0, 0, 512, 256);

    // Bold "intellia" wordmark
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0b2247';
    ctx.font = '800 104px Fredoka, Nunito, "Segoe UI", sans-serif';
    ctx.fillText('intellia', 256, 98);

    // Colorful "360" below wordmark
    ctx.font = '900 84px Fredoka, Nunito, "Segoe UI", sans-serif';
    ctx.fillStyle = '#1b85e6';
    ctx.fillText('3', 194, 182);
    ctx.fillStyle = '#ff8c1a';
    ctx.fillText('6', 256, 182);
    ctx.fillStyle = '#1b85e6';
    ctx.fillText('0', 318, 182);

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

    // Radiant golden sunburst center
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0.0, '#fffef2');
    grad.addColorStop(0.45, '#ffe794');
    grad.addColorStop(0.82, '#ffae1a');
    grad.addColorStop(1.0, '#d97700');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    // Subtle sparkle rays
    ctx.save();
    ctx.translate(128, 128);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
      ctx.lineTo(Math.cos(a) * 108, Math.sin(a) * 108);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp "360" emblem matching the uploaded mascot
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 84px Fredoka, Nunito, "Segoe UI", sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('360', 128, 134);
    ctx.fillStyle = '#0e6fd9';
    ctx.fillText('3', 78, 134);
    ctx.fillStyle = '#f26d00';
    ctx.fillText('6', 128, 134);
    ctx.fillStyle = '#0e6fd9';
    ctx.fillText('0', 178, 134);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function makeStarSparkGeo(r) {
    const s = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.32;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 });
    geo.center();
    return geo;
  }

  // Exported as createBunny to keep full compatibility with the existing game engine
  function createBunny() {
    const root = new THREE.Group();

    // Exact Intellia 360 mascot palette from reference image
    const navyMat   = new THREE.MeshStandardMaterial({ color: 0x0b234a, roughness: 0.52, metalness: 0.08 });
    const navyDark  = new THREE.MeshStandardMaterial({ color: 0x071836, roughness: 0.6, metalness: 0.1 });
    const whiteMat  = new THREE.MeshStandardMaterial({ color: 0xf7f9fc, roughness: 0.48, metalness: 0.02 });
    const goldMat   = new THREE.MeshStandardMaterial({ color: 0xffc424, roughness: 0.2, metalness: 0.65, emissive: 0xff9400, emissiveIntensity: 0.45 });
    const glowGold  = new THREE.MeshStandardMaterial({ color: 0xffe45c, roughness: 0.16, metalness: 0.45, emissive: 0xffaa00, emissiveIntensity: 0.85 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff8514, roughness: 0.42, metalness: 0.05 });
    const eyeMat    = new THREE.MeshStandardMaterial({ color: 0x07152e, roughness: 0.12, metalness: 0.18 });
    const irisMat   = new THREE.MeshStandardMaterial({ color: 0x1e66b8, roughness: 0.18, metalness: 0.1 });
    const shineMat  = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat  = new THREE.MeshStandardMaterial({ color: 0xff9fb0, roughness: 0.65 });
    const noseMat   = new THREE.MeshStandardMaterial({ color: 0x0f1a2e, roughness: 0.22, metalness: 0.12 });
    const mouthMat  = new THREE.MeshStandardMaterial({ color: 0x5c1a24, roughness: 0.5 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xff6b7a, roughness: 0.5 });

    // Body group (squashes & stretches for hops!)
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // Slightly slimmer, sleeker sporty navy suit torso (clean, no black outline shell)
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 18), navyMat);
    torso.scale.set(0.76, 1.14, 0.72);
    torso.position.y = 0.96;
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyGroup.add(torso);

    // Medallion strap & glowing golden 360 chest emblem hugging slimmer chest
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.044, 8, 24, Math.PI * 1.15), navyDark);
    strap.rotation.x = 0.65;
    strap.rotation.z = Math.PI * 0.92;
    strap.position.set(0, 1.28, 0.27);
    bodyGroup.add(strap);

    const medalGroup = new THREE.Group();
    medalGroup.position.set(0, 1.02, 0.45);
    const medalRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 12, 28), glowGold);
    medalRim.castShadow = true;
    medalGroup.add(medalRim);
    const medalBack = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.055, 26), goldMat);
    medalBack.rotation.x = Math.PI / 2;
    medalGroup.add(medalBack);
    const medalFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.218, 28),
      new THREE.MeshBasicMaterial({ map: makeMedallionTexture() })
    );
    medalFace.position.z = 0.032;
    medalGroup.add(medalFace);
    bodyGroup.add(medalGroup);

    // Slightly slimmer legs & crisp sporty orange/navy/white sneakers!
    [-0.19, 0.19].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.128, 0.28, 8, 12), navyMat);
      leg.position.set(lx, 0.38, 0);
      leg.castShadow = true;
      bodyGroup.add(leg);

      const shoe = new THREE.Group();
      shoe.position.set(lx, 0.14, 0.11);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.095, 0.52), whiteMat);
      sole.position.y = -0.04;
      sole.castShadow = true;
      sole.receiveShadow = true;
      shoe.add(sole);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), orangeMat);
      upper.scale.set(0.92, 0.72, 1.52);
      upper.position.set(0, 0.065, 0.02);
      upper.castShadow = true;
      shoe.add(upper);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), whiteMat);
      toe.scale.set(0.94, 0.56, 0.9);
      toe.position.set(0, 0.05, 0.16);
      shoe.add(toe);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.055, 0.15), navyMat);
      stripe.position.set(0, 0.075, 0.02);
      shoe.add(stripe);
      [0.06, 0.12].forEach((lz) => {
        const lace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.032), whiteMat);
        lace.position.set(0, 0.15, lz);
        shoe.add(lace);
      });
      bodyGroup.add(shoe);
    });

    // Slimmer sporty arms with orange sleeve cuffs & crisp white cartoon gloves!
    function makeArm(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.42, 1.28, 0.05);
      const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.118, 0.36, 8, 12), navyMat);
      sleeve.position.set(side * 0.16, -0.14, 0.06);
      sleeve.rotation.z = side * 0.82;
      sleeve.castShadow = true;
      pivot.add(sleeve);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.04, 8, 18), orangeMat);
      cuff.position.set(side * 0.31, -0.26, 0.11);
      cuff.rotation.y = Math.PI / 2;
      cuff.rotation.x = side * 0.72;
      pivot.add(cuff);

      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), whiteMat);
      glove.scale.set(1.02, 0.92, 0.85);
      glove.position.set(side * 0.41, -0.33, 0.14);
      glove.castShadow = true;
      pivot.add(glove);

      const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), whiteMat);
      thumb.position.set(side * 0.37, -0.22, 0.21);
      pivot.add(thumb);

      bodyGroup.add(pivot);
      return pivot;
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Sleeker, well-proportioned head group with navy bear-eared hood + Intellia 360 cap!
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.08, 0.03);
    headGroup.scale.set(0.95, 1.0, 0.94);
    bodyGroup.add(headGroup);

    // Outer deep navy rounded hood shell (clean, no black outline shell)
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.66, 26, 20), navyMat);
    hood.scale.set(1.04, 0.96, 0.96);
    hood.position.set(0, 0, -0.02);
    hood.castShadow = true;
    hood.receiveShadow = true;
    headGroup.add(hood);

    // Snow-white inner face oval poking cleanly out of hood
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.56, 26, 20), whiteMat);
    face.scale.set(1.0, 0.88, 0.56);
    face.position.set(0, -0.08, 0.38);
    face.receiveShadow = true;
    headGroup.add(face);

    // Big adorable glowing round bear ears with golden halo rings!
    function makeEar(side) {
      const ep = new THREE.Group();
      ep.position.set(side * 0.56, 0.5, -0.04);
      const outer = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), navyMat);
      outer.scale.set(1.0, 1.0, 0.62);
      outer.castShadow = true;
      ep.add(outer);

      const darkInner = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), navyDark);
      darkInner.scale.set(1.0, 1.0, 0.38);
      darkInner.position.z = 0.09;
      ep.add(darkInner);

      const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.042, 10, 26), glowGold);
      goldRing.position.z = 0.145;
      ep.add(goldRing);

      headGroup.add(ep);
      return ep;
    }
    const leftEar = makeEar(-1);
    const rightEar = makeEar(1);

    // White baseball cap crown strictly larger than hood so zero navy pokes through!
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.71, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.39),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 })
    );
    capDome.scale.set(1.04, 0.98, 1.02);
    capDome.position.set(0, 0.07, 0.0);
    capDome.castShadow = true;
    headGroup.add(capDome);

    // Curved transparent logo decal strictly outside capDome (zero clipping or strip!)
    const capPhiLen = Math.PI * 0.42;
    const capLogo = new THREE.Mesh(
      new THREE.SphereGeometry(0.73, 24, 16, Math.PI * 0.5 - capPhiLen / 2, capPhiLen, Math.PI * 0.14, Math.PI * 0.22),
      new THREE.MeshBasicMaterial({
        map: makeCapLogoTexture(),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      })
    );
    capLogo.scale.set(1.04, 0.98, 1.02);
    capLogo.position.set(0, 0.07, 0.0);
    headGroup.add(capLogo);

    // Real sculpted rounded navy visor bill sticking forward ABOVE the eyebrows (never crosses eyes!)
    const billShape = new THREE.Shape();
    billShape.moveTo(-0.46, 0);
    billShape.quadraticCurveTo(-0.42, 0.44, 0, 0.48);
    billShape.quadraticCurveTo(0.42, 0.44, 0.46, 0);
    billShape.quadraticCurveTo(0, -0.08, -0.46, 0);
    const billGeo = new THREE.ExtrudeGeometry(billShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.02,
      bevelThickness: 0.02
    });
    const brim = new THREE.Mesh(billGeo, navyMat);
    brim.rotation.x = Math.PI / 2 + 0.06;
    brim.position.set(0, 0.34, 0.52);
    brim.castShadow = true;
    headGroup.add(brim);

    // Big sparkling expressive eyes with blue lower iris & double catchlights!
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.21, -0.03, 0.695);
    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.21, -0.03, 0.695);
    [leftEyeGroup, rightEyeGroup].forEach((eg) => {
      const whiteBg = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 12), whiteMat);
      whiteBg.scale.set(0.95, 1.08, 0.42);
      eg.add(whiteBg);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), eyeMat);
      pupil.scale.set(0.96, 1.08, 0.52);
      pupil.position.set(0, -0.005, 0.034);
      eg.add(pupil);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), irisMat);
      iris.scale.set(0.92, 0.58, 0.38);
      iris.position.set(0, -0.046, 0.056);
      eg.add(iris);
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), shineMat);
      s1.position.set(0.032, 0.04, 0.09);
      eg.add(s1);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.019, 6, 6), shineMat);
      s2.position.set(-0.03, -0.03, 0.09);
      eg.add(s2);
      headGroup.add(eg);
    });

    // Friendly dark navy eyebrows positioned cleanly above eyes & below visor
    [-0.21, 0.21].forEach((bx) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.095, 4, 8), navyMat);
      brow.position.set(bx, 0.16, 0.71);
      brow.rotation.z = Math.PI / 2 + (bx > 0 ? -0.18 : 0.18);
      headGroup.add(brow);
    });

    // Soft rosy cheeks
    [-0.34, 0.34].forEach((cx) => {
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.092, 10, 8), blushMat);
      blush.scale.set(1.25, 0.62, 0.4);
      blush.position.set(cx, -0.17, 0.645);
      headGroup.add(blush);
    });

    // Cute rounded dark button nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), noseMat);
    nose.scale.set(1.25, 0.85, 0.8);
    nose.position.set(0, -0.14, 0.745);
    headGroup.add(nose);

    // Warm open happy smile + tongue
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14, Math.PI, Math.PI), mouthMat);
    mouth.position.set(0, -0.24, 0.71);
    headGroup.add(mouth);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), tongueMat);
    tongue.scale.set(1.1, 0.55, 0.45);
    tongue.position.set(0, -0.285, 0.718);
    headGroup.add(tongue);

    // Floating golden 4-point sparkles around the mascot (from cover image!)
    const sparkles = [];
    const sparkGeo = makeStarSparkGeo(0.14);
    [[-0.95, 1.55, 0.25], [0.98, 1.32, 0.22], [0.85, 2.55, 0.18]].forEach((p) => {
      const sp = new THREE.Mesh(sparkGeo, glowGold);
      sp.position.set(p[0], p[1], p[2]);
      sp.userData.baseY = p[1];
      sp.userData.phase = Math.random() * Math.PI * 2;
      bodyGroup.add(sp);
      sparkles.push(sp);
    });

    // Unlockable Royal Golden Crown for Grand Master!
    const crown = new THREE.Group();
    crown.position.set(0, 0.76, 0.02);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.16, 16), goldMat);
    crown.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), goldMat);
      spike.position.set(Math.cos(a) * 0.2, 0.17, Math.sin(a) * 0.2);
      crown.add(spike);
    }
    crown.visible = false;
    headGroup.add(crown);

    // Animation state
    let mood = 'wave';
    let moodTimer = 0;
    let blinkTimer = 2.6;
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
        if (blinkTimer <= 0) blinkTimer = 2.4 + Math.random() * 2.5;
      }
      leftEyeGroup.scale.y = eyeScaleY;
      rightEyeGroup.scale.y = eyeScaleY;

      let hopY = Math.abs(Math.sin(time * 2.0)) * 0.05;
      let squash = 1.0 + Math.sin(time * 2.0) * 0.022;
      let headTilt = Math.sin(time * 1.4) * 0.05;
      let headNod = Math.sin(time * 2.0) * 0.03;
      let lArmZ = 0.18 + Math.sin(time * 2.2) * 0.06;
      let rArmZ = -0.18 - Math.sin(time * 2.2) * 0.06;
      let earWag = Math.sin(time * 2.4) * 0.05;

      if (mood === 'wave') {
        hopY = Math.abs(Math.sin(time * 2.8)) * 0.08;
        lArmZ = 0.15;
        rArmZ = 1.35 + Math.sin(time * 8.5) * 0.32;
        headTilt = 0.06 + Math.sin(time * 2.2) * 0.04;
        earWag = Math.sin(time * 3.8) * 0.08;
      } else if (mood === 'cheer') {
        hopY = Math.abs(Math.sin(time * 8.5)) * 0.62;
        squash = 1.0 + Math.sin(time * 8.5) * 0.08;
        lArmZ = -1.45 - Math.sin(time * 11.0) * 0.22;
        rArmZ = 1.45 + Math.sin(time * 11.0) * 0.22;
        earWag = Math.sin(time * 10.0) * 0.12;
      } else if (mood === 'think') {
        headTilt = 0.22 + Math.sin(time * 3.0) * 0.05;
        headNod = -0.06;
        rArmZ = 0.95;
        earWag = -0.08;
      } else if (mood === 'celebrate') {
        hopY = Math.abs(Math.sin(time * 7.2)) * 0.72;
        squash = 1.0 + Math.sin(time * 7.2) * 0.09;
        lArmZ = -1.55 - Math.sin(time * 11.0) * 0.3;
        rArmZ = 1.55 + Math.sin(time * 11.0) * 0.3;
        headTilt = Math.sin(time * 5.0) * 0.14;
        earWag = Math.sin(time * 9.0) * 0.14;
      }

      bodyGroup.position.y = hopY;
      bodyGroup.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      headGroup.rotation.z = headTilt;
      headGroup.rotation.x = headNod;
      leftArm.rotation.z = lArmZ;
      rightArm.rotation.z = rArmZ;
      leftEar.rotation.z = -earWag;
      rightEar.rotation.z = earWag;
      sparkles.forEach((sp) => {
        sp.position.y = sp.userData.baseY + Math.sin(time * 3.0 + sp.userData.phase) * 0.12;
        const sc = 0.85 + Math.sin(time * 4.5 + sp.userData.phase) * 0.22;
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
