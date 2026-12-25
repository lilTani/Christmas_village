import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import * as Tex from './textures.js';
import { ChristmasAudio } from './audio.js';
import { BuildAnimator } from './buildAnimator.js';
import { buildEnvironment } from './environment.js';
import { buildVillage } from './village.js';
import { buildRides } from './rides.js';
import { buildTrain } from './train.js';
import { buildSantaSleigh } from './santa.js';

// Clear zones so pine forest never clips into village, rides, or pond
const CLEAR_ZONES = [
  { x: 0, z: 0, r: 23.0 }, // Plaza, tree, market, inner cottages
  { x: 0, z: 24.5, r: 12.5 }, // Wide clear zone for expanded Christmas Market & arch sightline
  { x: 0, z: -21.5, r: 9 }, // Chapel
  { x: -14, z: -5, r: 8.5 }, // Carousel
  { x: 13, z: -6, r: 10.5 }, // Frozen pond
  { x: 44, z: -8, r: 14.5 }, // Ferris Wheel
  { x: 41, z: 18, r: 9.5 }, // Swing Ride
  { x: -43, z: 12, r: 10.5 }, // Teacups
  { x: -43, z: -15, r: 13.5 }, // Sledding Hill
  { x: -20.5, z: 8.8, r: 6.2 },
  { x: -16.8, z: 19.6, r: 6.2 },
  { x: 20.0, z: 9.8, r: 6.2 },
  { x: 16.4, z: 19.8, r: 6.2 },
  { x: -21.5, z: -15.5, r: 6.2 },
];

const MOODS = {
  twilight: {
    top: '#060c24',
    mid: '#142652',
    horizon: '#314473',
    fog: '#1b2848',
    fogDensity: 0.0046,
    auroraOpacity: 0.62,
    moonIntensity: 1.55,
    moonColor: '#cddfff',
    hemiSky: '#6b8cc7',
    hemiGround: '#3b3345',
    hemiInt: 0.85,
    exposure: 1.12,
  },
  midnight: {
    top: '#02040f',
    mid: '#091229',
    horizon: '#182442',
    fog: '#0c1428',
    fogDensity: 0.0052,
    auroraOpacity: 0.25,
    moonIntensity: 1.25,
    moonColor: '#bfd4ff',
    hemiSky: '#44629c',
    hemiGround: '#241e2e',
    hemiInt: 0.62,
    exposure: 1.05,
  },
  aurora: {
    top: '#03121c',
    mid: '#0a2d3a',
    horizon: '#1c3e52',
    fog: '#0e2838',
    fogDensity: 0.0044,
    auroraOpacity: 0.92,
    moonIntensity: 1.45,
    moonColor: '#b9f5e6',
    hemiSky: '#58c2a8',
    hemiGround: '#2b3242',
    hemiInt: 0.92,
    exposure: 1.15,
  },
  festive: {
    top: '#121536',
    mid: '#342c5c',
    horizon: '#6e4e63',
    fog: '#322947',
    fogDensity: 0.0042,
    auroraOpacity: 0.32,
    moonIntensity: 1.7,
    moonColor: '#ffe0b3',
    hemiSky: '#a892c9',
    hemiGround: '#593b32',
    hemiInt: 1.02,
    exposure: 1.18,
  },
};

const CAM_PRESETS = {
  overview: { pos: new THREE.Vector3(0, 34, 78), target: new THREE.Vector3(0, 7.2, -3) },
  tree: { pos: new THREE.Vector3(16.5, 12.2, 26.5), target: new THREE.Vector3(0, 9.2, 0) },
  market: { pos: new THREE.Vector3(0, 8.8, 34.5), target: new THREE.Vector3(0, 2.8, 12.5) },
  carousel: { pos: new THREE.Vector3(-4.5, 6.5, 6.5), target: new THREE.Vector3(-14, 3.2, -5) },
  ferris: { pos: new THREE.Vector3(14, 17, 26), target: new THREE.Vector3(44, 14.5, -8) },
  swing: { pos: new THREE.Vector3(24, 10.5, 34), target: new THREE.Vector3(41, 6.2, 18) },
  teacups: { pos: new THREE.Vector3(-29, 9.5, 27), target: new THREE.Vector3(-43, 2.0, 12) },
  pond: { pos: new THREE.Vector3(25, 7.5, 6.5), target: new THREE.Vector3(13, 0.8, -6) },
};

function init() {
  const container = document.getElementById('canvas-container');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    document.getElementById('webgl-error').hidden = false;
    document.getElementById('webgl-error-msg').textContent = String(err.message || err);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(MOODS.twilight.fog, MOODS.twilight.fogDensity);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.5, 420);
  camera.position.set(0, 44, 92);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 8;
  controls.maxDistance = 135;
  controls.target.set(0, 6, -4);
  controls.update();

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(MOODS.twilight.hemiSky, MOODS.twilight.hemiGround, MOODS.twilight.hemiInt);
  scene.add(hemiLight);

  const moonLight = new THREE.DirectionalLight(MOODS.twilight.moonColor, MOODS.twilight.moonIntensity);
  moonLight.position.set(-48, 72, -62);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.near = 15;
  moonLight.shadow.camera.far = 220;
  const d = 68;
  moonLight.shadow.camera.left = -d;
  moonLight.shadow.camera.right = d;
  moonLight.shadow.camera.top = d;
  moonLight.shadow.camera.bottom = -d;
  moonLight.shadow.bias = -0.0005;
  scene.add(moonLight);

  // Warm rim fill from the village side so cottages & rides read crisply
  const warmFill = new THREE.DirectionalLight(0xffcb8a, 0.48);
  warmFill.position.set(42, 32, 58);
  scene.add(warmFill);

  // Post-processing UnrealBloomPass for magical glowing lights
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.46, // strength (gentle cozy bloom without clipping roofs)
    0.52, // radius
    0.82  // threshold
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Shared procedural textures
  const textures = {
    snow: Tex.createSnowTextures(),
    cobble: Tex.createCobblestoneTextures(),
    stoneWall: Tex.createStoneWallTexture(2, 1),
    woodDark: Tex.createWoodTexture('#4c301e', 1, 1),
    woodWarm: Tex.createWoodTexture('#7c5032', 1, 1),
    roofShingle: (c) => Tex.createRoofShingleTexture(c),
    stucco: (w, t) => Tex.createStuccoTimberTexture(w, t),
    windowWarm: Tex.createGlowWindowTexture('#ffcf74'),
    striped: (a, b, s) => Tex.createStripedTexture(a, b, s),
    carouselCanopy: Tex.createCarouselCanopyTexture(),
    candyCane: Tex.createCandyCaneTexture(),
    giftWrap: (bg, rib) => Tex.createGiftWrapTexture(bg, rib),
    marketSign: Tex.createMarketSignTexture('CHRISTMAS MARKET'),
    clockFace: Tex.createClockFaceTexture(),
    glowWarm: Tex.createGlowSpriteTexture('rgba(255,244,210,1)', 'rgba(255,190,90,0)'),
    glowSoft: Tex.createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(200,225,255,0)'),
    snowflake: Tex.createSnowflakeSpriteTexture(),
  };

  // Global app state
  let snowIntensity = 0.65;
  let globalRideSpeed = 1.0;
  let lightMode = 'twinkle';
  let bloomEnabled = true;
  let followMode = null; // 'train' | 'santa' | null
  let userDraggedCamera = false;
  let camTransition = null; // { fromPos, toPos, fromTarget, toTarget, t, dur }

  const interactables = [];

  // Audio synthesizer
  const musicQuickBtn = document.getElementById('music-quick-btn');
  const musicQuickLabel = document.getElementById('music-quick-label');
  const trackTitleEl = document.getElementById('track-title');
  const playPauseBtn = document.getElementById('play-pause-btn');

  const audio = new ChristmasAudio((title, playing) => {
    trackTitleEl.textContent = title;
    musicQuickBtn.setAttribute('aria-pressed', String(playing));
    musicQuickLabel.textContent = playing ? 'Music On' : 'Music Off';
    playPauseBtn.textContent = playing ? '⏸' : '▶';
    if (playing) {
      document.getElementById('intro-audio-btn').classList.add('active');
      document.getElementById('intro-audio-btn').querySelector('span:last-child').textContent = 'Music Playing ♪';
    }
  });

  // Build Animator (staged opening assembly!)
  const animator = new BuildAnimator(scene, textures.glowWarm);
  const introOverlay = document.getElementById('intro-overlay');
  const introStageLabel = document.getElementById('intro-stage-label');
  const introProgressFill = document.getElementById('intro-progress-fill');

  animator.onWhistle = () => {
    audio.playTrainWhistle();
    audio.playSleighBellsBurst();
  };
  animator.onStage = (stage, progress, done) => {
    introStageLabel.textContent = stage;
    introProgressFill.style.width = `${Math.round(progress * 100)}%`;
    if (done) {
      setTimeout(() => introOverlay.classList.add('done'), 420);
    }
  };

  // Assemble the entire 3D world!
  const env = buildEnvironment(scene, textures, animator, CLEAR_ZONES);
  const village = buildVillage(scene, textures, animator, interactables);
  const rides = buildRides(scene, textures, animator, interactables);
  const train = buildTrain(scene, textures, animator, interactables);
  const santa = buildSantaSleigh(scene, textures, animator, interactables);

  // Camera transition helper
  function moveCameraTo(camKey) {
    document.querySelectorAll('.dock-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.cam === camKey);
    });
    userDraggedCamera = true;
    if (camKey === 'train' || camKey === 'santa') {
      followMode = camKey;
      camTransition = null;
      return;
    }
    followMode = null;
    const preset = CAM_PRESETS[camKey];
    if (!preset) return;
    camTransition = {
      fromPos: camera.position.clone(),
      toPos: preset.pos.clone(),
      fromTarget: controls.target.clone(),
      toTarget: preset.target.clone(),
      t: 0,
      dur: 1.15,
    };
  }

  controls.addEventListener('start', () => {
    userDraggedCamera = true;
    camTransition = null;
    if (followMode) followMode = null;
  });

  // Mood switcher
  function applyMood(moodKey) {
    const m = MOODS[moodKey];
    if (!m) return;
    env.skyUniforms.uTopColor.value.set(m.top);
    env.skyUniforms.uMidColor.value.set(m.mid);
    env.skyUniforms.uHorizonColor.value.set(m.horizon);
    scene.fog.color.set(m.fog);
    scene.fog.density = m.fogDensity;
    env.auroraUniforms.uOpacity.value = m.auroraOpacity;
    moonLight.color.set(m.moonColor);
    moonLight.intensity = m.moonIntensity;
    hemiLight.color.set(m.hemiSky);
    hemiLight.groundColor.set(m.hemiGround);
    hemiLight.intensity = m.hemiInt;
    renderer.toneMappingExposure = m.exposure;
    document.querySelectorAll('#mood-buttons .chip-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mood === moodKey);
    });
  }

  // Interactive Ride Card logic
  const rideCard = document.getElementById('ride-card');
  const rideCardTag = document.getElementById('ride-card-tag');
  const rideCardTitle = document.getElementById('ride-card-title');
  const rideCardDesc = document.getElementById('ride-card-desc');
  const rideCardActions = document.getElementById('ride-card-actions');

  function openRideCard(info) {
    rideCardTag.textContent = info.tag;
    rideCardTitle.textContent = info.title;
    rideCardDesc.textContent = info.desc;
    rideCardActions.innerHTML = '';

    const makeBtn = (label, primary, onClick) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = primary ? 'pill-btn gold-btn' : 'pill-btn subtle-btn';
      btn.textContent = label;
      btn.addEventListener('click', onClick);
      rideCardActions.appendChild(btn);
      return btn;
    };

    if (info.controls) {
      const st = info.controls();
      const pauseBtn = makeBtn(st.paused ? 'Resume' : 'Pause', true, () => {
        st.paused = !st.paused;
        pauseBtn.textContent = st.paused ? 'Resume' : 'Pause';
        audio.playSparkle(st.paused ? 523 : 880);
      });
      makeBtn('Reverse', false, () => {
        st.dir *= -1;
        audio.playSparkle(740);
      });
      makeBtn('Speed +', false, () => {
        st.speed = Math.min(3.2, +(st.speed + 0.45).toFixed(2));
        audio.playSparkle(988);
      });
      makeBtn('Slow −', false, () => {
        st.speed = Math.max(0.25, +(st.speed - 0.4).toFixed(2));
        audio.playSparkle(587);
      });
      if (info.isTrain) {
        makeBtn('Blow Whistle', true, () => {
          audio.ensureContext();
          audio.playTrainWhistle();
        });
      }
    } else if (info.isSanta) {
      makeBtn('Jingle Bells!', true, () => {
        audio.ensureContext();
        audio.playSleighBellsBurst();
        santa.boost();
      });
      makeBtn('Zoom Boost', false, () => {
        santa.boost();
        audio.playSparkle(1174);
      });
    } else if (info.id === 'tree') {
      makeBtn('Sparkle Burst!', true, () => {
        animator.spawnBurst(0, 17, 0, 50, 3.5);
        animator.spawnBurst(0, 7, 0, 35, 5);
        audio.ensureContext();
        audio.playSparkle(1046);
      });
    }

    makeBtn('Focus View', false, () => moveCameraTo(info.id));
    rideCard.hidden = false;
  }

  document.getElementById('ride-card-close').addEventListener('click', () => {
    rideCard.hidden = true;
  });

  // Raycasting for clicking 3D rides & attractions directly
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;
  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return; // drag, not click
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = interactables.map((i) => i.object);
    const hits = raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      let node = hits[0].object;
      while (node && !node.userData.interactId) node = node.parent;
      if (node && node.userData.interactId) {
        const info = interactables.find((i) => i.id === node.userData.interactId);
        if (info) {
          audio.ensureContext();
          if (info.isSanta) audio.playSleighBellsBurst();
          else if (info.isTrain) audio.playTrainWhistle();
          else audio.playSparkle(988);
          openRideCard(info);
        }
      }
    }
  });

  // Wire UI Controls
  document.getElementById('intro-audio-btn').addEventListener('click', () => {
    audio.play();
    audio.playSleighBellsBurst();
  });
  document.getElementById('intro-skip-btn').addEventListener('click', () => {
    animator.skip();
    introOverlay.classList.add('done');
    moveCameraTo('overview');
  });

  musicQuickBtn.addEventListener('click', () => {
    const playing = audio.toggle();
    if (playing) audio.playSparkle(1046);
  });
  playPauseBtn.addEventListener('click', () => audio.toggle());
  document.getElementById('next-track-btn').addEventListener('click', () => {
    audio.ensureContext();
    audio.nextTrack();
  });
  document.getElementById('prev-track-btn').addEventListener('click', () => {
    audio.ensureContext();
    audio.prevTrack();
  });

  const volumeSlider = document.getElementById('volume-slider');
  const volumeVal = document.getElementById('volume-val');
  volumeSlider.addEventListener('input', () => {
    const v = Number(volumeSlider.value);
    volumeVal.textContent = `${v}%`;
    audio.setVolume(v / 100);
  });

  const snowSlider = document.getElementById('snow-slider');
  const snowVal = document.getElementById('snow-val');
  snowSlider.addEventListener('input', () => {
    const v = Number(snowSlider.value);
    snowVal.textContent = `${v}%`;
    snowIntensity = v / 100;
  });

  const rideSpeedSlider = document.getElementById('ride-speed-slider');
  const rideSpeedVal = document.getElementById('ride-speed-val');
  rideSpeedSlider.addEventListener('input', () => {
    globalRideSpeed = Number(rideSpeedSlider.value) / 100;
    rideSpeedVal.textContent = `${globalRideSpeed.toFixed(1)}×`;
  });

  document.querySelectorAll('#mood-buttons .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyMood(btn.dataset.mood));
  });

  document.querySelectorAll('#light-mode-buttons .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      lightMode = btn.dataset.light;
      document.querySelectorAll('#light-mode-buttons .chip-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  });

  document.getElementById('bloom-toggle').addEventListener('change', (e) => {
    bloomEnabled = e.target.checked;
  });

  document.getElementById('auto-orbit-toggle').addEventListener('change', (e) => {
    controls.autoRotate = e.target.checked;
    controls.autoRotateSpeed = 0.55;
  });

  const controlsPanel = document.getElementById('controls-panel');
  const controlsToggle = document.getElementById('controls-toggle-btn');
  const setControlsOpen = (open) => {
    controlsPanel.hidden = !open;
    controlsToggle.setAttribute('aria-expanded', String(open));
    controlsToggle.classList.toggle('active', open);
  };
  controlsToggle.addEventListener('click', () => setControlsOpen(controlsPanel.hidden));
  document.getElementById('controls-close-btn').addEventListener('click', () => setControlsOpen(false));

  document.getElementById('replay-btn').addEventListener('click', () => {
    animator.restart();
    userDraggedCamera = false;
    followMode = null;
    camTransition = null;
    introOverlay.classList.remove('done');
    rideCard.hidden = true;
    document.querySelectorAll('.dock-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.cam === 'overview');
    });
  });

  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      moveCameraTo(btn.dataset.cam);
      const info = interactables.find((i) => i.id === btn.dataset.cam);
      if (info) openRideCard(info);
      else rideCard.hidden = true;
    });
  });

  // Resize handling
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  // Main Animation Loop
  const clock = new THREE.Clock();
  let elapsedTime = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    elapsedTime += dt;

    animator.update(dt);
    const lw = animator.lightWave;
    const mf = animator.motionFactor;

    env.update(dt, elapsedTime, snowIntensity, lw, lightMode);
    village.update(dt, elapsedTime, lw, lightMode, mf);
    rides.update(dt, elapsedTime, globalRideSpeed, mf, lw, lightMode);
    train.update(dt, globalRideSpeed, mf, lw);
    santa.update(dt, elapsedTime, mf);

    // Sweeping cinematic opening camera during intro (unless user grabs mouse)
    if (animator.active && !userDraggedCamera) {
      const p = Math.min(1, animator.elapsed / animator.duration);
      const ease = 1 - Math.pow(1 - p, 2.6);
      const angle = (1 - ease) * 0.65;
      const radius = THREE.MathUtils.lerp(100, 78, ease);
      const camY = THREE.MathUtils.lerp(44, 34, ease);
      camera.position.set(Math.sin(angle) * radius, camY, Math.cos(angle) * radius);
      controls.target.set(0, THREE.MathUtils.lerp(10, 7.2, ease), -3);
    }

    // One-shot smooth camera preset transition
    if (camTransition) {
      camTransition.t += dt / camTransition.dur;
      const s = camTransition.t >= 1 ? 1 : 1 - Math.pow(1 - camTransition.t, 3);
      camera.position.lerpVectors(camTransition.fromPos, camTransition.toPos, s);
      controls.target.lerpVectors(camTransition.fromTarget, camTransition.toTarget, s);
      if (camTransition.t >= 1) camTransition = null;
    }

    // Dynamic follow camera for Train & Santa!
    if (followMode === 'train') {
      const lp = train.getLocomotivePosition();
      const desiredTarget = new THREE.Vector3(lp.x, lp.y + 1.8, lp.z);
      controls.target.lerp(desiredTarget, dt * 4);
      const offset = lp.clone().normalize().multiplyScalar(14);
      const desiredPos = new THREE.Vector3(lp.x + offset.x, lp.y + 8.5, lp.z + offset.z);
      camera.position.lerp(desiredPos, dt * 2.5);
    } else if (followMode === 'santa') {
      const sp = santa.getPosition();
      controls.target.lerp(sp, dt * 4.5);
      const desiredPos = new THREE.Vector3(sp.x * 0.72 + 12, sp.y + 6.5, sp.z * 0.72 + 18);
      camera.position.lerp(desiredPos, dt * 2.2);
    }

    controls.update();

    if (bloomEnabled) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  animate();
}

init();
