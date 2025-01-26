import * as THREE from 'three';

export const VolumetricLightShader = {
  uniforms: {
    time: { value: 0 },
    sunPosition: { value: new THREE.Vector3(0, 1, 0) }
  },

  vertexShader: `
    varying vec2 vUv;
    
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform float time;
    uniform vec3 sunPosition;
    varying vec2 vUv;

    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }

    float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));

      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }

    void main() {
      vec2 uv = vUv * 2.0 - 1.0;
      vec3 rayDir = normalize(vec3(uv, 1.0));
      vec3 sunDir = normalize(sunPosition);
      
      float intensity = max(0.0, dot(rayDir, sunDir));
      intensity = pow(intensity, 32.0);
      
      float rayDensity = 0.0;
      for(float i = 0.0; i < 6.0; i++) {
        float scale = 1.0 + i * 0.1;
        rayDensity += noise(uv * scale + time * 0.1) * (1.0 / scale);
      }
      
      intensity *= rayDensity;
      vec3 sunColor = vec3(1.0, 0.9, 0.7);
      
      gl_FragColor = vec4(sunColor * intensity * 0.5, 1.0);
    }
  `
};