import * as THREE from 'three';

export const SkyShader = {
  uniforms: {
    time: { value: 0 },
    sunPosition: { value: new THREE.Vector3(0, 1, 0) }
  },
  
  vertexShader: `
    varying vec3 vWorldPosition;
    varying vec3 vNormal;

    void main() {
      vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform vec3 sunPosition;
    uniform float time;
    
    varying vec3 vWorldPosition;
    varying vec3 vNormal;

    const vec3 skyColorDay = vec3(0.3, 0.6, 1.0);
    const vec3 skyColorNight = vec3(0.05, 0.05, 0.1);
    const vec3 sunColor = vec3(1.0, 0.9, 0.7);
    const float sunSize = 0.04;
    const float atmosphereThickness = 0.5;

    float rayleigh(float cos) {
      return 0.5 * (1.0 + cos * cos);
    }

    vec3 getAtmosphericScattering(vec3 rayDir, vec3 sunDir) {
      float cosTheta = dot(rayDir, sunDir);
      float rayleighPhase = rayleigh(cosTheta);
      
      float sunHeight = sunDir.y * 0.5 + 0.5;
      vec3 skyColor = mix(skyColorNight, skyColorDay, smoothstep(-0.1, 0.1, sunHeight));
      
      float sunDot = clamp(dot(rayDir, sunDir), 0.0, 1.0);
      vec3 sun = sunColor * pow(sunDot, 1.0 / sunSize);
      
      return mix(skyColor, sun, smoothstep(0.995, 1.0, sunDot)) * rayleighPhase;
    }

    void main() {
      vec3 rayDir = normalize(vWorldPosition);
      vec3 sunDir = normalize(sunPosition);
      
      vec3 color = getAtmosphericScattering(rayDir, sunDir);
      
      // Add stars at night
      if (sunDir.y < 0.0) {
        float stars = pow(fract(sin(dot(rayDir * 100.0, vec3(12.9898, 78.233, 45.164))) * 43758.5453), 20.0);
        stars *= step(0.98, stars); // Only show brightest stars
        color += vec3(stars);
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
};