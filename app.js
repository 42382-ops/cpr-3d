import * as THREE from 'https://esm.sh/three@0.170.0';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0.5, 4.6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

// แสงสว่างให้เห็นมิติผิวและเงาชัดขึ้น
scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.3));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
dirLight.position.set(2.5, 4, 5);
scene.add(dirLight);

// --- 1. ลำตัวคนจำลอง (Torso + ไหล่ + คอ) ---
const bodyGroup = new THREE.Group();
const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65, metalness: 0.05 });

const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.68, 1.15, 16, 24), skinMat);
torso.scale.set(1.15, 1, 0.52);
bodyGroup.add(torso);

const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.35, 20), skinMat);
neck.position.set(0, 1.05, -0.02);
bodyGroup.add(neck);

const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), skinMat);
head.position.set(0, 1.48, 0.02);
head.scale.set(0.92, 1.08, 0.96);
bodyGroup.add(head);

// เสื้อยืดฝึกซ้อมบางๆ เฉพาะช่วงอกล่างให้เห็นหัวใจด้านในได้
const shirtMat = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  transparent: true,
  opacity: 0.25,
  roughness: 0.9,
});
const chestOverlay = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.25, 0.42), shirtMat);
chestOverlay.position.set(0, -0.1, 0.16);
bodyGroup.add(chestOverlay);

scene.add(bodyGroup);

// --- 2. หัวใจ 3D สีแดง (จุดเป้าหมายปั๊ม) ---
const heartGroup = new THREE.Group();
const heartShape = new THREE.Shape();
heartShape.moveTo(0, 0.14);
heartShape.bezierCurveTo(0, 0.28, -0.24, 0.32, -0.24, 0.12);
heartShape.bezierCurveTo(-0.24, -0.06, 0, -0.18, 0, -0.32);
heartShape.bezierCurveTo(0, -0.18, 0.24, -0.06, 0.24, 0.12);
heartShape.bezierCurveTo(0.24, 0.32, 0, 0.28, 0, 0.14);

const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
  depth: 0.14,
  bevelEnabled: true,
  bevelSegments: 4,
  steps: 1,
  bevelSize: 0.03,
  bevelThickness: 0.03,
});
heartGeo.center();

const heartMat = new THREE.MeshStandardMaterial({
  color: 0xef4444,
  emissive: 0x7f1d1d,
  roughness: 0.35,
});
const heartMesh = new THREE.Mesh(heartGeo, heartMat);
heartGroup.add(heartMesh);

// วงแหวนบอกเป้าซ้อนรอบหัวใจ
const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.36, 0.42, 32),
  new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
);
targetRing.position.z = 0.12;
heartGroup.add(targetRing);

const targetPos = new THREE.Vector3(0.05, -0.12, 0.42);
heartGroup.position.copy(targetPos);
scene.add(heartGroup);

// --- 3. มือ 2 ข้างซ้อนกันสำหรับลากไปปั๊ม ---
const handGroup = new THREE.Group();
const palmMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
const topHandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 });

const bottomPalm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.11), palmMat);
bottomPalm.position.set(0, 0, 0);
handGroup.add(bottomPalm);

const topPalm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.11), topHandMat);
topPalm.position.set(0.04, 0.04, 0.11);
topPalm.rotation.z = 0.18;
handGroup.add(topPalm);

// นิ้วมือยื่นออกมาเล็กน้อยให้ดูเป็นมือมากขึ้น
for (let i = -1.5; i <= 1.5; i += 1) {
  const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 6, 10), palmMat);
  finger.rotation.z = Math.PI / 2;
  finger.position.set(-0.26, i * 0.055, 0);
  handGroup.add(finger);
}

handGroup.position.set(1.55, 0.15, 0.58);
scene.add(handGroup);

// --- Logic ลากมือ + นับครั้ง + BPM ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.58);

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
    return;
  }

  if (aligned) {
    const now = performance.now();
    const bpm = lastClick ? Math.round(60000 / (now - lastClick)) : 0;
    lastClick = now;
    count += 1;
    pulseTimer = 1;

    if (countEl) countEl.textContent = count;
    if (bpmEl) bpmEl.textContent = `${bpm} (${bpm >= 100 && bpm <= 120 ? 'ดี' : 'ปรับจังหวะ'})`;

    handGroup.position.z = 0.42;
    bodyGroup.scale.z = 0.94;
    setTimeout(() => {
      handGroup.position.z = 0.58;
      bodyGroup.scale.z = 1;
    }, 110);
  }
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  setPointer(e);
  raycaster.setFromCamera(pointer, camera);

  const hit = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(dragPlane, hit)) {
    handGroup.position.x = THREE.MathUtils.clamp(hit.x, -1.8, 1.8);
    handGroup.position.y = THREE.MathUtils.clamp(hit.y, -1.2, 1.5);

    const dist = Math.hypot(handGroup.position.x - targetPos.x, handGroup.position.y - targetPos.y);
    aligned = dist < 0.35;
    targetRing.material.color.setHex(aligned ? 0x38bdf8 : 0x22c55e);

    if (posEl) {
      posEl.textContent = aligned ? 'ตรงหัวใจแล้ว! คลิก/แตะเพื่อปั๊ม' : 'ยังไม่ตรงหัวใจ';
      posEl.className = aligned ? 'ok' : 'warn';
    }
  }
});

window.addEventListener('pointerup', () => {
  dragging = false;
});

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

(function loop(t) {
  requestAnimationFrame(loop);

  // จังหวะเต้นพื้นฐาน + เด้งตอนถูกปั๊ม
  const idleBeat = 1 + Math.sin(t * 0.006) * 0.04;
  const extraBeat = pulseTimer > 0 ? Math.sin(pulseTimer * Math.PI) * 0.22 : 0;
  pulseTimer = Math.max(0, pulseTimer - 0.06);
  heartMesh.scale.setScalar(idleBeat + extraBeat);

  renderer.render(scene, camera);
})(0);
