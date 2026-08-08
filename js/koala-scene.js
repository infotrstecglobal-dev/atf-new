/* ============================================================
   ART-TECH FUZION — 3D Koala Hero Scene (Three.js)
   A stylized premium koala sitting at a glowing laptop,
   typing and producing a floating 3D website UI.
   Neon blue + leaf-green lighting to match the brand.
   ============================================================ */

(function () {
  'use strict';

  const canvasEl = document.getElementById('koala-canvas');
  if (!canvasEl) return;

  // WebGL support guard
  const isWebGLAvailable = (() => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  })();

  if (!isWebGLAvailable || typeof THREE === 'undefined') {
    // Fallback: show a styled static placeholder hint
    canvasEl.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:center;height:100%;text-align:center;' +
      'color:#b0b0b0;font-size:0.95rem;padding:1rem;font-family:Inter,sans-serif;">' +
      '3D Koala preview requires WebGL.<br>Open in a modern desktop browser, or embed your Spline scene here.' +
      '</div>';
    return;
  }

  // ---------- Scene ----------
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 1.4, 7.2);
  camera.lookAt(0, 1.1, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  function resize() {
    const w = canvasEl.clientWidth || 600;
    const h = canvasEl.clientHeight || 480;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- Colors ----------
  const C = {
    koalaBody: 0x9aa7b8,
    koalaDark: 0x7d8ba0,
    koalaBelly: 0xc7d0dd,
    earInner: 0xe8d5e6,
    blue: 0x00a3ff,
    blueDeep: 0x0055ff,
    green: 0x00ff88,
    screen: 0x0b2d63,
    laptop: 0x1a2333,
  };

  // ---------- Lighting ----------
  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xbfd4ff, 1.0);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  // Neon blue light — emitted by the laptop screen
  const neonBlue = new THREE.PointLight(0x00a3ff, 2.6, 12, 2);
  neonBlue.position.set(0.4, 1.3, 1.6);
  scene.add(neonBlue);

  // Neon green light — rim light from the side
  const neonGreen = new THREE.PointLight(0x00ff88, 1.8, 10, 2);
  neonGreen.position.set(-3.4, 0.6, 1.8);
  scene.add(neonGreen);

  // Soft back fill
  const backFill = new THREE.PointLight(0x0055ff, 1.2, 10, 2);
  backFill.position.set(0, 0.2, -3.4);
  scene.add(backFill);

  // ---------- Helpers ----------
  function sphere(color, radius, sx, sy, sz) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 24),
      new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.55,
        metalness: 0.05,
      })
    );
    if (sx || sy || sz) m.scale.set(sx || 1, sy || 1, sz || 1);
    return m;
  }

  function capsuleShape(color, radius, length) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color, roughness: 0.6, metalness: 0.05,
    });
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 12), mat);
    mid.position.y = -length / 2 - radius;
    group.add(mid);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 12), mat);
    cap.position.y = -length - radius;
    group.add(cap);
    return group;
  }

  function glowDisc(color, radius) {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 32),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.9,
        roughness: 0.3,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
      })
    );
    return m;
  }

  // ---------- Koala Group ----------
  const koala = new THREE.Group();

  // Body (ellipsoid)
  const body = sphere(C.koalaBody, 0.52, 1, 0.92, 0.72);
  body.position.set(0, 0.92, 0);
  body.castShadow = true;
  koala.add(body);

  // Belly patch
  const belly = sphere(C.koalaBelly, 0.42, 0.88, 0.8, 0.5);
  belly.position.set(0, 0.95, 0.28);
  koala.add(belly);

  // Legs (thick bottom spheres)
  const legL = sphere(C.koalaDark, 0.2, 1, 0.7, 1);
  legL.position.set(-0.24, 0.42, 0.12);
  const legR = sphere(C.koalaDark, 0.2, 1, 0.7, 1);
  legR.position.set(0.24, 0.42, 0.12);
  koala.add(legL, legR);

  // Feet
  const footL = sphere(C.koalaDark, 0.13, 1.15, 0.6, 0.9);
  footL.position.set(-0.3, 0.24, 0.3);
  const footR = sphere(C.koalaDark, 0.13, 1.15, 0.6, 0.9);
  footR.position.set(0.3, 0.24, 0.3);
  koala.add(footL, footR);

  // Head group (allows tilt)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.42, 0);
  koala.add(headGroup);

  const head = sphere(C.koalaBody, 0.42, 0.98, 0.86, 0.84);
  head.castShadow = true;
  headGroup.add(head);

  // Ears — fluffy circles with inner glow
  function makeEar(x) {
    const earGroup = new THREE.Group();
    const outer = sphere(C.koalaDark, 0.24, 0.5, 0.5, 0.3);
    outer.rotation.z = Math.PI / 2;
    outer.position.set(x * 0.2, 0, 0);
    earGroup.add(outer);

    const inner = sphere(C.earInner, 0.16, 0.45, 0.45, 0.25);
    inner.rotation.z = Math.PI / 2;
    inner.position.set(x * 0.2, 0, 0.12);
    earGroup.add(inner);

    const greenGlow = glowDisc(C.green, 0.09);
    greenGlow.position.set(x * 0.2, 0, 0.16);
    greenGlow.rotation.y = Math.PI / 2;
    earGroup.add(greenGlow);

    earGroup.position.set(x * 0.4, 0.12, -0.02);
    return earGroup;
  }

  headGroup.add(makeEar(-1));
  headGroup.add(makeEar(1));

  // Snout
  const snout = sphere(0xc9d3e0, 0.24, 1.2, 0.8, 0.7);
  snout.position.set(0, -0.06, 0.34);
  headGroup.add(snout);

  // Nose (dark oval) + green leaf accent line
  const nose = sphere(0x161d2b, 0.13, 1, 0.72, 1);
  nose.position.set(0, -0.02, 0.48);
  headGroup.add(nose);

  const noseGlow = glowDisc(0x00a3ff, 0.05);
  noseGlow.position.set(0, -0.02, 0.56);
  noseGlow.rotation.x = 0;
  headGroup.add(noseGlow);

  // Eyes — white with blue pupils
  const eyeGroup = new THREE.Group();
  function makeEye(x) {
    const whiteE = sphere(0xffffff, 0.09, 1, 1.05, 0.5);
    whiteE.position.set(x * 0.16, 0.05, 0.02);
    eyeGroup.add(whiteE);
    const pupil = sphere(0x001433, 0.045, 1, 1.05, 1);
    pupil.position.set(x * 0.16, 0.05, 0.05);
    eyeGroup.add(pupil);
    const spark = sphere(0x00ff88, 0.018);
    spark.position.set(x * 0.16 + 0.02, 0.075, 0.065);
    eyeGroup.add(spark);
  }
  makeEye(-1);
  makeEye(1);
  eyeGroup.position.set(0, 0.1, 0.42);
  headGroup.add(eyeGroup);

  // Cheeks
  const cheekL = sphere(0x8fc8ff, 0.05, 1, 0.7, 1);
  cheekL.position.set(-0.24, -0.06, 0.4);
  const cheekR = sphere(0x8fc8ff, 0.05, 1, 0.7, 1);
  cheekR.position.set(0.24, -0.06, 0.4);
  headGroup.add(cheekL, cheekR);

  // Arms (shoulder pivots so we can animate typing)
  function makeArm(x, z) {
    const pivot = new THREE.Group();
    const shoulder = sphere(C.koalaDark, 0.14);
    shoulder.position.set(0, -0.02, 0);
    pivot.add(shoulder);

    const upper = capsuleShape(C.koalaBody, 0.1, 0.18);
    upper.position.set(0, -0.16, 0.05);
    upper.rotation.x = -0.5;
    pivot.add(upper);

    const hand = sphere(C.koalaDark, 0.11, 1, 0.8, 0.8);
    hand.position.set(0, -0.26, 0.14);
    pivot.add(hand);

    pivot.position.set(x * 0.34, 1.02, z);
    return pivot;
  }

  const armL = makeArm(-1, 0.22);
  const armR = makeArm(1, 0.22);
  koala.add(armL, armR);

  // Little leaf on top of the head (brand accent)
  const leafGroup = new THREE.Group();
  const leafGeo = new THREE.CircleGeometry(0.09, 6);
  const leafMat = new THREE.MeshStandardMaterial({
    color: C.green,
    emissive: C.green,
    emissiveIntensity: 0.7,
    side: THREE.DoubleSide,
  });
  const leaf1 = new THREE.Mesh(leafGeo, leafMat);
  leaf1.rotation.z = -0.6;
  leaf1.position.set(0, 0, 0);
  const leaf2 = new THREE.Mesh(leafGeo, leafMat);
  leaf2.rotation.z = 0.6;
  leaf2.position.set(0.1, 0.02, 0);
  leafGroup.add(leaf1, leaf2);
  leafGroup.position.set(0.04, 0.46, -0.02);
  headGroup.add(leafGroup);

  koala.position.set(0, 0, 0.4);
  scene.add(koala);

  // ---------- Desk + Laptop ----------
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.08, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x11141c, roughness: 0.85, metalness: 0.2 })
  );
  desk.position.set(0, 0.16, 0.4);
  desk.receiveShadow = true;
  scene.add(desk);

  // Glow strip on desk edge
  const deskGlowMat = new THREE.MeshStandardMaterial({
    color: C.blue,
    emissive: C.blue,
    emissiveIntensity: 1.4,
  });
  const deskGlow = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.02, 0.02), deskGlowMat);
  deskGlow.position.set(0, 0.24, 1.49);
  scene.add(deskGlow);

  const laptop = new THREE.Group();

  // Base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.09, 1.05),
    new THREE.MeshStandardMaterial({ color: C.laptop, roughness: 0.4, metalness: 0.55 })
  );
  base.position.set(0, 0.12, 0.1);
  base.castShadow = true;
  laptop.add(base);

  // Keyboard glow
  const keyMat = new THREE.MeshStandardMaterial({
    color: C.green,
    emissive: C.green,
    emissiveIntensity: 0.85,
  });
  const keys = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.012, 0.82), keyMat);
  keys.position.set(0, 0.175, 0.1);
  laptop.add(keys);

  // Screen
  const screenMat = new THREE.MeshStandardMaterial({
    color: C.screen,
    emissive: C.blueDeep,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const screenPanel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.08, 0.06), screenMat);
  screenPanel.position.set(0, 0.72, -0.4);
  screenPanel.rotation.x = -0.18;
  screenPanel.castShadow = true;
  laptop.add(screenPanel);

  // Screen back
  const backMat = new THREE.MeshStandardMaterial({ color: 0x11151e, roughness: 0.6, metalness: 0.4 });
  const screenBack = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.08, 0.04), backMat);
  screenBack.position.set(0, 0.72, -0.44);
  screenBack.rotation.x = -0.18;
  laptop.add(screenBack);

  // Beam of light from screen (additive glow)
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.9),
    new THREE.MeshBasicMaterial({
      color: C.blue,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  beam.position.set(0, 0.95, -0.18);
  beam.rotation.x = -0.6;
  laptop.add(beam);

  laptop.position.set(0, 0.22, 0.42);
  scene.add(laptop);

  // ---------- Floating Website UI ----------
  const uiGroup = new THREE.Group();

  function floatingPanel(w, h, color, emissiveIntensity, z, tilt) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.05),
      new THREE.MeshStandardMaterial({
        color: 0x0a1120,
        roughness: 0.3,
        metalness: 0.4,
        emissive: color,
        emissiveIntensity,
      })
    );
    panel.castShadow = true;
    panel.userData.baseZ = z;
    panel.rotation.x = tilt;
    panel.position.z = z;
    uiGroup.add(panel);

    // Border glow (slightly larger plane behind)
    const border = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 0.06, h + 0.06),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    border.rotation.x = tilt;
    border.position.z = z + 0.03;
    uiGroup.add(border);
    return panel;
  }

  // A mini "website" floating out of the screen: nav bar + hero block + button + cards
  const siteBlock = new THREE.Group();
  siteBlock.position.set(0, 1.35, -0.55);
  siteBlock.rotation.x = -0.12;

  const mainCard = floatingPanel(1.5, 0.92, C.blue, 0.55, 0, -0.12);
  siteBlock.add(mainCard);

  const navBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.09, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x14203a, roughness: 0.4, metalness: 0.3 })
  );
  navBar.position.set(0, 0.36, 0.04);
  siteBlock.add(navBar);

  const navLogo = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.05, 0.05),
    new THREE.MeshStandardMaterial({ color: C.blue, emissive: C.blue, emissiveIntensity: 1.2 })
  );
  navLogo.position.set(-0.55, 0.36, 0.04);
  siteBlock.add(navLogo);

  const heroLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.05, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x8fd8ff, roughness: 0.4 })
  );
  heroLine.position.set(0, 0.12, 0.05);
  siteBlock.add(heroLine);

  const heroLine2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.045, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x5d6c84, roughness: 0.5 })
  );
  heroLine2.position.set(0, 0.02, 0.05);
  siteBlock.add(heroLine2);

  // Green CTA button on the floating site
  const ctaBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.09, 0.05),
    new THREE.MeshStandardMaterial({ color: C.green, emissive: C.green, emissiveIntensity: 1.1 })
  );
  ctaBtn.position.set(0.5, -0.08, 0.05);
  siteBlock.add(ctaBtn);

  // Two small cards
  const cardL = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.3, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x122040, emissive: C.blueDeep, emissiveIntensity: 0.5, roughness: 0.4 })
  );
  cardL.position.set(-0.4, -0.3, 0.04);
  siteBlock.add(cardL);

  const cardR = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.3, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x123325, emissive: C.green, emissiveIntensity: 0.5, roughness: 0.4 })
  );
  cardR.position.set(0.4, -0.3, 0.04);
  siteBlock.add(cardR);

  scene.add(siteBlock);

  // Floating particles (sparkles)
  const particleCount = 60;
  const particleGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const blueV = new THREE.Color(C.blue);
  const greenV = new THREE.Color(C.green);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 5.2;
    positions[i * 3 + 1] = Math.random() * 3.4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.4 + 0.4;
    const c = Math.random() > 0.5 ? blueV : greenV;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(particles);

  // Ground glow ring under desk
  const groundGlow = glowDisc(0x0055ff, 1.9);
  groundGlow.position.set(0, 0.02, 0.4);
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.material.opacity = 0.25;
  scene.add(groundGlow);

  // ---------- Animation state ----------
  let clock = new THREE.Clock();
  let time = 0;
  const mouse = { x: 0, y: 0 };
  const targetRot = { x: 0, y: 0 };

  window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    time += delta;

    // Idle breathing
    const breath = Math.sin(time * 2.1) * 0.015;
    body.scale.y = 0.92 + breath;
    body.scale.x = 1 - breath * 0.6;
    body.position.y = 0.92 + breath * 0.35;

    // Head bob + occasional tilt
    headGroup.rotation.z = Math.sin(time * 1.4) * 0.06;
    headGroup.rotation.x = 0.04 + Math.sin(time * 1.1) * 0.03;

    // Blinking
    const blinkPhase = (time % 4.2);
    const blink = blinkPhase > 3.9 ? Math.abs(Math.sin((blinkPhase - 3.9) * 30)) : 1;
    eyeGroup.scale.y = blink;

    // Typing arms
    const typing = Math.sin(time * 8) * 0.14;
    armL.rotation.x = typing + Math.sin(time * 13) * 0.05;
    armR.rotation.x = -typing + Math.sin(time * 11 + 1) * 0.05;
    armL.rotation.z = 0.15;
    armR.rotation.z = -0.15;

    // Head tracks the hands slightly
    headGroup.rotation.y = Math.sin(time * 2) * 0.08;

    // Laptop glow pulse
    screenPanel.material.emissiveIntensity = 0.75 + Math.sin(time * 2.4) * 0.25;
    neonBlue.intensity = 2.4 + Math.sin(time * 2.2) * 0.5;
    neonGreen.intensity = 1.7 + Math.sin(time * 1.8 + 1) * 0.35;
    keys.material.emissiveIntensity = 0.7 + Math.sin(time * 6) * 0.2;

    // Floating UI: rises out of the screen then hovers
    const rise = Math.max(0, Math.sin(time * 0.8 + 0.4));
    siteBlock.position.y = 1.0 + rise * 0.85 + Math.sin(time * 1.3) * 0.03;
    siteBlock.rotation.x = -0.12 + Math.sin(time * 1.1) * 0.05;
    siteBlock.rotation.y = Math.sin(time * 0.9) * 0.12;

    // Particles float upward
    const pos = particleGeo.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3 + 1] += delta * 0.12;
      if (pos[i * 3 + 1] > 3.6) pos[i * 3 + 1] = 0;
    }
    particleGeo.attributes.position.needsUpdate = true;
    particles.rotation.y += delta * 0.05;

    // Mouse parallax
    targetRot.x = mouse.y * 0.14;
    targetRot.y = mouse.x * 0.22;
    koala.rotation.y += (targetRot.y - koala.rotation.y) * 0.05;
    koala.rotation.x += (targetRot.x - koala.rotation.x) * 0.05;
    siteBlock.rotation.y = koala.rotation.y * 0.6;

    renderer.render(scene, camera);
  }

  animate();
})();
