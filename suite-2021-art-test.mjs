import { loadAuthoredBesuto } from './besuto-authored.mjs';
import { besutoTravelState } from './shared/besuto-travel.mjs';

export function createArtTest(THREE, scene, renderer, actor) {
  const hud = document.querySelector('#artTest');
  const status = hud.querySelector('output');
  const views = hud.querySelectorAll('[data-angle]');
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 120);
  const look = new THREE.Vector3();
  const stage = new THREE.Vector3(5, 0, 13);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.traverse(node => { if (node.isMesh) node.receiveShadow = true; });
  actor.traverse(node => { if (node.isMesh) node.castShadow = true; });
  const key = new THREE.SpotLight(0xffdeb9, 365, 38, .67, .63, 2);
  key.position.set(14, 15, 19);
  key.target.position.copy(stage);
  key.castShadow = true;
  const size = matchMedia('(pointer:coarse)').matches ? 512 : 1024;
  key.shadow.mapSize.set(size, size);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 34;
  key.shadow.normalBias = .035;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x9acfff, 280, 32, .69, .7, 2);
  rim.position.set(1, 12, 4);
  rim.target.position.copy(stage);
  scene.add(rim, rim.target);

  const drops = new Float32Array(340 * 6);
  const seeds = Array.from({ length: 340 }, (_, i) => [
    Math.sin(i * 46.21) * 17, (i * 1.731) % 13, Math.cos(i * 33.57) * 16,
  ]);
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute('position', new THREE.BufferAttribute(drops, 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({
    color: 0xb8d9eb, transparent: true, opacity: .41, depthWrite: false,
  }));
  rain.frustumCulled = false;
  rain.visible = false;
  scene.add(rain);
  let rainTime = 0;
  function updateRain(dt) {
    if (!rain.visible) return;
    rainTime = (rainTime + dt * 12) % 13;
    for (let i = 0; i < seeds.length; i++) {
      const [x, seed, z] = seeds[i];
      const y = (seed + 13 - rainTime) % 13;
      const start = i * 6;
      drops.set([stage.x+x+y*.13,y,stage.z+z,stage.x+x+(y+.7)*.13,y+.7,stage.z+z], start);
    }
    rainGeometry.attributes.position.needsUpdate = true;
  }

  let model;
  let angle = null;
  let generation = 0;
  hud.hidden = false;
  async function importModel(getFile, confirmedLabel) {
    const current = ++generation;
    status.textContent = 'Loading skinned Besuto…';
    try {
      const file = await getFile();
      const candidate = await loadAuthoredBesuto(THREE, file);
      if (current !== generation) {
        candidate.dispose();
        return;
      }
      model?.dispose();
      model = candidate;
      scene.add(model.root);
      status.textContent = confirmedLabel ?? `Loaded ${file.name}. Existing boxing rig is used during training.`;
    } catch (error) {
      if (current === generation) status.textContent =
        `${error.message} ${model ? 'Previous import is active.' : 'Phase 001 rig is active.'}`;
    }
  }

  const fileInput = hud.querySelector('input');
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (file) void importModel(() => file);
    fileInput.value = '';
  });
  const headwear = hud.querySelector('#besutoHeadwear');
  const outfits = {
    standard: ['besuto.glb', 'Authored Besuto is active for exploration.'],
    balaclava: ['besuto-balaclava.glb', 'Army-green balaclava is active for exploration.'],
    rainwear: ['besuto-rainwear.glb', 'Military rain gear is active for exploration.'],
  };
  function selectHeadwear() {
    const [asset, label] = outfits[headwear.value];
    rain.visible = headwear.value === 'rainwear';
    stage.z = rain.visible ? 44 : 13;
    key.position.z = stage.z + 6;
    rim.position.z = stage.z - 9;
    key.target.position.copy(stage);
    rim.target.position.copy(stage);
    if (angle !== null) actor.position.copy(stage);
    void importModel(async () => {
      const response = await fetch(new URL(`./assets/besuto/${asset}`, import.meta.url));
      if (!response.ok) throw new Error('The bundled Besuto GLB could not be loaded.');
      return response.blob();
    }, `${label} Boxing uses the existing training rig.`);
  }
  headwear.value = besutoTravelState(location.search).headwear;
  headwear.addEventListener('change', selectHeadwear);
  selectHeadwear();
  for (const button of views) button.addEventListener('click', () => {
    angle = Number(button.dataset.angle);
    for (const view of views) view.setAttribute('aria-pressed', String(view === button));
  });
  function exitInspection() {
    angle = null;
    for (const view of views) view.removeAttribute('aria-pressed');
  }
  hud.querySelector('#returnToPlay').onclick = exitInspection;
  return {
    stage,
    get model() { return model; },
    get headwear() { return headwear.value; },
    exitInspection,
    get inspecting() { return angle !== null; },
    step(dt, speed) { model?.animate(dt, speed); },
    present(gameCamera, allowImport, dt) {
      updateRain(dt);
      if (model) {
        model.root.position.copy(actor.position);
        model.root.rotation.y = actor.rotation.y;
        model.root.visible = actor.visible && allowImport;
        if (model.root.visible) actor.visible = false;
      }
      if (angle === null) return gameCamera;
      // Use the same collision-free display spot for all four matching views.
      const heading = actor.rotation.y + angle;
      const portrait = gameCamera.aspect < 1;
      const distance = Math.max(9.7, (portrait ? 4.35 : 5.9) / gameCamera.aspect);
      camera.fov = portrait ? 46 : 40;
      look.copy(actor.position);
      look.y += 3;
      camera.aspect = gameCamera.aspect;
      camera.position.set(look.x + Math.sin(heading) * distance, look.y + .51,
        look.z + Math.cos(heading) * distance);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
      return camera;
    },
  };
}
