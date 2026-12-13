import {
  AmbientLight, Color, DirectionalLight, Mesh, MeshStandardMaterial, OrthographicCamera, Scene, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createListScene(canvas: HTMLCanvasElement, initialSelection: number) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.8, 3.8, 1.55, -1.55, 0.1, 30);
  camera.position.set(0, 5.7, 8);
  camera.lookAt(0, 0, 0);
  scene.add(new AmbientLight('#faf9f2', 2.15));
  const light = new DirectionalLight('#ffffff', 2.2);
  light.position.set(-3, 6, 5);
  scene.add(light);

  const geometry = new RoundedBoxGeometry(2.08, 0.33, 1.66, 3, 0.11);
  const tiles = [-2.53, 0, 2.53].map(x => {
    const material = new MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
    const tile = new Mesh(geometry, material);
    tile.position.x = x;
    scene.add(tile);
    return tile;
  });
  let selection = initialSelection;
  function draw() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const range = 3.8 * clientHeight / clientWidth;
    camera.top = range;
    camera.bottom = -range;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    tiles.forEach((tile, index) => {
      tile.material.color = new Color(index === selection ? '#a6bc96' : '#d8d8cb');
      tile.position.y = index === selection ? 0.09 : 0;
    });
    renderer.render(scene, camera);
  }
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  draw();

  return {
    select(index: number) { selection = index; draw(); },
    dispose() {
      observer.disconnect();
      geometry.dispose();
      tiles.forEach(tile => tile.material.dispose());
      renderer.dispose();
    },
  };
}
