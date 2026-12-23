// The air over a summer field: drifting pollen that catches the sun, and butterflies that keep near the camera.
import * as THREE from 'three';

export class AirLife {
  constructor(random, colours = ['#fff6dc', '#ffb52a', '#7fc0ff']) {
    this.group = new THREE.Group();
    this.random = random;
    this.motes = this.makeMotes();
    this.butterflies = Array.from({ length: 16 }, (_, i) => this.makeButterfly(colours[i % colours.length], i));
  }

  makeMotes() {
    const count = 420;
    const position = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) position.set([this.random() * 50, this.random() * 5, this.random() * 50], i * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uEye: { value: new THREE.Vector3() }, uTime: { value: 0 }, uScale: { value: 800 }, uFloor: { value: 0 } },
      vertexShader: /* glsl */ `
        uniform vec3 uEye; uniform float uTime; uniform float uScale; uniform float uFloor; varying float vShine;
        void main() {
          vec3 p = position + vec3(uTime * 0.55, sin(uTime * 0.4 + position.x) * 0.3, uTime * 0.3);
          p.xz = mod(p.xz - uEye.xz + 25.0, 50.0) + uEye.xz - 25.0;
          p.y += uFloor;
          vec4 eye = viewMatrix * vec4(p, 1.0);
          vShine = (0.35 + 0.65 * fract(sin(position.x * 91.7) * 43.1)) * smoothstep(1.0, 4.0, -eye.z) * smoothstep(26.0, 14.0, -eye.z);
          gl_Position = projectionMatrix * eye;
          gl_PointSize = uScale * 0.02 / -eye.z;
        }`,
      fragmentShader: 'varying float vShine; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.5, 1.32, 0.95), smoothstep(1.0, 0.0, r) * 0.55 * vShine); }',
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    points.renderOrder = 6;
    this.group.add(points);
    return material;
  }

  makeButterfly(colour, i) {
    const group = new THREE.Group();
    const wing = new THREE.Shape();
    wing.moveTo(0, 0);
    wing.bezierCurveTo(0.03, 0.1, 0.14, 0.13, 0.13, 0.04);
    wing.bezierCurveTo(0.12, 0, 0.08, -0.01, 0.07, -0.02);
    wing.bezierCurveTo(0.1, -0.08, 0.03, -0.09, 0, -0.02);
    const geometry = new THREE.ShapeGeometry(wing, 5);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshLambertMaterial({ color: colour, side: THREE.DoubleSide, emissive: colour, emissiveIntensity: 0.12 });
    const left = new THREE.Mesh(geometry, material);
    const right = new THREE.Mesh(geometry, material);
    right.scale.x = -1;
    group.add(left, right);
    group.scale.setScalar(1.5);
    group.userData = { left, right, phase: i * 2.39, x: this.random() * 40, z: this.random() * 40 };
    this.group.add(group);
    return group;
  }

  update(eye, time, heightAt, screenHeight) {
    const { uniforms } = this.motes;
    uniforms.uEye.value.copy(eye);
    uniforms.uTime.value = time;
    uniforms.uScale.value = screenHeight;
    uniforms.uFloor.value = heightAt(eye.x, eye.z);
    for (const b of this.butterflies) {
      const { left, right, phase } = b.userData;
      const wrap = (v, c) => ((((v - c + 20) % 40) + 40) % 40) + c - 20;
      const x = wrap(b.userData.x + Math.sin(time * 0.5 + phase) * 3 + time * 0.4, eye.x);
      const z = wrap(b.userData.z + Math.cos(time * 0.43 + phase) * 3, eye.z);
      b.position.set(x, heightAt(x, z) + 1.75 + Math.sin(time * 1.9 + phase) * 0.35 + (phase % 1) * 0.6, z);
      b.rotation.y = time * 0.6 + phase;
      const flap = Math.abs(Math.sin(time * 13 + phase)) * 1.15;
      left.rotation.z = flap;
      right.rotation.z = -flap;
      // Close to the lens a butterfly is only a white scrap in the picture.
      b.visible = Math.hypot(x - eye.x, z - eye.z) > 10;
    }
  }
}
