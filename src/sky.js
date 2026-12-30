import {
  BackSide, BoxGeometry, Color, CylinderGeometry, Group, HemisphereLight, DirectionalLight, Mesh,
  MeshLambertMaterial, ShaderMaterial, SphereGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const moods = {
  day: { top: '#2f95e6', horizon: '#c4ecf7', sun: '#fff1cf', power: 2.7, sky: '#e3f3ff', ground: '#a8a47c', fill: 1.55,
    sea: 1, night: 0, angle: [-24, 42, 27], cloud: '#ffffff' },
  sunset: { top: '#51539f', horizon: '#ffb884', sun: '#ff9d57', power: 2.6, sky: '#ffcdb0', ground: '#7b5f70', fill: 1.25,
    sea: .74, night: .5, angle: [-46, 19, 16], cloud: '#ffd0b4' },
  night: { top: '#081233', horizon: '#263f78', sun: '#b4c8ff', power: 1.5, sky: '#8fa6e6', ground: '#3b4768', fill: 1.75,
    sea: .17, night: 1, angle: [26, 38, 22], cloud: '#6176ad' },
};

function makeClouds() {
  const box = new BoxGeometry(), stud = new CylinderGeometry(.5, .5, 1, 8);
  const pieces = [];
  const add = (shape, x, y, z, sx, sy, sz) => pieces.push(shape.clone().scale(sx, sy, sz).translate(x, y, z));
  for (let i = 0; i < 11; i++) {
    const angle = i * Math.PI * 2 / 11 + (i % 3) * .17;
    const radius = 78 + i * 13 % 29;
    const cx = Math.cos(angle) * radius, cz = Math.sin(angle) * radius, cy = 27 + i * 7 % 15;
    [[0, 0, 15, 5], [2, 2.2, 9, 5], [-4.5, 1.7, 4, 4]].forEach(([dx, dy, width, depth]) => {
      add(box, cx + dx, cy + dy, cz, width, 2.2, depth);
      for (let k = 0; k < Math.floor(width / 2.4); k++) {
        for (const side of [-1, 1]) add(stud, cx + dx + (k + .5) * 2.4 - width / 2 + .3, cy + dy + 1.35, cz + side * depth * .25, 1.35, .6, 1.35);
      }
    });
  }
  const mesh = new Mesh(mergeGeometries(pieces), new MeshLambertMaterial({ fog: false }));
  pieces.forEach(piece => piece.dispose());
  box.dispose();
  stud.dispose();
  mesh.frustumCulled = false;
  return mesh;
}

export function makeSky(scene) {
  const top = new Color(), direction = new Vector3();
  const sun = new DirectionalLight();
  const fill = new HemisphereLight();
  const night = { value: 0 }, sea = { value: 1 };
  const dome = new Mesh(new SphereGeometry(150, 24, 14), new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { top: { value: top }, horizon: { value: scene.background }, glow: { value: sun.color }, night, direction: { value: direction } },
    vertexShader: `varying vec3 ray;
      void main() { ray = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 top, horizon, glow, direction;
      uniform float night;
      varying vec3 ray;
      void main() {
        vec3 r = normalize(ray);
        vec3 color = mix(horizon, top, smoothstep(.02, .62, r.y));
        vec2 grid = vec2(atan(r.z, r.x) * 34., r.y * 46.);
        vec2 cell = floor(grid);
        float random = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
        vec2 spot = abs(fract(grid) - .5);
        color += night * step(.965, random) * step(max(spot.x, spot.y), .13) * smoothstep(.06, .3, r.y);
        float disc = dot(r, direction);
        color = mix(color, glow * 1.15, smoothstep(.9962, .9968, disc));
        color += glow * .16 * smoothstep(.95, 1., disc);
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  const clouds = makeClouds();
  const group = new Group().add(dome, clouds);
  scene.add(group, sun, sun.target, fill);

  const offset = new Vector3(), goal = new Vector3(), paint = new Color();
  let mood = moods.day, settled = false;
  function apply(blend) {
    const tint = (color, value) => color.lerp(paint.set(value), blend);
    const mix = (from, to) => from + (to - from) * blend;
    tint(top, mood.top);
    tint(scene.background, mood.horizon);
    tint(scene.fog.color, mood.horizon);
    tint(sun.color, mood.sun);
    tint(fill.color, mood.sky);
    tint(fill.groundColor, mood.ground);
    tint(clouds.material.color, mood.cloud);
    sun.intensity = mix(sun.intensity, mood.power);
    fill.intensity = mix(fill.intensity, mood.fill);
    night.value = mix(night.value, mood.night);
    sea.value = mix(sea.value, mood.sea);
    offset.lerp(goal.fromArray(mood.angle), blend);
    direction.copy(offset).normalize();
    settled = blend === 1;
  }
  apply(1);

  let extent = 0;
  return {
    sun, night, sea,
    setMood(name, instant) {
      mood = moods[name] ?? moods.day;
      settled = false;
      if (instant) apply(1);
    },
    get changing() { return !settled; },
    advance(delta) {
      if (settled) return;
      apply(Math.abs(sun.intensity - mood.power) < .004 && Math.abs(night.value - mood.night) < .004 ? 1 : 1 - Math.exp(-delta * 3.2));
    },
    follow(camera, focus, wide, showClouds, time) {
      dome.position.copy(camera.position);
      clouds.visible = showClouds;
      clouds.rotation.y = time * .004;
      const reach = wide ? 64 : 24;
      if (reach !== extent) {
        extent = reach;
        const view = sun.shadow.camera;
        view.left = view.bottom = -reach;
        view.right = view.top = reach;
        view.near = 1;
        view.far = 190;
        view.updateProjectionMatrix();
      }
      const grid = reach / 32;
      sun.target.position.set(wide ? 0 : Math.round(focus.x / grid) * grid, 0, wide ? 0 : Math.round(focus.z / grid) * grid);
      sun.position.copy(sun.target.position).addScaledVector(direction, 85);
    },
  };
}
