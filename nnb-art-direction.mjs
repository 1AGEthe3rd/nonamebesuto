/**
 * NNB-only visual treatment for the existing boxing gym.
 * This module is intentionally imported by the NNB project only.
 * It does not mutate shared 1AGE World assets or rendering defaults.
 */

export const NNB_PALETTE = Object.freeze({
  black: '#0b0b0b',
  charcoal: '#161616',
  ink: '#1c1c18',
  forest: '#2a462b',
  olive: '#565f3a',
  sage: '#687050',
  khaki: '#9a8b64',
  lime: '#7cff00',
});

export function getNnbPaletteColor(hex) {
  const red = (hex >> 16) & 255;
  const green = (hex >> 8) & 255;
  const blue = hex & 255;

  // Keep the NNB signal green as a deliberate, rare highlight.
  if (green > red * 1.35 && green > blue * 1.15 && green > 70) {
    return NNB_PALETTE.lime;
  }

  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  if (luminance < 0.12) return NNB_PALETTE.black;
  if (luminance < 0.25) return NNB_PALETTE.charcoal;
  if (luminance < 0.39) return NNB_PALETTE.ink;
  if (luminance < 0.53) return NNB_PALETTE.forest;
  if (luminance < 0.67) return NNB_PALETTE.olive;
  if (luminance < 0.81) return NNB_PALETTE.sage;
  return NNB_PALETTE.khaki;
}

export function applyNnbArtDirection(THREE, scene, renderer) {
  scene.background = new THREE.Color(NNB_PALETTE.black);
  scene.fog = new THREE.FogExp2(NNB_PALETTE.charcoal, 0.027);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // A compact three-step ramp gives existing gym surfaces an anime/cel-shaded read.
  const ramp = new Uint8Array([
    22, 22, 22, 255,
    112, 112, 112, 255,
    232, 232, 232, 255,
  ]);
  const gradientMap = new THREE.DataTexture(ramp, 3, 1, THREE.RGBAFormat);
  gradientMap.minFilter = THREE.NearestFilter;
  gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.generateMipmaps = false;
  gradientMap.needsUpdate = true;

  scene.traverse((object) => {
    if (!object.isMesh || !object.material) return;

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    const toonMaterials = materials.map((material) => {
      if (!material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial) {
        return material;
      }

      const originalColor = material.color?.getHex?.() ?? 0x687050;
      const toon = new THREE.MeshToonMaterial({
        color: getNnbPaletteColor(originalColor),
        map: material.map ?? null,
        alphaMap: material.alphaMap ?? null,
        emissive: material.emissive?.clone?.() ?? new THREE.Color(0x000000),
        emissiveMap: material.emissiveMap ?? null,
        emissiveIntensity: material.emissiveIntensity ?? 1,
        transparent: material.transparent,
        opacity: material.opacity,
        depthWrite: material.depthWrite,
        side: material.side,
        vertexColors: material.vertexColors,
        flatShading: true,
        fog: true,
        toneMapped: material.toneMapped,
        gradientMap,
      });
      toon.name = material.name;
      toon.userData = { ...material.userData, nnbArtDirection: 'anime-cel' };
      material.dispose();
      return toon;
    });

    object.material = Array.isArray(object.material) ? toonMaterials : toonMaterials[0];
  });

  // Pull the existing industrial lighting into a moody olive/khaki range.
  scene.traverse((object) => {
    if (object.isPointLight) object.intensity *= 0.42;
    if (object.isHemisphereLight) object.intensity *= 0.82;
    if (object.isDirectionalLight) object.intensity *= 0.9;
  });

  const oliveRim = new THREE.DirectionalLight(0x9a8b64, 1.15);
  oliveRim.position.set(-8, 12, 10);
  scene.add(oliveRim);

  const limeAccent = new THREE.PointLight(0x7cff00, 2.2, 24);
  limeAccent.position.set(0, 5.7, -5.8);
  scene.add(limeAccent);

  // Keep the gradient texture alive for the lifetime of the scene.
  scene.userData.nnbGradientMap = gradientMap;
  document.body.classList.add('nnb-art-direction');
  document.documentElement.dataset.projectStyle = 'nnb';
}
