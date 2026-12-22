// Sky dome: a clean three-step gradient, a small sun or moon, stars, and soft cumulus with lit tops and shaded, flat bases.
// Colours are written as they should appear on screen. The clouds are laid out round the horizon (that is the part of the sky the
// driver sees) and come from a picture painted at the start: three fetches a pixel instead of the sixty hashes the old clouds took.
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uDark;
uniform float uNight; uniform float uCloud; uniform float uTime; uniform float uDim; uniform float uLin;
uniform sampler2D tSoft, tCloud;
varying vec3 vDir;

float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 soft(vec2 p) { return textureLod(tSoft, p, 0.0).rg; }

// the open sky at this direction; skyline.frag and the mountains fade into the same colours
vec3 skyBase(vec3 d, vec3 sunDir, float dusk) {
  float h = max(d.y, 0.0);
  vec3 c = mix(mix(uHor, uMid, smoothstep(0.0, 0.2, h)), uTop, smoothstep(0.1, 0.7, h));
  float az = 0.5 + 0.5 * dot(normalize(d.xz + 1e-4), normalize(sunDir.xz + 1e-4));
  return mix(c, uSunCol, dusk * pow(az, 10.0) * exp(-h * 8.0) * 0.6);
}

void main() {
  vec3 d = normalize(vDir), sunDir = normalize(uSun);
  float sd = max(dot(d, sunDir), 0.0);
  float dusk = clamp(1.0 - abs(uNight - 0.35) / 0.3, 0.0, 1.0);          // 1 at sunset, 0 at noon and at night
  vec3 col = skyBase(d, sunDir, dusk);

  // sun or moon: a small disc in a soft halo
  float clear = 1.0 - uCloud;
  col = mix(col, uSunCol, clamp(pow(sd, 700.0) * 0.55 + pow(sd, 60.0) * 0.28, 0.0, 1.0) * clear);
  col = mix(col, mix(uSunCol, vec3(1.0, 0.985, 0.94), 0.75), smoothstep(0.9990, 0.9993, sd) * smoothstep(0.1, 0.6, clear));

  if (uNight > 0.5 && d.y > 0.03) {
    vec2 sp = d.xz / (d.y + 0.35) * 70.0; float s = hash(floor(sp)); vec2 sf = fract(sp) - 0.5;
    col += vec3(0.85, 0.92, 1.0) * step(0.965, s) * smoothstep(0.2, 0.03, length(sf)) * smoothstep(0.5, 1.0, uNight) * (0.55 + 0.3 * sin(uTime * 1.7 + s * 40.0)) * smoothstep(0.05, 0.3, d.y) * clear;
  }

  if (d.y > 0.0) {
    float az = atan(d.x, -d.z) / 6.28318530718 + 0.5, e = d.y / max(length(d.xz), 1e-3);
    vec3 lit = mix(mix(vec3(0.925, 0.94, 0.955), vec3(0.985, 0.8, 0.64), dusk), vec3(0.36, 0.42, 0.53), smoothstep(0.5, 1.0, uNight));
    vec3 shade = mix(mix(vec3(0.66, 0.77, 0.9), vec3(0.76, 0.55, 0.6), dusk), vec3(0.17, 0.215, 0.31), smoothstep(0.5, 1.0, uNight));
    vec2 cp = d.xz / (d.y + 0.22);
    // thin high streaks behind the heaps
    float thin = soft(cp * vec2(0.09, 0.34) + uTime * 0.0004).r;
    col = mix(col, mix(col, lit, 0.5), smoothstep(0.5, 0.95, thin) * smoothstep(0.12, 0.45, d.y) * clear);
    vec2 cl = textureLod(tCloud, vec2(az * 2.0 + uTime * 0.00035, e / 0.72), 0.0).rg;
    float cov = smoothstep(0.26, 0.66, cl.g) * step(e, 0.72) * smoothstep(0.0, 0.03, e);
    vec3 cc = mix(shade, lit, smoothstep(0.36, 0.95, cl.r));
    col = mix(col, mix(cc, uHor, 0.5 * exp(-e * 9.0)), cov * (1.0 - 0.7 * uCloud) * 0.96);
    // bad weather: one even blanket with soft folds
    float fold = soft(cp * 0.13 + uTime * 0.0015).r * 0.6 + soft(cp * 0.31 - uTime * 0.001).g * 0.4;
    col = mix(col, mix(uTop, uHor, 0.35 + 0.65 * smoothstep(0.25, 0.8, fold)), smoothstep(0.35, 0.75, uCloud) * smoothstep(0.0, 0.12, d.y) * 0.85);
  }
  col = mix(uDark, col, uDim);
  if (uLin > 0.5) col = pow(max(col, vec3(0.0)), vec3(2.2));   // baking the reflection map: light, not display colours
  gl_FragColor = vec4(col, 1.0);
}
