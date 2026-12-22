// Final look: a gentle split of cool shade and warm light at dusk and at night, a hint of vignette, a green or red flash on right and
// wrong answers; colour fringes and radial blur at the edges only when the car is very fast; a few drops on the lens in the rain.
// Everything that is off costs nothing: on a dry road at normal speed a pixel reads the picture once.
uniform sampler2D tDiffuse;
uniform float uTime, uSpeed, uFlash, uNight, uDusk, uRain, uAspect, uRainY;
uniform vec3 uFlashColor;
varying vec2 vUv;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// a grid of cells, some holding a drop that swells, slips a little and fades: how it bends the picture, and a rim highlight
vec3 drops(vec2 uv, float scale, float t, float amount) {
  vec2 g = vec2(uv.x * uAspect, uv.y) * scale;
  vec2 id = floor(g), f = fract(g) - 0.5;
  float r = h(id + scale);
  if (r > amount) return vec3(0.0);
  float life = fract(t * (0.1 + 0.08 * h(id + 2.7)) + r * 9.0);
  vec2 p = vec2(h(id + 4.1) - 0.5, h(id + 8.3) - 0.5) * 0.5 - vec2(0.0, life * life * 0.25);
  float rad = (0.1 + 0.1 * h(id + 1.9)) * smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.6, 1.0, life));
  vec2 d = (f - p) * vec2(1.0, 0.85);
  float m = smoothstep(rad, rad * 0.7, length(d));
  return vec3(d * m / max(rad, 1e-3), m * smoothstep(0.0, rad, length(d - vec2(-0.03, 0.03))));
}
void main() {
  vec2 uv = vUv, c = uv - 0.5;
  float r = length(c), rim = 0.0;
  if (uRain > 0.01) {
    // the drops keep to the edges of the picture: the middle is where the answers are read
    vec3 da = drops(vUv, 12.0, uTime, 0.3 * uRain) * smoothstep(0.24, 0.5, r) * smoothstep(uRainY - 0.015, uRainY + 0.015, vUv.y);
    uv -= da.xy * 0.012 * (1.0 - 0.6 * uSpeed); rim = da.z;
  }
  vec3 col = texture2D(tDiffuse, uv).rgb;
  if (uSpeed > 0.01) {
    float ca = uSpeed * 0.003 * r;
    col.r = texture2D(tDiffuse, uv - c * ca).r; col.b = texture2D(tDiffuse, uv + c * ca).b;
    float k = smoothstep(0.34, 0.74, r) * uSpeed;
    if (k > 0.01) { vec3 b = vec3(0.0); for (int i = 1; i < 6; i++) b += texture2D(tDiffuse, uv - c * (float(i) / 5.0) * 0.036 * uSpeed).rgb; col = mix(col, b / 5.0, k); }
  }
  col += rim * 0.03;
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722)), hi = smoothstep(0.08, 0.7, l);
  col *= mix(vec3(1.0), mix(vec3(0.95, 0.99, 1.07), vec3(1.04, 1.0, 0.95), hi), uNight * 0.6);
  col *= mix(vec3(1.0), mix(vec3(0.97, 0.97, 1.05), vec3(1.03, 1.0, 0.96), hi), uDusk * 0.6);
  col = mix(vec3(l), col, 1.06);
  col *= 1.0 - smoothstep(0.55, 1.0, r) * (0.1 + 0.1 * uNight);
  col += uFlashColor * uFlash * (0.1 + r * 0.7);
  gl_FragColor = vec4(col, 1.0);
}
