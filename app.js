import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d16);

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
const defaultCamPos = new THREE.Vector3(0.45, 0.72, 4.4);
const defaultTarget = new THREE.Vector3(0, 0.2, 0.1);
camera.position.copy(defaultCamPos);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.copy(defaultTarget);

scene.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.35));

const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.2);
keyLight.position.set(3.5, 5, 5);
keyLight.castShadow = true;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.1);
rimLight.position.set(-4, 2, -3);
scene.add(rimLight);

const skinMat = new THREE.MeshStandardMaterial({ color: 0xe8b48c, roughness: 0.55 });
const boneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, transparent: true, opacity: 0.45 });

// --- ลำตัวคน + หัว + ซี่โครง ---
const bodyGroup = new THREE.Group();
const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.62, 1.85, 28), skinMat);
torso.scale.set(1.06, 1, 0.58);
torso.castShadow = true;
bodyGroup.add(torso);

for (const side of [-1, 1]) {
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 20), skinMat);
  shoulder.position.set(side * 0.82, 0.72, 0);
  bodyGroup.add(shoulder);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.08, 18), skinMat);
  arm.position.set(side * 0.99, 0.16, 0);
  arm.rotation.z = side * 0.14;
  bodyGroup.add(arm);
}

const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.34, 20), skinMat);
neck.position.set(0, 1.04, 0);
bodyGroup.add(neck);

const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 24), skinMat);
head.scale.set(0.9, 1.12, 0.96);
head.position.set(0, 1.5, 0.03);
bodyGroup.add(head);

for (let i = 0; i < 4; i++) {
  const y = 0.42 - i * 0.16;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.52, y, -0.1),
    new THREE.Vector3(-0.44, y - 0.04, 0.32),
    new THREE.Vector3(0, y - 0.07, 0.42),
    new THREE.Vector3(0.44, y - 0.04, 0.32),
    new THREE.Vector3(0.52, y, -0.1),
  ]);
  bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.026, 8, false), boneMat));
}
scene.add(bodyGroup);

// --- หัวใจ 3D + วงแหวนเป้า ---
const heartGroup = new THREE.Group();
const shape = new THREE.Shape();
shape.moveTo(0, 0.16);
shape.bezierCurveTo(0, 0.34, -0.28, 0.38, -0.28, 0.13);
shape.bezierCurveTo(-0.28, -0.08, 0, -0.22, 0, -0.38);
shape.bezierCurveTo(0, -0.22, 0.28, -0.08, 0.28, 0.13);
shape.bezierCurveTo(0.28, 0.38, 0, 0.34, 0, 0.16);

const heartGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.04, bevelThickness: 0.04 });
heartGeo.center();

const heartMesh = new THREE.Mesh(heartGeo, new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x450a0a, roughness: 0.3 }));
heartGroup.add(heartMesh);

const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.4, 0.47, 40),
  new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
);
targetRing.position.z = 0.18;
heartGroup.add(targetRing);

const targetPos = new THREE.Vector3(0.04, -0.02, 0.56);
heartGroup.position.copy(targetPos);
scene.add(heartGroup);

// --- มือ 2 ข้างซ้อนกัน ---
const handGroup = new THREE.Group();
const handMatA = new THREE.MeshStandardMaterial({ color: 0xe6b18a, roughness: 0.55 });
const handMatB = new THREE.MeshStandardMaterial({ color: 0xd49a70, roughness: 0.58 });

function buildHand(mat) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.09), mat));
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 14), mat);
  wrist.rotation.z = Math.PI / 2;
  wrist.position.set(0.3, 0, 0);
  g.add(wrist);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.048, 0.055), mat);
    f.position.set(-0.28, 0.075 - i * 0.052, 0);
    g.add(f);
  }
  return g;
}

handGroup.add(buildHand(handMatA));
const topHand = buildHand(handMatB);
topHand.position.set(0.03, 0.03, 0.11);
topHand.rotation.z = 0.22;
handGroup.add(topHand);

const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.35), new THREE.MeshBasicMaterial({ visible: false }));
handGroup.add(proxy);

const handStart = new THREE.Vector3(1.45, 0.18, 0.74);
handGroup.position.copy(handStart);
scene.add(handGroup);

// --- ลากมือ + ปั๊ม + นับครั้ง + BPM ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.74);

let dragging = false;
let aligned = false;
let count = 0;
let lastClick = 0;
let pulseTimer = 0;

const posEl = document.getElementById('posStatus');
const countEl = document.getElementById('count');
const bpmEl = document.getElementById('bpm');

function setPointer(e) {
  const r = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  setPointer(e);
  raycaster.setFromCamera(pointer, camera);

  if (raycaster.intersectObject(handGroup, true).length > 0) {
    dragging = true;
    controls.enabled = false;
    return;
  }

  if (aligned) {
    const now = performance.now();
    const bpm = lastClick ? Math.round(60000 / (now - lastClick)) : 0;
    lastClick = now;
    count += 1;
    pulseTimer = 1;

    if (countEl) countEl.textContent = count;
    if (bpmEl) bpmEl.textContent = bpm ? ${bpm} (${bpm >= 100 && bpm <= 120 ? 'ดี' : 'ปรับจังหวะ'}) : '-';

    handGroup.position.z = 0.56;
    bodyGroup.scale.z = 0.945;
    setTimeout(() => {
      handGroup.position.z = 0.74;
      bodyGroup.scale.z = 1;
    }, 115);
  }
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  setPointer(e);
  raycaster.setFromCamera(pointer, camera);

  const hit = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(dragPlane, hit)) {
    handGroup.position.x = THREE.MathUtils.clamp(hit.x, -1.7, 1.7);
    handGroup.position.y = THREE.MathUtils.clamp(hit.y, -1.1, 1.4);

    const dist = Math.hypot(handGroup.position.x - targetPos.x, handGroup.position.y - targetPos.y);
    aligned = dist < 0.4;
    targetRing.material.color.setHex(aligned ? 0x38bdf8 : 0x22c55e);

    if (posEl) {
      posEl.textContent = aligned ? 'ตรงหัวใจแล้ว! คลิก/แตะเพื่อปั๊ม' : 'ยังไม่ตรงหัวใจ';
      posEl.className = aligned ? 'ok' : 'warn';
    }
  }
});

window.addEventListener('pointerup', () => {
  dragging = false;
  controls.enabled = true;
});

document.getElementById('resetBtn')?.addEventListener('click', () => {
  count = 0;
  lastClick = 0;
  aligned = false;
  if (countEl) countEl.textContent = '0';
  if (bpmEl) bpmEl.textContent = '-';
  if (posEl) {
    posEl.textContent = 'ยังไม่ตรงหัวใจ';
    posEl.className = 'warn';
  }
  targetRing.material.color.setHex(0x22c55e);
  handGroup.position.copy(handStart);
});

document.getElementById('camBtn')?.addEventListener('click', () => {
  camera.position.copy(defaultCamPos);
  controls.target.copy(defaultTarget);
});

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

(function loop(t) {
  requestAnimationFrame(loop);
  const beat = 1 + Math.sin(t * 0.0062) * 0.045 + (pulseTimer > 0 ? Math.sin(pulseTimer * Math.PI) * 0.22 : 0);
  pulseTimer = Math.max(0, pulseTimer - 0.06);
  heartGroup.scale.setScalar(beat);
  controls.update();
  renderer.render(scene, camera);
})(0);
