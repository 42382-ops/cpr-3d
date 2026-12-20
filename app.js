import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d16);
scene.fog = new THREE.FogExp2(0x090d16, 0.045);

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0.35, 0.72, 4.35);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 0.28, 0.1);
controls.minDistance = 2.2;
controls.maxDistance = 8.5;

// --- Environment reflection ปลอมแบบนุ่มๆ ให้ผิว/หัวใจมีไฮไลต์ ---
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.add(new THREE.Mesh(
  new THREE.SphereGeometry(10, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.BackSide })
));
const keyPanel = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ color: 0xfff7ed, side: THREE.DoubleSide }));
keyPanel.position.set(5, 6, 6);
keyPanel.lookAt(0, 0, 0);
envScene.add(keyPanel);
const rimPanel = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }));
rimPanel.position.set(-6, 3, -4);
rimPanel.lookAt(0, 0, 0);
envScene.add(rimPanel);
scene.environment = pmrem.fromScene(envScene, 0.04).texture;

// --- แสงหลัก + แสงขอบ + แสงใต้ ---
scene.add(new THREE.HemisphereLight(0xf8fafc, 0x0f172a, 0.85));

const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.4);
keyLight.position.set(3.5, 5.2, 5.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 18;
keyLight.shadow.camera.left = -3.5;
keyLight.shadow.camera.right = 3.5;
keyLight.shadow.camera.top = 3.5;
keyLight.shadow.camera.bottom = -3.5;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.1);
rimLight.position.set(-4.5, 2.5, -3.5);
scene.add(rimLight);

// --- พื้นรองรับเงา ---
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(7, 48),
  new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.9, metalness: 0.05 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.55;
floor.receiveShadow = true;
scene.add(floor);

// --- วัสดุผิวคน / เสื้อ / ซี่โครง / หัวใจ ---
const skinMat = new THREE.MeshPhysicalMaterial({
  color: 0xe8b48c,
  roughness: 0.56,
  metalness: 0.02,
  clearcoat: 0.12,
  clearcoatRoughness: 0.65,
});

const shirtMat = new THREE.MeshPhysicalMaterial({
  color: 0xdbeafe,
  roughness: 0.88,
  metalness: 0,
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
});

const boneMat = new THREE.MeshStandardMaterial({
  color: 0xf1f5f9,
  roughness: 0.45,
  transparent: true,
  opacity: 0.48,
});

// --- 1. ลำตัวคนแบบโค้งออร์แกนิก (Lathe + ไหล่ + คอ + หัว) ---
const bodyGroup = new THREE.Group();

const torsoPoints = [
  new THREE.Vector2(0.01, -1.25),
  new THREE.Vector2(0.62, -1.12),
  new THREE.Vector2(0.58, -0.58),
  new THREE.Vector2(0.74, -0.05),
  new THREE.Vector2(0.84, 0.48),
  new THREE.Vector2(0.72, 0.88),
  new THREE.Vector2(0.28, 1.02),
  new THREE.Vector2(0.01, 1.05),
];
const torsoGeo = new THREE.LatheGeometry(torsoPoints, 48);
const torso = new THREE.Mesh(torsoGeo, skinMat);
torso.scale.set(1.06, 1, 0.58);
torso.castShadow = true;
torso.receiveShadow = true;
bodyGroup.add(torso);

// หน้าอกสองข้างแบบนูนเบาๆ
for (const side of [-1, 1]) {
  const pec = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 24), skinMat);
  pec.scale.set(1.12, 0.82, 0.62);
  pec.position.set(side * 0.34, 0.32, 0.34);
  pec.castShadow = true;
  bodyGroup.add(pec);
}

// ไหล่ + แขนท่อนบน
for (const side of [-1, 1]) {
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.29, 24, 24), skinMat);
  shoulder.scale.set(1.15, 0.95, 0.95);
  shoulder.position.set(side * 0.86, 0.72, 0.02);
  shoulder.castShadow = true;
  bodyGroup.add(shoulder);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 1.15, 20), skinMat);
  arm.position.set(side * 1.04, 0.14, 0.02);
  arm.rotation.z = side * 0.16;
  arm.castShadow = true;
  bodyGroup.add(arm);
}

// คอ + หัว + รายละเอียดใบหน้า
const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.36, 24), skinMat);
neck.position.set(0, 1.08, -0.02);
neck.castShadow = true;
bodyGroup.add(neck);

const headGroup = new THREE.Group();
headGroup.position.set(0, 1.56, 0.04);

const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 32), skinMat);
cranium.scale.set(0.88, 1.14, 0.98);
cranium.castShadow = true;
headGroup.add(cranium);

const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.17, 0.34, 24), skinMat);
jaw.scale.set(0.95, 1, 0.88);
jaw.position.set(0, -0.22, 0.04);
jaw.castShadow = true;
headGroup.add(jaw);

const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 12), skinMat);
nose.rotation.x = Math.PI * 0.42;
nose.position.set(0, -0.02, 0.36);
headGroup.add(nose);

const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.82 });
const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.375, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
hairCap.scale.set(0.9, 1.12, 1.0);
hairCap.position.set(0, 0.03, -0.03);
hairCap.rotation.x = -0.18;
headGroup.add(hairCap);

bodyGroup.add(headGroup);

// ซี่โครงจำลองบางๆ ตรงช่วงอก
for (let i = 0; i < 4; i++) {
  const y = 0.45 - i * 0.17;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, y, -0.12),
    new THREE.Vector3(-0.48, y - 0.04, 0.34),
    new THREE.Vector3(0, y - 0.08, 0.45),
    new THREE.Vector3(0.48, y - 0.04, 0.34),
    new THREE.Vector3(0.56, y, -0.12),
  ]);
  const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.028, 10, false), boneMat);
  bodyGroup.add(rib);
}

// เสื้อบางโปร่งเห็นด้านใน
const chestShirt = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.63, 1.48, 32, 1, true), shirtMat);
chestShirt.scale.set(1.07, 1, 0.6);
chestShirt.position.y = -0.22;
bodyGroup.add(chestShirt);

scene.add(bodyGroup);

// --- 2. หัวใจ 3D สมจริงขึ้น (ตัวหัวใจ + เอออร์ตา + วงแหวนเป้า) ---
const heartGroup = new THREE.Group();

const heartShape = new THREE.Shape();
heartShape.moveTo(0, 0.16);
heartShape.bezierCurveTo(0, 0.34, -0.28, 0.38, -0.28, 0.13);
heartShape.bezierCurveTo(-0.28, -0.08, 0, -0.22, 0, -0.38);
heartShape.bezierCurveTo(0, -0.22, 0.28, -0.08, 0.28, 0.13);
heartShape.bezierCurveTo(0.28, 0.38, 0, 0.34, 0, 0.16);

const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
  depth: 0.18,
  bevelEnabled: true,
  bevelSegments: 6,
  steps: 2,
  bevelSize: 0.055,
  bevelThickness: 0.055,
});
heartGeo.center();

const heartMat = new THREE.MeshPhysicalMaterial({
  color: 0xb91c1c,
  emissive: 0x450a0a,
  roughness: 0.28,
  metalness: 0.04,
  clearcoat: 0.55,
  clearcoatRoughness: 0.22,
});
const heartMesh = new THREE.Mesh(heartGeo, heartMat);
heartMesh.castShadow = true;
heartGroup.add(heartMesh);

// เส้นเลือดแดงใหญ่ (Aorta) ด้านบน
const aortaMat = new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.32, clearcoat: 0.4 });
const aortaCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.04, 0.16, 0),
  new THREE.Vector3(-0.06, 0.36, 0.02),
  new THREE.Vector3(0.08, 0.43, -0.02),
  new THREE.Vector3(0.16, 0.26, -0.04),
]);
const aorta = new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 20, 0.055, 12, false), aortaMat);
heartGroup.add(aorta);

// วงแหวนเป้าซ้อนรอบหัวใจ
const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.42, 0.49, 48),
  new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
);
targetRing.position.z = 0.22;
heartGroup.add(targetRing);

const targetPos = new THREE.Vector3(0.04, -0.02, 0.58);
heartGroup.position.copy(targetPos);
scene.add(heartGroup);

// --- 3. มือ 2 ข้างซ้อนกันแบบมีส้นมือ + นิ้ว + ข้อมือ ---
const handGroup = new THREE.Group();
const handMatA = new THREE.MeshPhysicalMaterial({ color: 0xe6b18a, roughness: 0.58, clearcoat: 0.1 });
const handMatB = new THREE.MeshPhysicalMaterial({ color: 0xd49a70, roughness: 0.6, clearcoat: 0.1 });

function buildHand(material) {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.09), material);
  palm.castShadow = true;
  g.add(palm);

  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), material);
  heel.scale.set(1.1, 0.95, 0.65);
  heel.position.set(0.18, 0, 0);
  heel.castShadow = true;
  g.add(heel);

  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.26, 16), material);
  wrist.rotation.z = Math.PI / 2;
  wrist.position.set(0.34, 0, 0);
  wrist.castShadow = true;
  g.add(wrist);

  const fingerLengths = [0.2, 0.23, 0.21, 0.17];
  fingerLengths.forEach((len, idx) => {
    const y = 0.082 - idx * 0.055;
    const prox = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, len * 0.6, 12), material);
    prox.rotation.z = Math.PI / 2;
    prox.position.set(-0.22 - len * 0.25, y, 0);
    prox.castShadow = true;
    g.add(prox);

    const dist = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.027, len * 0.48, 12), material);
    dist.rotation.z = Math.PI / 2;
    dist.position.set(-0.26 - len * 0.68, y, -0.025);
    dist.rotation.y = 0.28;
    dist.castShadow = true;
    g.add(dist);
  });

  const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.16, 12), material);
  thumb.rotation.z = Math.PI / 3;
  thumb.position.set(-0.08, -0.14, 0.05);
  g.a
