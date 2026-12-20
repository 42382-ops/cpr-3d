import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b14);
scene.fog = new THREE.FogExp2(0x070b14, 0.04);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
const defaultCamPos = new THREE.Vector3(0.55, 0.85, 4.15);
const defaultTarget = new THREE.Vector3(0, 0.15, 0.12);
camera.position.copy(defaultCamPos);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.copy(defaultTarget);
controls.minDistance = 2.0;
controls.maxDistance = 8.0;

// --- Environment สตูดิโอแบบนุ่ม ให้ผิวและหัวใจมีมิติ ---
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.add(new THREE.Mesh(
  new THREE.SphereGeometry(12, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0x111827, side: THREE.BackSide })
));
const softKey = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ color: 0xfff7ed, side: THREE.DoubleSide }));
softKey.position.set(5, 6, 6);
softKey.lookAt(0, 0, 0);
envScene.add(softKey);
const coolRim = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }));
coolRim.position.set(-6, 3, -4);
coolRim.lookAt(0, 0, 0);
envScene.add(coolRim);
scene.environment = pmrem.fromScene(envScene, 0.04).texture;

// --- แสงหลัก + แสงขอบ + พื้นรับเงา ---
scene.add(new THREE.HemisphereLight(0xf8fafc, 0x0f172a, 0.8));

const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.5);
keyLight.position.set(3.8, 5.5, 5.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.15);
rimLight.position.set(-4.5, 2.5, -3.5);
scene.add(rimLight);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(7, 48),
  new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.92 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.55;
floor.receiveShadow = true;
scene.add(floor);

// --- วัสดุ ---
const skinMat = new THREE.MeshPhysicalMaterial({
  color: 0xe6b089,
  roughness: 0.54,
  metalness: 0.02,
  clearcoat: 0.14,
  clearcoatRoughness: 0.62,
});

const boneMat = new THREE.MeshStandardMaterial({
  color: 0xf1f5f9,
  roughness: 0.42,
  transparent: true,
  opacity: 0.48,
});

const shirtMat = new THREE.MeshPhysicalMaterial({
  color: 0xe2e8f0,
  roughness: 0.88,
  transparent: true,
  opacity: 0.18,
  depthWrite: false,
});

// --- 1. ลำตัวคนแบบโค้งออร์แกนิก (Lathe + หน้าอก + ไหล่ + คอ + หัว + ซี่โครง) ---
const bodyGroup = new THREE.Group();

const torsoPoints = [
  new THREE.Vector2(0.01, -1.25),
  new THREE.Vector2(0.62, -1.12),
  new THREE.Vector2(0.58, -0.58),
  new THREE.Vector2(0.75, -0.05),
  new THREE.Vector2(0.86, 0.48),
  new THREE.Vector2(0.72, 0.88),
  new THREE.Vector2(0.28, 1.02),
  new THREE.Vector2(0.01, 1.05),
];
const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPoints, 48), skinMat);
torso.scale.set(1.06, 1, 0.58);
torso.castShadow = true;
torso.receiveShadow = true;
bodyGroup.add(torso);

for (const side of [-1, 1]) {
  const pec = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 20), skinMat);
  pec.scale.set(1.12, 0.8, 0.6);
  pec.position.set(side * 0.34, 0.34, 0.34);
  pec.castShadow = true;
  bodyGroup.add(pec);

  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 20), skinMat);
  shoulder.scale.set(1.15, 0.95, 0.95);
  shoulder.position.set(side * 0.86, 0.72, 0.02);
  shoulder.castShadow = true;
  bodyGroup.add(shoulder);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.12, 18), skinMat);
  arm.position.set(side * 1.03, 0.15, 0.02);
  arm.rotation.z = side * 0.15;
  arm.castShadow = true;
  bodyGroup.add(arm);
}

const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.34, 20), skinMat);
neck.position.set(0, 1.06, -0.02);
neck.castShadow = true;
bodyGroup.add(neck);

const headGroup = new THREE.Group();
headGroup.position.set(0, 1.54, 0.04);

const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.36, 30, 28), skinMat);
cranium.scale.set(0.88, 1.14, 0.98);
cranium.castShadow = true;
headGroup.add(cranium);

const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.17, 0.34, 22), skinMat);
jaw.scale.set(0.95, 1, 0.88);
jaw.position.set(0, -0.22, 0.04);
headGroup.add(jaw);

const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 12), skinMat);
nose.rotation.x = Math.PI * 0.42;
nose.position.set(0, -0.02, 0.36);
headGroup.add(nose);

const hair = new THREE.Mesh(
  new THREE.SphereGeometry(0.375, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.58),
  new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.82 })
);
hair.scale.set(0.9, 1.12, 1.0);
hair.position.set(0, 0.03, -0.03);
hair.rotation.x = -0.18;
headGroup.add(hair);

bodyGroup.add(headGroup);

for (let i = 0; i < 4; i++) {
  const y = 0.44 - i * 0.16;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.54, y, -0.12),
    new THREE.Vector3(-0.46, y - 0.04, 0.33),
    new THREE.Vector3(0, y - 0.07, 0.44),
    new THREE.Vector3(0.46, y - 0.04, 0.33),
    new THREE.Vector3(0.54, y, -0.12),
  ]);
  bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.026, 10, false), boneMat));
}

const chestShirt = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.63, 1.48, 32, 1, true), shirtMat);
chestShirt.scale.set(1.07, 1, 0.6);
chestShirt.position.y = -0.22;
bodyGroup.add(chestShirt);

scene.add(bodyGroup);

// --- 2. หัวใจ 3D + เอออร์ตา + วงแหวนเป้า ---
const heartGroup = new THREE.Group();

const shape = new THREE.Shape();
shape.moveTo(0, 0.16);
shape.bezierCurveTo(0, 0.34, -0.28, 0.38, -0.28, 0.13);
shape.bezierCurveTo(-0.28, -0.08, 0, -0.22, 0, -0.38);
shape.bezierCurveTo(0, -0.22, 0.28, -0.08, 0.28, 0.13);
shape.bezierCurveTo(0.28, 0.38, 0, 0.34, 0, 0.16);

const heartGeo = new THREE.ExtrudeGeometry(shape, {
  depth: 0.18,
  bevelEnabled: true,
  bevelSegments: 5,
  steps: 2,
  bevelSize: 0.05,
  bevelThickness: 0.05,
});
heartGeo.center();

const heartMat = new THREE.MeshPhysicalMaterial({
  color: 0xb91c1c,
  emissive: 0x450a0a,
  roughness: 0.28,
  metalness: 0.04,
  clearcoat: 0.58,
  clearcoatRoughness: 0.2,
});
const heartMesh = new THREE.Mesh(heartGeo, heartMat);
heartMesh.castShadow = true;
heartGroup.add(heartMesh);

const aortaCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.04, 0.16, 0),
  new THREE.Vector3(-0.06, 0.36, 0.02),
  new THREE.Vector3(0.08, 0.43, -0.02),
  new THREE.Vector3(0.16, 0.26, -0.04),
]);
const aorta = new THREE.Mesh(
  new THREE.TubeGeometry(aortaCurve, 20, 0.055, 12, false),
  new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.32, clearcoat: 0.4 })
);
heartGroup.add(aorta);

const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.41, 0.48, 48),
  new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
);
targetRing.position.z = 0.21;
heartGroup.add(targetRing);

const targetPos = new THREE.Vector3(0.04, -0.02, 0.58);
heartGroup.position.copy(targetPos);
scene.add(heartGroup);

// --- 3. มือ 2 ข้างซ้อนกันแบบมีส้นมือ + นิ้ว + ข้อมือ ---
const handGroup = new THREE.Group();
const handMatA = new THREE.MeshPhysicalMaterial({ color: 0xe6b18a, roughness: 0.56, clearcoat: 0.1 });
const handMatB = new THREE.MeshPhysicalMaterial({ color: 0xd49a70, roughness: 0.58, clearcoat: 0.1 });

function buildHand(mat) {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.09), mat);
  palm.castShadow = true;
  g.add(palm);

  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), mat);
  heel.scale.set(1.1, 0.95, 0.65);
  heel.position.set(0.18, 0, 0);
  g.add(heel);

  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.25, 16), mat);
  wrist.rotation.z = Math.PI / 2;
  wrist.position.set(0.33, 0, 0);
  wrist.castShadow = true;
  g.add(wrist);

  const lengths = [0.2, 0.23, 0.21, 0.17];
  lengths.forEach((len, idx) => {
    const y = 0.082 - idx * 0.055;
    const prox = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, len * 0.6, 12), mat);
    prox.rotation.z = Math.PI / 2;
    prox.position.set(-0.22 - len * 0.25, y, 0);
    prox.castShadow = true;
    g.add(prox);

    const dist = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.027, len * 0.48, 12), mat);
    dist.rotation.z = Math.PI / 2;
    dist.position.set(-0.26 - len * 0.68, y, -0.025);
    dist.rotation.y = 0.28;
    g.add(dist);
  });
  return g;
}

handGroup.add(buildHand(handMatA));
const topHand = buildHand(handMatB);
topHand.position.set(0.03, 0.03, 0.12);
topHand.rotation.z = 0.24;
handGroup.add(topHand);

const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.35), new THREE.MeshBasicMaterial({ visible: false }));
handGroup.add(proxy);

const handStart = new THREE.Vector3(1.48, 0.18, 0.78);
handGroup.position.copy(handStart);
scene.add(handGroup);

// --- Logic ลากมือ + ปั๊ม + นับครั้ง + BPM ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.78);

let dragging = false;
let aligned = false;
let count = 0;
let lastClick = 0;
let pulseTimer = 0;

const posEl = document.getElementById('posStatus');
const countEl = document.getElementById('count');
const bpmEl = document.getElementById('bpm');

function setPoin
