import * as THREE from 'https://cdn.skypack.dev/three@0.150.0';
import { EffectComposer } from 'https://cdn.skypack.dev/three@0.150.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.skypack.dev/three@0.150.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.skypack.dev/three@0.150.0/examples/jsm/postprocessing/UnrealBloomPass.js';

import { SkyShader } from './shaders/SkyShader.js';
import { CloudShader } from './shaders/CloudShader.js';
import { VolumetricLightShader } from './shaders/VolumetricLightShader.js';

class SkySimulation {
  constructor() {
    this.initScene();
    this.initShaders();
    this.initControls();
    this.animate();
    window.addEventListener('resize', () => this.onResize());
  }

  initScene() {
    this.canvas = document.getElementById('skyCanvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 0, 1);

    // Post-processing setup
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.5, // Bloom intensity
      0.4, // Bloom radius
      0.85  // Bloom threshold
    );
    this.composer.addPass(bloomPass);
  }

  initShaders() {
    // Sky dome
    const skyGeometry = new THREE.IcosahedronGeometry(500, 3);
    this.skyMaterial = new THREE.ShaderMaterial(SkyShader);
    this.sky = new THREE.Mesh(skyGeometry, this.skyMaterial);
    this.scene.add(this.sky);

    // Cloud layer
    const cloudGeometry = new THREE.PlaneGeometry(1000, 1000, 100, 100);
    this.cloudMaterial = new THREE.ShaderMaterial(CloudShader);
    this.clouds = new THREE.Mesh(cloudGeometry, this.cloudMaterial);
    this.clouds.rotation.x = -Math.PI / 2;
    this.clouds.position.y = 200;
    this.scene.add(this.clouds);

    // Volumetric light
    this.volumetricLight = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial(VolumetricLightShader)
    );
    this.scene.add(this.volumetricLight);
  }

  initControls() {
    this.timeSlider = document.getElementById('timeSlider');
    this.timeDisplay = document.getElementById('timeDisplay');
    this.windSpeed = document.getElementById('windSpeed');

    this.timeSlider.addEventListener('input', (e) => {
      const time = parseFloat(e.target.value);
      const hours = Math.floor(time);
      const minutes = Math.floor((time - hours) * 60);
      this.timeDisplay.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      this.updateLighting(time);
    });

    this.windSpeed.addEventListener('input', (e) => {
      this.cloudMaterial.uniforms.windSpeed.value = e.target.value / 100;
    });
  }

  updateLighting(time) {
    const angle = (time - 12) * (Math.PI / 12);
    const sunPosition = new THREE.Vector3(
      Math.cos(angle) * 100,
      Math.sin(angle) * 100,
      0
    );

    this.skyMaterial.uniforms.sunPosition.value.copy(sunPosition);
    this.cloudMaterial.uniforms.sunPosition.value.copy(sunPosition);
    this.volumetricLight.material.uniforms.sunPosition.value.copy(sunPosition);
  }

  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = performance.now() * 0.001;
    
    this.skyMaterial.uniforms.time.value = time;
    this.cloudMaterial.uniforms.time.value = time;
    this.volumetricLight.material.uniforms.time.value = time;

    this.composer.render();
  }
}

new SkySimulation();