import * as THREE from 'three';

export function buildSantaSleigh(scene, textures, animator, interactables) {
  const santaState = { speed: 1, boosted: 0 };

  const sleighAssembly = new THREE.Group();
  sleighAssembly.userData.interactId = 'santa';

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf7c95c,
    metalness: 0.84,
    roughness: 0.22,
  });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc21f30, roughness: 0.38 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.85 });
  const deerMat = new THREE.MeshStandardMaterial({ color: 0x8a5836, roughness: 0.78 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0x5c3a22, roughness: 0.85 });

  // ── Ornate Sleigh Hull ──
  const sleigh = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 3.6), redMat);
  hull.position.y = 0.9;
  hull.castShadow = true;
  sleigh.add(hull);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.15, 0.35), redMat);
  backrest.position.set(0, 1.65, -1.65);
  backrest.rotation.x = -0.22;
  sleigh.add(backrest);

  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.14, 3.7), goldMat);
  goldTrim.position.y = 1.44;
  sleigh.add(goldTrim);

  // Curved golden runner blades
  [-0.95, 0.95].forEach((rx) => {
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, 0.15, -2.0),
      new THREE.Vector3(rx, 0.12, 1.4),
      new THREE.Vector3(rx, 0.65, 2.35),
      new THREE.Vector3(rx, 1.05, 2.1),
    ]);
    const runner = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 20, 0.08, 6, false), goldMat);
    sleigh.add(runner);
  });

  // Overflowing toy sack
  const sack = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({ color: 0x9c6e41, roughness: 0.88 })
  );
  sack.position.set(0, 1.75, -0.82);
  sack.scale.set(1.05, 0.9, 1.05);
  sleigh.add(sack);

  // Santa Claus figure!
  const santa = new THREE.Group();
  santa.position.set(0, 1.65, 0.45);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.05, 10), redMat);
  torso.position.y = 0.45;
  const furTrim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 6, 12), furMat);
  furTrim.rotation.x = Math.PI / 2;
  furTrim.position.y = 0.95;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4c7a4 })
  );
  head.position.y = 1.2;
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 8), furMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.02, 0.22);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 10), redMat);
  hat.position.set(0, 1.62, -0.05);
  hat.rotation.x = -0.25;
  const hatBob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), furMat);
  hatBob.position.set(0, 1.92, -0.2);

  // Waving arm!
  const waveArm = new THREE.Group();
  waveArm.position.set(0.5, 0.82, 0);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.72, 8), redMat);
  sleeve.position.y = 0.34;
  waveArm.add(sleeve);

  santa.add(torso, furTrim, head, beard, hat, hatBob, waveArm);
  sleigh.add(santa);

  // Sleigh warm glow halo
  const sleighHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowWarm,
      color: 0xffdd80,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sleighHalo.position.y = 1.4;
  sleighHalo.scale.set(9.5, 9.5, 1);
  sleigh.add(sleighHalo);

  sleighAssembly.add(sleigh);

  // ── 9 Articulated Galloping Reindeer (Rudolph leading!) ──
  const reindeer = [];
  function createReindeer(isRudolph = false) {
    const r = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.56, 1.35), deerMat);
    body.position.y = 0.9;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.36), deerMat);
    neck.position.set(0, 1.32, 0.58);
    neck.rotation.x = 0.42;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.58), deerMat);
    head.position.set(0, 1.62, 0.85);

    // Antlers
    [-0.14, 0.14].forEach((ax) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.55, 5), antlerMat);
      ant.position.set(ax, 1.92, 0.72);
      ant.rotation.z = ax > 0 ? -0.35 : 0.35;
      r.add(ant);
    });

    // Legs pivoted for galloping
    const legs = [];
    const legGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.78, 6);
    [[-0.18, 0.46], [0.18, 0.46], [-0.18, -0.46], [0.18, -0.46]].forEach(([lx, lz]) => {
      const legP = new THREE.Group();
      legP.position.set(lx, 0.72, lz);
      const lm = new THREE.Mesh(legGeo, deerMat);
      lm.position.y = -0.36;
      legP.add(lm);
      r.add(legP);
      legs.push(legP);
    });

    if (isRudolph) {
      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xff2838 })
      );
      nose.position.set(0, 1.6, 1.2);
      r.add(nose);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: textures.glowWarm,
          color: 0xff2d3d,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.copy(nose.position);
      halo.scale.set(2.4, 2.4, 1);
      r.add(halo);
    }

    r.add(body, neck, head);
    return { group: r, legs };
  }

  const deerCoords = [
    [-0.85, 4.2], [0.85, 4.2],
    [-0.85, 6.9], [0.85, 6.9],
    [-0.85, 9.6], [0.85, 9.6],
    [-0.85, 12.3], [0.85, 12.3],
    [0, 15.1], // Rudolph leads!
  ];
  deerCoords.forEach(([dx, dz], i) => {
    const rd = createReindeer(i === 8);
    rd.group.position.set(dx, 0.35, dz);
    sleighAssembly.add(rd.group);
    reindeer.push({ ...rd, phase: i * 0.55 });
  });

  // Shimmering golden reins
  [-0.85, 0.85].forEach((rx) => {
    const reinPts = [
      new THREE.Vector3(rx * 0.8, 1.5, 1.2),
      new THREE.Vector3(rx, 1.15, 4.2),
      new THREE.Vector3(rx, 1.15, 12.3),
      new THREE.Vector3(0, 1.25, 15.1),
    ];
    const rein = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(reinPts), 24, 0.035, 5, false),
      new THREE.MeshBasicMaterial({ color: 0xffd978 })
    );
    sleighAssembly.add(rein);
  });

  scene.add(sleighAssembly);
  animator.register(sleighAssembly, 7.2, 1.0, 'pop');

  // Trailing Golden Stardust Ribbon
  const dustMax = 240;
  const dPos = new Float32Array(dustMax * 3);
  const dLife = new Float32Array(dustMax);
  for (let i = 0; i < dustMax; i++) {
    dPos[i * 3 + 1] = -999;
    dLife[i] = 0;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: textures.glowWarm,
    color: 0xffdf80,
    size: 1.55,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  let dustCursor = 0;
  let dustTimer = 0;
  let flightT = 0.48;

  function sampleFlight(t) {
    // Sweeping dramatic sky figure-8 soaring visibly right across the mountain backdrop
    const x = Math.sin(t) * 46;
    const z = -18 + Math.sin(t * 2) * 18;
    const y = 24 + Math.cos(t * 1.5) * 5.2;
    return new THREE.Vector3(x, y, z);
  }

  interactables.push({
    id: 'santa',
    object: sleighAssembly,
    title: "Santa's Sleigh & Reindeer",
    tag: 'Flying Over Mountains',
    desc: 'Santa waves from his gold-trimmed sleigh pulled by 9 galloping reindeer led by glowing-nosed Rudolph!',
    isSanta: true,
  });

  return {
    santaState,
    getPosition() {
      return sleighAssembly.position;
    },
    boost() {
      santaState.boosted = 2.4;
    },
    update(dt, time, motionFactor) {
      if (santaState.boosted > 0) santaState.boosted = Math.max(0, santaState.boosted - dt);
      const speedMult = 1 + (santaState.boosted > 0 ? 1.4 : 0);
      flightT += dt * 0.16 * santaState.speed * speedMult * Math.max(0.18, motionFactor);

      const pos = sampleFlight(flightT);
      const next = sampleFlight(flightT + 0.04);
      sleighAssembly.position.copy(pos);
      sleighAssembly.lookAt(next);

      // Gentle banking & Santa waving
      waveArm.rotation.z = -0.35 + Math.sin(time * 6.5) * 0.42;

      // Reindeer galloping motion
      reindeer.forEach((rd) => {
        const g = Math.sin(time * 9.5 + rd.phase);
        rd.group.position.y = 0.35 + Math.abs(g) * 0.35;
        rd.legs[0].rotation.x = g * 0.6;
        rd.legs[1].rotation.x = g * 0.6;
        rd.legs[2].rotation.x = -g * 0.6;
        rd.legs[3].rotation.x = -g * 0.6;
      });

      // Emit trailing golden stardust once Santa has appeared
      if (sleighAssembly.visible) {
        dustTimer += dt * (42 * (santaState.boosted > 0 ? 2 : 1));
        while (dustTimer >= 1) {
          dustTimer -= 1;
          const idx = dustCursor;
          dustCursor = (dustCursor + 1) % dustMax;
          dPos[idx * 3] = pos.x + (Math.random() - 0.5) * 2.2;
          dPos[idx * 3 + 1] = pos.y + 0.8 + (Math.random() - 0.5) * 1.4;
          dPos[idx * 3 + 2] = pos.z + (Math.random() - 0.5) * 2.2;
          dLife[idx] = 1.0;
        }
      }
      for (let i = 0; i < dustMax; i++) {
        if (dLife[i] > 0) {
          dLife[i] -= dt * 0.45;
          dPos[i * 3 + 1] -= dt * 0.7;
          if (dLife[i] <= 0) dPos[i * 3 + 1] = -999;
        }
      }
      dustGeo.attributes.position.needsUpdate = true;
    },
  };
}
