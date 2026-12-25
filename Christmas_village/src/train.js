import * as THREE from 'three';

export function buildTrain(scene, textures, animator, interactables) {
  const trainState = { speed: 1, dir: 1, paused: false };

  // Smooth closed scenic loop encircling the village bowl
  const trackPts = [];
  const segs = 40;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const rx = 34 + Math.sin(a * 2) * 1.4;
    const rz = 30 + Math.cos(a * 2) * 0.8;
    trackPts.push(new THREE.Vector3(Math.cos(a) * rx, 0.22, Math.sin(a) * rz));
  }
  const curve = new THREE.CatmullRomCurve3(trackPts, true, 'catmullrom', 0.5);

  // Rails & Sleepers Group
  const trackGroup = new THREE.Group();
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xbec8d6,
    metalness: 0.85,
    roughness: 0.26,
  });
  const sleeperMat = new THREE.MeshStandardMaterial({ map: textures.woodDark, roughness: 0.9 });
  const ballastMat = new THREE.MeshStandardMaterial({ color: 0x4f5563, roughness: 0.95 });

  // Gravel ballast ribbon
  const ballastGeo = new THREE.TubeGeometry(curve, 180, 1.55, 6, true);
  ballastGeo.scale(1, 0.14, 1);
  const ballast = new THREE.Mesh(ballastGeo, ballastMat);
  ballast.position.y = 0.04;
  ballast.receiveShadow = true;
  trackGroup.add(ballast);

  // Twin steel rails
  const gaugeHalf = 0.72;
  const innerPts = [];
  const outerPts = [];
  for (let i = 0; i < 160; i++) {
    const u = i / 160;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u).normalize();
    const right = new THREE.Vector3(-t.z, 0, t.x).normalize();
    innerPts.push(p.clone().addScaledVector(right, -gaugeHalf).setY(0.36));
    outerPts.push(p.clone().addScaledVector(right, gaugeHalf).setY(0.36));
  }
  const railL = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerPts, true), 180, 0.07, 6, true),
    railMat
  );
  const railR = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerPts, true), 180, 0.07, 6, true),
    railMat
  );
  trackGroup.add(railL, railR);

  // Wooden sleepers laid around the entire loop
  const sleeperCount = 150;
  const sleeperGeo = new THREE.BoxGeometry(2.15, 0.12, 0.28);
  const sleeperInst = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    const u = i / sleeperCount;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    dummy.position.set(p.x, 0.24, p.z);
    dummy.rotation.set(0, Math.atan2(t.x, t.z), 0);
    dummy.updateMatrix();
    sleeperInst.setMatrixAt(i, dummy.matrix);
  }
  sleeperInst.instanceMatrix.needsUpdate = true;
  sleeperInst.receiveShadow = true;
  trackGroup.add(sleeperInst);

  scene.add(trackGroup);
  animator.register(trackGroup, 1.85, 1.45, 'pop', { sparkCount: 16, sparkRadius: 24 });

  // Stone Archway / Snowy Mountain Tunnel Portal at back curve (u = 0.75)
  const tunnelU = 0.75;
  const tp = curve.getPointAt(tunnelU);
  const tt = curve.getTangentAt(tunnelU).normalize();
  const tunnelGroup = new THREE.Group();
  tunnelGroup.position.set(tp.x, 0, tp.z);
  tunnelGroup.rotation.y = Math.atan2(tt.x, tt.z);

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.stoneWall, roughness: 0.92 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f6ff, roughness: 0.82 });

  // Hollow extruded stone arch tunnel spanning cleanly over the track
  const archOuter = new THREE.Shape();
  archOuter.moveTo(-4.2, 0);
  archOuter.lineTo(-4.2, 2.2);
  archOuter.absarc(0, 2.2, 4.2, Math.PI, 0, true);
  archOuter.lineTo(4.2, 0);
  archOuter.lineTo(2.4, 0);
  archOuter.lineTo(2.4, 2.2);
  archOuter.absarc(0, 2.2, 2.4, 0, Math.PI, false);
  archOuter.lineTo(-2.4, 0);
  archOuter.closePath();

  const tunnelGeo = new THREE.ExtrudeGeometry(archOuter, { depth: 8.4, bevelEnabled: false });
  tunnelGeo.translate(0, 0, -4.2);
  const tunnelMesh = new THREE.Mesh(tunnelGeo, stoneMat);
  tunnelMesh.castShadow = true;
  tunnelMesh.receiveShadow = true;
  tunnelGroup.add(tunnelMesh);

  // Cozy snow drift blanket crowning the tunnel
  const tunnelSnow = new THREE.Mesh(
    new THREE.SphereGeometry(4.45, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    snowMat
  );
  tunnelSnow.scale.set(1.05, 0.48, 1.05);
  tunnelSnow.position.y = 4.65;
  tunnelGroup.add(tunnelSnow);

  // Warm tunnel portal lanterns & golden arch fairy lights on both entrances
  [-4.3, 4.3].forEach((tz) => {
    for (let i = 0; i <= 12; i++) {
      const ang = (i / 12) * Math.PI;
      const lx = Math.cos(ang) * 3.1;
      const ly = 2.2 + Math.sin(ang) * 3.1;
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(i % 3 === 0 ? 0.16 : 0.11, 7, 7),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe084 : 0xffc64f })
      );
      lamp.position.set(lx, ly, tz);
      tunnelGroup.add(lamp);
    }
  });

  scene.add(tunnelGroup);
  animator.register(tunnelGroup, 2.35, 0.95, 'rise', { riseDepth: 7, sparkCount: 14, sparkRadius: 4 });

  // ── Train Cars ──
  const blackIron = new THREE.MeshStandardMaterial({ color: 0x1e222b, metalness: 0.65, roughness: 0.38 });
  const redPaint = new THREE.MeshStandardMaterial({ color: 0xb82030, roughness: 0.42, metalness: 0.15 });
  const greenPaint = new THREE.MeshStandardMaterial({ color: 0x1b5c42, roughness: 0.44 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.82, roughness: 0.22 });
  const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdf8c });
  const wheels = [];

  function addWheels(parent, zOffsets, radius = 0.42) {
    const wGeo = new THREE.CylinderGeometry(radius, radius, 0.14, 14);
    wGeo.rotateZ(Math.PI / 2);
    zOffsets.forEach((zo) => {
      [-0.82, 0.82].forEach((xo) => {
        const w = new THREE.Mesh(wGeo, redPaint);
        w.position.set(xo, radius + 0.12, zo);
        parent.add(w);
        wheels.push(w);
      });
    });
  }

  // 1. Steam Locomotive
  const loco = new THREE.Group();
  loco.userData.interactId = 'train';

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.45, 4.9), blackIron);
  chassis.position.y = 0.72;
  chassis.castShadow = true;
  loco.add(chassis);

  // Boiler cylinder
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 3.1, 16), blackIron);
  boiler.rotation.x = Math.PI / 2;
  boiler.position.set(0, 1.62, 0.82);
  boiler.castShadow = true;
  loco.add(boiler);

  // Brass boiler bands
  [-0.1, 0.85, 1.75].forEach((bz) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.04, 6, 18), goldMat);
    band.position.set(0, 1.62, bz);
    loco.add(band);
  });

  // Crimson Engineer Cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.85, 1.75), redPaint);
  cab.position.set(0, 1.85, -1.45);
  cab.castShadow = true;
  loco.add(cab);

  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 2.05), blackIron);
  cabRoof.position.set(0, 2.86, -1.45);
  loco.add(cabRoof);

  // Glowing cab windows
  const cw = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 0.88), winGlowMat);
  cw.position.set(0, 2.15, -1.45);
  loco.add(cw);

  // Smokestack funnel
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 1.05, 12), blackIron);
  stack.position.set(0, 2.55, 1.75);
  stack.castShadow = true;
  loco.add(stack);
  const stackLip = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.06, 8, 12), goldMat);
  stackLip.rotation.x = Math.PI / 2;
  stackLip.position.set(0, 3.05, 1.75);
  loco.add(stackLip);

  // Cowcatcher plow
  const cow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.85, 4), redPaint);
  cow.rotation.x = Math.PI / 2;
  cow.rotation.y = Math.PI / 4;
  cow.position.set(0, 0.56, 2.65);
  loco.add(cow);

  // Glowing headlight + beam cone!
  const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), winGlowMat);
  hlBulb.position.set(0, 1.72, 2.46);
  loco.add(hlBulb);

  const beamGeo = new THREE.ConeGeometry(2.2, 9.5, 16, 1, true);
  beamGeo.rotateX(-Math.PI / 2);
  beamGeo.translate(0, 0, 4.75);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe49c,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const headBeam = new THREE.Mesh(beamGeo, beamMat);
  headBeam.position.set(0, 1.72, 2.45);
  loco.add(headBeam);

  const headLight = new THREE.PointLight(0xffd775, 10, 20, 1.5);
  headLight.position.set(0, 1.8, 3.4);
  loco.add(headLight);

  addWheels(loco, [-1.6, -0.35, 0.9, 1.9], 0.45);
  scene.add(loco);
  animator.register(loco, 6.2, 0.75, 'drop', { dropHeight: 8, sparkCount: 16, sparkRadius: 3 });

  // 2. Coal Tender
  const tender = new THREE.Group();
  tender.userData.interactId = 'train';
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.35, 3.2), blackIron);
  tBody.position.y = 1.25;
  tBody.castShadow = true;
  tender.add(tBody);
  const tStripe = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.16, 3.24), goldMat);
  tStripe.position.y = 1.15;
  tender.add(tStripe);
  addWheels(tender, [-0.95, 0.95], 0.36);
  scene.add(tender);
  animator.register(tender, 6.32, 0.65, 'drop', { dropHeight: 7 });

  // 3. Passenger Carriages (Burgundy & Emerald)
  function createCoach(bodyMat) {
    const c = new THREE.Group();
    c.userData.interactId = 'train';
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.75, 4.4), bodyMat);
    body.position.y = 1.55;
    body.castShadow = true;
    c.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.25, 4.65), blackIron);
    roof.position.y = 2.52;
    c.add(roof);
    const rSnow = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 4.45), snowMat);
    rSnow.position.y = 2.68;
    c.add(rSnow);
    for (let w = -1.35; w <= 1.35; w += 0.9) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.62, 0.6), winGlowMat);
      win.position.set(0, 1.72, w);
      c.add(win);
      // Warm roof-edge Polar Express fairy bulbs on both sides
      [-0.98, 0.98].forEach((bx) => {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 6, 6),
          new THREE.MeshBasicMaterial({ color: Math.abs(w) > 0.5 ? 0xffd978 : 0xff5a66 })
        );
        bulb.position.set(bx, 2.48, w);
        c.add(bulb);
      });
    }
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 4.46), goldMat);
    trim.position.y = 1.05;
    c.add(trim);
    addWheels(c, [-1.4, 1.4], 0.36);
    scene.add(c);
    return c;
  }
  const coach1 = createCoach(redPaint);
  const coach2 = createCoach(greenPaint);
  animator.register(coach1, 6.42, 0.65, 'drop', { dropHeight: 7 });
  animator.register(coach2, 6.52, 0.65, 'drop', { dropHeight: 7 });

  // 4. Festive Gift & Mini-Tree Flatcar
  const flatcar = new THREE.Group();
  flatcar.userData.interactId = 'train';
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.28, 4.0), textures.woodDark ? new THREE.MeshStandardMaterial({ map: textures.woodDark }) : blackIron);
  deck.position.y = 0.78;
  flatcar.add(deck);
  const giftA = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.9, 0.9),
    new THREE.MeshStandardMaterial({ map: textures.giftWrap('#c92b3b', '#f7d26a') })
  );
  giftA.position.set(-0.3, 1.38, 1.05);
  const giftB = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.75, 0.85),
    new THREE.MeshStandardMaterial({ map: textures.giftWrap('#247555', '#f7d26a') })
  );
  giftB.position.set(0.32, 1.3, 0.15);
  const miniTree = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 1.9, 8),
    new THREE.MeshStandardMaterial({ color: 0x165236 })
  );
  miniTree.position.set(0, 1.85, -1.05);
  const miniStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshBasicMaterial({ color: 0xffe07d })
  );
  miniStar.position.set(0, 2.88, -1.05);
  flatcar.add(giftA, giftB, miniTree, miniStar);
  addWheels(flatcar, [-1.25, 1.25], 0.36);
  scene.add(flatcar);
  animator.register(flatcar, 6.62, 0.65, 'drop', { dropHeight: 7 });

  const cars = [
    { obj: loco, offset: 0 },
    { obj: tender, offset: -0.0225 },
    { obj: coach1, offset: -0.0445 },
    { obj: coach2, offset: -0.0685 },
    { obj: flatcar, offset: -0.0915 },
  ];

  // Volumetric billowing steam puff particles from locomotive stack!
  const steamMax = 90;
  const stPos = new Float32Array(steamMax * 3);
  const stLife = new Float32Array(steamMax);
  for (let i = 0; i < steamMax; i++) {
    stLife[i] = Math.random();
    stPos[i * 3 + 1] = -999;
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
  const steamMat = new THREE.PointsMaterial({
    map: textures.glowSoft,
    color: 0xffffff,
    size: 1.85,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const steamParticles = new THREE.Points(steamGeo, steamMat);
  steamParticles.frustumCulled = false;
  scene.add(steamParticles);

  let u = 0.24; // Start on the sunny/front-facing side of the village!
  let steamCursor = 0;
  let steamAccum = 0;

  function placeCar(obj, posU) {
    const wrapped = ((posU % 1) + 1) % 1;
    const p = curve.getPointAt(wrapped);
    const t = curve.getTangentAt(wrapped);
    obj.position.set(p.x, 0.14, p.z);
    obj.rotation.y = Math.atan2(t.x, t.z);
  }

  cars.forEach((c) => placeCar(c.obj, u + c.offset));

  interactables.push({
    id: 'train',
    object: loco,
    title: 'North Pole Steam Express',
    tag: 'Interactive Train',
    desc: 'A festive steam locomotive puffing white smoke as it circles the entire alpine village with lit coaches & a gift flatcar!',
    controls: () => trainState,
    isTrain: true,
  });

  return {
    trainState,
    getLocomotivePosition() {
      return loco.position;
    },
    update(dt, globalSpeed, motionFactor, lightWave) {
      const lit = THREE.MathUtils.clamp((lightWave - 0.35) * 4, 0, 1);
      headLight.intensity = lit * 11;
      headBeam.material.opacity = lit * 0.17;
      beamMat.opacity = lit * 0.17;

      const effectiveSpeed = trainState.paused ? 0 : 0.036 * trainState.speed * trainState.dir * globalSpeed * motionFactor;
      if (effectiveSpeed !== 0) {
        u = ((u + dt * effectiveSpeed) % 1 + 1) % 1;
        cars.forEach((c) => placeCar(c.obj, u + c.offset));
        wheels.forEach((w) => {
          w.rotation.x += dt * 7.5 * effectiveSpeed * 28;
        });
      }

      // Emit billowing white steam puffs from the locomotive stack
      if (motionFactor > 0.15) {
        loco.updateMatrixWorld();
        steamAccum += dt * (12 + Math.abs(effectiveSpeed) * 260);
        while (steamAccum >= 1) {
          steamAccum -= 1;
          const idx = steamCursor;
          steamCursor = (steamCursor + 1) % steamMax;
          const stackWorld = new THREE.Vector3(0, 3.25, 1.75).applyMatrix4(loco.matrixWorld);
          stPos[idx * 3] = stackWorld.x + (Math.random() - 0.5) * 0.25;
          stPos[idx * 3 + 1] = stackWorld.y;
          stPos[idx * 3 + 2] = stackWorld.z + (Math.random() - 0.5) * 0.25;
          stLife[idx] = 1.0;
        }
      }
      for (let i = 0; i < steamMax; i++) {
        if (stLife[i] > 0) {
          stLife[i] -= dt * 0.55;
          stPos[i * 3 + 1] += dt * 2.8;
          stPos[i * 3] += dt * 0.65;
          if (stLife[i] <= 0) stPos[i * 3 + 1] = -999;
        }
      }
      steamGeo.attributes.position.needsUpdate = true;
    },
  };
}
