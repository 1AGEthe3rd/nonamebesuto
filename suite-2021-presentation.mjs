// NNB dressing. The shared vacant property owns its architecture and collision.
export function addTrainingPresentation(THREE, scene, bag) {
  const rim = new THREE.DirectionalLight(0xc2e4ff, .64);
  rim.position.set(8, 9, -12);
  scene.add(rim);
  const key = new THREE.PointLight(0xffd6ab, 62, 28, 2);
  key.position.set(-4, 10, 10);
  scene.add(key);

  const logo = new THREE.TextureLoader().load(new URL('./favicon-brand.svg', import.meta.url).href);
  logo.colorSpace = THREE.SRGBColorSpace;
  const ink = new THREE.MeshBasicMaterial({ map: logo, transparent: true });
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(.59, .59), ink);
  badge.position.set(0, .46, .88);
  bag.add(badge);

  const mat=new THREE.Mesh(new THREE.PlaneGeometry(99.5,47.5),new THREE.MeshStandardMaterial({color:0x303b32,roughness:.91}));
  mat.rotation.x=-Math.PI/2;mat.position.set(0,.009,-4.75);scene.add(mat);
}
