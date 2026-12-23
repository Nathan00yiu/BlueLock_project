/**
 * Custom GLSL shaders for the BLUE LOCK: PEAK MOMENTS WebGL Ego Aura Particle System.
 *
 * Architecture:
 * - 15,000–25,000 additive-blended WebGL points forming a swirling vertical ego-flame silhouette.
 * - GPU vertex shader computes 3D curl-noise turbulence, vortex flame rise, and smooth aura color morphing.
 * - CPU spring-damped impulse buffer (stiffness ~0.08, damping ~0.88) feeds `aDisplacement` + `aImpulseEnergy`
 *   so cursor velocity triggers sharp radial electric repulsion and crisp elastic snap-back.
 */

export const AURA_VERTEX_SHADER = /* glsl */ `
  precision highp float;

  attribute float aPhase;
  attribute float aSize;
  attribute float aRadius;
  attribute float aHeightNorm;
  attribute vec3 aDisplacement;
  attribute float aImpulseEnergy;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTurbulence;
  uniform float uSpeed;
  uniform float uVortexStrength;
  uniform float uCurlScale;
  uniform float uEmberIntensity;
  uniform float uScrollShift;
  uniform float uReducedMotion;

  varying float vHeightNorm;
  varying float vEnergy;
  varying float vFlicker;
  varying float vCoreDist;

  // --- Compact 3D Simplex Noise for Curl-Noise Turbulence ---
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  // Divergence-free curl approximation via finite differences
  vec3 curlNoise(vec3 p) {
    const float e = 0.12;
    vec3 dx = vec3(e, 0.0, 0.0);
    vec3 dy = vec3(0.0, e, 0.0);
    vec3 dz = vec3(0.0, 0.0, e);

    float n1 = snoise(p + dy) - snoise(p - dy);
    float n2 = snoise(p + dz) - snoise(p - dz);
    float n3 = snoise(p + dz) - snoise(p - dz);
    float n4 = snoise(p + dx) - snoise(p - dx);
    float n5 = snoise(p + dx) - snoise(p - dx);
    float n6 = snoise(p + dy) - snoise(p - dy);

    return normalize(vec3(n1 - n2, n3 - n4, n5 - n6) + 1e-5);
  }

  void main() {
    float motionMul = 1.0 - uReducedMotion * 0.85;
    float t = uTime * uSpeed * motionMul;

    // Continuous vertical ego-flame rise looping cleanly inside [-3.2, 3.4]
    float life = fract(aHeightNorm + t * (0.14 + 0.08 * fract(aPhase * 1.73)));
    float yPos = mix(-3.1, 3.5, life);

    // Tapered vertical flame silhouette: dense core at base, flaring waist, razor-sharp spire tip
    float waist = sin(life * 3.14159265);
    float spireTaper = pow(1.0 - life, 0.68);
    float radiusEnvelope = (0.32 + 1.15 * waist) * (0.45 + 0.9 * spireTaper);

    // Swirling vortex rotation around Y axis
    float swirlAngle = aPhase * 6.2831853 + life * (3.6 * uVortexStrength) - t * (0.85 * uVortexStrength);
    float radialDist = aRadius * radiusEnvelope;

    vec3 basePos = vec3(
      cos(swirlAngle) * radialDist,
      yPos,
      sin(swirlAngle) * radialDist * 0.72
    );

    // Curl-noise flame turbulence (stronger toward flame tips and outer corona)
    vec3 noiseCoord = basePos * (0.55 * uCurlScale) + vec3(0.0, -t * 0.65, t * 0.22);
    vec3 curl = curlNoise(noiseCoord);
    float turbWeight = (0.16 + 0.58 * life) * uTurbulence * motionMul;
    vec3 displaced = basePos + curl * turbWeight;

    // Subtle scroll-driven horizontal shift so canvas breathes behind moment panels
    displaced.x += uScrollShift;

    // Add spring-damped pointer repulsion displacement from CPU physics buffer
    displaced += aDisplacement;

    // Electric spark flicker
    float flicker = 0.68 + 0.32 * sin(t * 7.5 + aPhase * 43.0);
    vHeightNorm = life;
    vEnergy = clamp(aImpulseEnergy * 1.4, 0.0, 1.5);
    vFlicker = flicker * uEmberIntensity;
    vCoreDist = clamp(aRadius / 1.45, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Sharp needle/ember point scaling with energy boost when scattered by cursor
    float sizeBoost = 1.0 + vEnergy * 0.95;
    float tipFade = smoothstep(0.0, 0.1, life) * (1.0 - smoothstep(0.78, 1.0, life));
    float computedSize = aSize * sizeBoost * (0.45 + 0.55 * tipFade) * uPixelRatio;

    gl_PointSize = clamp(computedSize * (8.5 / max(-mvPosition.z, 1.2)), 1.0, 32.0);
  }
`;

export const AURA_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uOpacity;

  varying float vHeightNorm;
  varying float vEnergy;
  varying float vFlicker;
  varying float vCoreDist;

  void main() {
    // Centered coordinates in [-1, 1]
    vec2 uv = gl_PointCoord * 2.0 - 1.0;

    // Sharp diamond/electric spark kernel (high-contrast manga ink + plasma core)
    float diamond = abs(uv.x) * 1.15 + abs(uv.y) * 0.78;
    float radial = length(uv);
    float sparkMask = mix(diamond, radial, 0.35);

    if (sparkMask > 1.0) discard;

    // Razor-sharp hot core + tight electric halo
    float core = pow(max(0.0, 1.0 - sparkMask), 3.2);
    float spike = pow(max(0.0, 1.0 - abs(uv.x) * 2.8) * max(0.0, 1.0 - abs(uv.y) * 0.95), 2.5);
    float alpha = clamp((core * 1.1 + spike * 0.55) * vFlicker, 0.0, 1.0);

    // Fade gently at flame origin and tip
    float verticalFade = smoothstep(0.0, 0.12, vHeightNorm) * (1.0 - smoothstep(0.82, 1.0, vHeightNorm));
    alpha *= verticalFade * uOpacity;

    // Color ramp: deep secondary corona -> vibrant primary ego accent -> stark manga white core
    vec3 auraMix = mix(uPrimaryColor, uSecondaryColor, clamp(vCoreDist * 0.8 + vHeightNorm * 0.35, 0.0, 1.0));
    float whiteHot = smoothstep(0.55, 0.95, core) * 0.75 + clamp(vEnergy * 0.55, 0.0, 0.85);
    vec3 finalColor = mix(auraMix, vec3(0.96, 0.98, 1.0), clamp(whiteHot, 0.0, 0.92));

    gl_FragColor = vec4(finalColor * (1.15 + vEnergy * 0.65), alpha);
  }
`;
