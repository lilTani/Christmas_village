import * as THREE from 'three';

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function getTerrainHeight(x, z) {
  const r = Math.hypot(x, z);
  // Keep inner village bowl and fairground gently flat
  if (r < 50) return 0;
  const t = Math.min(1, (r - 50) / 55);
  const smooth = t * t * (3 - 2 * t);
  const ridge =
    Math.sin(x * 0.055) * Math.cos(z * 0.05) * 4.5 +
    Math.sin((x + z) * 0.09) * 2.1;
  return smooth * (8.5 + Math.max(0, ridge));
}

export function buildEnvironment(scene, textures, animator, clearZones) {
  // 1. Sky Dome Shader (rich twilight indigo -> subtle aurora tint)
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#060c24') },
    uMidColor: { value: new THREE.Color('#13234a') },
    uHorizonColor: { value: new THREE.Color('#2c3c68') },
    uTime: { value: 0 },
  };
  const skyGeo = new THREE.SphereGeometry(260, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        float t1 = smoothstep(-0.08, 0.25, h);
        float t2 = smoothstep(0.18, 0.78, h);
        vec3 col = mix(uHorizonColor, uMidColor, t1);
        col = mix(col, uTopColor, t2);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  // 2. Twinkling Starfield
  const starCount = 2600;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starBase = new Float32Array(starCount);
  const colorPalette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#dce8ff'),
    new THREE.Color('#fff2d2'),
    new THREE.Color('#cfe0ff'),
  ];
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.88 + 0.08);
    const rad = 185 + Math.random() * 55;
    starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = rad * Math.cos(phi);
    starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    starBase[i] = 0.65 + Math.random() * 0.35;
    starCol[i * 3] = c.r * starBase[i];
    starCol[i * 3 + 1] = c.g * starBase[i];
    starCol[i * 3 + 2] = c.b * starBase[i];
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.55,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    map: textures.glowSoft,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3. Glowing Harvest Moon
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-55, 76, -135);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(10.5, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff3cf })
  );
  moonGroup.add(moonMesh);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowWarm,
      color: 0xdbe8ff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  moonHalo.scale.set(58, 58, 1);
  moonGroup.add(moonHalo);
  scene.add(moonGroup);

  // 4. Shimmering Aurora Borealis Ribbons
  const auroraUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.42 },
  };
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: auroraUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(p.x * 0.045 + uTime * 0.5) * 9.0;
        p.y += cos(p.x * 0.03 + uTime * 0.35) * 3.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float edgeFade = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x));
        float vFade = smoothstep(0.0, 0.2, vUv.y) * pow(1.0 - vUv.y, 1.6);
        float wave = 0.55 + 0.45 * sin(vUv.x * 22.0 + uTime * 0.9 + sin(vUv.x * 7.0 - uTime * 0.4));
        vec3 col1 = vec3(0.18, 0.95, 0.72);
        vec3 col2 = vec3(0.32, 0.56, 1.0);
        vec3 col3 = vec3(0.72, 0.34, 0.95);
        vec3 col = mix(col1, col2, smoothstep(0.1, 0.6, vUv.y));
        col = mix(col, col3, smoothstep(0.55, 1.0, vUv.y));
        float alpha = edgeFade * vFade * wave * uOpacity;
        gl_FragColor = vec4(col * 1.4, alpha);
      }
    `,
  });
  const auroraGroup = new THREE.Group();
  const ribbonA = new THREE.Mesh(new THREE.PlaneGeometry(240, 46, 64, 10), auroraMat);
  ribbonA.position.set(0, 62, -120);
  ribbonA.rotation.x = 0.2;
  auroraGroup.add(ribbonA);

  const ribbonB = new THREE.Mesh(new THREE.PlaneGeometry(200, 38, 48, 8), auroraMat);
  ribbonB.position.set(32, 58, -108);
  ribbonB.rotation.set(0.24, -0.3, 0.08);
  auroraGroup.add(ribbonB);
  scene.add(auroraGroup);

  // 5. Snowy Ground Bowl
  const terrainGeo = new THREE.PlaneGeometry(270, 270, 96, 96);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    let y = getTerrainHeight(x, z);
    // Subtle organic snow drift micro-undulation inside outer ring
    if (Math.hypot(x, z) > 20) {
      y += Math.sin(x * 0.21) * Math.cos(z * 0.19) * 0.16;
    }
    posAttr.setY(i, y);
  }
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: textures.snow.map,
    bumpMap: textures.snow.bumpMap,
    bumpScale: 0.22,
    color: 0xe6effa,
    roughness: 0.78,
    metalness: 0.04,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);
  animator.register(terrain, 0.0, 1.35, 'rise', { riseDepth: 6 });

  // 6. Encircling Dramatic Snow-Capped Mountains
  const mountainsGroup = new THREE.Group();
  const peakCount = 28;
  for (let i = 0; i < peakCount; i++) {
    const angle = (i / peakCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
    const isNorth = Math.sin(angle) < -0.15; // Taller amphitheater backdrop behind village (-Z)
    const dist = 94 + Math.random() * 44;
    const height = (isNorth ? 42 : 24) + Math.random() * (isNorth ? 34 : 20);
    const radius = 24 + Math.random() * 18;
    const sides = 6 + Math.floor(Math.random() * 3);

    const cone = new THREE.ConeGeometry(radius, height, sides, 5);
    const cp = cone.attributes.position;
    const colors = new Float32Array(cp.count * 3);
    const rockCol = new THREE.Color('#34425c');
    const snowCol = new THREE.Color('#e6f0fb');
    const blueShadow = new THREE.Color('#89a8cf');

    for (let v = 0; v < cp.count; v++) {
      let vx = cp.getX(v);
      let vy = cp.getY(v);
      let vz = cp.getZ(v);
      const normH = (vy + height / 2) / height;
      // Sculpt craggy ridges
      if (normH < 0.94 && normH > 0.04) {
        const n = hash2(vx + i * 11, vz + i * 7);
        const factor = 1 + (n - 0.5) * 0.34;
        vx *= factor;
        vz *= factor;
        cp.setXYZ(v, vx, vy, vz);
      }
      const snowBlend = THREE.MathUtils.smoothstep(normH, 0.38, 0.62);
      const c = rockCol.clone().lerp(blueShadow, snowBlend * 0.5).lerp(snowCol, snowBlend);
      colors[v * 3] = c.r;
      colors[v * 3 + 1] = c.g;
      colors[v * 3 + 2] = c.b;
    }
    cone.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    cone.computeVertexNormals();

    const mMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.85,
      metalness: 0.04,
      flatShading: true,
    });
    const peak = new THREE.Mesh(cone, mMat);
    peak.position.set(
      Math.cos(angle) * dist,
      height * 0.42 - 2.5,
      Math.sin(angle) * dist
    );
    peak.rotation.y = Math.random() * Math.PI * 2;
    peak.receiveShadow = true;
    peak.castShadow = true;
    mountainsGroup.add(peak);
    animator.register(peak, 0.15 + (i % 7) * 0.16, 1.35, 'rise', {
      riseDepth: height * 0.9,
      sparkCount: i % 3 === 0 ? 10 : 0,
      sparkRadius: 8,
    });
  }
  scene.add(mountainsGroup);

  // 7. Frozen Skating Pond on East Side (13, 0, -6)
  const pondGroup = new THREE.Group();
  pondGroup.position.set(13, 0.04, -6);

  const iceGeo = new THREE.CircleGeometry(1, 40);
  iceGeo.rotateX(-Math.PI / 2);
  iceGeo.scale(7.6, 1, 5.2);
  const iceMat = new THREE.MeshStandardMaterial({
    color: 0x9cd4f5,
    emissive: 0x164166,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.35,
  });
  const ice = new THREE.Mesh(iceGeo, iceMat);
  ice.receiveShadow = true;
  pondGroup.add(ice);

  // Frosted glowing inner shimmer ring
  const rimGeo = new THREE.RingGeometry(0.95, 1.12, 42);
  rimGeo.rotateX(-Math.PI / 2);
  rimGeo.scale(7.6, 1, 5.2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf0f6ff,
    roughness: 0.85,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.y = 0.03;
  pondGroup.add(rim);

  // Charming wooden fence posts + warm string bulbs around pond edge
  const postMat = new THREE.MeshStandardMaterial({ color: 0x5d3d28, roughness: 0.9 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe6a0,
    emissive: 0xffc85b,
    emissiveIntensity: 2.0,
    roughness: 0.3,
  });
  const postCount = 16;
  const pondBulbRecords = [];
  for (let i = 0; i < postCount; i++) {
    // Leave tiny entrance gap facing plaza
    if (i === 7 || i === 8) continue;
    const a = (i / postCount) * Math.PI * 2;
    const px = Math.cos(a) * 8.15;
    const pz = Math.sin(a) * 5.75;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.05, 8), postMat);
    post.position.set(px, 0.5, pz);
    post.castShadow = true;
    pondGroup.add(post);

    const snowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xf2f7ff, roughness: 0.85 })
    );
    snowCap.scale.set(1, 0.55, 1);
    snowCap.position.set(px, 1.04, pz);
    pondGroup.add(snowCap);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), bulbMat.clone());
    bulb.position.set(px, 1.18, pz);
    pondGroup.add(bulb);
    pondBulbRecords.push(bulb);
  }
  // Connect top rope lights
  const ropePoints = [];
  for (let i = 0; i <= postCount; i++) {
    const a = (i / postCount) * Math.PI * 2;
    ropePoints.push(new THREE.Vector3(Math.cos(a) * 8.15, 0.86, Math.sin(a) * 5.75));
  }
  const ropeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePoints), 64, 0.04, 6, true);
  const rope = new THREE.Mesh(ropeGeo, new THREE.MeshStandardMaterial({ color: 0x3b2416 }));
  pondGroup.add(rope);

  scene.add(pondGroup);
  animator.register(pondGroup, 0.9, 1.0, 'pop', { sparkCount: 18, sparkRadius: 6 });

  // 8. Snow-Dusted Pine Forest (scattered cleanly outside clearZones)
  const forestGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.95 });
  const pineMatA = new THREE.MeshStandardMaterial({ color: 0x16422e, roughness: 0.86 });
  const pineMatB = new THREE.MeshStandardMaterial({ color: 0x1e523a, roughness: 0.86 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xecf3fc, roughness: 0.78 });

  function createPineTree(scale = 1, snowy = true) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.5, 6), trunkMat);
    trunk.position.y = 0.75;
    trunk.castShadow = true;
    g.add(trunk);

    const tiers = 3 + (Math.random() > 0.45 ? 1 : 0);
    for (let t = 0; t < tiers; t++) {
      const r = (1.9 - t * 0.36);
      const h = (2.5 - t * 0.32);
      const y = 1.9 + t * 1.35;
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 7),
        t % 2 === 0 ? pineMatA : pineMatB
      );
      cone.position.y = y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      g.add(cone);

      if (snowy) {
        const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.78, h * 0.34, 7), snowMat);
        cap.position.y = y + h * 0.34;
        g.add(cap);
      }
    }
    g.scale.setScalar(scale);
    return g;
  }

  let placed = 0;
  let attempts = 0;
  const pinePositions = [];
  while (placed < 165 && attempts < 1400) {
    attempts++;
    const a = Math.random() * Math.PI * 2;
    const rad = 19 + Math.random() * 64;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;

    // Exclude train track ellipse corridor (rx=34, rz=30, margin 3.8)
    const tr = Math.hypot(x / 34, z / 30);
    if (tr > 0.87 && tr < 1.15) continue;

    // Exclude custom clear zones (plaza, rides, cottages, pond, sled hill)
    let blocked = false;
    for (const cz of clearZones) {
      if (Math.hypot(x - cz.x, z - cz.z) < cz.r) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    // Avoid direct overlap with other pines
    for (const p of pinePositions) {
      if (Math.hypot(x - p.x, z - p.z) < 3.2) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    pinePositions.push({ x, z });
    const y = getTerrainHeight(x, z);
    const scale = 0.72 + Math.random() * 0.82;
    const tree = createPineTree(scale, true);
    tree.position.set(x, y - 0.15, z);
    tree.rotation.y = Math.random() * Math.PI * 2;
    // Sprinkle glowing warm golden fairy lights on village-ring & outer hillside pines!
    if (rad < 58 && placed % 2 === 0) {
      for (let b = 0; b < 7; b++) {
        const ba = (b / 7) * Math.PI * 2 + placed;
        const by = 1.45 + b * 0.56;
        const br = 1.45 - b * 0.16;
        const glowBulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.115, 5, 5),
          new THREE.MeshBasicMaterial({ color: b % 3 === 0 ? 0xffe8a0 : 0xffca52 })
        );
        glowBulb.position.set(Math.cos(ba) * br, by, Math.sin(ba) * br);
        tree.add(glowBulb);
      }
    }
    forestGroup.add(tree);

    const delay = 1.35 + Math.min(1.6, ((rad - 19) / 64) * 1.45) + Math.random() * 0.35;
    animator.register(tree, delay, 0.72, 'growY');
    placed++;
  }
  scene.add(forestGroup);

  // 9. Multi-Layered Falling Snowflakes
  const snowCount = 3400;
  const sPos = new Float32Array(snowCount * 3);
  const sVel = new Float32Array(snowCount);
  const sPhase = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 165;
    sPos[i * 3 + 1] = Math.random() * 68;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 165;
    sVel[i] = 1.8 + Math.random() * 3.1;
    sPhase[i] = Math.random() * Math.PI * 2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const snowPointsMat = new THREE.PointsMaterial({
    map: textures.snowflake,
    size: 0.78,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const snowSystem = new THREE.Points(snowGeo, snowPointsMat);
  scene.add(snowSystem);

  return {
    skyUniforms,
    auroraUniforms,
    starMat,
    pondBulbRecords,
    update(dt, time, snowIntensity, lightWave, lightMode) {
      auroraUniforms.uTime.value = time;
      // Gently pulse pond bulbs after illumination wave reaches pond
      const pondDistNorm = Math.hypot(13, -6) / 65;
      const lit = THREE.MathUtils.clamp((lightWave - pondDistNorm) * 4, 0, 1);
      pondBulbRecords.forEach((b, i) => {
        let p = 1;
        if (lightMode === 'twinkle') p = 0.7 + 0.35 * Math.sin(time * 3.5 + i * 1.1);
        else if (lightMode === 'wave') p = 0.55 + 0.55 * Math.sin(time * 2.8 - i * 0.5);
        else if (lightMode === 'chase') p = (Math.floor(time * 5 + i) % 3 === 0) ? 1.45 : 0.4;
        b.material.emissiveIntensity = lit * 2.2 * p;
      });

      // Snowfall motion
      const activeCount = Math.floor(snowCount * snowIntensity);
      snowPointsMat.opacity = snowIntensity > 0.02 ? 0.38 + snowIntensity * 0.5 : 0;
      const arr = snowGeo.attributes.position.array;
      for (let i = 0; i < snowCount; i++) {
        if (i >= activeCount) {
          arr[i * 3 + 1] = -20;
          continue;
        }
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3 + 1] = 58 + Math.random() * 14;
          arr[i * 3] = (Math.random() - 0.5) * 165;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 165;
        }
        arr[i * 3 + 1] -= sVel[i] * dt * (0.65 + snowIntensity * 0.75);
        arr[i * 3] += Math.sin(time * 0.7 + sPhase[i]) * dt * 1.1;
        arr[i * 3 + 2] += Math.cos(time * 0.5 + sPhase[i]) * dt * 0.8;
      }
      snowGeo.attributes.position.needsUpdate = true;
    },
  };
}
