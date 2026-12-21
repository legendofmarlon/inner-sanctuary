/**
 * Inner Sanctuary — Real-Time 3D Volumetric Freedom Sky (WebGL/GLSL)
 * Dependency-free, endless FBM volumetric cloud flight with golden sun scattering,
 * turquoise-azure-coral gradients, floating air motes, mouse tilt & scroll parallax.
 * Zero transform on body so position:fixed stays locked.
 */
(function () {
  'use strict';

  const VERT_SRC = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uScroll;

    // Fast smooth 2D hash + value noise for silky 60fps clouds
    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.52;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.04 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes.xy;
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes.xy) / min(uRes.x, uRes.y);

      // Gentle mouse tilt + scroll parallax camera offset
      vec2 cam = (uMouse - 0.5) * 0.28 + vec2(0.0, -uScroll * 0.00035);
      p += cam;

      // Vibrant Freedom Sky Base Gradient (deep sapphire zenith -> luminous azure -> turquoise -> warm peach/gold horizon)
      vec3 zenith   = vec3(0.05, 0.24, 0.52);
      vec3 azure    = vec3(0.10, 0.50, 0.82);
      vec3 turq     = vec3(0.24, 0.78, 0.82);
      vec3 peach    = vec3(0.99, 0.66, 0.48);
      vec3 goldGlow = vec3(1.00, 0.88, 0.56);

      float h = clamp(uv.y + cam.y * 0.25, 0.0, 1.0);
      vec3 sky = mix(peach, turq, smoothstep(0.0, 0.34, h));
      sky = mix(sky, azure, smoothstep(0.28, 0.68, h));
      sky = mix(sky, zenith, smoothstep(0.62, 1.05, h));

      // Warm sun orb & radiant god-ray glow
      vec2 sunPos = vec2(0.46 + (uMouse.x - 0.5) * 0.08, 0.24 + (uMouse.y - 0.5) * 0.05);
      float sunDist = length(p - sunPos);
      float sunCore = exp(-sunDist * 6.5);
      float sunHalo = exp(-sunDist * 1.9);
      sky += goldGlow * sunHalo * 0.55;
      sky += vec3(1.0, 0.96, 0.86) * sunCore * 0.95;

      // Endless 3D Perspective Cloud Tunnel (lower deck flying toward viewer)
      float planeY = max(0.08, 0.58 - uv.y * 0.52);
      vec2 cloudUv = vec2(p.x / planeY, (1.15 / planeY) - uTime * 0.42);
      float d1 = fbm(cloudUv * 0.75 + vec2(0.0, uTime * 0.06));
      float d2 = fbm(cloudUv * 1.45 - vec2(uTime * 0.09, -uTime * 0.12));
      float cloud = smoothstep(0.36, 0.78, d1 * 0.68 + d2 * 0.42);
      float horizonFade = smoothstep(0.0, 0.28, 1.0 - abs(uv.y - 0.42) * 1.65);

      // Sun-kissed cloud lighting (warm amber/gold rim, soft lavender-teal shadow belly)
      float lit = smoothstep(0.32, 0.85, fbm(cloudUv * 0.75 - normalize(sunPos + 0.001) * 0.22));
      vec3 cloudShadow = mix(vec3(0.28, 0.46, 0.68), vec3(0.56, 0.44, 0.64), 0.35);
      vec3 cloudLight  = mix(vec3(1.00, 0.96, 0.90), vec3(1.00, 0.82, 0.56), 0.45);
      vec3 cloudCol = mix(cloudShadow, cloudLight, lit * 0.82 + sunHalo * 0.28);

      sky = mix(sky, cloudCol, cloud * horizonFade * 0.86);

      // Upper airy wisps drifting smoothly across open zenith
      vec2 wispUv = vec2(p.x * 1.35 + uTime * 0.055, p.y * 1.9 - uTime * 0.025);
      float wisp = smoothstep(0.48, 0.86, fbm(wispUv));
      float upperMask = smoothstep(0.35, 0.85, h);
      sky = mix(sky, mix(vec3(0.95, 0.98, 1.0), goldGlow, 0.25), wisp * upperMask * 0.42);

      // Diagonal golden god rays gently shimmering through the clouds
      float rayAngle = atan(p.y - sunPos.y, p.x - sunPos.x);
      float rays = pow(max(0.0, sin(rayAngle * 7.0 + uTime * 0.25) * 0.5 + 0.5), 4.0);
      rays *= exp(-sunDist * 1.45);
      sky += goldGlow * rays * 0.20;

      // Floating luminous air motes drifting upward & forward
      vec2 moteUv = uv * vec2(12.0, 8.0);
      vec2 mi = floor(moteUv);
      vec2 mf = fract(moteUv) - 0.5;
      float mh = hash(mi);
      vec2 mp = vec2(sin(uTime * 0.6 + mh * 6.28), cos(uTime * 0.45 + mh * 12.0)) * 0.3;
      float mote = smoothstep(0.14, 0.015, length(mf - mp)) * step(0.84, mh);
      sky += goldGlow * mote * 0.65;

      // Subtle atmospheric film tone + soft zenith edge vignette for readability
      sky = pow(max(sky, vec3(0.0)), vec3(0.96));
      float vig = smoothstep(1.35, 0.35, length(uv - vec2(0.5, 0.52)));
      sky *= mix(0.88, 1.0, vig);

      gl_FragColor = vec4(sky, 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[air-sky-3d] Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function mountAirSky3D(canvasId) {
    const canvas = document.getElementById(canvasId || 'airSky3dCanvas');
    if (!canvas) return null;

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) {
      console.warn('[air-sky-3d] WebGL unavailable.');
      return null;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('[air-sky-3d] Link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uScroll = gl.getUniformLocation(prog, 'uScroll');

    let targetX = 0.5, targetY = 0.5;
    let curX = 0.5, curY = 0.5;
    let speed = 1.0;
    let rafId = null;
    let lastTs = performance.now();
    let elapsed = 0;

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }

    function render(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      if (!document.hidden && !reduced) {
        elapsed += dt * speed;
      }
      curX += (targetX - curX) * 0.05;
      curY += (targetY - curY) * 0.05;

      resize();
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, curX, curY);
      gl.uniform1f(uScroll, window.scrollY || 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reduced) rafId = window.requestAnimationFrame(render);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX / Math.max(1, window.innerWidth);
        targetY = 1.0 - e.clientY / Math.max(1, window.innerHeight);
      },
      { passive: true }
    );

    resize();
    rafId = window.requestAnimationFrame(render);

    return {
      setSpeed(s) {
        speed = Math.max(0.1, Math.min(3.0, Number(s) || 1.0));
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  window.mountAirSky3D = mountAirSky3D;
})();
