import * as THREE from 'https://esm.sh/three@0.170.0';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0.6, 4.2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.4));

const chest = new THREE.Mesh(
  new THREE.BoxGeometry(1.4, 1.9, 0.5),
  new THREE.MeshStandardMaterial({ color: 0x334155 })
);
scene.add(chest);

const targetPos = new THREE.Vector3(0, -0.15, 0.32);
const targetRing = new THREE.Mesh(
  new THREE.RingGeometry(0.18, 0.24, 32),
  new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
);
targetRing.position.copy(targetPos);
scene.add(targetRing);

const hand = new THREE.Mesh(
  new THREE.BoxGeometry(0.45, 0.32, 0.16),
  new THREE.MeshStandardMaterial({ color: 0xf59e0b })
);
hand.position.set(1.4, 0.2, 0.45);
scene.add(hand);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.45);

let dragging = false;
let aligned = false;
let count = 0;
let lastClick = 0;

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

  if (raycaster.intersectObject(hand).length > 0) {
    dragging = true;
    return;
  }

  if (aligned) {
    const now = performance.now();
    const bpm = lastClick ? Math.round(60000 / (now - lastClick)) : 0;
    lastClick = now;
    count += 1;

    if (countEl) countEl.textContent = count;
    if (bpmEl) bpmEl.textContent = `${bpm} (${bpm >= 100 && bpm <= 120 ? 'ดี' : 'ปรับจังหวะ'})`;

    hand.position.z = 0.30;
    chest.scale.z = 0.92;
    setTimeout(() => {
      hand.position.z = 0.45;
      chest.scale.z = 1;
    }, 110);
  }
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  setPointer(e);
  raycaster.setFromCamera(pointer, camera);

  const hit = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(dragPlane, hit)) {
    hand.position.x = hit.x;
    hand.position.y = hit.y;

    const dist = Math.hypot(hand.position.x - targetPos.x, hand.position.y - targetPos.y);
    aligned = dist < 0.25;
    if (posEl) {
      posEl.textContent = aligned ? 'ตรงจุดแล้ว! คลิกเพื่อปั๊ม' : 'ยังไม่ตรงจุด';
      posEl.className = aligned ? 'ok' : 'warn';
    }
  }
});

window.addEventListener('pointerup', () => { dragging = false; });

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

(function loop() {
  requestAnimationFrame(loop);
  renderer.render(scene, camera);
})();
