// MODELELE 3D: aceleași forme, proporții și culori ca în fișierele de referință aprobate de David.
// Aici nu se schimbă nimic la personaje. Pagina doar le așază, le luminează și le animă.

function mat(c) { return new THREE.MeshLambertMaterial({ color: c }); }
function mesh(g, c, x, y, z, parent) {
  const m = new THREE.Mesh(g, mat(c));
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
}

function buildMircea() {
  const M = new THREE.Group(), white = 0xf2f2f2;
  mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.9, 24), white, 0, 1.3, 0, M);
  mesh(new THREE.SphereGeometry(0.5, 24, 16), white, 0, 1.75, 0, M);
  mesh(new THREE.SphereGeometry(0.5, 24, 16), white, 0, 0.85, 0, M);
  [-1, 1].forEach(s => {
    mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.7, 16), white, s * 0.25, 0.4, 0, M);
    mesh(new THREE.SphereGeometry(0.24, 16, 12), 0xd0d0d0, s * 0.25, 0.1, 0.08, M).scale.set(1, 0.5, 1.3);
    mesh(new THREE.SphereGeometry(0.3, 16, 12), white, s * 0.72, 1.3, 0, M).scale.set(0.8, 2, 0.8);
  });
  mesh(new THREE.SphereGeometry(0.58, 24, 24), white, 0, 2.35, 0, M);
  mesh(new THREE.SphereGeometry(0.44, 24, 24), 0xcfe6f5, 0, 2.35, 0.2, M);
  mesh(new THREE.SphereGeometry(0.05, 8, 8), 0x111111, -0.14, 2.42, 0.62, M);
  mesh(new THREE.SphereGeometry(0.05, 8, 8), 0x111111, 0.14, 2.42, 0.62, M);
  mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 16, Math.PI), 0x111111, 0, 2.3, 0.62, M).rotation.z = Math.PI;
  mesh(new THREE.BoxGeometry(0.75, 0.95, 0.35), 0xbdbdbd, 0, 1.4, -0.55, M);
  return { group: M, main: white, h: 2.93, w: 1.9 };
}

function buildZgar() {
  const Z = new THREE.Group(), green = 0x8fd94a, body = new THREE.Group();
  body.position.set(0, 2.1, 0);
  body.rotation.z = -0.18;
  Z.add(body);
  mesh(new THREE.SphereGeometry(1, 32, 32), green, 0, 0, 0, body).scale.set(0.6, 1.25, 0.55);
  mesh(new THREE.SphereGeometry(0.34, 20, 20), 0x1b1b1b, 0, 0.6, 0.42, body).scale.set(1, 1, 0.5);
  const iris = mesh(new THREE.SphereGeometry(0.27, 20, 20), 0xa6e85c, 0, 0.6, 0.5, body);
  iris.scale.set(1, 1, 0.5);
  const pupil = mesh(new THREE.SphereGeometry(0.1, 12, 12), 0x000000, 0, 0.6, 0.62, body);
  mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 16), 0x1b1b1b, 0.15, -0.05, 0.55, body);
  const legs = [];
  [-1, 1].forEach(s => {
    for (let j = 0; j < 3; j++) {
      const z = j - 1, V = THREE.Vector3;
      const curve = new THREE.QuadraticBezierCurve3(
        new V(s * 0.4, 1.9, z * 0.25), new V(s * 1.9, 3.3, z * 1.1), new V(s * 2.3, 0, z * 1.5));
      const g = new THREE.Group();
      mesh(new THREE.TubeGeometry(curve, 24, 0.17, 12, false), green, 0, 0, 0, g);
      Z.add(g);
      legs.push({ g, ph: j * 2 + (s > 0 ? 1 : 0) });
    }
  });
  return { group: Z, body, legs, iris, pupil, main: green, h: 3.33, w: 5 };
}

function buildRocketLeg(m) {
  const g = new THREE.Group(), len = 0.8;
  const dir = new THREE.Vector3(m.x, -0.62, m.z).normalize();
  const start = new THREE.Vector3(m.x * 0.78, 0.55, m.z * 0.78);
  const strut = mesh(new THREE.CylinderGeometry(0.06, 0.07, len, 8), 0x5a5a62, 0, 0, 0, g);
  strut.position.copy(start).addScaledVector(dir, len / 2);
  strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const foot = mesh(new THREE.SphereGeometry(0.16, 12, 10), 0x1a1a1a, 0, 0, 0, g);
  foot.scale.set(1, 0.55, 1);
  foot.position.copy(start).addScaledVector(dir, len);
  return g;
}

function buildRacheta() {
  const O = new THREE.Group(), R = new THREE.Group();
  O.add(R);
  const hull = 0xd8d8de, metal = 0x5a5a62, red = 0xd93d3d;
  mesh(new THREE.CylinderGeometry(0.75, 0.85, 3.2, 28), hull, 0, 2.1, 0, R);
  mesh(new THREE.CylinderGeometry(0.835, 0.845, 0.32, 28), red, 0, 1.0, 0, R);
  mesh(new THREE.CylinderGeometry(0.765, 0.775, 0.22, 28), red, 0, 3.4, 0, R);
  mesh(new THREE.ConeGeometry(0.78, 0.9, 28), red, 0, 4.1, 0, R);
  [[2.82, 0.78], [1.88, 0.80]].forEach(([y, z]) => {
    mesh(new THREE.TorusGeometry(0.3, 0.055, 8, 20), metal, 0, y, z, R);
    mesh(new THREE.CircleGeometry(0.26, 20), 0x9ddcff, 0, y, z + 0.02, R);
  });
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3, c = Math.cos(a), s = Math.sin(a);
    mesh(new THREE.BoxGeometry(0.06, 0.55, 0.4), metal, c * 0.82, 0.75, s * 0.82, R).rotation.y = -a;
    mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), metal, c * 0.7, 0.55, s * 0.7, R);
    R.add(buildRocketLeg({ x: c * 0.7, z: s * 0.7 }));
  }
  mesh(new THREE.TorusGeometry(0.5, 0.1, 8, 20), metal, 0, 0.5, 0, R).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.2, 0.42, 0.5, 16), metal, 0, 0.18, 0, R);
  R.position.y = 0.16;
  return { group: O, main: hull, h: 4.7, w: 2.4 };
}

// Luna: teren cu cratere, stele și Pământul în depărtare.
function buildLuna(scene) {
  const g = new THREE.PlaneGeometry(90, 70, 110, 86);
  g.rotateX(-Math.PI / 2);
  const cr = [[-9, -7, 3.4], [8, -10, 4], [11, 1, 2.2], [-7, 4, 1.6], [2, -17, 5], [-19, -14, 6], [20, -18, 6], [-15, 2, 2.6], [5.5, 5, 1.2]];
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), far = Math.max(0, Math.hypot(x, z) - 6);
    let y = (Math.sin(x * 0.45) * Math.cos(z * 0.38) + Math.sin(x * 0.17 + z * 0.23) * 2) * Math.min(1, far / 14) * 0.55;
    for (const [cx, cz, r] of cr) {
      const d = Math.hypot(x - cx, z - cz) / r;
      if (d < 1) y -= (1 - d * d) * r * 0.22;
      else if (d < 1.5) y += Math.sin((1.5 - d) * 2 * Math.PI) * r * 0.05;
    }
    p.setY(i, y);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat(0xaaa6bd));
  m.receiveShadow = true;
  scene.add(m);

  const sp = [];
  for (let i = 0; i < 420; i++) {
    const a = Math.random() * Math.PI * 2, e = Math.random() * 1.1 + 0.03;
    sp.push(80 * Math.cos(a) * Math.cos(e), 80 * Math.sin(e), 80 * Math.sin(a) * Math.cos(e));
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.32, fog: false })));
}

function lumini(scene, shadow) {
  scene.add(new THREE.HemisphereLight(0xe8e4ff, 0x4a4366, 0.72));
  const sun = new THREE.DirectionalLight(0xfff4e6, 0.85);
  sun.position.set(-6, 10, 8);
  if (shadow) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
    sun.shadow.bias = -0.002;
  }
  scene.add(sun);
}

// Repaint: schimbă doar culoarea principală a personajului, restul rămâne.
function recolor(o, hex) {
  o.group.traverse(m => {
    if (!m.isMesh) return;
    if (m.userData.base === undefined) m.userData.base = m.material.color.getHex();
    if (m.userData.base === o.main) m.material.color.setHex(hex === null ? o.main : hex);
  });
}
