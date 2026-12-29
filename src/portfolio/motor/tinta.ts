export const VERTICE = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/** As cores que só nascem do movimento. A prancheta da capa mostra as mesmas. */
export const ESPECTRO = [
  { nome: "Azul", rgb: [0.06, 0.24, 1] },
  { nome: "Violeta", rgb: [0.47, 0.16, 1] },
  { nome: "Coral", rgb: [1, 0.22, 0.44] },
  { nome: "Âmbar", rgb: [1, 0.7, 0.26] },
];
const [AZUL, VIOLETA, CORAL, AMBAR] = ESPECTRO.map(({ rgb }) => `vec3(${rgb.map((v) => v.toFixed(2)).join(", ")})`);

/** O desenho das lâminas. Este mesmo texto é o que aparece no verso da capa. */
export const FRAGMENTO = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform sampler2D uFita;     // ângulo de cada nó, e se ele está parado
uniform sampler2D uFrente, uVerso, uProxima, uOutroVerso, uDepois;
uniform vec2 uTela;
uniform ivec2 uMalha;
uniform float uLargura, uPasso, uZero;
out vec4 cor;

const float PI = 3.14159265;
const vec3 LUZ = vec3(-0.539, -0.441, 0.686);

float no(int c, int i) {
  return texelFetch(uFita, clamp(ivec2(c, i), ivec2(0), uMalha - 1), 0).r;
}

// ângulo da lâmina c na altura y, sem quinas entre um nó e outro
float angulo(int c, float y) {
  float f = y / uPasso, t = fract(f);
  int i = int(floor(f));
  float a = no(c, i - 1), b = no(c, i), d = no(c, i + 1), e = no(c, i + 2);
  return b + 0.5 * t * (d - a + t * (2.0 * a - 5.0 * b + 4.0 * d - e
       + t * (3.0 * (b - d) + e - a)));
}

// a cor só nasce do movimento: azul, violeta, coral, âmbar
vec3 espectro(float a) {
  vec3 c = mix(${AZUL}, ${VIOLETA}, smoothstep(0.08, 0.42, a));
  c = mix(c, ${CORAL}, smoothstep(0.42, 0.72, a));
  return mix(c, ${AMBAR}, smoothstep(0.74, 1.0, a));
}

vec3 lado(float andar, vec2 uv, vec2 gx, vec2 gy) {
  if (andar < -0.5) return textureGrad(uVerso, uv, gx, gy).rgb;
  if (andar < 0.5) return textureGrad(uFrente, uv, gx, gy).rgb;
  if (andar < 1.5) return textureGrad(uVerso, uv, gx, gy).rgb;
  if (andar < 2.5) return textureGrad(uProxima, uv, gx, gy).rgb;
  if (andar < 3.5) return textureGrad(uOutroVerso, uv, gx, gy).rgb;
  return textureGrad(uDepois, uv, gx, gy).rgb;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uTela.y - gl_FragCoord.y);
  int c = int(p.x / uLargura);
  if (texelFetch(uFita, clamp(ivec2(c, int(p.y / uPasso)), ivec2(0), uMalha - 1), 0).g > 0.5) {
    cor = vec4(0.0);         // lâmina parada: quem aparece é a página
    return;
  }

  float meio = uLargura * 0.5, centro = (float(c) + 0.5) * uLargura, x = p.x - centro;
  float a = angulo(c, p.y), esq = angulo(c - 1, p.y), dir = angulo(c + 1, p.y);
  if (max(abs(a - uZero), max(abs(esq - uZero), abs(dir - uZero))) < 0.08) {
    cor = vec4(0.0);         // quase parada: a página é mais nítida que a cópia
    return;
  }
  float co = cos(a), se = sin(a);
  float vira = 1.0 - abs(co), quieta = smoothstep(0.0, 0.06, vira);

  // de cada ponto da tela para o ponto da lâmina, com perspectiva
  float longe = uLargura * 2.6, s = x * longe / (longe * co + x * se);
  float borda = meio * abs(co) / (1.0 - sign(x * co) * meio * se / longe) - abs(x);
  float dentro = mix(1.0, clamp(borda + 0.5, 0.0, 1.0), step(0.0008, vira));

  float andar = floor(a / PI + 0.5), par = 1.0 - 2.0 * mod(abs(andar), 2.0);
  vec2 uv = vec2(centro + s * par, p.y) / uTela;
  vec3 tinta = lado(andar, uv, vec2(1.0 / max(abs(co), 0.12), 0.0) / uTela, vec2(0.0, 1.0) / uTela);

  // a fita torce entre um nó e outro, e a luz corre por ela
  float torce = (angulo(c, p.y + 3.0) - angulo(c, p.y - 3.0)) / 6.0;
  vec3 n = normalize(vec3(-se, 0.0, co) * sign(co) + vec3(s / meio * 0.10 * quieta, torce * s * 0.55, 0.0));
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  float luz = clamp(dot(n, LUZ) / LUZ.z, 0.0, 1.15), inclina = 1.0 - abs(n.z);
  vec3 meia = normalize(LUZ + vec3(0.0, 0.0, 1.0));
  float brilho = max(pow(max(dot(n, meia), 0.0), 46.0) - pow(meia.z, 46.0), 0.0);
  vec3 reflexo = espectro(clamp(0.34 + 0.50 * r.x + 0.30 * r.y + (uv.x - 0.5) * 0.62, 0.0, 1.0));

  vec3 frente = tinta * mix(1.0, mix(0.50, 1.04, luz), quieta);
  frente = mix(frente, frente * (0.55 + 0.75 * reflexo), quieta * smoothstep(0.08, 0.70, inclina) * 0.7);
  float faixa = smoothstep(0.02, 0.40, inclina) * smoothstep(1.02, 0.42, inclina);
  vec3 verso = tinta * mix(1.0, 0.86, quieta) + reflexo * faixa * quieta;
  vec3 face = mix(verso, frente, par * 0.5 + 0.5) + brilho * quieta * 0.5;

  // a espessura da lâmina pega um fio de luz
  float fio = smoothstep(0.055 * uLargura * abs(se) + 1.2, 0.0, borda) * quieta * abs(se);
  face = mix(face, vec3(0.86, 0.88, 0.93), fio * 0.5);

  // vizinhas abertas fazem sombra nas fechadas
  float sombra = (1.0 - abs(cos(esq))) * smoothstep(1.0, 0.35, (x + meio) / meio)
               + (1.0 - abs(cos(dir))) * smoothstep(1.0, 0.35, (meio - x) / meio);
  face *= 1.0 - 0.22 * clamp(sombra, 0.0, 1.0);
  // fresta estreita tem a cor da página na sombra; a larga mostra o escuro de trás
  vec3 fundo = mix(tinta * 0.42, vec3(0.028, 0.030, 0.038), smoothstep(0.12, 0.60, vira));
  vec3 vao = fundo * (0.4 + 0.6 * abs(x) / meio);
  cor = vec4(mix(vao, face, dentro), 1.0);
}`;
