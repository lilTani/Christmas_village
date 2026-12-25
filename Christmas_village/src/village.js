import * as THREE from 'three';

const LIGHT_PALETTE = [
  new THREE.Color('#ffcf66'), // warm gold
  new THREE.Color('#ff495c'), // ruby red
  new THREE.Color('#39e09b'), // emerald
  new THREE.Color('#57b2ff'), // ice blue
  new THREE.Color('#ffe8aa'), // champagne
  new THREE.Color('#ff894f'), // amber
];

export function buildVillage(scene, textures, animator, interactables) {
  const animatedLights = []; // { mesh, mat, baseColor, distNorm, phase, index, group }
  const chimneySources = [];
  const fireGlows = [];
  const villagers = [];

  // Shared materials
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f6ff, roughness: 0.8 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: textures.woodDark, roughness: 0.88 });
  const warmWoodMat = new THREE.MeshStandardMaterial({ map: textures.woodWarm, roughness: 0.85 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.stoneWall, roughness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c75c,
    metalness: 0.78,
    roughness: 0.24,
  });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc22b3a, roughness: 0.48 });
  const greenGarlandMat = new THREE.MeshStandardMaterial({ color: 0x164a30, roughness: 0.85 });
  const windowMatBase = new THREE.MeshStandardMaterial({
    map: textures.windowWarm,
    emissiveMap: textures.windowWarm,
    emissive: new THREE.Color('#ffba52'),
    emissiveIntensity: 1.85,
    roughness: 0.25,
  });

  function registerBulb(mesh, posWorld, index, group = 'village', fixedColor = null) {
    const col = fixedColor ? fixedColor.clone() : LIGHT_PALETTE[index % LIGHT_PALETTE.length].clone();
    animatedLights.push({
      mesh,
      baseColor: col,
      distNorm: Math.min(1, Math.hypot(posWorld.x, posWorld.z) / 58),
      phase: Math.random() * Math.PI * 2,
      index,
      group,
    });
  }

  // 1. Cobblestone Central Plaza
  const plazaGroup = new THREE.Group();
  const plazaDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(17.8, 18.2, 0.16, 48),
    new THREE.MeshStandardMaterial({
      map: textures.cobble.map,
      bumpMap: textures.cobble.bumpMap,
      bumpScale: 0.15,
      roughness: 0.72,
    })
  );
  plazaDisk.position.y = 0.04;
  plazaDisk.receiveShadow = true;
  plazaGroup.add(plazaDisk);

  // Decorative brass/stone inner ring around Giant Tree
  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 6.2, 48),
    new THREE.MeshStandardMaterial({ color: 0xdcc6a0, roughness: 0.7, side: THREE.DoubleSide })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.14;
  plazaGroup.add(innerRing);

  // Promenade path extending to expanded south Market Arch & north Chapel
  const pathGeo = new THREE.BoxGeometry(10.8, 0.13, 44);
  const pathMat = new THREE.MeshStandardMaterial({
    map: textures.cobble.map,
    roughness: 0.72,
  });
  const mainPath = new THREE.Mesh(pathGeo, pathMat);
  mainPath.position.set(0, 0.03, 4.5);
  mainPath.receiveShadow = true;
  plazaGroup.add(mainPath);

  // Expanded Market Courtyard Cobblestone Apron
  const marketApron = new THREE.Mesh(
    new THREE.BoxGeometry(28.5, 0.12, 19.5),
    new THREE.MeshStandardMaterial({
      map: textures.cobble.map,
      roughness: 0.74,
    })
  );
  marketApron.position.set(0, 0.025, 13.5);
  marketApron.receiveShadow = true;
  plazaGroup.add(marketApron);

  scene.add(plazaGroup);
  animator.register(plazaGroup, 0.65, 1.0, 'pop');

  // 2. GIANT CENTERPIECE CHRISTMAS TREE at (0, 0, 0)
  const treeGroup = new THREE.Group();
  treeGroup.position.set(0, 0, 0);
  treeGroup.userData.interactId = 'tree';

  // Stone octagonal pedestal
  const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 0.65, 8), stoneMat);
  basePedestal.position.y = 0.32;
  basePedestal.receiveShadow = true;
  basePedestal.castShadow = true;
  treeGroup.add(basePedestal);
  animator.register(basePedestal, 4.1, 0.6, 'rise', { riseDepth: 2, sparkCount: 16, sparkRadius: 4.5 });

  // Snow trim collar on pedestal
  const baseSnow = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.95, 0.18, 8), snowMat);
  baseSnow.position.y = 0.68;
  treeGroup.add(baseSnow);
  animator.register(baseSnow, 4.25, 0.5, 'pop');

  // Thick cedar trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 1.05, 4.0, 10),
    darkWoodMat
  );
  trunk.position.y = 2.4;
  trunk.castShadow = true;
  treeGroup.add(trunk);
  animator.register(trunk, 4.3, 0.65, 'growY');

  // 9 lush layered snow-dusted pine boughs
  const treeTiers = 9;
  const pineDark = new THREE.MeshStandardMaterial({ color: 0x0e3b26, roughness: 0.85 });
  const pineMid = new THREE.MeshStandardMaterial({ color: 0x165034, roughness: 0.83 });
  for (let i = 0; i < treeTiers; i++) {
    const f = i / (treeTiers - 1);
    const radius = 5.15 * (1 - f * 0.78) + 0.3;
    const height = 3.15 * (1 - f * 0.32);
    const y = 2.9 + i * 1.48;

    const tierGroup = new THREE.Group();
    tierGroup.position.y = y;

    const bough = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 14),
      i % 2 === 0 ? pineDark : pineMid
    );
    bough.castShadow = true;
    bough.receiveShadow = true;
    tierGroup.add(bough);

    // Fluted snow fringe along lower edge (subtle so rich emerald pine shows through!)
    const fringe = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.72, height * 0.2, 14),
      snowMat
    );
    fringe.position.y = height * 0.42;
    tierGroup.add(fringe);

    // Extra radial drooping sub-cones for realism
    if (i < 6) {
      const subCount = 10 - i;
      for (let s = 0; s < subCount; s++) {
        const ang = (s / subCount) * Math.PI * 2 + i * 0.4;
        const sub = new THREE.Mesh(
          new THREE.ConeGeometry(radius * 0.28, height * 0.56, 6),
          pineDark
        );
        sub.position.set(
          Math.cos(ang) * radius * 0.68,
          -height * 0.24,
          Math.sin(ang) * radius * 0.68
        );
        sub.rotation.z = -Math.cos(ang) * 0.38;
        sub.rotation.x = Math.sin(ang) * 0.38;
        tierGroup.add(sub);
      }
    }

    treeGroup.add(tierGroup);
    animator.register(tierGroup, 4.4 + i * 0.16, 0.65, 'growY', {
      sparkCount: i % 2 === 0 ? 12 : 0,
      sparkRadius: radius * 0.7,
    });
  }

  // Golden spiraling tinsel garland
  const garlandPoints = [];
  const turns = 7.5;
  for (let i = 0; i <= 180; i++) {
    const t = i / 180;
    const angle = t * turns * Math.PI * 2;
    const r = (5.05 * (1 - t * 0.87) + 0.18);
    const y = 2.0 + t * 13.7;
    garlandPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
  const garlandMesh = new THREE.Mesh(
    new THREE.TubeGeometry(garlandCurve, 220, 0.085, 6, false),
    goldMat
  );
  treeGroup.add(garlandMesh);
  animator.register(garlandMesh, 5.75, 0.85, 'spinIn');

  // Glowing fairy lights spiraling up the tree (920 twinkling bulbs via InstancedMesh!)
  const treeBulbCount = 920;
  const bulbGeo = new THREE.SphereGeometry(0.115, 7, 7);
  const treeBulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const treeBulbs = new THREE.InstancedMesh(bulbGeo, treeBulbMat, treeBulbCount);
  const treeBulbData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < treeBulbCount; i++) {
    const t = Math.pow(Math.random(), 0.78);
    const y = 1.9 + t * 14.0;
    const maxR = 5.0 * (1 - t * 0.87) + 0.28;
    const a = t * 48 + Math.random() * Math.PI * 2;
    const bx = Math.cos(a) * maxR;
    const bz = Math.sin(a) * maxR;
    dummy.position.set(bx, y, bz);
    const sc = 0.7 + Math.random() * 0.85;
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    treeBulbs.setMatrixAt(i, dummy.matrix);

    // Rich festive mix heavily drenched in shimmering warm gold & champagne!
    const col = Math.random() < 0.72
      ? new THREE.Color(Math.random() < 0.5 ? '#ffda72' : '#ffeab0')
      : LIGHT_PALETTE[i % LIGHT_PALETTE.length].clone();
    treeBulbs.setColorAt(i, col);
    treeBulbData.push({
      base: col,
      phase: Math.random() * Math.PI * 2,
      normY: t,
      angle: a,
    });
  }
  treeBulbs.instanceMatrix.needsUpdate = true;
  if (treeBulbs.instanceColor) treeBulbs.instanceColor.needsUpdate = true;
  treeGroup.add(treeBulbs);
  animator.register(treeBulbs, 5.9, 0.55, 'pop');

  // Glossy metallic baubles/ornaments (~260)
  const baubleCount = 260;
  const baubleGeo = new THREE.SphereGeometry(0.24, 12, 12);
  const baubleMat = new THREE.MeshStandardMaterial({
    metalness: 0.85,
    roughness: 0.16,
  });
  const baubles = new THREE.InstancedMesh(baubleGeo, baubleMat, baubleCount);
  const ornCols = ['#e32d3b', '#f7c858', '#2a7de1', '#22b372', '#f7f1e3', '#e86f38'];
  for (let i = 0; i < baubleCount; i++) {
    const t = 0.04 + Math.random() * 0.86;
    const y = 2.0 + t * 13.3;
    const r = 4.95 * (1 - t * 0.86) + 0.18;
    const a = Math.random() * Math.PI * 2;
    dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    dummy.scale.setScalar(0.7 + Math.random() * 0.72);
    dummy.updateMatrix();
    baubles.setMatrixAt(i, dummy.matrix);
    baubles.setColorAt(i, new THREE.Color(ornCols[i % ornCols.length]));
  }
  baubles.instanceMatrix.needsUpdate = true;
  if (baubles.instanceColor) baubles.instanceColor.needsUpdate = true;
  treeGroup.add(baubles);
  animator.register(baubles, 5.5, 0.8, 'pop');

  // Radiant 3D Bethlehem Star on top!
  const starGroup = new THREE.Group();
  starGroup.position.set(0, 17.3, 0);
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffc947,
    emissiveIntensity: 2.8,
    metalness: 0.4,
    roughness: 0.15,
  });
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 1.45 : 0.62;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starGroup.add(starMesh);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowWarm,
      color: 0xffdf80,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  starHalo.scale.set(6.0, 6.0, 1);
  starGroup.add(starHalo);
  treeGroup.add(starGroup);
  animator.register(starGroup, 6.0, 0.85, 'spinIn', { sparkCount: 40, sparkRadius: 2.5 });

  // Warm key point light inside the Giant Tree
  const treeLight = new THREE.PointLight(0xffcb6e, 18, 34, 1.5);
  treeLight.position.set(0, 8.5, 0);
  treeGroup.add(treeLight);

  // Heap of colorful wrapped Christmas gifts around tree base
  const giftPalette = [
    ['#c92b3b', '#f7d26a'],
    ['#1e7050', '#f7d26a'],
    ['#2a5699', '#e8eef7'],
    ['#f2e6cf', '#c92b3b'],
    ['#a62e63', '#ffd985'],
    ['#d97d29', '#fff4d4'],
  ];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
    const rad = 2.6 + Math.random() * 2.1;
    const w = 0.65 + Math.random() * 0.72;
    const h = 0.55 + Math.random() * 0.82;
    const d = 0.65 + Math.random() * 0.7;
    const [bg, rib] = giftPalette[i % giftPalette.length];
    const gMat = new THREE.MeshStandardMaterial({
      map: textures.giftWrap(bg, rib),
      roughness: 0.42,
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), gMat);
    box.position.set(Math.cos(a) * rad, 0.72 + h * 0.5, Math.sin(a) * rad);
    box.rotation.y = Math.random() * Math.PI;
    box.castShadow = true;
    box.receiveShadow = true;
    // Bow on top
    const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.14, 0.04, 24, 6), goldMat);
    bow.position.y = h * 0.5 + 0.06;
    bow.scale.set(1.2, 0.55, 1.2);
    box.add(bow);
    treeGroup.add(box);
    animator.register(box, 5.2 + (i % 8) * 0.09, 0.55, 'drop', { dropHeight: 5 });
  }

  scene.add(treeGroup);
  interactables.push({
    id: 'tree',
    object: treeGroup,
    title: 'Grand Starlight Tree',
    tag: 'Village Centerpiece',
    desc: 'A towering 55-foot alpine spruce adorned with 920 twinkling fairy lights, glossy ornaments, garlands, and a radiant Bethlehem star.',
  });

  // 3. Helper to build Cozy Alpine Cottages
  function createCottage(opts) {
    const g = new THREE.Group();
    const w = opts.w ?? 5.4;
    const d = opts.d ?? 4.6;
    const h = opts.h ?? 3.4;
    const roofH = opts.roofH ?? 2.8;
    const stuccoMat = new THREE.MeshStandardMaterial({
      map: textures.stucco(opts.wall ?? '#efe2cb', opts.timber ?? '#4a2e1d'),
      roughness: 0.88,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: textures.roofShingle(opts.roof ?? '#483440'),
      roughness: 0.85,
    });

    // Stone foundation
    const found = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.6, d + 0.35), stoneMat);
    found.position.y = 0.3;
    found.receiveShadow = true;
    found.castShadow = true;
    g.add(found);

    // Timber-framed main body
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stuccoMat);
    body.position.y = 0.6 + h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Pitched gable roof
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-w * 0.62, 0);
    roofShape.lineTo(0, roofH);
    roofShape.lineTo(w * 0.62, 0);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: d + 0.9, bevelEnabled: false });
    roofGeo.translate(0, 0, -(d + 0.9) * 0.5);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 0.6 + h - 0.1;
    roof.castShadow = true;
    roof.receiveShadow = true;
    g.add(roof);

    // Thick cozy snow blanket on roof
    const snowShape = new THREE.Shape();
    snowShape.moveTo(-w * 0.65, 0.08);
    snowShape.lineTo(0, roofH + 0.24);
    snowShape.lineTo(w * 0.65, 0.08);
    snowShape.lineTo(w * 0.56, -0.02);
    snowShape.lineTo(0, roofH - 0.1);
    snowShape.lineTo(-w * 0.56, -0.02);
    snowShape.closePath();
    const sRoofGeo = new THREE.ExtrudeGeometry(snowShape, { depth: d + 1.05, bevelEnabled: false });
    sRoofGeo.translate(0, 0, -(d + 1.05) * 0.5);
    const snowRoof = new THREE.Mesh(sRoofGeo, snowMat);
    snowRoof.position.y = 0.6 + h - 0.02;
    g.add(snowRoof);

    // Brick/stone chimney + smoke anchor
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.3, 0.9), stoneMat);
    chim.position.set(w * 0.28, 0.6 + h + roofH * 0.62, -d * 0.18);
    chim.castShadow = true;
    g.add(chim);
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.2, 1.12), snowMat);
    chimCap.position.y = 1.2;
    chim.add(chimCap);
    const smokeLocal = new THREE.Vector3(w * 0.28, 0.6 + h + roofH * 0.62 + 1.35, -d * 0.18);
    g.userData.smokeLocal = smokeLocal;

    // Glowing leaded mullion windows
    const winGeo = new THREE.PlaneGeometry(1.05, 1.15);
    const winPositions = [
      { x: -w * 0.26, y: 2.2, z: d * 0.5 + 0.02, ry: 0 },
      { x: w * 0.26, y: 2.2, z: d * 0.5 + 0.02, ry: 0 },
      { x: -w * 0.26, y: 2.2, z: -d * 0.5 - 0.02, ry: Math.PI },
      { x: w * 0.26, y: 2.2, z: -d * 0.5 - 0.02, ry: Math.PI },
      { x: w * 0.5 + 0.02, y: 2.2, z: 0, ry: Math.PI / 2 },
      { x: -w * 0.5 - 0.02, y: 2.2, z: 0, ry: -Math.PI / 2 },
      { x: 0, y: 0.6 + h + roofH * 0.38, z: (d + 0.9) * 0.5 + 0.02, ry: 0 },
    ];
    winPositions.forEach((wp) => {
      const wm = new THREE.Mesh(winGeo, windowMatBase);
      wm.position.set(wp.x, wp.y, wp.z);
      wm.rotation.y = wp.ry;
      g.add(wm);
      // Little wooden window sill with snow
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.22), snowMat);
      sill.position.set(0, -0.62, 0.08);
      wm.add(sill);
    });

    // Front wooden door with wreath!
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.9, 0.14), darkWoodMat);
    door.position.set(0, 1.5, d * 0.5 + 0.02);
    g.add(door);
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 12), greenGarlandMat);
    wreath.position.set(0, 0.35, 0.1);
    door.add(wreath);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.08), redMat);
    bow.position.set(0, 0.25, 0.05);
    wreath.add(bow);

    // Roofline twinkling golden fairy lights!
    const eaveBulbGeo = new THREE.SphereGeometry(0.1, 6, 6);
    const eaves = [
      { x1: -w * 0.62, x2: w * 0.62, z: (d + 0.95) * 0.5, y: 0.6 + h - 0.02 },
      { x1: -w * 0.62, x2: w * 0.62, z: -(d + 0.95) * 0.5, y: 0.6 + h - 0.02 },
    ];
    let bIdx = 0;
    eaves.forEach((ev) => {
      for (let s = 0; s <= 14; s++) {
        const f = s / 14;
        const bx = THREE.MathUtils.lerp(ev.x1, ev.x2, f);
        const tri = 1 - Math.abs(f - 0.5) * 2;
        const by = ev.y + tri * roofH;
        const mat = new THREE.MeshBasicMaterial({ color: 0xffd778 });
        const b = new THREE.Mesh(eaveBulbGeo, mat);
        b.position.set(bx, by, ev.z);
        g.add(b);
        const worldApprox = { x: opts.x + bx, z: opts.z + ev.z };
        registerBulb(
          b,
          worldApprox,
          bIdx++,
          'cottage',
          s % 4 === 0 ? new THREE.Color('#ffea9e') : new THREE.Color('#ffc957')
        );
      }
    });

    g.position.set(opts.x, 0, opts.z);
    g.rotation.y = opts.rotY ?? 0;
    scene.add(g);

    // Compute world chimney smoke anchor
    const worldSmoke = smokeLocal.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position);
    chimneySources.push(worldSmoke);

    animator.register(g, opts.delay ?? 3.1, 0.85, 'rise', {
      riseDepth: 6,
      sparkCount: 16,
      sparkRadius: 3.5,
    });
    return g;
  }

  const cottageSpecs = [
    { x: -6.8, z: -17.2, rotY: 0.18, wall: '#efe2cd', roof: '#5a2d36', delay: 3.0 },
    { x: 6.8, z: -18.0, rotY: -0.22, wall: '#e6dcc8', roof: '#32484d', delay: 3.15 },
    { x: -20.5, z: 8.8, rotY: 0.95, wall: '#f2e0ce', roof: '#4e333f', delay: 3.3 },
    { x: -16.8, z: 19.6, rotY: 0.48, wall: '#e8e4da', roof: '#3b4a5e', delay: 3.45 },
    { x: 20.0, z: 9.8, rotY: -1.05, wall: '#f4e4c9', roof: '#5c3130', delay: 3.35 },
    { x: 16.4, z: 19.8, rotY: -0.5, wall: '#eae0d2', roof: '#344c42', delay: 3.5 },
    { x: -21.5, z: -15.5, rotY: 0.65, wall: '#f0e2cb', roof: '#46313a', delay: 3.55 },
  ];
  cottageSpecs.forEach((s) => createCottage(s));

  // 4. Village Bell Clocktower Chapel at (0, 0, -21.5)
  const chapel = new THREE.Group();
  chapel.position.set(0, 0, -21.5);
  const nave = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 5.2, 6.2),
    new THREE.MeshStandardMaterial({ map: textures.stucco('#f2e6d5', '#4f311f'), roughness: 0.85 })
  );
  nave.position.y = 2.6;
  nave.castShadow = true;
  nave.receiveShadow = true;
  chapel.add(nave);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.3, 10.2, 3.3), stoneMat);
  tower.position.set(0, 5.1, 1.3);
  tower.castShadow = true;
  chapel.add(tower);

  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 6.8, 4),
    new THREE.MeshStandardMaterial({ map: textures.roofShingle('#2b384e'), roughness: 0.72 })
  );
  spire.position.set(0, 13.6, 1.3);
  spire.rotation.y = Math.PI / 4;
  spire.castShadow = true;
  chapel.add(spire);

  // Glowing clock face on front of tower
  const clockMesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 24),
    new THREE.MeshStandardMaterial({
      map: textures.clockFace,
      emissiveMap: textures.clockFace,
      emissive: new THREE.Color('#ffda88'),
      emissiveIntensity: 1.5,
    })
  );
  clockMesh.position.set(0, 8.6, 2.98);
  chapel.add(clockMesh);

  // Illuminated spire star finial
  const finial = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({ color: 0xffe8a0, emissive: 0xffc64f, emissiveIntensity: 2.6 })
  );
  finial.position.set(0, 17.35, 1.3);
  chapel.add(finial);

  const archWin = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), windowMatBase);
  archWin.position.set(0, 3.1, 3.14);
  chapel.add(archWin);

  // Illuminated golden fairy lights climbing the chapel spire corners!
  for (let c = 0; c < 4; c++) {
    const ca = (c / 4) * Math.PI * 2;
    for (let s = 0; s < 6; s++) {
      const f = s / 5;
      const r = THREE.MathUtils.lerp(1.9, 0.25, f);
      const y = THREE.MathUtils.lerp(10.5, 16.5, f);
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffd775 })
      );
      b.position.set(Math.cos(ca) * r, y, 1.3 + Math.sin(ca) * r);
      chapel.add(b);
      registerBulb(b, { x: b.position.x, z: -20.2 }, c * 6 + s, 'cottage', new THREE.Color('#ffd66b'));
    }
  }

  scene.add(chapel);
  animator.register(chapel, 3.25, 1.0, 'rise', { riseDepth: 12, sparkCount: 24, sparkRadius: 4 });

  // 5. GRAND EXPANDED CHRISTMAS MARKET — 16 Wooden Alpine Chalets + Archway + Golden Light Canopy!
  const marketGroup = new THREE.Group();
  marketGroup.userData.interactId = 'market';

  function createMarketStall(x, z, rotY, colorA, colorB, idx) {
    const g = new THREE.Group();
    // Floor deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.4), darkWoodMat);
    deck.position.y = 0.11;
    deck.receiveShadow = true;
    g.add(deck);

    // Back wall + counter
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 0.18), warmWoodMat);
    back.position.set(0, 1.2, -0.95);
    back.castShadow = true;
    g.add(back);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.95, 0.65), warmWoodMat);
    counter.position.set(0, 0.68, 0.85);
    counter.castShadow = true;
    g.add(counter);

    // Corner timber posts
    [
      [-1.4, -0.95], [1.4, -0.95], [-1.4, 0.95], [1.4, 0.95],
    ].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.45, 0.16), darkWoodMat);
      p.position.set(px, 1.32, pz);
      p.castShadow = true;
      g.add(p);
    });

    // Striped festive awning sloping forward
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.14, 2.95),
      new THREE.MeshStandardMaterial({ map: textures.striped(colorA, colorB, 8), roughness: 0.65 })
    );
    awning.position.set(0, 2.6, 0.12);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    g.add(awning);

    // Subtle snow dusting on awning
    const aSnow = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.09, 2.45), snowMat);
    aSnow.position.set(0, 2.7, 0.0);
    aSnow.rotation.x = 0.22;
    g.add(aSnow);

    // Warm golden tungsten hanging lanterns inside stall
    [-0.7, 0.7].forEach((lx) => {
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffe08a })
      );
      lantern.position.set(lx, 2.12, 0.12);
      g.add(lantern);
    });

    // Counter goodies: colorful gift/toy boxes, cocoa mugs, glowing candles
    for (let k = -2; k <= 2; k++) {
      const itemCol = ['#d63847', '#268058', '#f0bf54', '#5082c7', '#f5ebe0'][(idx + k + 5) % 5];
      const item = new THREE.Mesh(
        k % 2 === 0
          ? new THREE.BoxGeometry(0.32, 0.28 + (k === 0 ? 0.12 : 0), 0.32)
          : new THREE.CylinderGeometry(0.11, 0.13, 0.26, 8),
        new THREE.MeshStandardMaterial({ color: itemCol, roughness: 0.45 })
      );
      item.position.set(k * 0.54, 1.3, 0.84);
      g.add(item);
    }

    // Lush pine garland + dense warm golden bulbs across awning front & sides
    const gBar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 8), greenGarlandMat);
    gBar.rotation.z = Math.PI / 2;
    gBar.position.set(0, 2.34, 1.48);
    g.add(gBar);

    for (let s = 0; s < 9; s++) {
      const bx = -1.45 + (s / 8) * 2.9;
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffd76e })
      );
      b.position.set(bx, 2.18, 1.58);
      g.add(b);
      registerBulb(
        b,
        { x: x + bx, z },
        idx * 9 + s,
        'market',
        s % 3 === 0 ? new THREE.Color('#ffebb0') : new THREE.Color('#ffc74d')
      );
    }

    // Side golden garlands
    [-1.62, 1.62].forEach((sx) => {
      for (let s = 0; s < 3; s++) {
        const bz = -0.7 + s * 0.75;
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xffd46b })
        );
        b.position.set(sx, 2.38 - s * 0.08, bz);
        g.add(b);
        registerBulb(b, { x: x + sx, z: z + bz }, idx * 6 + s, 'market', new THREE.Color('#ffd05e'));
      }
    });

    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    marketGroup.add(g);
    animator.register(g, 3.45 + (idx % 10) * 0.07, 0.62, 'pop', { sparkCount: 8, sparkRadius: 2.2 });
  }

  // 16 festive wooden chalets forming a bustling double-wing Christmas Market district!
  const stalls = [
    // Inner Left Promenade (5 stalls)
    { x: -8.8, z: 4.6, rotY: 1.24, a: '#b82534', b: '#f7eed9' },
    { x: -8.2, z: 8.2, rotY: 1.4, a: '#1e5c40', b: '#f4c860' },
    { x: -7.5, z: 11.8, rotY: 1.48, a: '#243c6b', b: '#f2e8d4' },
    { x: -7.1, z: 15.4, rotY: 1.52, a: '#a82231', b: '#f2c35e' },
    { x: -6.8, z: 19.0, rotY: 1.55, a: '#6e2141', b: '#f7eed9' },
    // Inner Right Promenade (5 stalls)
    { x: 8.8, z: 4.6, rotY: -1.24, a: '#1e5c40', b: '#f7eed9' },
    { x: 8.2, z: 8.2, rotY: -1.4, a: '#b82534', b: '#f4c860' },
    { x: 7.5, z: 11.8, rotY: -1.48, a: '#6e2141', b: '#f7eed9' },
    { x: 7.1, z: 15.4, rotY: -1.52, a: '#243c6b', b: '#f4c860' },
    { x: 6.8, z: 19.0, rotY: -1.55, a: '#a82231', b: '#f7eed9' },
    // Outer West Wing (3 stalls)
    { x: -14.2, z: 4.8, rotY: 0.25, a: '#a82231', b: '#f7eed9' },
    { x: -13.4, z: 10.6, rotY: 0.65, a: '#243c6b', b: '#f4c860' },
    { x: -11.4, z: 22.8, rotY: 0.42, a: '#1e5c40', b: '#f4c860' },
    // Outer East Wing (3 stalls)
    { x: 14.2, z: 4.8, rotY: -0.25, a: '#243c6b', b: '#f7eed9' },
    { x: 13.4, z: 10.6, rotY: -0.65, a: '#b82534', b: '#f4c860' },
    { x: 11.4, z: 22.8, rotY: -0.42, a: '#6e2141', b: '#f4c860' },
  ];
  stalls.forEach((s, i) => createMarketStall(s.x, s.z, s.rotY, s.a, s.b, i));

  // Grand "CHRISTMAS MARKET" Welcome Archway moved south to frame the expanded market (0, 0, 22.4)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 22.4);
  [-4.2, 4.2].forEach((px) => {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 5.4, 12),
      new THREE.MeshStandardMaterial({ map: textures.candyCane, roughness: 0.38 })
    );
    pillar.position.set(px, 2.7, 0);
    pillar.castShadow = true;
    archGroup.add(pillar);

    // Glowing golden pillar wrap bulbs
    for (let s = 0; s < 5; s++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffdd78 })
      );
      b.position.set(px + Math.cos(s * 1.3) * 0.38, 1.0 + s * 0.9, Math.sin(s * 1.3) * 0.38);
      archGroup.add(b);
      registerBulb(b, { x: px, z: 22.4 }, s, 'market', new THREE.Color('#ffd66b'));
    }
  });
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.5, 0.4), darkWoodMat);
  archBeam.position.set(0, 5.55, 0);
  archBeam.castShadow = true;
  archGroup.add(archBeam);

  const signMat = new THREE.MeshStandardMaterial({
    map: textures.marketSign,
    emissiveMap: textures.marketSign,
    emissive: new THREE.Color('#ffcf78'),
    emissiveIntensity: 0.95,
  });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.24), signMat);
  signFront.position.set(0, 5.55, 0.22);
  archGroup.add(signFront);
  const signBack = signFront.clone();
  signBack.rotation.y = Math.PI;
  signBack.position.z = -0.22;
  archGroup.add(signBack);

  // Garland swoop + rich golden bulbs on archway
  for (let i = 0; i <= 20; i++) {
    const f = i / 20;
    const x = THREE.MathUtils.lerp(-4.4, 4.4, f);
    const y = 6.38 + Math.sin(f * Math.PI) * 0.48;
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffdf7d })
    );
    b.position.set(x, y, 0.22);
    archGroup.add(b);
    registerBulb(b, { x, z: 22.4 }, i, 'market', new THREE.Color('#ffd96e'));
  }
  marketGroup.add(archGroup);
  animator.register(archGroup, 3.7, 0.75, 'drop', { dropHeight: 7, sparkCount: 22, sparkRadius: 4.5 });

  // Grand Golden Festoon Light Canopy crisscrossing the entire expanded market promenade & wings!
  const festoonPairs = [
    [new THREE.Vector3(-8.2, 3.8, 4.6), new THREE.Vector3(8.2, 3.8, 4.6)],
    [new THREE.Vector3(-7.6, 3.8, 8.2), new THREE.Vector3(7.6, 3.8, 8.2)],
    [new THREE.Vector3(-7.0, 3.8, 11.8), new THREE.Vector3(7.0, 3.8, 11.8)],
    [new THREE.Vector3(-6.6, 3.8, 15.4), new THREE.Vector3(6.6, 3.8, 15.4)],
    [new THREE.Vector3(-6.2, 3.8, 19.0), new THREE.Vector3(6.2, 3.8, 19.0)],
    // Diagonal golden canopy webbing!
    [new THREE.Vector3(-8.2, 3.8, 4.6), new THREE.Vector3(7.6, 3.8, 8.2)],
    [new THREE.Vector3(8.2, 3.8, 4.6), new THREE.Vector3(-7.6, 3.8, 8.2)],
    [new THREE.Vector3(-7.6, 3.8, 8.2), new THREE.Vector3(7.0, 3.8, 11.8)],
    [new THREE.Vector3(7.6, 3.8, 8.2), new THREE.Vector3(-7.0, 3.8, 11.8)],
    [new THREE.Vector3(-7.0, 3.8, 11.8), new THREE.Vector3(6.6, 3.8, 15.4)],
    [new THREE.Vector3(7.0, 3.8, 11.8), new THREE.Vector3(-6.6, 3.8, 15.4)],
    [new THREE.Vector3(-6.6, 3.8, 15.4), new THREE.Vector3(6.2, 3.8, 19.0)],
    [new THREE.Vector3(6.6, 3.8, 15.4), new THREE.Vector3(-6.2, 3.8, 19.0)],
    // Connect outer wings with golden canopy swags!
    [new THREE.Vector3(-14.0, 3.8, 4.8), new THREE.Vector3(-8.2, 3.8, 8.2)],
    [new THREE.Vector3(-13.4, 3.8, 10.6), new THREE.Vector3(-7.0, 3.8, 15.4)],
    [new THREE.Vector3(14.0, 3.8, 4.8), new THREE.Vector3(8.2, 3.8, 8.2)],
    [new THREE.Vector3(13.4, 3.8, 10.6), new THREE.Vector3(7.0, 3.8, 15.4)],
    // Side arch links to front wings
    [new THREE.Vector3(-4.2, 4.8, 22.4), new THREE.Vector3(-11.4, 3.7, 22.8)],
    [new THREE.Vector3(4.2, 4.8, 22.4), new THREE.Vector3(11.4, 3.7, 22.8)],
  ];
  const cableMat = new THREE.MeshBasicMaterial({ color: 0x201816 });
  const canopyBulbGeo = new THREE.SphereGeometry(0.125, 7, 7);
  festoonPairs.forEach(([a, b], pIdx) => {
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= 0.72;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.028, 5, false), cableMat);
    marketGroup.add(tube);
    for (let s = 1; s < 14; s++) {
      const pt = curve.getPoint(s / 14);
      const bulb = new THREE.Mesh(
        canopyBulbGeo,
        new THREE.MeshBasicMaterial({ color: 0xffd76e })
      );
      bulb.position.copy(pt);
      bulb.position.y -= 0.1;
      marketGroup.add(bulb);
      registerBulb(
        bulb,
        { x: pt.x, z: pt.z },
        pIdx * 14 + s,
        'festoon',
        s % 2 === 0 ? new THREE.Color('#ffda75') : new THREE.Color('#ffbf47')
      );
    }
  });

  // Glowing hanging golden Moravian stars suspended above the market promenade!
  [6.4, 10.2, 13.8, 17.4].forEach((sz, idx) => {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe494 })
    );
    star.position.set(0, 4.35, sz);
    marketGroup.add(star);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.glowWarm,
        color: 0xffd36e,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.copy(star.position);
    halo.scale.set(2.8, 2.8, 1);
    marketGroup.add(halo);
    registerBulb(star, { x: 0, z: sz }, idx * 5, 'festoon', new THREE.Color('#ffe07d'));
  });

  // Soft golden ambient pool lights along the expanded promenade (balanced to avoid white roof glare!)
  [
    [-3.6, 3.0, 7.5], [3.6, 3.0, 7.5],
    [-3.6, 3.0, 15.5], [3.6, 3.0, 15.5],
    [0, 3.4, 21.5],
  ].forEach(([lx, ly, lz]) => {
    const pl = new THREE.PointLight(0xffbe5c, 5.2, 20, 1.85);
    pl.position.set(lx, ly, lz);
    marketGroup.add(pl);
  });

  scene.add(marketGroup);
  interactables.push({
    id: 'market',
    object: marketGroup,
    title: 'Grand Christmas Market',
    tag: 'Bustling Festive District',
    desc: '16 glowing alpine wooden chalets packed with toys, gingerbread, and hot cocoa under a shimmering canopy of golden lights, Moravian stars, and lively holiday crowds!',
  });

  // 6. Victorian Lampposts around Plaza & Paths
  const lampGroup = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e252e, metalness: 0.7, roughness: 0.35 });
  const lampCoords = [
    [-4.8, 21.8], [4.8, 21.8], [-4.8, 17.2], [4.8, 17.2],
    [-4.8, 13.4], [4.8, 13.4], [-4.6, 9.6], [4.6, 9.6],
    [-4.6, 6.0], [4.6, 6.0],
    [-4.6, -7.2], [4.6, -7.2], [-4.4, -14.2], [4.4, -14.2],
    [-16.2, -0.5], [16.2, -0.5], [-17.6, 13.5], [17.6, 13.5],
    [-10.2, 25.0], [10.2, 25.0],
    [-25.5, 4.5], [25.5, 4.5], [24.5, -14.5], [-24.5, -14.5],
  ];
  lampCoords.forEach(([lx, lz], i) => {
    const lp = new THREE.Group();
    lp.position.set(lx, 0, lz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.8, 8), ironMat);
    pole.position.y = 1.9;
    pole.castShadow = true;
    lp.add(pole);

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.56, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe49c })
    );
    glass.position.y = 3.95;
    lp.add(glass);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.32, 6), ironMat);
    cap.position.y = 4.38;
    lp.add(cap);

    // Wreath + red bow
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 5, 10), greenGarlandMat);
    w.position.set(0, 2.85, 0.1);
    lp.add(w);

    lampGroup.add(lp);
    registerBulb(glass, { x: lx, z: lz }, i, 'lamp', new THREE.Color('#ffd87a'));
    animator.register(lp, 3.85 + (i % 6) * 0.08, 0.55, 'growY');
  });
  scene.add(lampGroup);

  // 7. Cheerful Snowmen, Candy Canes, Fire-Pit Braziers & Glowing Reindeer
  const decoGroup = new THREE.Group();

  function createSnowman(x, z, rotY = 0) {
    const s = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 12), snowMat);
    b1.position.y = 0.55;
    b1.castShadow = true;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), snowMat);
    b2.position.y = 1.38;
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), snowMat);
    b3.position.y = 1.98;
    s.add(b1, b2, b3);
    // Scarf
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 6, 12), redMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.72;
    s.add(scarf);
    // Top hat
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 12), ironMat);
    brim.position.y = 2.24;
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.42, 12), ironMat);
    hat.position.y = 2.46;
    s.add(brim, hat);
    // Carrot nose
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.32, 6),
      new THREE.MeshStandardMaterial({ color: 0xf27d24 })
    );
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.98, 0.38);
    s.add(nose);
    s.position.set(x, 0, z);
    s.rotation.y = rotY;
    decoGroup.add(s);
    animator.register(s, 4.0 + Math.random() * 0.4, 0.55, 'pop');
  }
  createSnowman(-5.8, 24.4, 0.35);
  createSnowman(5.8, 24.4, -0.35);
  createSnowman(17.2, -1.2, -1.2);
  createSnowman(-18.5, 1.5, 1.1);

  // Shimmering Golden Glowing Wireframe Reindeer Sculptures flanking plaza entrance
  const glowDeerMat = new THREE.MeshBasicMaterial({ color: 0xffe084, wireframe: true });
  [
    [-8.6, 24.6, 0.42], [8.6, 24.6, -0.42],
  ].forEach(([rx, rz, rot], idx) => {
    const rd = new THREE.Group();
    const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.56, 1.35), glowDeerMat);
    dBody.position.y = 1.0;
    const dNeck = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.72, 0.32), glowDeerMat);
    dNeck.position.set(0, 1.48, 0.56);
    dNeck.rotation.x = 0.4;
    const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.56), glowDeerMat);
    dHead.position.set(0, 1.82, 0.85);
    [[-0.18, 0.46], [0.18, 0.46], [-0.18, -0.46], [0.18, -0.46]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.9, 5), glowDeerMat);
      leg.position.set(lx, 0.45, lz);
      rd.add(leg);
    });
    const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.56, 5), glowDeerMat);
    antL.position.set(-0.14, 2.18, 0.72);
    antL.rotation.z = 0.36;
    const antR = antL.clone();
    antR.position.x = 0.14;
    antR.rotation.z = -0.36;
    rd.add(dBody, dNeck, dHead, antL, antR);
    rd.position.set(rx, 0, rz);
    rd.rotation.y = rot;
    decoGroup.add(rd);
    animator.register(rd, 4.18 + idx * 0.1, 0.6, 'pop', { sparkCount: 10, sparkRadius: 1.5 });
  });

  // Giant decorative Candy Canes flanking expanded market arch & tree plaza
  const caneMat = new THREE.MeshStandardMaterial({ map: textures.candyCane, roughness: 0.3 });
  [
    [-5.8, 22.4], [5.8, 22.4], [-6.0, 2.5], [6.0, 2.5],
  ].forEach(([cx, cz], i) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 2.2, 0),
      new THREE.Vector3(0.32, 2.75, 0),
      new THREE.Vector3(0.75, 2.65, 0),
      new THREE.Vector3(0.85, 2.2, 0),
    ]);
    const cane = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.14, 10, false), caneMat);
    cane.position.set(cx, 0, cz);
    cane.rotation.y = i % 2 === 0 ? 0.3 : Math.PI - 0.3;
    cane.castShadow = true;
    decoGroup.add(cane);
    animator.register(cane, 4.1 + i * 0.08, 0.5, 'pop');
  });

  // Warm crackling fire-pit braziers
  [
    [-5.8, -5.8], [5.8, -5.8], [-5.2, 8.2], [5.2, 8.2],
  ].forEach(([fx, fz], i) => {
    const pit = new THREE.Group();
    pit.position.set(fx, 0, fz);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.42, 0.55, 10), ironMat);
    bowl.position.y = 0.28;
    pit.add(bowl);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.82, 8),
      new THREE.MeshBasicMaterial({ color: 0xff8c2b })
    );
    flame.position.y = 0.72;
    pit.add(flame);
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.52, 7),
      new THREE.MeshBasicMaterial({ color: 0xffe478 })
    );
    innerFlame.position.y = 0.62;
    pit.add(innerFlame);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.glowWarm,
        color: 0xff9b3b,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.position.y = 0.78;
    glow.scale.set(3.2, 3.2, 1);
    pit.add(glow);
    decoGroup.add(pit);
    fireGlows.push({ flame, innerFlame, glow, phase: i * 1.4 });
    animator.register(pit, 4.05 + i * 0.06, 0.5, 'pop');
  });

  scene.add(decoGroup);

  // 8. Bustling Animated Holiday Crowds (62 villagers across Tree, Market, Archway, Carousel & Pond!)
  const villagerGroup = new THREE.Group();
  const coatCols = [
    '#b8303e', '#265899', '#25704c', '#d18a2f', '#7d3a6e', '#d6c8b0',
    '#3d5a73', '#a6384d', '#2f6e59', '#c46f2b', '#4d487d', '#e0d3bd',
  ];
  const scarfColors = ['#e83f4d', '#f5cb5c', '#45a882', '#f7f1e3', '#528ed4'];
  for (let i = 0; i < 62; i++) {
    const v = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: coatCols[i % coatCols.length], roughness: 0.82 });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.92, 8), coat);
    body.position.y = 0.52;
    body.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 10, 10),
      new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? 0xddb08a : 0xf0c9a8, roughness: 0.75 })
    );
    head.position.y = 1.08;
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.055, 5, 10),
      new THREE.MeshStandardMaterial({ color: scarfColors[i % scarfColors.length] })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.92;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.34, 8), i % 2 === 0 ? redMat : coat);
    hat.position.y = 1.32;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), snowMat);
    pom.position.y = 1.5;
    v.add(body, head, scarf, hat, pom);

    // Every 8th visitor carries a tiny glowing golden paper lantern!
    if (i % 8 === 0) {
      const miniLantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe084 })
      );
      miniLantern.position.set(0.32, 0.78, 0.22);
      v.add(miniLantern);
    }

    let role = 'market';
    let orbitRadius = 0;
    let centerX = 0;
    let centerZ = 0;
    if (i < 16) {
      // Orbiting around the Giant Christmas Tree
      role = 'orbit';
      orbitRadius = 5.9 + (i % 4) * 0.85;
    } else if (i < 24) {
      // Gathering near the Carousel & Skating Pond
      role = 'orbit';
      centerX = i < 20 ? -14 : 13;
      centerZ = i < 20 ? -5 : -6;
      orbitRadius = i < 20 ? 6.4 + (i % 2) * 0.7 : 8.7 + (i % 2) * 0.6;
    } else if (i < 54) {
      // Bustling down the 16-stall Christmas Market promenade & side wings!
      role = 'market';
    } else {
      // Walking into the village through the southern Welcome Arch
      role = 'entrance';
    }

    const inWing = role === 'market' && i % 5 === 0;
    villagers.push({
      mesh: v,
      role,
      centerX,
      centerZ,
      radius: orbitRadius,
      angle: Math.random() * Math.PI * 2,
      speed: (0.14 + Math.random() * 0.16) * (Math.random() > 0.5 ? 1 : -1),
      zBase: role === 'entrance' ? 21.8 + Math.random() * 5.2 : 5.2 + Math.random() * 15.8,
      xSide:
        role === 'entrance'
          ? (Math.random() - 0.5) * 5.8
          : inWing
            ? (i % 2 === 0 ? -1 : 1) * (10.2 + Math.random() * 3.0)
            : (Math.random() - 0.5) * 7.8,
      phase: Math.random() * Math.PI * 2,
    });
    villagerGroup.add(v);
    animator.register(v, 7.2 + (i % 10) * 0.09, 0.45, 'pop');
  }
  scene.add(villagerGroup);

  // 9. Rising Chimney Smoke Particles
  const smokeMax = 140;
  const smokePos = new Float32Array(smokeMax * 3);
  const smokeLife = new Float32Array(smokeMax);
  const smokeOrigin = new Int16Array(smokeMax);
  for (let i = 0; i < smokeMax; i++) {
    smokeLife[i] = Math.random();
    smokeOrigin[i] = i % chimneySources.length;
    const src = chimneySources[smokeOrigin[i]];
    smokePos[i * 3] = src.x;
    smokePos[i * 3 + 1] = src.y + smokeLife[i] * 7.5;
    smokePos[i * 3 + 2] = src.z;
  }
  const smokeGeo = new THREE.BufferGeometry();
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const smokeMat = new THREE.PointsMaterial({
    map: textures.glowSoft,
    color: 0xdbe3f0,
    size: 1.9,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const smokePoints = new THREE.Points(smokeGeo, smokeMat);
  scene.add(smokePoints);

  const tempCol = new THREE.Color();

  return {
    treeLight,
    starGroup,
    update(dt, time, lightWave, lightMode, motionFactor) {
      // Spin Bethlehem star gently
      starGroup.rotation.y = time * 0.55;
      const starLit = THREE.MathUtils.clamp(lightWave * 3.0, 0, 1);
      starMat.emissiveIntensity = 0.25 + starLit * (2.6 + 0.35 * Math.sin(time * 3.0));
      starHalo.material.opacity = starLit * (0.78 + 0.14 * Math.sin(time * 2.5));
      treeLight.intensity = starLit * (18 + 2.2 * Math.sin(time * 2.1));

      // Animate 920 tree fairy lights
      for (let i = 0; i < treeBulbCount; i++) {
        const d = treeBulbData[i];
        const reveal = THREE.MathUtils.clamp((lightWave - d.normY * 0.35) * 4.5, 0, 1);
        let mult = 1.0;
        if (lightMode === 'twinkle') {
          mult = 0.65 + 0.55 * Math.sin(time * 3.6 + d.phase);
        } else if (lightMode === 'wave') {
          mult = 0.45 + 0.85 * Math.max(0, Math.sin(time * 3.2 - d.normY * 10.0));
        } else if (lightMode === 'chase') {
          mult = (Math.floor(time * 6 + d.angle * 2) % 3 === 0) ? 1.55 : 0.28;
        }
        tempCol.copy(d.base).multiplyScalar(reveal * mult * 1.45);
        treeBulbs.setColorAt(i, tempCol);
      }
      if (treeBulbs.instanceColor) treeBulbs.instanceColor.needsUpdate = true;

      // Animate village bulbs (cottages, market, festoons, lamps)
      animatedLights.forEach((b) => {
        const reveal = THREE.MathUtils.clamp((lightWave - b.distNorm) * 4.0, 0, 1);
        let mult = 1;
        if (lightMode === 'twinkle') mult = 0.72 + 0.38 * Math.sin(time * 3.2 + b.phase);
        else if (lightMode === 'wave') mult = 0.5 + 0.7 * Math.sin(time * 3.0 - b.distNorm * 8.0);
        else if (lightMode === 'chase') mult = ((Math.floor(time * 5 + b.index) % 3) === 0) ? 1.5 : 0.35;
        tempCol.copy(b.baseColor).multiplyScalar(reveal * mult * (b.group === 'lamp' ? 1.25 : 1.5));
        b.mesh.material.color.copy(tempCol);
      });

      // Flickering braziers
      fireGlows.forEach((fg) => {
        const flick = 0.88 + 0.18 * Math.sin(time * 9.5 + fg.phase) + 0.08 * Math.sin(time * 17 + fg.phase);
        fg.flame.scale.set(1, flick, 1);
        fg.innerFlame.scale.set(1, flick * 1.05, 1);
        fg.glow.material.opacity = 0.45 * flick * Math.max(0.2, starLit);
      });

      // Villagers strolling happily once motion starts
      villagers.forEach((v) => {
        if (v.role === 'orbit') {
          v.angle += v.speed * dt * motionFactor;
          const x = v.centerX + Math.cos(v.angle) * v.radius;
          const z = v.centerZ + Math.sin(v.angle) * v.radius;
          v.mesh.position.set(x, 0.1 + Math.abs(Math.sin(time * 6 * motionFactor + v.phase)) * 0.08, z);
          v.mesh.rotation.y = -v.angle;
        } else {
          const zAmp = v.role === 'entrance' ? 2.6 : 3.6;
          const z = v.zBase + Math.sin(time * 0.34 * motionFactor + v.phase) * zAmp;
          const x = v.xSide + Math.cos(time * 0.28 * motionFactor + v.phase) * 1.15;
          v.mesh.position.set(x, 0.1 + Math.abs(Math.sin(time * 5.6 * motionFactor + v.phase)) * 0.08, z);
          v.mesh.rotation.y = Math.cos(time * 0.34 * motionFactor + v.phase) >= 0 ? 0 : Math.PI;
        }
      });

      // Chimney smoke curls (fade in once cottages have assembled)
      smokeMat.opacity = 0.28 * Math.max(0.0, Math.min(1, (lightWave + 0.1) * 1.4));
      const arr = smokeGeo.attributes.position.array;
      for (let i = 0; i < smokeMax; i++) {
        smokeLife[i] += dt * 0.22;
        if (smokeLife[i] > 1) smokeLife[i] -= 1;
        const l = smokeLife[i];
        const src = chimneySources[smokeOrigin[i]];
        arr[i * 3] = src.x + Math.sin(time * 0.8 + i) * 0.55 + l * 1.8;
        arr[i * 3 + 1] = src.y + l * 7.8;
        arr[i * 3 + 2] = src.z + Math.cos(time * 0.7 + i) * 0.35 + l * 0.9;
      }
      smokeGeo.attributes.position.needsUpdate = true;
    },
  };
}
