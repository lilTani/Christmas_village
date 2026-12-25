import * as THREE from 'three';

const INTRO_DURATION = 10.0;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t, s = 1.45) {
  const x = t - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

function easeOutBounce(t) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

export class BuildAnimator {
  constructor(scene, sparkleTex) {
    this.scene = scene;
    this.items = [];
    this.elapsed = 0;
    this.active = true;
    this.completed = false;
    this.duration = INTRO_DURATION;
    this.lightWave = 0; // 0..1 illumination radius wave
    this.motionFactor = 0; // 0..1 ride/train startup factor
    this.onWhistle = null;
    this.whistleFired = false;
    this.onStage = () => {};
    this.lastStage = '';

    // Pooled golden construction sparkle particles
    this.maxSparks = 900;
    this.sparkPos = new Float32Array(this.maxSparks * 3);
    this.sparkVel = new Float32Array(this.maxSparks * 3);
    this.sparkLife = new Float32Array(this.maxSparks);
    this.sparkCursor = 0;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.sparkPos, 3));
    const mat = new THREE.PointsMaterial({
      map: sparkleTex,
      color: 0xffdf88,
      size: 0.72,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.sparks = new THREE.Points(geo, mat);
    this.sparks.frustumCulled = false;
    scene.add(this.sparks);
  }

  register(object, startTime, duration = 0.75, mode = 'pop', opts = {}) {
    const record = {
      object,
      startTime,
      duration,
      mode,
      dropHeight: opts.dropHeight ?? 9,
      riseDepth: opts.riseDepth ?? 8,
      sparkCount: opts.sparkCount ?? 0,
      sparkRadius: opts.sparkRadius ?? 2.2,
      sparkFired: false,
      basePos: object.position.clone(),
      baseScale: object.scale.clone(),
      baseRotY: object.rotation.y,
    };
    this.items.push(record);
    this._applyItem(record, 0);
    return object;
  }

  spawnBurst(x, y, z, count = 14, radius = 2.0) {
    for (let i = 0; i < count; i++) {
      const idx = this.sparkCursor;
      this.sparkCursor = (this.sparkCursor + 1) % this.maxSparks;
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * radius;
      this.sparkPos[idx * 3] = x + Math.cos(a) * r;
      this.sparkPos[idx * 3 + 1] = y + Math.random() * 1.4;
      this.sparkPos[idx * 3 + 2] = z + Math.sin(a) * r;

      this.sparkVel[idx * 3] = Math.cos(a) * (1.2 + Math.random() * 2.4);
      this.sparkVel[idx * 3 + 1] = 2.2 + Math.random() * 4.5;
      this.sparkVel[idx * 3 + 2] = Math.sin(a) * (1.2 + Math.random() * 2.4);
      this.sparkLife[idx] = 0.55 + Math.random() * 0.75;
    }
  }

  restart() {
    this.elapsed = 0;
    this.active = true;
    this.completed = false;
    this.whistleFired = false;
    this.lightWave = 0;
    this.motionFactor = 0;
    this.lastStage = '';
    for (const item of this.items) {
      item.sparkFired = false;
      this._applyItem(item, 0);
    }
  }

  skip() {
    this.elapsed = this.duration;
    this.active = false;
    this.completed = true;
    this.lightWave = 1.6;
    this.motionFactor = 1;
    this.whistleFired = true;
    for (const item of this.items) {
      this._applyItem(item, 1);
    }
    this.onStage('Welcome to Starlight Village!', 1, true);
  }

  _applyItem(item, rawT) {
    const obj = item.object;
    if (rawT <= 0.0001) {
      obj.visible = false;
      obj.position.copy(item.basePos);
      obj.scale.copy(item.baseScale);
      obj.rotation.y = item.baseRotY;
      return;
    }
    obj.visible = true;
    if (rawT >= 1) {
      obj.position.copy(item.basePos);
      obj.scale.copy(item.baseScale);
      obj.rotation.y = item.baseRotY;
      return;
    }

    const t = clamp01(rawT);
    const { basePos, baseScale, baseRotY, mode } = item;

    if (mode === 'rise') {
      const e = easeOutBack(t, 0.9);
      obj.position.set(basePos.x, basePos.y - item.riseDepth * (1 - e), basePos.z);
      const s = 0.35 + 0.65 * easeOutCubic(t);
      obj.scale.set(baseScale.x * s, baseScale.y * Math.max(0.05, s), baseScale.z * s);
    } else if (mode === 'drop') {
      const e = easeOutBounce(t);
      obj.position.set(basePos.x, basePos.y + item.dropHeight * (1 - e), basePos.z);
      const s = easeOutCubic(Math.min(1, t * 2.2));
      obj.scale.set(baseScale.x * s, baseScale.y * s, baseScale.z * s);
    } else if (mode === 'growY') {
      const e = easeOutBack(t, 1.1);
      obj.position.copy(basePos);
      obj.scale.set(
        baseScale.x * (0.25 + 0.75 * easeOutCubic(t)),
        baseScale.y * Math.max(0.01, e),
        baseScale.z * (0.25 + 0.75 * easeOutCubic(t))
      );
    } else if (mode === 'spinIn') {
      const e = easeOutBack(t, 1.3);
      obj.position.set(basePos.x, basePos.y + 4 * (1 - easeOutCubic(t)), basePos.z);
      obj.scale.set(baseScale.x * e, baseScale.y * e, baseScale.z * e);
      obj.rotation.y = baseRotY + (1 - easeOutCubic(t)) * Math.PI * 2;
    } else {
      // 'pop'
      const e = easeOutBack(t, 1.55);
      obj.position.copy(basePos);
      obj.scale.set(baseScale.x * e, baseScale.y * e, baseScale.z * e);
    }
  }

  update(dt) {
    // Always animate active sparkles
    let aliveAny = false;
    for (let i = 0; i < this.maxSparks; i++) {
      if (this.sparkLife[i] > 0) {
        aliveAny = true;
        this.sparkLife[i] -= dt;
        this.sparkVel[i * 3 + 1] -= 5.8 * dt;
        this.sparkPos[i * 3] += this.sparkVel[i * 3] * dt;
        this.sparkPos[i * 3 + 1] += this.sparkVel[i * 3 + 1] * dt;
        this.sparkPos[i * 3 + 2] += this.sparkVel[i * 3 + 2] * dt;
        if (this.sparkLife[i] <= 0) {
          this.sparkPos[i * 3 + 1] = -999;
        }
      }
    }
    if (aliveAny) {
      this.sparks.geometry.attributes.position.needsUpdate = true;
    }

    if (!this.active) return;

    this.elapsed += dt;
    const e = this.elapsed;

    // Update registered parts
    for (const item of this.items) {
      const rawT = (e - item.startTime) / item.duration;
      if (rawT > 0 && !item.sparkFired && item.sparkCount > 0) {
        item.sparkFired = true;
        const wp = item.basePos;
        this.spawnBurst(wp.x, Math.max(0.6, wp.y), wp.z, item.sparkCount, item.sparkRadius);
      }
      if (rawT >= 0 && rawT <= 1.05) {
        this._applyItem(item, clamp01(rawT));
      } else if (rawT > 1.05) {
        this._applyItem(item, 1);
      }
    }

    // Illumination wave ripples outward from the Giant Tree between 6.1s and 8.9s
    if (e < 6.0) {
      this.lightWave = 0;
    } else {
      this.lightWave = Math.min(1.6, ((e - 6.0) / 2.8) * 1.45);
    }

    // Smoothly start rides, train & Santa between 7.9s and 9.9s
    if (e < 7.9) {
      this.motionFactor = 0;
    } else {
      this.motionFactor = easeOutCubic(clamp01((e - 7.9) / 2.0));
    }

    if (e >= 8.2 && !this.whistleFired) {
      this.whistleFired = true;
      if (this.onWhistle) this.onWhistle();
    }

    // Stage label feedback
    let stage = 'Shaping the snowy mountains…';
    if (e >= 1.5 && e < 3.2) stage = 'Planting alpine pines & laying the railway…';
    else if (e >= 3.2 && e < 4.7) stage = 'Raising cottages & the Christmas market…';
    else if (e >= 4.7 && e < 6.2) stage = 'Building the Grand Tree & fairground rides…';
    else if (e >= 6.2 && e < 8.1) stage = 'Lighting up the winter wonderland…';
    else if (e >= 8.1 && e < this.duration) stage = 'All aboard! Let the magic begin…';
    else if (e >= this.duration) stage = 'Welcome to Starlight Village!';

    const progress = clamp01(e / this.duration);
    if (e >= this.duration) {
      this.active = false;
      this.completed = true;
      this.lightWave = 1.6;
      this.motionFactor = 1;
      for (const item of this.items) this._applyItem(item, 1);
      this.onStage(stage, 1, true);
    } else if (stage !== this.lastStage || true) {
      this.lastStage = stage;
      this.onStage(stage, progress, false);
    }
  }
}
