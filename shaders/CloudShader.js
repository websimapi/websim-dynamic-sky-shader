import * as THREE from 'three';

export const CloudShader = {
  uniforms: {
    time: { value: 0 },
    sunPosition: { value: new THREE.Vector3(0, 1, 0) },
    windSpeed: { value: 0.2 }
  },

  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform float time;
    uniform vec3 sunPosition;
    uniform float windSpeed;
    
    varying vec2 vUv;
    varying vec3 vPosition;

    // Simplex noise functions
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

    float snoise(vec2 v) {
      const vec4 C = vec4(0.211324865405187,
                         0.366025403784439,
                        -0.577350269189626,
                         0.024390243902439);
      
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1;
      i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                      + i.x + vec3(0.0, i1.x, 1.0));
                      
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m*m;
      m = m*m;
      
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      vec2 windOffset = vec2(time * windSpeed, 0.0);
      float noise1 = snoise((vUv + windOffset) * 4.0);
      float noise2 = snoise((vUv - windOffset) * 8.0);
      float noise3 = snoise((vUv + windOffset * 0.5) * 16.0);
      
      float cloud = noise1 * 0.5 + noise2 * 0.25 + noise3 * 0.25;
      cloud = smoothstep(0.4, 0.6, cloud);
      
      vec3 sunDir = normalize(sunPosition);
      float sunInfluence = max(0.0, dot(vec3(0.0, 1.0, 0.0), sunDir));
      vec3 cloudColor = mix(vec3(0.2, 0.2, 0.3), vec3(1.0), sunInfluence);
      
      gl_FragColor = vec4(cloudColor, cloud * 0.8);
    }
  `
};