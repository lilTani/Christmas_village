import * as THREE from 'three';

export function buildRides(scene, textures, animator, interactables) {
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c75c,
    metalness: 0.82,
    roughness: 0.22,
  });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb82433, roughness: 0.45 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf5ebd5, roughness: 0.55 });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x263245,
    metalness: 0.65,
    roughness: 0.38,
  });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodWarm, roughness: 0.78 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf0f6ff, roughness: 0.82 });
  const lightBulbGeo = new THREE.SphereGeometry(0.14, 7, 7);

  const rideStates = {
    carousel: { speed: 1, dir: 1, paused: false },
    ferris: { speed: 1, dir: 1, paused: false },
    swing: { speed: 1, dir: 1, paused: false },
    teacups: { speed: 1, dir: 1, paused: false },
  };

  const chaseBulbs = []; // { mesh, baseColor, distNorm, idx }

  function addBulb(parent, x, y, z, colorHex, distOrigin, idx) {
    const col = new THREE.Color(colorHex);
    const b = new THREE.Mesh(lightBulbGeo, new THREE.MeshBasicMaterial({ color: col }));
    b.position.set(x, y, z);
    parent.add(b);
    chaseBulbs.push({
      mesh: b,
      baseColor: col,
      distNorm: Math.min(1, Math.hypot(distOrigin.x, distOrigin.z) / 58),
      idx,
    });
    return b;
  }

  // ─────────────────────────────────────────────
  // 1. GRAND VICTORIAN CAROUSEL at (-14, 0, -5)
  // ─────────────────────────────────────────────
  const carouselGroup = new THREE.Group();
  carouselGroup.position.set(-14, 0, -5);
  carouselGroup.userData.interactId = 'carousel';

  // Fixed stepped foundation
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.52, 32), redMat);
  cBase.position.y = 0.26;
  cBase.receiveShadow = true;
  cBase.castShadow = true;
  carouselGroup.add(cBase);
  animator.register(cBase, 4.3, 0.7, 'rise', { riseDepth: 3, sparkCount: 16, sparkRadius: 4.5 });

  // Rotating deck & canopy assembly
  const cRotor = new THREE.Group();
  carouselGroup.add(cRotor);

  const cDeck = new THREE.Mesh(new THREE.CylinderGeometry(4.75, 4.85, 0.26, 32), woodMat);
  cDeck.position.y = 0.65;
  cDeck.receiveShadow = true;
  cRotor.add(cDeck);

  // Brass & gold-ribbed central column
  const cCenter = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 4.6, 16), goldMat);
  cCenter.position.y = 2.95;
  cCenter.castShadow = true;
  cRotor.add(cCenter);

  // 8 ornate horses / reindeer bobbing on brass poles!
  const carouselHorses = [];
  const horseColors = ['#f5efe3', '#8c5a3c', '#d8a66a', '#4d3a34', '#f2e8dc', '#b84238', '#e6c280', '#3d4c5c'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = 3.55;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.3, 8), goldMat);
    pole.position.set(px, 2.85, pz);
    cRotor.add(pole);

    const horse = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: horseColors[i], roughness: 0.42 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 1.05), bodyMat);
    body.castShadow = true;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.34), bodyMat);
    neck.position.set(0, 0.34, 0.38);
    neck.rotation.x = 0.42;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.46), bodyMat);
    head.position.set(0, 0.56, 0.58);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.42), i % 2 === 0 ? redMat : goldMat);
    saddle.position.y = 0.24;
    // Tiny legs
    const legGeo = new THREE.CylinderGeometry(0.05, 0.04, 0.48, 6);
    [[-0.14, 0.32], [0.14, 0.32], [-0.14, -0.32], [0.14, -0.32]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, bodyMat);
      leg.position.set(lx, -0.34, lz);
      leg.rotation.x = lz > 0 ? -0.25 : 0.25;
      horse.add(leg);
    });
    horse.add(body, neck, head, saddle);
    horse.position.set(px, 2.0, pz);
    horse.rotation.y = -a + Math.PI;
    cRotor.add(horse);
    carouselHorses.push({ mesh: horse, phase: i * (Math.PI / 2) });
  }

  // Ornate striped scalloped canopy
  const canopyGroup = new THREE.Group();
  const canopyRim = new THREE.Mesh(new THREE.CylinderGeometry(4.95, 5.05, 0.65, 24), creamMat);
  canopyRim.position.y = 5.05;
  canopyGroup.add(canopyRim);

  const canopyCone = new THREE.Mesh(
    new THREE.ConeGeometry(5.35, 2.6, 24),
    new THREE.MeshStandardMaterial({ map: textures.carouselCanopy, roughness: 0.48 })
  );
  canopyCone.position.y = 6.65;
  canopyCone.castShadow = true;
  canopyGroup.add(canopyCone);

  const canopyTop = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 14), goldMat);
  canopyTop.position.y = 8.15;
  canopyGroup.add(canopyTop);

  // 24 glowing marquee bulbs around canopy rim!
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    addBulb(
      canopyGroup,
      Math.cos(a) * 5.08,
      5.05,
      Math.sin(a) * 5.08,
      i % 2 === 0 ? '#ffd875' : '#ff6b72',
      carouselGroup.position,
      i
    );
  }
  cRotor.add(canopyGroup);
  animator.register(cRotor, 4.65, 0.95, 'drop', { dropHeight: 11, sparkCount: 24, sparkRadius: 4.5 });

  const cLight = new THREE.PointLight(0xffcb70, 14, 22, 1.5);
  cLight.position.set(0, 4.2, 0);
  carouselGroup.add(cLight);

  scene.add(carouselGroup);
  interactables.push({
    id: 'carousel',
    object: carouselGroup,
    title: 'Grand Victorian Carousel',
    tag: 'Interactive Ride',
    desc: 'A glowing crimson-and-gold merry-go-round with eight bobbing horses & marquee crown lights.',
    controls: () => rideStates.carousel,
  });

  // ─────────────────────────────────────────────
  // 2. GIANT ILLUMINATED FERRIS WHEEL at (44, 0, -8)
  // ─────────────────────────────────────────────
  const ferrisGroup = new THREE.Group();
  ferrisGroup.position.set(44, 0, -8);
  ferrisGroup.rotation.y = -0.68; // Face the village square dramatically
  ferrisGroup.userData.interactId = 'ferris';

  const fwDeck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.6, 13), ironMat);
  fwDeck.position.y = 0.3;
  fwDeck.receiveShadow = true;
  ferrisGroup.add(fwDeck);
  animator.register(fwDeck, 4.4, 0.7, 'rise', { riseDepth: 3 });

  // Twin A-Frame Support Towers
  const hubY = 15.5;
  const wheelR = 12.2;
  const legsGroup = new THREE.Group();
  [-2.6, 2.6].forEach((tz) => {
    [-4.8, 4.8].forEach((bx) => {
      const len = Math.hypot(bx, hubY - 0.5);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, len, 8), ironMat);
      leg.position.set(bx * 0.5, 0.5 + (hubY - 0.5) * 0.5, tz);
      leg.rotation.z = Math.atan2(bx, hubY - 0.5);
      leg.castShadow = true;
      legsGroup.add(leg);
    });
  });
  ferrisGroup.add(legsGroup);
  animator.register(legsGroup, 4.55, 0.9, 'growY', { sparkCount: 20, sparkRadius: 6 });

  // Rotating Wheel Rim + Spokes + 14 Self-Leveling Gondolas
  const fwWheel = new THREE.Group();
  fwWheel.position.y = hubY;
  ferrisGroup.add(fwWheel);

  const hubAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 6.2, 16), goldMat);
  hubAxle.rotation.x = Math.PI / 2;
  fwWheel.add(hubAxle);

  [-1.65, 1.65].forEach((rz) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.24, 10, 48), creamMat);
    rim.position.z = rz;
    rim.castShadow = true;
    fwWheel.add(rim);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.7, 0.14, 8, 36), goldMat);
    innerRim.position.z = rz;
    fwWheel.add(innerRim);
  });

  // Glowing rim marquee bulbs!
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const col = ['#ffd875', '#ff5463', '#4cd995', '#5cb8ff'][i % 4];
    addBulb(fwWheel, Math.cos(a) * wheelR, Math.sin(a) * wheelR, 1.92, col, ferrisGroup.position, i);
    addBulb(fwWheel, Math.cos(a) * wheelR, Math.sin(a) * wheelR, -1.92, col, ferrisGroup.position, i);
  }

  const gondolas = [];
  const gColors = ['#c92f3e', '#2864b8', '#22875e', '#d99829', '#8a356f', '#e86f38'];
  const gCount = 14;
  for (let i = 0; i < gCount; i++) {
    const a = (i / gCount) * Math.PI * 2;
    // Twin radial spokes connecting hub to rim & gondolas
    [-1.65, 1.65].forEach((sz) => {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, wheelR * 2, 6),
        ironMat
      );
      spoke.position.z = sz;
      spoke.rotation.z = a + Math.PI / 2;
      fwWheel.add(spoke);
    });
    // Glowing radial spoke accent light midway out
    addBulb(
      fwWheel,
      Math.cos(a) * wheelR * 0.55,
      Math.sin(a) * wheelR * 0.55,
      1.78,
      i % 2 === 0 ? '#ffe082' : '#ff7b89',
      ferrisGroup.position,
      i + 100
    );

    // Pivot container that counter-rotates so gondolas stay upright!
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.3, 6), goldMat);
    bar.rotation.x = Math.PI / 2;
    pivot.add(bar);

    const cab = new THREE.Group();
    cab.position.y = -1.15;
    const cabMat = new THREE.MeshStandardMaterial({ color: gColors[i % gColors.length], roughness: 0.4 });
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 1.85), cabMat);
    const cabWin = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.56, 1.55),
      new THREE.MeshBasicMaterial({ color: 0xffe299 })
    );
    cabWin.position.y = 0.22;
    const cabRoof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.5, 4), goldMat);
    cabRoof.rotation.y = Math.PI / 4;
    cabRoof.position.y = 0.85;
    cab.add(cabBody, cabWin, cabRoof);
    pivot.add(cab);

    fwWheel.add(pivot);
    gondolas.push(pivot);
  }
  animator.register(fwWheel, 5.0, 1.15, 'spinIn', { sparkCount: 36, sparkRadius: 8 });

  const fwLight = new THREE.PointLight(0xffcf7a, 16, 40, 1.4);
  fwLight.position.set(0, hubY, 4);
  ferrisGroup.add(fwLight);

  scene.add(ferrisGroup);
  interactables.push({
    id: 'ferris',
    object: ferrisGroup,
    title: 'Starlight Ferris Wheel',
    tag: 'Interactive Wheel',
    desc: 'Soar 90 feet above the alpine valley in 14 warmly lit jewel-toned gondolas with chasing rim lights.',
    controls: () => rideStates.ferris,
  });

  // ─────────────────────────────────────────────
  // 3. WAVE SWINGER / SWING CAROUSEL at (41, 0, 18)
  // ─────────────────────────────────────────────
  const swingGroup = new THREE.Group();
  swingGroup.position.set(41, 0, 18);
  swingGroup.userData.interactId = 'swing';

  const sBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 0.55, 24), creamMat);
  sBase.position.y = 0.28;
  sBase.receiveShadow = true;
  swingGroup.add(sBase);

  const sTower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.45, 8.6, 16), redMat);
  sTower.position.y = 4.6;
  sTower.castShadow = true;
  swingGroup.add(sTower);

  const sRotor = new THREE.Group();
  sRotor.position.y = 8.9;
  const sCrown = new THREE.Mesh(
    new THREE.ConeGeometry(4.6, 2.2, 16),
    new THREE.MeshStandardMaterial({ map: textures.carouselCanopy, roughness: 0.45 })
  );
  sCrown.position.y = 1.1;
  sCrown.castShadow = true;
  sRotor.add(sCrown);

  const sRim = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.3, 0.65, 24), goldMat);
  sRotor.add(sRim);

  const swingChairs = [];
  const chainMat = new THREE.MeshStandardMaterial({ color: 0xffe49c, metalness: 0.8, roughness: 0.25 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.position.set(Math.cos(a) * 4.15, -0.2, Math.sin(a) * 4.15);
    arm.rotation.y = -a;

    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 5), chainMat);
    chain.position.y = -2.2;
    arm.add(chain);

    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.52, 0.65),
      i % 2 === 0 ? redMat : new THREE.MeshStandardMaterial({ color: 0x246b54, roughness: 0.45 })
    );
    seat.position.y = -4.45;
    arm.add(seat);

    addBulb(sRotor, Math.cos(a) * 4.55, 0, Math.sin(a) * 4.55, i % 2 === 0 ? '#ffdd75' : '#66d9ff', swingGroup.position, i);
    sRotor.add(arm);
    swingChairs.push(arm);
  }
  swingGroup.add(sRotor);
  scene.add(swingGroup);
  animator.register(swingGroup, 5.15, 0.95, 'growY', { sparkCount: 22, sparkRadius: 5 });

  interactables.push({
    id: 'swing',
    object: swingGroup,
    title: 'Alpine Star Flyer Swings',
    tag: 'Interactive Ride',
    desc: 'A tilting wave swinger whose 12 festive chairs fly outward as the illuminated canopy gathers speed!',
    controls: () => rideStates.swing,
  });

  // ─────────────────────────────────────────────
  // 4. SPINNING TEACUP / ORNAMENT RIDE at (-43, 0, 12)
  // ─────────────────────────────────────────────
  const teaGroup = new THREE.Group();
  teaGroup.position.set(-43, 0, 12);
  teaGroup.userData.interactId = 'teacups';

  const tRim = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 7.0, 0.5, 32), redMat);
  tRim.position.y = 0.25;
  tRim.receiveShadow = true;
  teaGroup.add(tRim);

  const tTable = new THREE.Group();
  tTable.position.y = 0.55;
  const tPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(6.1, 6.2, 0.22, 32),
    new THREE.MeshStandardMaterial({ color: 0x1e5c45, roughness: 0.55 })
  );
  tTable.add(tPlate);

  // Giant central candy-cane teapot finial!
  const potBody = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 18, 16),
    new THREE.MeshStandardMaterial({ map: textures.candyCane, roughness: 0.35 })
  );
  potBody.scale.set(1, 0.92, 1);
  potBody.position.y = 1.55;
  potBody.castShadow = true;
  tTable.add(potBody);
  const potLid = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.8, 16), goldMat);
  potLid.position.y = 2.95;
  tTable.add(potLid);

  const teaCups = [];
  const cupColors = ['#d93242', '#3a79c9', '#e6a832', '#913878'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const cup = new THREE.Group();
    cup.position.set(Math.cos(a) * 3.85, 0.15, Math.sin(a) * 3.85);

    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 0.92, 1.35, 18),
      new THREE.MeshStandardMaterial({ color: cupColors[i], roughness: 0.35, metalness: 0.25 })
    );
    bowl.position.y = 0.68;
    bowl.castShadow = true;
    const cupRim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.1, 8, 22), goldMat);
    cupRim.rotation.x = Math.PI / 2;
    cupRim.position.y = 1.36;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 8, 14, Math.PI), goldMat);
    handle.position.set(1.32, 0.72, 0);
    handle.rotation.z = -Math.PI / 2;
    cup.add(bowl, cupRim, handle);

    tTable.add(cup);
    teaCups.push(cup);
  }

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addBulb(tTable, Math.cos(a) * 6.18, 0.2, Math.sin(a) * 6.18, i % 2 === 0 ? '#ffe484' : '#ff697a', teaGroup.position, i);
  }
  teaGroup.add(tTable);
  scene.add(teaGroup);
  animator.register(teaGroup, 5.25, 0.9, 'pop', { sparkCount: 22, sparkRadius: 5.5 });

  const teaLight = new THREE.PointLight(0xffcf78, 11, 22, 1.5);
  teaLight.position.set(0, 4.0, 0);
  teaGroup.add(teaLight);

  interactables.push({
    id: 'teacups',
    object: teaGroup,
    title: 'Candy-Cane Teacups',
    tag: 'Interactive Ride',
    desc: 'Four giant jeweled ornament teacups whirling around a giant peppermint teapot!',
    controls: () => rideStates.teacups,
  });

  // ─────────────────────────────────────────────
  // 5. ANIMATED ICE SKATERS on Frozen Pond (13, 0, -6)
  // ─────────────────────────────────────────────
  const skaters = [];
  const skColors = ['#e03647', '#3273cc', '#34a874', '#f0b841', '#a64d94', '#f0e7d8'];
  const skatersGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: skColors[i], roughness: 0.7 });
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 8), coat);
    skirt.position.y = 0.56;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf2ccb0 })
    );
    head.position.y = 1.1;
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.52), creamMat);
    scarf.position.set(0, 0.92, -0.2);
    s.add(skirt, head, scarf);
    skatersGroup.add(s);
    skaters.push({
      mesh: s,
      t: i * 1.05,
      rx: 3.4 + (i % 3) * 1.2,
      rz: 2.0 + (i % 2) * 1.15,
      speed: 0.58 + i * 0.08,
    });
    animator.register(s, 7.8 + i * 0.08, 0.45, 'pop');
  }
  scene.add(skatersGroup);

  // ─────────────────────────────────────────────
  // 6. FESTIVE SLEDDING HILL at (-43, 0, -15)
  // ─────────────────────────────────────────────
  // Sculpted snowy toboggan hill with wooden rails & surrounding mini pines
  const sledGroup = new THREE.Group();
  sledGroup.position.set(-43, 0, -15);
  const hillGeo = new THREE.SphereGeometry(10.5, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
  hillGeo.scale(1.05, 0.58, 1.28);
  const hill = new THREE.Mesh(hillGeo, snowMat);
  hill.position.y = -0.3;
  hill.receiveShadow = true;
  sledGroup.add(hill);

  // Cute mini pines accenting the hill ridge
  const hillPineMat = new THREE.MeshStandardMaterial({ color: 0x164a32, roughness: 0.85 });
  [[-5.2, 3.2, -3.5], [-3.8, 4.4, -1.8], [3.6, 3.4, -5.2], [-6.8, 1.8, 1.5]].forEach(([px, py, pz]) => {
    const mp = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 7), hillPineMat);
    c1.position.y = 1.1;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.6, 7), hillPineMat);
    c2.position.y = 2.0;
    const sc = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.55, 7), snowMat);
    sc.position.y = 2.55;
    mp.add(c1, c2, sc);
    mp.position.set(px, py - 0.3, pz);
    sledGroup.add(mp);
  });

  const sledPathCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 5.7, -1.5),
    new THREE.Vector3(2.8, 4.0, 2.5),
    new THREE.Vector3(5.6, 1.9, 6.2),
    new THREE.Vector3(7.6, 0.25, 10.2),
  ]);
  const trackMesh = new THREE.Mesh(
    new THREE.TubeGeometry(sledPathCurve, 28, 1.0, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xc2e0f7, roughness: 0.28 })
  );
  trackMesh.scale.y = 0.22;
  sledGroup.add(trackMesh);

  // Candy lantern markers & festive rope railing lining both sides of the run
  for (let i = 0; i <= 5; i++) {
    const pt = sledPathCurve.getPoint(i / 5);
    [-1.25, 1.25].forEach((side) => {
      const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.25, 6), i % 2 === 0 ? redMat : woodMat);
      lPost.position.set(pt.x + side, pt.y + 0.5, pt.z);
      const lBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 7, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd978 })
      );
      lBulb.position.y = 0.68;
      lPost.add(lBulb);
      sledGroup.add(lPost);
    });
  }

  const sleds = [];
  for (let i = 0; i < 3; i++) {
    const sl = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 1.5), woodMat);
    const rider = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.78, 8),
      new THREE.MeshStandardMaterial({ color: ['#c92f3e', '#266eb5', '#2a8f64'][i] })
    );
    rider.position.y = 0.45;
    sl.add(board, rider);
    sledGroup.add(sl);
    sleds.push({ mesh: sl, t: i / 3 });
  }
  scene.add(sledGroup);
  animator.register(sledGroup, 2.6, 1.0, 'rise', { riseDepth: 7 });

  const tempColor = new THREE.Color();

  return {
    rideStates,
    update(dt, time, globalSpeed, motionFactor, lightWave, lightMode) {
      const mf = motionFactor * globalSpeed;

      // Carousel
      const cs = rideStates.carousel;
      if (!cs.paused) {
        cRotor.rotation.y += dt * 0.65 * cs.speed * cs.dir * mf;
      }
      carouselHorses.forEach((h) => {
        const amp = cs.paused ? 0 : 0.42 * motionFactor;
        h.mesh.position.y = 2.0 + Math.sin(time * 2.6 * cs.speed + h.phase) * amp;
      });

      // Ferris Wheel
      const fs = rideStates.ferris;
      if (!fs.paused) {
        fwWheel.rotation.z += dt * 0.24 * fs.speed * fs.dir * mf;
      }
      gondolas.forEach((p) => {
        p.rotation.z = -fwWheel.rotation.z;
      });

      // Wave Swinger
      const ss = rideStates.swing;
      if (!ss.paused) {
        sRotor.rotation.y += dt * 0.95 * ss.speed * ss.dir * mf;
      }
      const swingSpeedNorm = ss.paused ? 0 : Math.min(1.4, ss.speed * mf);
      sRotor.rotation.x = Math.sin(time * 0.6) * 0.14 * swingSpeedNorm;
      swingChairs.forEach((arm) => {
        arm.rotation.z = 0.52 * Math.min(1.2, swingSpeedNorm);
      });

      // Teacups
      const ts = rideStates.teacups;
      if (!ts.paused) {
        tTable.rotation.y += dt * 0.55 * ts.speed * ts.dir * mf;
      }
      teaCups.forEach((cup, i) => {
        if (!ts.paused) {
          cup.rotation.y -= dt * (1.8 + (i % 2) * 0.4) * ts.speed * ts.dir * mf;
        }
      });

      // Pond Skaters
      skaters.forEach((sk) => {
        sk.t += dt * sk.speed * mf;
        const x = 13 + Math.cos(sk.t) * sk.rx;
        const z = -6 + Math.sin(sk.t * 1.0) * sk.rz;
        sk.mesh.position.set(x, 0.08, z);
        const dx = -Math.sin(sk.t) * sk.rx;
        const dz = Math.cos(sk.t) * sk.rz;
        sk.mesh.rotation.y = Math.atan2(dx, dz);
      });

      // Sledders
      sleds.forEach((sl) => {
        sl.t += dt * 0.28 * Math.max(0.25, mf);
        if (sl.t > 1) sl.t -= 1;
        const pt = sledPathCurve.getPoint(sl.t);
        const tan = sledPathCurve.getTangent(sl.t);
        sl.mesh.position.copy(pt);
        sl.mesh.position.y += 0.18;
        sl.mesh.lookAt(
          sledGroup.position.x + pt.x + tan.x,
          sledGroup.position.y + pt.y + tan.y + 0.18,
          sledGroup.position.z + pt.z + tan.z
        );
      });

      // Chase / Twinkle ride marquee bulbs
      chaseBulbs.forEach((b) => {
        const reveal = THREE.MathUtils.clamp((lightWave - b.distNorm) * 3.8, 0, 1);
        let mult = 1.0;
        if (lightMode === 'twinkle') mult = 0.72 + 0.42 * Math.sin(time * 4.5 + b.idx);
        else if (lightMode === 'wave') mult = 0.45 + 0.78 * Math.sin(time * 3.6 - b.idx * 0.45);
        else if (lightMode === 'chase') mult = (Math.floor(time * 7 + b.idx) % 3 === 0) ? 1.6 : 0.25;
        tempColor.copy(b.baseColor).multiplyScalar(reveal * mult * 1.5);
        b.mesh.material.color.copy(tempColor);
      });
    },
  };
}
