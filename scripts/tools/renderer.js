import * as THREE from 'three';

const SIZE = 1024;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(SIZE, SIZE);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 60);
camera.position.set(2.9, 2.45, 4.0);
camera.lookAt(0, 0.85, 0);

function mat(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: options.roughness ?? 0.58,
    metalness: options.metalness ?? 0.04,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    side: options.side ?? THREE.FrontSide,
  });
}

function add(group, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function box(group, w, h, d, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return add(group, new THREE.BoxGeometry(w, h, d), material, x, y, z, rx, ry, rz);
}

function cyl(group, rt, rb, h, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 36) {
  return add(group, new THREE.CylinderGeometry(rt, rb, h, seg), material, x, y, z, rx, ry, rz);
}

function sphere(group, r, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const mesh = add(group, new THREE.SphereGeometry(r, 32, 24), material, x, y, z);
  mesh.scale.set(sx, sy, sz);
  return mesh;
}

function torus(group, r, tube, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) {
  return add(group, new THREE.TorusGeometry(r, tube, 16, 48, arc), material, x, y, z, rx, ry, rz);
}

function lathe(group, points, material, x = 0, y = 0, z = 0) {
  const geo = new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(p[0], p[1])), 56);
  return add(group, geo, material, x, y, z);
}

function shade(color, factor) {
  return new THREE.Color(color).multiplyScalar(factor);
}

function lighten(color, factor) {
  return new THREE.Color(color).lerp(new THREE.Color(0xffffff), factor);
}

function createScene() {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff5e6, 0x5e4a3a, 1.35));
  const key = new THREE.DirectionalLight(0xffe4bd, 2.35);
  key.position.set(4.5, 7.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4.5;
  key.shadow.camera.right = 4.5;
  key.shadow.camera.top = 4.5;
  key.shadow.camera.bottom = -4.5;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 22;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xfffaf0, 0.8);
  fill.position.set(-5, 3.5, 4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffd2a0, 1.2);
  rim.position.set(-3, 3.5, -4.5);
  scene.add(rim);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 64),
    new THREE.ShadowMaterial({ color: 0x1d130e, opacity: 0.16 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);
  return scene;
}

function fitToFrame(group, target = 1.32) {
  group.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(group);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = target / Math.max(size.x, size.y, size.z);
  group.scale.setScalar(scale);
  group.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
}

function disposeScene(scene) {
  scene.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (!object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => material.dispose());
  });
}

const CREAM = 0xf2e7d5;
const DARK = 0x2a211a;

function beanShape(group, material, x, y, z, rot = 0) {
  const mesh = sphere(group, 0.16, material, x, y, z, 1.45, 0.72, 0.85);
  mesh.rotation.set(0.4, rot, 0.35);
  return mesh;
}

const builders = {
  // Coffee
  bag(g, color) {
    const c = mat(color);
    const l = mat(lighten(color, 0.22));
    const d = mat(shade(color, 0.62));
    box(g, 1.35, 1.85, 0.72, c, 0, 0.98, 0);
    box(g, 1.4, 0.16, 0.76, d, 0, 1.9, 0);
    box(g, 1.05, 0.72, 0.04, l, 0, 1.08, 0.37);
    box(g, 0.66, 0.08, 0.05, d, 0, 1.15, 0.4);
    box(g, 0.5, 0.07, 0.05, d, 0, 0.95, 0.4);
    beanShape(g, mat(0x4b2c1d), -0.9, 0.14, 0.88, 0.4);
    beanShape(g, mat(0x6b422b), 0.85, 0.12, 0.9, -0.5);
  },
  coffeeMug(g, color) {
    const c = mat(color, { roughness: 0.35 });
    const l = mat(lighten(color, 0.3));
    lathe(g, [[0, 0], [0.72, 0], [0.8, 0.12], [0.8, 1.35], [0.86, 1.42], [0.74, 1.45], [0.68, 1.18], [0, 1.18]], c);
    torus(g, 0.45, 0.12, c, 0.82, 0.82, 0, 0, 0, Math.PI * 0.5);
    lathe(g, [[0, 0], [0.67, 0], [0.67, 0.06], [0, 0.06]], l, 0, 1.18, 0);
    sphere(g, 0.62, mat(0x3d2418), 0, 1.2, 0, 1, 0.04, 1);
  },
  beans(g, color) {
    const c = mat(color, { roughness: 0.45 });
    const l = mat(lighten(color, 0.3), { roughness: 0.45 });
    const base = mat(0xf1e3ce);
    cyl(g, 1.35, 1.15, 0.34, base, 0, 0.17, 0);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.55 + (i % 3) * 0.18;
      const b = beanShape(g, i % 2 ? l : c, Math.cos(a) * r, 0.46 + (i % 4) * 0.06, Math.sin(a) * r, a * 2);
      b.scale.multiplyScalar(1.25);
    }
  },
  coffeeDripper(g, color) {
    const c = mat(color, { roughness: 0.35 });
    const l = mat(lighten(color, 0.3));
    const paper = mat(0xf7f0e4);
    lathe(g, [[0.18, 0], [0.55, 0.08], [1.05, 1.15], [1.12, 1.22], [1.0, 1.26], [0.5, 0.22], [0.18, 0.14]], c);
    lathe(g, [[0, 0], [0.62, 0], [0.62, 0.1], [0, 0.1]], l, 0, 0.1, 0);
    lathe(g, [[0.2, 0], [0.95, 1.02], [0.25, 0.28]], paper, 0, 0.22, 0);
    torus(g, 0.55, 0.07, c, -0.98, 0.72, 0, 0, 0, 0);
    torus(g, 0.55, 0.07, c, 0.98, 0.72, 0, 0, 0, 0);
    cyl(g, 0.85, 0.9, 0.14, mat(DARK), 0, 2.12, 0);
  },
  canister(g, color) {
    const c = mat(color, { roughness: 0.42 });
    const l = mat(lighten(color, 0.28));
    const d = mat(shade(color, 0.6));
    cyl(g, 0.85, 0.85, 1.55, c, 0, 0.78, 0);
    cyl(g, 0.9, 0.9, 0.18, d, 0, 1.62, 0);
    cyl(g, 0.62, 0.62, 0.12, l, 0, 1.78, 0);
    box(g, 0.72, 0.46, 0.04, mat(0xf6efe3), 0, 0.9, 0.85);
    sphere(g, 0.1, d, 0, 1.98, 0);
  },
  cup(g, color) {
    const c = mat(color, { roughness: 0.35 });
    const saucer = mat(lighten(color, 0.45));
    lathe(g, [[0.1, 0], [0.72, 0.05], [1.15, 0.13], [1.15, 0.17], [0.55, 0.12], [0.1, 0.12]], saucer);
    lathe(g, [[0, 0], [0.4, 0.03], [0.62, 0.3], [0.64, 0.8], [0.68, 0.85], [0.58, 0.86], [0.54, 0.34], [0, 0.48]], c, 0, 0.15, 0);
    torus(g, 0.28, 0.07, c, 0.68, 0.62, 0, 0, 0, Math.PI * 0.5);
    lathe(g, [[0, 0], [0.36, 0], [0.36, 0.04], [0, 0.04]], mat(0x5a3420), 0, 0.97, 0);
    box(g, 0.06, 1.15, 0.06, mat(0xd9b77c), 1.05, 0.9, -0.2, 0, 0, -0.35);
  },
  tin(g, color) {
    const c = mat(color, { roughness: 0.32, metalness: 0.15 });
    const l = mat(lighten(color, 0.35));
    cyl(g, 0.92, 0.92, 1.15, c, 0, 0.58, 0);
    cyl(g, 0.98, 0.98, 0.16, l, 0, 1.23, 0);
    cyl(g, 0.9, 0.9, 0.05, mat(0xf6efe3), 0, 0.58, 0);
    box(g, 0.95, 0.5, 0.04, mat(0xf5ecde), 0, 0.58, 0.93);
    torus(g, 0.32, 0.05, c, 0, 1.4, 0, Math.PI / 2, 0, 0);
  },
  coldbrew(g, color) {
    const glass = mat(0xd9e3e0, { roughness: 0.1, transparent: true, opacity: 0.45 });
    const coffee = mat(color, { roughness: 0.3 });
    const cap = mat(DARK);
    lathe(g, [[0, 0], [0.62, 0], [0.72, 0.22], [0.72, 1.65], [0.5, 1.95], [0.38, 2.0], [0.38, 2.12], [0, 2.12]], glass);
    cyl(g, 0.62, 0.64, 0.92, coffee, 0, 0.56, 0);
    cyl(g, 0.42, 0.42, 0.24, cap, 0, 2.2, 0);
    box(g, 0.56, 0.5, 0.03, mat(0xf6efe2), 0, 1.2, 0.73);
    box(g, 0.06, 1.7, 0.06, mat(0x2f6f82), 1.0, 1.15, 0.2, 0, 0, -0.28);
  },

  // Hotel
  bed(g, color) {
    const wood = mat(0x6b4b37);
    const sheet = mat(0xf4efe6);
    const duvet = mat(color);
    box(g, 2.15, 0.22, 1.55, wood, 0, 0.28, 0);
    box(g, 2.1, 0.28, 1.5, sheet, 0, 0.52, 0);
    box(g, 1.5, 0.2, 1.48, duvet, 0.28, 0.74, 0);
    box(g, 2.2, 1.05, 0.14, wood, 0, 1.05, -0.72);
    box(g, 0.66, 0.2, 0.48, mat(0xfaf6ef), -0.48, 0.82, -0.42, 0.15, 0, 0);
    box(g, 0.66, 0.2, 0.48, mat(0xfaf6ef), 0.48, 0.82, -0.42, 0.15, 0, 0);
    box(g, 0.95, 0.12, 0.62, mat(shade(color, 0.72)), 0, 0.85, 0.32);
  },
  key(g, color) {
    const brass = mat(0xd7a84f, { metalness: 0.6, roughness: 0.3 });
    box(g, 1.65, 1.05, 0.1, mat(color), 0, 0.55, 0);
    box(g, 1.4, 0.82, 0.14, mat(0xf6efe2), 0, 0.55, 0.05);
    cyl(g, 0.2, 0.2, 0.06, brass, 0, 1.3, 0, Math.PI / 2, 0, 0);
    box(g, 0.09, 0.62, 0.06, brass, 1.05, 0.28, 0.1, 0, 0, -0.18);
    box(g, 0.16, 0.09, 0.06, brass, 1.17, 0.0, 0.1);
    box(g, 0.16, 0.09, 0.06, brass, 1.05, 0.14, 0.1);
  },
  lamp(g, color) {
    const base = mat(color, { roughness: 0.4 });
    const shadeMat = mat(lighten(color, 0.55), { roughness: 0.8 });
    lathe(g, [[0, 0], [0.45, 0], [0.45, 0.12], [0.16, 0.28], [0.13, 1.55], [0.08, 1.55], [0], 0], base);
    cyl(g, 0.65, 0.95, 0.85, shadeMat, 0, 1.85, 0, 0, 0, 0, 40);
    torus(g, 0.66, 0.05, base, 0, 2.28, 0, 0, 0, 0);
    torus(g, 0.96, 0.05, base, 0, 1.43, 0, 0, 0, 0);
  },
  arch(g, color) {
    const wall = mat(color);
    const stone = mat(lighten(color, 0.38));
    box(g, 0.65, 2.1, 0.7, wall, -0.92, 1.05, 0);
    box(g, 0.65, 2.1, 0.7, wall, 0.92, 1.05, 0);
    torus(g, 0.92, 0.28, wall, 0, 2.05, 0, 0, 0, 0, Math.PI);
    box(g, 2.8, 0.18, 1.0, stone, 0, 0.09, 0);
    box(g, 0.65, 0.24, 0.86, stone, -0.92, 2.1, 0);
    box(g, 0.65, 0.24, 0.86, stone, 0.92, 2.1, 0);
    sphere(g, 0.2, mat(0xd8b26a), 0, 3.0, 0);
  },
  building(g, color) {
    const wall = mat(color);
    const roof = mat(0x4f4640);
    box(g, 2.4, 1.6, 1.2, wall, 0, 0.8, 0);
    add(g, new THREE.ConeGeometry(1.65, 0.9, 4), roof, 0, 2.05, 0, 0, Math.PI / 4, 0);
    box(g, 0.38, 0.62, 0.05, mat(0x2f3a3f), -0.65, 0.95, 0.62);
    box(g, 0.38, 0.62, 0.05, mat(0x2f3a3f), 0, 0.95, 0.62);
    box(g, 0.38, 0.62, 0.05, mat(0x2f3a3f), 0.65, 0.95, 0.62);
    box(g, 0.4, 0.85, 0.06, mat(0x5e3c2b), 0.55, 0.44, 0.62);
  },
  tray(g, color) {
    const wood = mat(color);
    const cup = mat(0xf5f0e6);
    box(g, 2.3, 0.12, 1.35, wood, 0, 0.42, 0);
    box(g, 2.3, 0.16, 0.1, wood, 0, 0.54, 0.62);
    box(g, 2.3, 0.16, 0.1, wood, 0, 0.54, -0.62);
    box(g, 0.1, 0.16, 1.25, wood, 1.1, 0.54, 0);
    box(g, 0.1, 0.16, 1.25, wood, -1.1, 0.54, 0);
    lathe(g, [[0, 0], [0.34, 0.03], [0.36, 0.5], [0.28, 0.52], [0.26, 0.06], [0, 0.06]], cup, -0.5, 0.48, 0);
    cyl(g, 0.42, 0.36, 0.14, mat(0xe3d2b4), 0.35, 0.57, 0.1);
    sphere(g, 0.18, mat(0xc97a45), 0, 0.76, 0.1, 1.4, 0.8, 1);
    sphere(g, 0.16, mat(0xdca94f), 0.32, 0.75, -0.05, 1.4, 0.8, 1);
  },
  chair(g, color) {
    const c = mat(color);
    const metal = mat(0x2f2f2c, { metalness: 0.4 });
    box(g, 0.92, 0.12, 0.9, c, 0, 0.58, 0);
    box(g, 0.92, 0.75, 0.1, c, 0, 1.0, -0.4, -0.08, 0, 0);
    [[-0.38, -0.33], [0.38, -0.33], [-0.38, 0.33], [0.38, 0.33]].forEach(([x, z]) => {
      cyl(g, 0.045, 0.035, 0.55, metal, x, 0.28, z);
    });
    cyl(g, 0.3, 0.3, 0.06, mat(0xf0eadf), 0.05, 0.67, 0.05, 0, 0, 0, 32);
    box(g, 0.55, 0.5, 0.08, mat(c), 0, 0.92, -0.31, -0.08, 0, 0);
  },
  pool(g, color) {
    const tile = mat(lighten(color, 0.55));
    const water = mat(0x74b7c4, { roughness: 0.15 });
    box(g, 2.4, 0.18, 1.7, tile, 0, 0.09, 0);
    box(g, 2.0, 0.16, 1.3, water, 0, 0.15, 0);
    box(g, 0.22, 0.12, 1.1, mat(0xf4efe6), 0.82, 0.26, 0);
    sphere(g, 0.22, mat(0x5b8e58), -0.8, 0.5, -0.55);
    cyl(g, 0.08, 0.1, 0.55, mat(0x6b4b37), -0.8, 0.26, -0.55);
  },

  // Ceramics
  bowl(g, color) {
    const c = mat(color, { roughness: 0.32 });
    lathe(g, [[0, 0], [0.42, 0], [0.45, 0.1], [0.78, 0.38], [1.22, 1.05], [1.26, 1.12], [1.16, 1.14], [0.74, 0.52], [0.38, 0.22], [0, 0.2]], c);
    torus(g, 0.95, 0.04, mat(lighten(color, 0.28)), 0, 0.86, 0, 0, 0, 0);
  },
  plate(g, color) {
    const c = mat(color, { roughness: 0.3 });
    lathe(g, [[0, 0], [0.7, 0], [0.74, 0.05], [1.5, 0.14], [1.62, 0.24], [1.56, 0.3], [1.15, 0.18], [0, 0.16]], c);
    torus(g, 0.86, 0.03, mat(lighten(color, 0.3)), 0, 0.05, 0, Math.PI / 2, 0, 0);
  },
  ceramicDripper(g, color) {
    const c = mat(color, { roughness: 0.45 });
    lathe(g, [[0.2, 0], [0.52, 0.07], [1.05, 1.12], [1.12, 1.18], [0.98, 1.2], [0.46, 0.2], [0.2, 0.14]], c);
    box(g, 0.12, 0.9, 0.72, c, 1.05, 0.62, 0);
    lathe(g, [[0.16, 0], [0.92, 0.95], [0.24, 0.25]], mat(0xf7f0e4), 0, 0.2, 0);
  },
  vase(g, color) {
    const c = mat(color, { roughness: 0.25 });
    lathe(g, [[0, 0], [0.42, 0], [0.46, 0.1], [0.72, 0.62], [0.78, 1.08], [0.48, 1.55], [0.3, 1.72], [0.34, 1.92], [0.3, 1.95], [0.18, 1.72], [0.32, 1.35], [0.58, 0.96], [0.52, 0.48], [0, 0.35]], c);
    sphere(g, 0.46, c, 0, 0.82, 0, 1, 1.2, 1);
  },
  servingbowl(g, color) {
    const c = mat(color, { roughness: 0.35 });
    lathe(g, [[0, 0], [0.66, 0], [0.72, 0.1], [1.12, 0.4], [1.42, 0.86], [1.46, 0.94], [1.34, 0.96], [0.98, 0.58], [0.55, 0.28], [0, 0.26]], c);
    torus(g, 1.04, 0.05, mat(lighten(color, 0.25)), 0, 0.7, 0, 0, 0, 0);
  },
  pitcher(g, color) {
    const c = mat(color, { roughness: 0.3 });
    lathe(g, [[0, 0], [0.52, 0], [0.58, 0.12], [0.72, 0.85], [0.66, 1.5], [0.48, 1.86], [0.52, 2.0], [0.44, 2.02], [0.38, 1.78], [0.55, 1.4], [0.58, 0.85], [0, 0.5]], c);
    torus(g, 0.52, 0.1, c, 0.98, 1.2, 0, 0, 0, 0, Math.PI * 1.15);
    box(g, 0.5, 0.16, 0.36, c, -0.58, 1.88, 0, 0, 0, 0.35);
  },
  planter(g, color) {
    const c = mat(color, { roughness: 0.4 });
    const leaf = mat(0x4d7a52);
    lathe(g, [[0, 0], [0.52, 0], [0.55, 0.08], [0.85, 0.95], [0.92, 1.12], [0.84, 1.15], [0.76, 1.02], [0.46, 0.24], [0, 0.24]], c);
    lathe(g, [[0, 0], [0.62, 0], [0.66, 0.06], [0.64, 0.14], [0, 0.14]], mat(lighten(color, 0.35)));
    box(g, 1.15, 0.14, 1.15, mat(0x5b4232), 0, 1.18, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const stem = cyl(g, 0.035, 0.045, 0.72, leaf, Math.cos(a) * 0.22, 1.55, Math.sin(a) * 0.22, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
      const leafMesh = sphere(g, 0.24, leaf, Math.cos(a) * 0.42, 2.0, Math.sin(a) * 0.42, 0.6, 1.4, 0.28);
      leafMesh.rotation.y = -a;
      void stem;
    }
  },

  // Books
  bookStack(g, colors) {
    const base = mat(colors);
    const page = mat(0xf4ecd9);
    [[1.75, 0.34, 1.22, 0, 0.17, 0, 0.05], [1.55, 0.28, 1.05, 0.05, 0.48, 0.04, -0.14], [1.42, 0.3, 0.98, -0.03, 0.77, -0.03, 0.22]].forEach(([w, h, d, x, y, z, ry], i) => {
      const m = i === 1 ? mat(shade(colors, 0.65)) : i === 2 ? mat(lighten(colors, 0.25)) : base;
      box(g, w, h, d, m, x, y, z, 0, ry, 0);
      box(g, w - 0.12, h - 0.08, d - 0.08, page, x + 0.05, y, z + 0.02, 0, ry, 0);
      box(g, 0.05, h + 0.02, d, m, x - w / 2 + 0.05, y, z, 0, ry, 0);
    });
    sphere(g, 0.14, mat(0xc5a45e), 0.58, 1.03, 0.2);
  },
  openbook(g, color) {
    const cover = mat(color);
    const page = mat(0xf7f0e2);
    box(g, 1.7, 0.1, 1.3, cover, 0, 0.12, 0, 0, 0, 0);
    box(g, 0.78, 0.08, 1.16, page, -0.4, 0.25, 0, 0, 0, 0.14);
    box(g, 0.78, 0.08, 1.16, page, 0.4, 0.25, 0, 0, 0, -0.14);
    box(g, 0.05, 0.02, 1.1, mat(0xc9b79a), 0, 0.31, 0);
    for (let i = 0; i < 4; i++) {
      box(g, 0.5, 0.015, 0.035, mat(0x9a8b78), -0.38, 0.32 + i * 0.002, -0.35 + i * 0.18, 0, 0, 0.14);
      box(g, 0.5, 0.015, 0.035, mat(0x9a8b78), 0.38, 0.32, -0.35 + i * 0.18, 0, 0, -0.14);
    }
  },
  standing(g, color) {
    const cover = mat(color);
    const pages = mat(0xf5eedf);
    box(g, 0.95, 1.55, 0.26, cover, 0, 0.82, 0, 0, 0.28, 0);
    box(g, 0.82, 1.4, 0.2, pages, 0.03, 0.82, 0.03, 0, 0.28, 0);
    box(g, 0.95, 0.08, 0.28, mat(lighten(color, 0.3)), -0.04, 1.38, 0.04, 0, 0.28, 0);
    box(g, 0.58, 0.42, 0.03, mat(0xf2e8d6), 0.02, 0.86, 0.18, 0, 0.28, 0);
  },
  bookmark(g, color) {
    const cover = mat(color);
    const page = mat(0xf6efdf);
    box(g, 1.25, 1.75, 0.34, cover, -0.12, 0.9, 0, 0, -0.18, 0);
    box(g, 1.1, 1.6, 0.26, page, -0.08, 0.9, 0.05, 0, -0.18, 0);
    box(g, 0.22, 0.62, 0.04, mat(0xc45c3f), 0.25, 1.68, 0.16, 0, -0.18, 0.08);
    torus(g, 0.18, 0.05, mat(0x2c2520), 0.2, 2.06, 0.15, 0.2, 0, 0.08);
  },
  shelf(g, color) {
    const wood = mat(0x7a5a3c);
    const m1 = mat(color);
    const m2 = mat(lighten(color, 0.3));
    const m3 = mat(shade(color, 0.6));
    box(g, 2.4, 0.16, 0.55, wood, 0, 0.08, 0);
    box(g, 2.4, 0.16, 0.55, wood, 0, 1.85, 0);
    [[0.15, 0.62], [0.42, 0.55], [0.68, 0.68], [0.98, 0.52], [1.26, 0.66], [1.56, 0.58], [1.86, 0.64], [2.12, 1.35]].forEach(([x, h], i) => {
      box(g, 0.2 + (i % 2) * 0.04, h, 0.4, [m1, m2, m3][i % 3], x - 1.12, 0.16 + h / 2, 0.02);
    });
    box(g, 0.26, 0.94, 0.42, m3, -0.25, 0.63, 0.02);
    box(g, 0.22, 0.84, 0.4, m2, -0.98, 0.58, 0.0);
  },
  bookmug(g, color) {
    builders.bookStack(g, color);
    const mug = mat(0xf0e7d7, { roughness: 0.3 });
    lathe(g, [[0, 0], [0.34, 0], [0.36, 0.62], [0.3, 0.64], [0.28, 0.08], [0, 0.08]], mug, 1.18, 0.0, 0.62);
    torus(g, 0.22, 0.06, mug, 1.56, 0.36, 0.62, 0, 0, Math.PI * 0.5);
    sphere(g, 0.29, mat(0x4b2c1d), 1.18, 0.64, 0.62, 1, 0.05, 1);
  },
  table(g, color) {
    const wood = mat(0x6f5038);
    const c1 = mat(color);
    const c2 = mat(lighten(color, 0.3));
    box(g, 2.1, 0.12, 1.25, wood, 0, 0.72, 0);
    [[-0.85, -0.45], [0.85, -0.45], [-0.85, 0.45], [0.85, 0.45]].forEach(([x, z]) => box(g, 0.1, 0.7, 0.1, wood, x, 0.36, z));
    box(g, 0.95, 0.16, 0.72, c1, -0.35, 0.86, 0, 0, 0.2, 0);
    box(g, 0.85, 0.12, 0.62, c2, -0.28, 1.0, 0, 0, 0.1, 0);
    lathe(g, [[0, 0], [0.3, 0], [0.32, 0.42], [0.26, 0.44], [0.24, 0.05], [0, 0.05]], mat(0xf3ecdf), 0.72, 0.78, 0.16);
  },
  bookCrate(g, color) {
    const wood = mat(0x9a7955);
    const book = mat(color);
    box(g, 1.9, 0.16, 1.2, wood, 0, 0.08, 0);
    for (let i = 0; i < 4; i++) {
      const x = -0.72 + i * 0.48;
      box(g, 0.34, 1.35 + (i % 2) * 0.16, 0.78, [book, mat(lighten(color, 0.25)), mat(shade(color, 0.6))][i % 3], x, 0.85, 0.08, 0, 0, i === 2 ? -0.08 : 0);
    }
    box(g, 1.98, 0.1, 0.12, wood, 0, 0.3, 0.6);
    box(g, 0.12, 1.2, 0.12, wood, -0.98, 0.6, 0.58);
    box(g, 0.12, 1.2, 0.12, wood, 0.98, 0.6, 0.58);
  },

  // Garden
  pot(g, color) {
    const terracotta = mat(color, { roughness: 0.7 });
    const leaf = mat(0x5b8a5a);
    lathe(g, [[0, 0], [0.55, 0], [0.62, 0.12], [0.86, 1.0], [0.94, 1.08], [0.86, 1.12], [0.78, 1.0], [0.5, 0.25], [0, 0.25]], terracotta);
    cyl(g, 0.84, 0.84, 0.12, mat(0x5e4331), 0, 1.08, 0, 0, 0, 0, 32);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      cyl(g, 0.04, 0.06, 0.95, leaf, Math.cos(a) * 0.18, 1.6, Math.sin(a) * 0.18, Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
      const l = sphere(g, 0.3, leaf, Math.cos(a) * 0.42, 2.05, Math.sin(a) * 0.42, 1.45, 0.3, 1.45);
      l.rotation.y = a;
    }
  },
  fern(g, color) {
    const potMat = mat(0x7c5b48);
    const leaf = mat(0x3f7a52);
    const leaf2 = mat(0x6aa063);
    lathe(g, [[0, 0], [0.46, 0], [0.5, 0.12], [0.66, 0.7], [0.72, 0.76], [0.64, 0.78], [0.58, 0.68], [0.44, 0.2], [0, 0.2]], potMat);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const stem = new THREE.Group();
      const m = i % 2 ? leaf : leaf2;
      const sprig = sphere(g, 0.22, m, Math.cos(a) * 0.42, 1.55, Math.sin(a) * 0.42, 2.0, 0.2, 0.55);
      sprig.rotation.y = -a;
      sprig.rotation.z = 0.5;
      cyl(g, 0.03, 0.045, 0.85, leaf, Math.cos(a) * 0.22, 1.18, Math.sin(a) * 0.22, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
      void stem;
    }
    void color;
  },
  flower(g, color) {
    const stem = mat(0x55794f);
    const petal = mat(color);
    const center = mat(0xe4b85c);
    const potMat = mat(0xd5c7b5);
    lathe(g, [[0, 0], [0.44, 0], [0.48, 0.1], [0.6, 0.72], [0.64, 0.78], [0.56, 0.8], [0.5, 0.7], [0.4, 0.2], [0, 0.2]], potMat);
    cyl(g, 0.035, 0.045, 1.15, stem, 0, 1.4, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const p = sphere(g, 0.25, petal, Math.cos(a) * 0.32, 2.0, Math.sin(a) * 0.32, 1.25, 0.28, 0.65);
      p.rotation.y = -a;
      p.rotation.z = 0.25;
    }
    sphere(g, 0.18, center, 0, 2.0, 0, 1, 0.55, 1);
    sphere(g, 0.22, stem, -0.3, 1.45, 0.1, 1.5, 0.2, 0.7).rotation.z = 0.5;
  },
  bonsai(g, color) {
    const trunk = mat(0x5c4030);
    const leaf = mat(color);
    const potMat = mat(0x3f4742);
    box(g, 1.75, 0.32, 1.1, potMat, 0, 0.16, 0);
    box(g, 1.55, 0.08, 0.9, mat(0x6d5c4d), 0, 0.35, 0);
    const t1 = cyl(g, 0.13, 0.2, 1.1, trunk, -0.05, 0.9, 0);
    t1.rotation.z = 0.12;
    cyl(g, 0.07, 0.11, 0.75, trunk, 0.28, 1.42, 0.05, 0, 0, -0.55);
    cyl(g, 0.06, 0.09, 0.6, trunk, -0.32, 1.32, -0.05, 0, 0, 0.5);
    sphere(g, 0.42, leaf, 0.42, 1.82, 0.02, 1.5, 0.65, 1.2);
    sphere(g, 0.34, mat(lighten(color, 0.2)), -0.44, 1.68, 0.02, 1.4, 0.62, 1.1);
    sphere(g, 0.3, leaf, 0.02, 1.35, 0.3, 1.2, 0.5, 0.9);
    void t1;
  },
  wateringcan(g, color) {
    const c = mat(color, { roughness: 0.4, metalness: 0.15 });
    lathe(g, [[0, 0], [0.62, 0], [0.68, 0.12], [0.68, 1.05], [0.62, 1.15], [0.56, 1.05], [0.56, 0.2], [0, 0.2]], c);
    const spout = cyl(g, 0.08, 0.16, 1.35, c, 1.02, 1.05, 0);
    spout.rotation.z = -0.9;
    cyl(g, 0.26, 0.14, 0.08, c, 1.65, 1.56, 0, 0, 0, -0.9, 28);
    torus(g, 0.55, 0.09, c, -0.62, 1.05, 0, 0, 0, Math.PI);
    torus(g, 0.4, 0.06, c, 0, 1.65, 0, 0, 0, 0, Math.PI);
  },
  seed(g, color) {
    const paper = mat(color);
    const d = mat(shade(color, 0.6));
    box(g, 1.15, 1.65, 0.14, paper, 0, 0.9, 0);
    box(g, 0.94, 1.36, 0.16, mat(0xf7f1e5), 0, 0.9, 0.03);
    box(g, 1.15, 0.14, 0.16, d, 0, 1.72, 0);
    sphere(g, 0.24, mat(0x5d8b5d), 0, 1.0, 0.14, 1.4, 0.7, 0.18);
    box(g, 0.55, 0.06, 0.03, d, 0, 0.62, 0.12);
    [[-0.35, 0.35], [0.28, 0.32], [-0.16, 0.24]].forEach(([x, y]) => sphere(g, 0.08, mat(0x6b4c36), x, y, 0.13, 1.4, 0.8, 0.6));
  },
  glasshouse(g, color) {
    const frame = mat(color);
    const glass = mat(0xd8ebe6, { transparent: true, opacity: 0.38, roughness: 0.1 });
    const base = mat(0xc7b9a7);
    box(g, 2.5, 0.2, 1.6, base, 0, 0.1, 0);
    box(g, 2.2, 1.45, 1.25, glass, 0, 0.95, 0);
    add(g, new THREE.ConeGeometry(1.55, 0.85, 4), glass, 0, 2.15, 0, 0, Math.PI / 4, 0);
    [[-1.1, -0.62], [1.1, -0.62], [-1.1, 0.62], [1.1, 0.62]].forEach(([x, z]) => box(g, 0.07, 1.65, 0.07, frame, x, 0.95, z));
    box(g, 2.24, 0.08, 0.08, frame, 0, 1.68, 0.62);
    box(g, 2.24, 0.08, 0.08, frame, 0, 1.68, -0.62);
    box(g, 0.08, 0.08, 1.3, frame, -1.1, 1.68, 0);
    box(g, 0.08, 0.08, 1.3, frame, 1.1, 1.68, 0);
    sphere(g, 0.25, mat(0x6a9a5f), -0.45, 0.75, 0.1, 1, 1.2, 1);
    sphere(g, 0.2, mat(0x4f8559), 0.38, 0.72, -0.1, 1, 1.3, 1);
  },
  branch(g, color) {
    const potMat = mat(color);
    const leaf = mat(0x6b9161);
    lathe(g, [[0, 0], [0.38, 0], [0.42, 0.1], [0.56, 0.8], [0.6, 0.88], [0.52, 0.9], [0.46, 0.78], [0.34, 0.18], [0, 0.18]], potMat);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.1;
      const stem = cyl(g, 0.03, 0.05, 1.0 + i * 0.12, mat(0x5e4a36), Math.cos(a) * 0.12, 1.35 + i * 0.06, Math.sin(a) * 0.12, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3);
      sphere(g, 0.18, i % 2 ? leaf : mat(0x8eb07b), Math.cos(a) * 0.32 - 0.15 * solidSign(i, 0), 2.0 + i * 0.07, Math.sin(a) * 0.32, 1.2, 0.35, 1.2).rotation.y = a;
      void stem;
    }
  },

  // Vinyl
  record(g, color) {
    const vinyl = mat(0x141414, { roughness: 0.22, metalness: 0.1 });
    const label = mat(color);
    cyl(g, 1.45, 1.45, 0.05, vinyl, 0, 0.18, 0, 0, 0, 0, 64);
    cyl(g, 0.42, 0.42, 0.06, label, 0, 0.19, 0, 0, 0, 0, 48);
    cyl(g, 0.07, 0.07, 0.08, mat(0xe0d7c8), 0, 0.2, 0, 0, 0, 0, 24);
    for (let r = 0.62; r < 1.36; r += 0.16) {
      torus(g, r, 0.012, mat(0x2b2b2b, { roughness: 0.18 }), 0, 0.21, 0, Math.PI / 2, 0, 0);
    }
  },
  sleeve(g, color) {
    const c = mat(color);
    const paper = mat(0xf4eddf);
    box(g, 2.1, 2.1, 0.12, c, 0, 1.12, -0.08, -0.12, 0.2, 0);
    cyl(g, 1.15, 1.15, 0.05, mat(0x181818), -0.08, 1.1, 0.45, Math.PI / 2 - 0.12, 0, 0, 64);
    cyl(g, 0.36, 0.36, 0.06, mat(lighten(color, 0.35)), -0.08, 1.1, 0.47, Math.PI / 2 - 0.12, 0, 0, 40);
    box(g, 1.2, 0.62, 0.03, paper, 0.1, 1.3, 0.0, -0.12, 0.2, 0);
    box(g, 0.7, 0.08, 0.035, mat(DARK), 0.1, 1.16, 0.02, -0.12, 0.2, 0);
  },
  turntable(g, color) {
    const wood = mat(color);
    const plinth = mat(0x262220);
    box(g, 2.4, 0.32, 1.7, wood, 0, 0.22, 0);
    box(g, 2.15, 0.08, 1.45, plinth, 0, 0.42, 0);
    cyl(g, 0.78, 0.78, 0.05, mat(0x131313), -0.3, 0.49, 0, 0, 0, 0, 64);
    cyl(g, 0.26, 0.26, 0.06, mat(lighten(color, 0.35)), -0.3, 0.5, 0, 0, 0, 0, 40);
    torus(g, 0.55, 0.012, mat(0x2a2a2a), -0.3, 0.52, 0, Math.PI / 2, 0, 0);
    cyl(g, 0.12, 0.14, 0.22, mat(0xd0c7b8, { metalness: 0.5 }), 0.82, 0.58, -0.52);
    const arm = box(g, 0.06, 0.06, 1.45, mat(0xd0c7b8, { metalness: 0.5 }), 0.68, 0.72, 0.05, 0, 0, 0);
    arm.rotation.y = 0.28;
    box(g, 0.18, 0.1, 0.28, mat(0x2a2522), 0.25, 0.65, 0.63);
    cyl(g, 0.06, 0.06, 0.06, mat(color), 1.0, 0.48, 0.55, 0, 0, 0, 20);
  },
  vinylCrate(g, color) {
    const wood = mat(0x8f6d4d);
    box(g, 2.2, 0.16, 1.4, wood, 0, 0.1, 0);
    for (let i = 0; i < 5; i++) {
      const x = -0.88 + i * 0.44;
      const c = i === 2 ? color : i % 2 ? lighten(color, 0.25) : shade(color, 0.65);
      box(g, 0.1, 1.2, 1.05, mat(0x1b1b1b), x, 0.75, 0);
      box(g, 0.13, 1.2, 1.08, mat(c), x - 0.02, 0.75, 0.01);
    }
    box(g, 2.25, 0.2, 0.12, wood, 0, 0.22, 0.72);
    box(g, 2.25, 0.2, 0.12, wood, 0, 1.32, 0.72);
    box(g, 0.16, 1.35, 0.16, wood, -1.08, 0.72, 0.68);
    box(g, 0.16, 1.35, 0.16, wood, 1.08, 0.72, 0.68);
  },
  speaker(g, color) {
    const cab = mat(color);
    const dark = mat(0x1d1a18);
    box(g, 1.55, 2.05, 1.15, cab, 0, 1.05, 0);
    cyl(g, 0.46, 0.46, 0.08, dark, 0, 0.75, 0.6, Math.PI / 2, 0, 0, 48);
    cyl(g, 0.18, 0.18, 0.1, mat(lighten(color, 0.3)), 0, 0.75, 0.64, Math.PI / 2, 0, 0, 36);
    cyl(g, 0.2, 0.2, 0.08, dark, 0, 1.55, 0.6, Math.PI / 2, 0, 0, 36);
    torus(g, 0.38, 0.05, mat(lighten(color, 0.25)), 0, 0.75, 0.62, 0, 0, 0);
  },
  headphones(g, color) {
    const band = mat(color);
    const cup = mat(shade(color, 0.55));
    const foam = mat(0x1f1c1a);
    torus(g, 0.82, 0.12, band, 0, 1.5, 0, 0, 0, 0, Math.PI);
    cyl(g, 0.34, 0.38, 0.22, cup, -0.82, 0.85, 0, 0, 0, Math.PI / 2, 40);
    cyl(g, 0.34, 0.38, 0.22, cup, 0.82, 0.85, 0, 0, 0, Math.PI / 2, 40);
    cyl(g, 0.28, 0.28, 0.08, foam, -0.7, 0.85, 0, 0, 0, Math.PI / 2, 40);
    cyl(g, 0.28, 0.28, 0.08, foam, 0.7, 0.85, 0, 0, 0, Math.PI / 2, 40);
    cube: {
      box(g, 0.12, 0.5, 0.12, mat(0xd6cdbf), -0.82, 1.15, 0);
      box(g, 0.12, 0.35, 0.12, mat(0xd6cdbf), 0.82, 1.25, 0);
    }
  },
  twelveinch(g, color) {
    const vinyl = mat(0x151515, { roughness: 0.25 });
    const sleeveMat = mat(color);
    box(g, 1.9, 1.9, 0.1, sleeveMat, -0.15, 1.0, 0.0, -0.1, -0.25, 0);
    cyl(g, 1.05, 1.05, 0.05, vinyl, 0.42, 1.02, 0.25, Math.PI / 2 - 0.1, 0, 0, 64);
    cyl(g, 0.38, 0.38, 0.06, mat(lighten(color, 0.3)), 0.42, 1.02, 0.27, Math.PI / 2 - 0.1, 0, 0, 40);
    box(g, 0.8, 0.08, 0.03, mat(DARK), -0.2, 1.26, -0.02, -0.1, -0.25, 0);
  },
  stack(g, color) {
    box(g, 1.95, 0.16, 1.4, mat(color), 0, 0.16, 0);
    cyl(g, 1.05, 1.05, 0.05, mat(0x151515), 0, 0.28, 0, 0, 0, 0, 64);
    box(g, 1.82, 0.16, 1.3, mat(shade(color, 0.7)), 0.06, 0.48, 0, 0, 0.22, 0);
    cyl(g, 0.92, 0.92, 0.05, mat(0x181818), 0.06, 0.59, 0, 0, 0, 0, 64);
    cyl(g, 0.36, 0.36, 0.06, mat(lighten(color, 0.28)), 0.06, 0.6, 0, 0, 0, 0, 40);
  },

  // Architecture
  house(g, color) {
    const wall = mat(color);
    const roof = mat(shade(color, 0.5));
    const glass = mat(0x52646a, { roughness: 0.15 });
    box(g, 2.4, 1.45, 1.5, wall, 0, 0.73, 0);
    const roofMesh = add(g, new THREE.CylinderGeometry(0.01, 1.65, 0.95, 4), roof, 0, 1.9, 0, 0, Math.PI / 4, 0);
    roofMesh.scale.set(1, 1, 0.85);
    box(g, 0.95, 0.65, 0.06, glass, -0.45, 0.85, 0.77);
    box(g, 0.42, 0.95, 0.06, mat(0x4b3a30), 0.65, 0.55, 0.77);
    box(g, 2.7, 0.16, 1.9, mat(lighten(color, 0.45)), 0, 0.08, 0);
  },
  pavilion(g, color) {
    const slab = mat(0xd6d0c5);
    const timber = mat(color);
    const roof = mat(shade(color, 0.55));
    box(g, 2.5, 0.16, 1.9, slab, 0, 0.08, 0);
    for (let x = -1.05; x <= 1.05; x += 0.7) {
      for (let z = -0.7; z <= 0.7; z += 1.4) {
        cyl(g, 0.08, 0.09, 1.45, timber, x, 0.86, z);
      }
    }
    box(g, 2.55, 0.16, 1.95, roof, 0, 1.66, 0);
    box(g, 2.25, 0.1, 1.65, timber, 0, 1.8, 0);
    box(g, 1.9, 0.1, 0.55, mat(0xc7b8a1), 0, 0.52, 0.1);
  },
  studio(g, color) {
    const brick = mat(color);
    const glass = mat(0x5c6d70, { roughness: 0.15 });
    const roof = mat(shade(color, 0.55));
    box(g, 2.5, 1.25, 1.6, brick, 0, 0.63, 0);
    box(g, 1.3, 0.95, 0.06, glass, -0.35, 0.78, 0.82);
    box(g, 0.55, 0.9, 0.06, mat(0x3f3934), 0.85, 0.55, 0.82);
    const roofMesh = box(g, 1.6, 0.16, 1.75, roof, -0.42, 1.42, 0, 0, 0, 0.35);
    box(g, 1.05, 1.5, 0.14, mat(0xb8b0a4), 1.05, 1.02, -0.35);
    box(g, 2.75, 0.14, 1.85, mat(lighten(color, 0.45)), 0, 0.07, 0);
    void roofMesh;
  },
  slope(g, color) {
    const stone = mat(color);
    const wood = mat(0x9f7d58);
    const glass = mat(0x5c6f73, { roughness: 0.12 });
    box(g, 2.4, 0.55, 1.4, stone, -0.25, 0.28, 0);
    box(g, 1.9, 0.85, 1.25, wood, 0.1, 0.98, -0.05);
    box(g, 1.35, 0.12, 1.4, mat(shade(color, 0.5)), 0.15, 1.5, -0.05, 0, 0, 0.08);
    box(g, 1.4, 0.55, 0.06, glass, 0.1, 1.08, 0.62);
    box(g, 1.05, 0.5, 1.15, wood, 0.78, 1.72, -0.1);
    box(g, 1.18, 0.1, 1.25, mat(shade(color, 0.5)), 0.78, 2.02, -0.1, 0, 0, -0.04);
    box(g, 2.9, 0.12, 1.7, mat(lighten(color, 0.45)), 0, 0.06, 0);
  },
  warehouse(g, color) {
    const brick = mat(color);
    const steel = mat(0x303a3b);
    const glass = mat(0x5e7275, { roughness: 0.12 });
    box(g, 2.5, 1.55, 1.55, brick, 0, 0.78, 0);
    box(g, 2.25, 0.12, 1.5, glass, 0, 1.61, 0);
    box(g, 2.65, 0.18, 1.75, steel, 0, 1.72, 0);
    box(g, 1.1, 1.05, 0.07, mat(0x4a3d34), -0.5, 0.56, 0.8);
    box(g, 0.72, 0.72, 0.07, glass, 0.65, 0.82, 0.8);
    box(g, 2.75, 0.14, 1.85, mat(lighten(color, 0.42)), 0, 0.07, 0);
    box(g, 0.1, 1.45, 0.1, steel, 0.95, 0.8, -0.65);
  },
  canopy(g, color) {
    const steel = mat(0x3d4546);
    const roof = mat(color);
    const ground = mat(0xd4cec2);
    box(g, 2.6, 0.14, 1.8, ground, 0, 0.07, 0);
    box(g, 2.5, 0.13, 1.65, roof, 0, 1.75, 0, 0.08, 0, 0);
    for (let x = -1.05; x <= 1.05; x += 0.52) {
      box(g, 0.07, 1.65, 0.07, steel, x, 0.9, 0.68);
      box(g, 0.07, 1.65, 0.07, steel, x, 0.9, -0.68);
    }
    for (let i = 0; i < 3; i++) {
      box(g, 0.6, 0.32, 0.42, [mat(0xb77b48), mat(0x79845f), mat(0x8e6d57)][i], -0.75 + i * 0.75, 0.42, 0.15);
    }
  },
  cabin(g, color) {
    const wood = mat(color);
    const roof = mat(shade(color, 0.45));
    const glass = mat(0x596c70, { roughness: 0.12 });
    box(g, 1.65, 1.35, 1.75, wood, 0, 0.68, 0);
    const roofMesh = add(g, new THREE.CylinderGeometry(0.01, 1.35, 0.78, 4), roof, 0, 1.72, 0, 0, Math.PI / 4, 0);
    roofMesh.scale.set(1, 1, 0.95);
    box(g, 0.08, 0.92, 0.95, glass, 0.84, 0.88, 0);
    box(g, 0.72, 0.68, 0.06, glass, -0.08, 0.82, 0.9);
    box(g, 0.38, 1.02, 0.06, mat(0x4a372c), -0.52, 0.55, 0.9);
    box(g, 2.1, 0.16, 2.1, mat(lighten(color, 0.4)), 0, 0.08, 0);
  },
  gallery(g, color) {
    const concrete = mat(color);
    const steel = mat(0x343c3d);
    const glass = mat(0x6d8386, { roughness: 0.12 });
    box(g, 2.6, 0.16, 1.8, mat(lighten(color, 0.45)), 0, 0.08, 0);
    box(g, 2.15, 1.2, 1.4, concrete, 0, 0.75, 0);
    box(g, 1.55, 0.75, 0.06, glass, -0.18, 0.82, 0.72);
    box(g, 0.62, 1.18, 1.45, mat(shade(color, 0.55)), 0.95, 0.85, 0);
    box(g, 2.45, 0.13, 1.65, steel, -0.05, 1.5, 0, 0, 0, 0.05);
    box(g, 0.62, 0.78, 0.08, glass, -0.48, 1.75, 0.0, 0, 0, 0.1);
    box(g, 0.35, 1.2, 0.08, steel, -0.9, 0.78, 0.73);
  },

  // Skincare
  dropper(g, color) {
    const glass = mat(lighten(color, 0.35), { roughness: 0.12, transparent: true, opacity: 0.72 });
    const liquid = mat(color, { roughness: 0.3 });
    const cap = mat(0x232120);
    lathe(g, [[0, 0], [0.48, 0], [0.52, 0.12], [0.52, 1.45], [0.3, 1.72], [0.26, 1.78], [0.26, 2.15], [0, 2.15]], glass);
    cyl(g, 0.42, 0.44, 0.9, liquid, 0, 0.56, 0);
    cyl(g, 0.28, 0.28, 0.34, cap, 0, 2.28, 0);
    cyl(g, 0.16, 0.2, 0.22, mat(0xd6cfc3), 0, 2.56, 0);
    cyl(g, 0.1, 0.13, 0.22, mat(0xe6dfd3), 0, 2.12, 0);
    box(g, 0.56, 0.56, 0.03, mat(0xf7f2e8), 0, 0.94, 0.53);
    box(g, 0.34, 0.05, 0.035, mat(0x6c665d), 0, 1.02, 0.55);
    box(g, 0.24, 0.04, 0.035, mat(0x9b9489), 0, 0.9, 0.55);
  },
  jar(g, color) {
    const body = mat(lighten(color, 0.45), { roughness: 0.3 });
    const lid = mat(color);
    lathe(g, [[0, 0], [0.76, 0], [0.84, 0.1], [0.86, 0.72], [0.8, 0.82], [0.72, 0.82], [0.72, 0.2], [0, 0.2]], body);
    cyl(g, 0.82, 0.82, 0.28, lid, 0, 0.96, 0);
    cyl(g, 0.66, 0.66, 0.08, mat(lighten(color, 0.25)), 0, 0.72, 0);
    cyl(g, 0.34, 0.34, 0.03, mat(0x302b27), 0, 1.11, 0, Math.PI / 2, 0, 0, 36);
    box(g, 0.68, 0.44, 0.03, mat(0xf7f2e8), 0, 0.53, 0.87);
  },
  bottle(g, color) {
    const body = mat(color, { roughness: 0.32 });
    const cap = mat(0xf1ece1);
    lathe(g, [[0, 0], [0.34, 0], [0.38, 0.1], [0.4, 1.45], [0.24, 1.72], [0.2, 1.8], [0.2, 2.15], [0, 2.15]], body);
    cyl(g, 0.21, 0.21, 0.26, cap, 0, 2.28, 0);
    box(g, 0.52, 0.66, 0.03, mat(0xf7f2e8), 0, 0.9, 0.41);
    box(g, 0.3, 0.05, 0.035, mat(0x6c665d), 0, 1.04, 0.43);
    box(g, 0.2, 0.04, 0.035, mat(0x9b9489), 0, 0.92, 0.43);
  },
  pump(g, color) {
    const body = mat(lighten(color, 0.15), { roughness: 0.35 });
    const pumpMat = mat(0xe7dfd1);
    lathe(g, [[0, 0], [0.46, 0], [0.5, 0.1], [0.5, 1.75], [0.34, 1.95], [0.22, 2.0], [0.22, 2.35], [0, 2.35]], body);
    cyl(g, 0.24, 0.26, 0.22, pumpMat, 0, 2.48, 0);
    box(g, 0.72, 0.12, 0.18, pumpMat, 0.22, 2.62, 0.12);
    box(g, 0.34, 0.12, 0.16, pumpMat, -0.1, 2.62, 0);
    box(g, 0.62, 0.68, 0.03, mat(0xf7f2e8), 0, 1.05, 0.51);
  },
  tube(g, color) {
    const body = mat(color, { roughness: 0.38 });
    const cap = mat(0x252220);
    lathe(g, [[0, 0], [0.5, 0], [0.55, 0.15], [0.55, 1.65], [0.34, 2.15], [0, 2.15]], body);
    cyl(g, 0.34, 0.34, 0.28, cap, 0, 0.08, 0);
    box(g, 0.56, 0.62, 0.03, mat(0xf7f2e8), 0, 1.1, 0.5);
    box(g, 0.34, 0.05, 0.035, mat(0x6c665d), 0, 1.2, 0.52);
  },
  oil(g, color) {
    const glass = mat(0xc89a5a, { roughness: 0.12, transparent: true, opacity: 0.55 });
    const oil = mat(color, { roughness: 0.2 });
    const cap = mat(0x2c2925);
    lathe(g, [[0, 0], [0.44, 0], [0.48, 0.12], [0.48, 1.6], [0.22, 1.95], [0.18, 2.05], [0.18, 2.25], [0, 2.25]], glass);
    cyl(g, 0.38, 0.4, 1.15, oil, 0, 0.7, 0);
    cyl(g, 0.24, 0.24, 0.3, cap, 0, 2.4, 0);
    box(g, 0.54, 0.58, 0.03, mat(0xf7f2e8), 0, 0.95, 0.48);
  },
  clay(g, color) {
    const c = mat(color, { roughness: 0.75 });
    lathe(g, [[0, 0], [0.8, 0], [0.86, 0.12], [0.88, 0.75], [0.72, 0.88], [0.72, 0.95], [0, 0.95]], c);
    cyl(g, 0.7, 0.7, 0.18, mat(lighten(color, 0.2)), 0, 1.0, 0);
    box(g, 0.74, 0.48, 0.03, mat(0xf7f2e8), 0, 0.55, 0.89);
    box(g, 0.44, 0.05, 0.035, mat(0x6c665d), 0, 0.68, 0.92);
    box(g, 0.3, 0.04, 0.035, mat(0x9b9489), 0, 0.55, 0.92);
  },
  balm(g, color) {
    const body = mat(color, { roughness: 0.3 });
    const cap = mat(0x262321);
    lathe(g, [[0, 0], [0.38, 0.1], [0.42, 0.2], [0.42, 1.25], [0.3, 1.42], [0.28, 1.42], [0.28, 1.72], [0, 1.72]], body);
    cyl(g, 0.32, 0.32, 0.42, cap, 0, 1.28, 0);
    box(g, 0.5, 0.56, 0.03, mat(0xf7f2e8), 0, 0.76, 0.43);
  },

  // Outfitter
  pack(g, color) {
    const fabric = mat(color);
    const strap = mat(0x272623);
    box(g, 1.35, 1.85, 0.82, fabric, 0, 1.0, 0);
    box(g, 1.08, 0.62, 0.28, mat(lighten(color, 0.18)), 0, 0.58, 0.52);
    box(g, 1.2, 0.2, 0.88, mat(shade(color, 0.62)), 0, 1.98, 0);
    box(g, 0.24, 1.4, 0.08, strap, -0.48, 1.02, -0.46, 0, 0, 0);
    box(g, 0.24, 1.4, 0.08, strap, 0.48, 1.02, -0.46, 0, 0, 0);
    box(g, 0.72, 0.09, 0.1, strap, 0, 1.34, 0.7);
    box(g, 0.2, 0.2, 0.08, mat(0xc9b07a, { metalness: 0.4 }), 0.33, 1.34, 0.73);
    torus(g, 0.34, 0.07, fabric, 0, 2.18, 0, Math.PI / 2, 0, 0);
    cyl(g, 0.09, 0.09, 0.96, mat(0x4c6f78), 0.92, 1.0, 0.05);
    cyl(g, 0.12, 0.12, 0.1, strap, 0.92, 1.52, 0.05);
  },
  shell(g, color) {
    const fabric = mat(color, { roughness: 0.62 });
    const dark = mat(shade(color, 0.55));
    const zipper = mat(0x1f1f1d);
    box(g, 1.6, 1.75, 0.42, fabric, 0, 1.0, 0);
    box(g, 1.15, 0.55, 0.38, fabric, 0, 2.02, 0);
    sphere(g, 0.58, fabric, 0, 2.35, 0, 1.1, 0.68, 0.82);
    box(g, 0.48, 1.6, 0.08, fabric, -0.86, 1.0, 0.02, 0, 0, -0.18);
    box(g, 0.48, 1.6, 0.08, fabric, 0.86, 1.0, 0.02, 0, 0, 0.18);
    box(g, 0.06, 1.5, 0.05, zipper, 0, 0.95, 0.24);
    box(g, 0.6, 0.07, 0.06, dark, 0.35, 0.47, 0.24);
  },
  boot(g, color) {
    const leather = mat(color, { roughness: 0.68 });
    const sole = mat(0x252321);
    const laces = mat(0xd8c9a7);
    box(g, 0.92, 0.38, 1.75, sole, 0, 0.19, 0.18);
    box(g, 0.86, 0.64, 1.05, leather, 0, 0.68, 0.28);
    box(g, 0.82, 0.92, 0.78, leather, 0, 1.05, -0.42);
    box(g, 0.84, 0.12, 0.8, mat(shade(color, 0.55)), 0, 1.55, -0.42);
    box(g, 0.56, 0.08, 0.8, laces, 0, 1.05, -0.02, 0.5, 0, 0);
    for (let i = 0; i < 3; i++) {
      box(g, 0.6, 0.06, 0.06, laces, 0, 0.95 + i * 0.18, 0.0 - i * 0.08);
    }
    box(g, 0.88, 0.12, 0.36, mat(0x2e2925), 0, 0.42, 0.98);
  },
  flask(g, color) {
    const steel = mat(color, { roughness: 0.28, metalness: 0.45 });
    const cap = mat(0x2a2826);
    lathe(g, [[0, 0], [0.46, 0], [0.5, 0.12], [0.5, 1.85], [0.38, 2.08], [0.34, 2.15], [0.34, 2.35], [0, 2.35]], steel);
    cyl(g, 0.37, 0.37, 0.28, cap, 0, 2.48, 0);
    torus(g, 0.3, 0.07, cap, 0, 2.66, 0, Math.PI / 2, 0, 0);
    box(g, 0.44, 0.66, 0.03, mat(0xf2eadb), 0, 1.05, 0.51);
    box(g, 0.28, 0.05, 0.035, mat(0x5e584e), 0, 1.16, 0.53);
  },
  torch(g, color) {
    const body = mat(color, { roughness: 0.35 });
    const dark = mat(0x242322);
    const glass = mat(0xffe3a0, { roughness: 0.15 });
    box(g, 1.25, 0.52, 0.62, body, 0, 0.38, 0);
    box(g, 1.28, 0.14, 0.66, dark, 0, 0.72, 0);
    cyl(g, 0.42, 0.42, 0.22, body, -0.35, 1.0, 0, Math.PI / 2, 0, 0, 40);
    cyl(g, 0.3, 0.3, 0.08, glass, -0.35, 1.0, 0.46, Math.PI / 2, 0, 0, 40);
    cyl(g, 0.3, 0.3, 0.08, glass, 0.28, 1.0, 0.0, Math.PI / 2, 0, 0, 40);
    torus(g, 0.44, 0.06, dark, 0, 0.55, 0, 0, Math.PI / 2, 0, Math.PI);
  },
  enamelMug(g, color) {
    const enamel = mat(color, { roughness: 0.25 });
    const rim = mat(0x2a2826);
    lathe(g, [[0, 0], [0.66, 0], [0.72, 0.12], [0.72, 1.15], [0.76, 1.22], [0.68, 1.25], [0.64, 1.12], [0, 1.05]], enamel);
    torus(g, 0.36, 0.06, rim, 0, 1.22, 0, Math.PI / 2, 0, 0);
    torus(g, 0.46, 0.11, enamel, 0.74, 0.72, 0, 0, 0, Math.PI * 0.5);
    lathe(g, [[0, 0], [0.59, 0], [0.59, 0.04], [0, 0.04]], mat(0x4a2e1e), 0, 1.06, 0);
  },
  liner(g, color) {
    const roll = mat(color, { roughness: 0.8 });
    const strap = mat(0x3b3a37);
    cyl(g, 0.56, 0.56, 1.85, roll, 0, 0.62, 0, 0, 0, Math.PI / 2, 40);
    cyl(g, 0.24, 0.24, 0.02, mat(shade(color, 0.65)), -0.93, 0.62, 0, 0, 0, Math.PI / 2, 32);
    cyl(g, 0.24, 0.24, 0.02, mat(shade(color, 0.65)), 0.93, 0.62, 0, 0, 0, Math.PI / 2, 32);
    torus(g, 0.62, 0.06, strap, 0, 0.62, -0.5, 0, Math.PI / 2, 0, Math.PI);
    torus(g, 0.62, 0.06, strap, 0, 0.62, 0.5, 0, Math.PI / 2, 0, Math.PI);
    box(g, 0.22, 0.08, 0.04, strap, 0, 1.24, 0.34);
  },
  stove(g, color) {
    const metal = mat(color, { roughness: 0.32, metalness: 0.35 });
    const dark = mat(0x252321);
    cyl(g, 0.58, 0.62, 0.22, metal, 0, 0.28, 0);
    cyl(g, 0.34, 0.34, 0.1, dark, 0, 0.48, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      box(g, 0.1, 0.9, 0.08, metal, Math.cos(a) * 0.42, 0.74, Math.sin(a) * 0.42, 0.22 * Math.sin(a), 0, -0.22 * Math.cos(a));
    }
    cyl(g, 0.44, 0.44, 0.05, metal, 0, 1.18, 0);
    cyl(g, 0.13, 0.13, 0.36, dark, 0.76, 0.48, 0.2, 0, 0, 0.5);
  },

  // Tea
  teapot(g, color) {
    const clay = mat(color, { roughness: 0.32 });
    lathe(g, [[0, 0], [0.42, 0], [0.5, 0.12], [0.82, 0.45], [0.88, 0.86], [0.72, 1.18], [0.42, 1.3], [0.3, 1.34], [0.32, 1.42], [0, 1.42]], clay);
    sphere(g, 0.68, clay, 0, 0.72, 0, 1, 0.95, 1);
    cyl(g, 0.12, 0.16, 0.62, clay, -0.86, 0.85, 0, 0, 0, -0.85);
    cyl(g, 0.2, 0.3, 0.18, clay, 0, 1.44, 0);
    sphere(g, 0.13, mat(lighten(color, 0.25)), 0, 1.6, 0);
    torus(g, 0.45, 0.1, clay, 0.92, 0.85, 0, 0, 0, Math.PI * 0.52);
  },
  teaCup(g, color) {
    const c = mat(color, { roughness: 0.3 });
    const saucer = mat(lighten(color, 0.42));
    lathe(g, [[0.1, 0], [0.7, 0.04], [1.1, 0.12], [1.08, 0.18], [0.5, 0.12], [0.1, 0.12]], saucer);
    lathe(g, [[0, 0], [0.32, 0.03], [0.58, 0.24], [0.66, 0.82], [0.6, 0.86], [0.52, 0.3], [0, 0.42]], c, 0, 0.15, 0);
    torus(g, 0.24, 0.06, c, 0.62, 0.62, 0, 0, 0, Math.PI * 0.5);
    lathe(g, [[0, 0], [0.5, 0], [0.5, 0.03], [0, 0.03]], mat(0xb17a3f), 0, 0.85, 0);
  },
  matchaBowl(g, color) {
    const c = mat(color, { roughness: 0.42 });
    const green = mat(0x6c8f4c, { roughness: 0.6 });
    lathe(g, [[0, 0], [0.46, 0], [0.5, 0.1], [0.86, 0.48], [1.1, 0.98], [1.08, 1.04], [0.99, 1.02], [0.68, 0.56], [0.34, 0.25], [0, 0.24]], c);
    cyl(g, 0.88, 0.8, 0.08, green, 0, 0.9, 0, 0, 0, 0, 48);
    sphere(g, 0.2, mat(0x7da65b), 0.15, 0.96, 0.12, 1.8, 0.25, 1.2);
  },
  gaiwan(g, color) {
    const c = mat(color, { roughness: 0.24 });
    const plate = mat(lighten(color, 0.42));
    lathe(g, [[0, 0], [0.62, 0], [0.78, 0.12], [0.78, 0.18], [0.56, 0.12], [0, 0.12]], plate);
    lathe(g, [[0, 0], [0.3, 0.02], [0.58, 0.28], [0.76, 0.88], [0.84, 0.92], [0.78, 0.96], [0.66, 0.42], [0, 0.5]], c, 0, 0.16, 0);
    lathe(g, [[0, 0], [0.76, 0], [0.82, 0.12], [0.58, 0.18], [0.22, 0.24], [0.16, 0.34], [0, 0.34]], c, 0, 1.05, 0);
    sphere(g, 0.12, mat(lighten(color, 0.25)), 0, 1.45, 0);
  },
  teaTin(g, color) {
    const c = mat(color, { roughness: 0.3, metalness: 0.12 });
    const label = mat(0xf6efe2);
    box(g, 1.45, 1.75, 1.05, c, 0, 0.9, 0);
    box(g, 1.5, 0.16, 1.1, mat(shade(color, 0.62)), 0, 1.84, 0);
    box(g, 1.18, 0.88, 0.04, label, 0, 0.95, 0.54);
    box(g, 0.74, 0.09, 0.05, mat(0x4a4138), 0, 1.12, 0.57);
    box(g, 0.52, 0.06, 0.05, mat(0x7c7366), 0, 0.95, 0.57);
    torus(g, 0.16, 0.04, c, 0, 2.08, 0, 0, 0, 0);
  },
  whisk(g, color) {
    const handle = mat(color);
    const bamboo = mat(0xd9c39a);
    const bowlMat = mat(0xede8dd);
    lathe(g, [[0, 0], [0.72, 0], [0.78, 0.12], [1.0, 0.52], [1.02, 0.58], [0.92, 0.58], [0.68, 0.26], [0, 0.24]], bowlMat);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const tine = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 8, 34, Math.PI * 1.2), bamboo);
      tine.position.set(Math.cos(a) * 0.1 - 0.1, 0.55, Math.sin(a) * 0.1);
      tine.rotation.set(0.35, a, 0.4);
      tine.castShadow = true;
      g.add(tine);
    }
    cyl(g, 0.12, 0.14, 0.92, handle, -0.18, 0.48, 0, 0, 0, 0.35);
    cyl(g, 0.16, 0.16, 0.18, mat(shade(color, 0.62)), -0.02, 0.05, 0);
  },
  teaCake(g, color) {
    const paper = mat(color);
    const tea = mat(0x5d4632);
    cyl(g, 1.15, 1.15, 0.28, paper, 0, 0.35, 0, 0, 0, 0, 64);
    cyl(g, 0.98, 0.98, 0.06, tea, 0, 0.51, 0, 0, 0, 0, 64);
    cyl(g, 0.34, 0.34, 0.08, mat(0xf4ecdd), 0, 0.54, 0, 0, 0, 0, 40);
    box(g, 0.72, 0.52, 0.04, mat(0xf7f0e2), 0, 1.05, 0.12, -0.3, 0.2, 0);
    torus(g, 0.34, 0.05, mat(0x9a5a38), 0, 1.12, 0.12, 0.2, 0, 0);
  },
  teaTray(g, color) {
    const tray = mat(color);
    const cup = mat(0xece3d2);
    box(g, 2.25, 0.12, 1.35, tray, 0, 0.38, 0);
    box(g, 2.25, 0.16, 0.1, tray, 0, 0.5, 0.62);
    box(g, 2.25, 0.16, 0.1, tray, 0, 0.5, -0.62);
    box(g, 0.1, 0.16, 1.25, tray, 1.1, 0.5, 0);
    box(g, 0.1, 0.16, 1.25, tray, -1.1, 0.5, 0);
    lathe(g, [[0, 0], [0.3, 0.02], [0.34, 0.44], [0.27, 0.46], [0.25, 0.06], [0, 0.06]], cup, -0.46, 0.46, 0.05);
    lathe(g, [[0, 0], [0.3, 0.02], [0.34, 0.44], [0.27, 0.46], [0.25, 0.06], [0, 0.06]], cup, 0.46, 0.46, 0.05);
    sphere(g, 0.31, mat(0xb17a3f), -0.46, 0.58, 0.05, 1, 0.05, 1);
    sphere(g, 0.31, mat(0x7b9c55), 0.46, 0.58, 0.05, 1, 0.05, 1);
  },
};

function solidSign(i, offset) {
  return (i + offset) % 2 === 0 ? 1 : -1;
}

function buildModel(item) {
  const kind = item.model.kind;
  const builder = builders[kind];
  if (!builder) throw new Error(`Unknown model kind: ${kind}`);
  const group = new THREE.Group();
  builder(group, item.model.color);
  return group;
}

async function renderItem(item, size = SIZE) {
  const scene = createScene();
  const group = buildModel(item);
  scene.add(group);
  fitToFrame(group);
  renderer.setSize(size, size, false);
  camera.aspect = 1;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  renderer.getContext().finish();
  const dataUrl = renderer.domElement.toDataURL('image/png');
  disposeScene(scene);
  return dataUrl;
}

window.renderItem = renderItem;
window.__itemRendererReady = true;
