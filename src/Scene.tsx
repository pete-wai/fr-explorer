import { useEffect, useRef } from "react";
import * as THREE from "three";
const colors = [0x449f94, 0x4191bd, 0x8172c8, 0xb898de];
function outline(i: number, n: number, scale: number) {
  const a = (i * 2 * Math.PI) / n;
  const radius =
    scale *
    (1 +
      0.085 * Math.cos(3 * a + 0.5) +
      0.045 * Math.sin(5 * a - 0.4) +
      0.045 * Math.cos(2 * a + 0.7));
  return [Math.cos(a) * radius * 1.14, Math.sin(a) * radius * 0.83];
}
export default function Scene({
  level,
  count,
  onPick,
  onUnavailable,
}: {
  level: number;
  count: number;
  onPick: (i: number) => void;
  onUnavailable: () => void;
}) {
  const mount = useRef<HTMLDivElement>(null),
    pick = useRef(onPick),
    selected = useRef(level);
  pick.current = onPick;
  selected.current = level;
  useEffect(() => {
    const el = mount.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      onUnavailable();
      return;
    }
    const world = new THREE.Scene(),
      camera = new THREE.OrthographicCamera(-5, 5, 3.75, -3.75, 0.1, 60);
    camera.position.set(7, 5.6, 10);
    camera.lookAt(0, 0, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0, 0);
    el.appendChild(renderer.domElement);
    const model = new THREE.Group();
    world.add(model);
    const light = new THREE.DirectionalLight(0xfff5ff, 2.4);
    light.position.set(-2, 9, 5);
    world.add(light, new THREE.AmbientLight(0xb9c7ff, 1.75));
    const meshes: THREE.Mesh[] = [];
    const parts: THREE.Group[] = [];
    function line(
      points: THREE.Vector3[],
      color: number,
      opacity: number,
      parent: THREE.Group,
    ) {
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      parent.add(
        new THREE.Line(
          geo,
          new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
        ),
      );
    }
    for (let j = 0; j < count; j++) {
      const part = new THREE.Group();
      parts.push(part);
      model.add(part);
      part.position.y = (j - (count - 1) / 2) * 0.85;
      const size = 2.85 - j * 0.28,
        shape = new THREE.Shape();
      for (let i = 0; i <= 120; i++) {
        const [x, z] = outline(i, 120, size);
        if (i === 0) shape.moveTo(x, -z);
        else shape.lineTo(x, -z);
      }
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelSegments: 1,
        steps: 1,
        bevelSize: 0.025,
        bevelThickness: 0.025,
      });
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: colors[j], roughness: 0.85 }),
      );
      mesh.userData.index = j;
      part.add(mesh);
      meshes.push(mesh);
      for (let k = 0; k < 14; k++) {
        const pts = [];
        for (let i = 0; i <= 120; i++) {
          const [x, z] = outline(i, 120, size * (1 - k * 0.064));
          pts.push(new THREE.Vector3(x + k * 0.012, 0.209, z + k * 0.009));
        }
        line(pts, k === 0 ? 0xffffff : 0x222e52, k === 0 ? 0.92 : 0.48, part);
      }
    }
    // Vertical registration guides connect matching locations through the four slices.
    for (const [x, z] of [
      [-0.9, -0.35],
      [0.68, 0.54],
      [0.8, -0.66],
    ]) {
      line(
        [
          new THREE.Vector3(x, -(count - 1) * 0.425, z),
          new THREE.Vector3(x, (count - 1) * 0.425 + 0.39, z),
        ],
        0xe9d9ff,
        0.57,
        model,
      );
      const pin = new THREE.Mesh(
        new THREE.SphereGeometry(0.066, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffdd91 }),
      );
      pin.position.set(x, (count - 1) * 0.425 + 0.36, z);
      model.add(pin);
    }
    let width = 1,
      height = 1;
    const resize = new ResizeObserver(() => {
      width = el.clientWidth;
      height = el.clientHeight;
      if (!width || !height) return;
      const span = Math.max(5.6, (7.4 * height) / width);
      camera.left = (-span * width) / height / 2;
      camera.right = -camera.left;
      camera.top = span / 2;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      render();
    });
    function render() {
      parts.forEach((p, i) => {
        p.position.y =
          (i - (count - 1) / 2) * 0.85 + (selected.current === i ? 0.14 : 0);
      });
      renderer.render(world, camera);
    }
    let start = 0,
      startY = 0,
      rotation = 0;
    const canvas = renderer.domElement;
    function down(e: PointerEvent) {
      start = e.clientX;
      startY = e.clientY;
      rotation = model.rotation.y;
      canvas.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (canvas.hasPointerCapture(e.pointerId)) {
        model.rotation.y = rotation + (e.clientX - start) * 0.009;
        render();
      }
    }
    function up(e: PointerEvent) {
      if (!canvas.hasPointerCapture(e.pointerId)) return;
      canvas.releasePointerCapture(e.pointerId);
      if (Math.hypot(e.clientX - start, e.clientY - start) < 6) {
        const rect = canvas.getBoundingClientRect(),
          ray = new THREE.Raycaster();
        ray.setFromCamera(
          new THREE.Vector2(
            ((e.clientX - rect.left) / width) * 2 - 1,
            (-(e.clientY - rect.top) / height) * 2 + 1,
          ),
          camera,
        );
        const hit = ray.intersectObjects(meshes)[0];
        if (hit) pick.current(hit.object.userData.index);
      }
    }
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    const refresh = () => render();
    el.addEventListener("selection", refresh);
    resize.observe(el);
    return () => {
      resize.disconnect();
      el.removeEventListener("selection", refresh);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      world.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Line) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
      canvas.remove();
    };
  }, [count]);
  useEffect(() => {
    mount.current?.dispatchEvent(new Event("selection"));
  }, [level]);
  return <div ref={mount} className="scene" aria-hidden="true" />;
}
