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

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 768;
  signCanvas.height = 192;
  const ctx = signCanvas.getContext('2d');
  ctx.fillStyle = '#171e1d';
  ctx.fillRect(0, 0, 768, 192);
  ctx.fillStyle = '#617060';
  ctx.fillRect(18, 18, 732, 2);
  ctx.fillRect(18, 172, 732, 2);
  ctx.fillStyle = '#d9e4d7';
  ctx.font = '700 67px system-ui, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NO NAME ベスト', 384, 96, 696);
  const lettering = new THREE.CanvasTexture(signCanvas);
  lettering.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({map:lettering}));
  sign.position.set(5.8, 7, -28.39);
  scene.add(sign);

  const floorInk = new THREE.MeshBasicMaterial({
    color: 0x6d795d, transparent:true, opacity:.64, depthWrite:false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.76,2.81,64), floorInk);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0,.016,4);
  scene.add(ring);
  // Flush training-ring markings: preserve the existing walkable floor and bag access.
  const ringGroup = new THREE.Group();
  ringGroup.name = 'NNB illuminated training ring';
  ringGroup.position.set(0, .023, 4);
  const edge = new THREE.MeshBasicMaterial({color:0x91f5d0,depthWrite:false});
  const dark = new THREE.MeshBasicMaterial({color:0x263a38,depthWrite:false});
  const rail = new THREE.BoxGeometry(6.4,.008,.045);
  for (const z of [-3.2,3.2]) {
    const strip = new THREE.Mesh(rail,edge);
    strip.position.z=z; ringGroup.add(strip);
  }
  for (const x of [-3.2,3.2]) {
    const strip = new THREE.Mesh(rail,edge);
    strip.rotation.y=Math.PI/2; strip.position.x=x; ringGroup.add(strip);
  }
  const corner = new THREE.BoxGeometry(.48,.009,.48);
  for(const x of [-3.2,3.2]) for(const z of [-3.2,3.2]){
    const pad = new THREE.Mesh(corner,dark);
    pad.position.set(x,.006,z); ringGroup.add(pad);
  }
  scene.add(ringGroup);
}
