const canvas = document.querySelector('#optics');
const control = document.querySelector('#glass-control') || document.querySelector('[data-optical-lens]');
const lab = document.querySelector('.lab') || document.querySelector('.bestiary-shell');
const inkValue = document.querySelector('#ink-value');
const cursorOrb = document.querySelector('.cursor-orb');
const isRefractionLab = document.body.dataset.refractionLab === 'true';
const isBestiaryLab = document.body.dataset.bestiaryLab === 'true';
const isMaterialAppLab = document.body.dataset.buildplannerLab === 'true';

const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
if (!gl) throw new Error('WebGL2 est requis pour le prototype optique.');

const vertex = `#version 300 es
in vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`;

const fragment = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 u_resolution;
uniform vec4 u_lens;
uniform vec4 u_lenses[3];
uniform int u_lensCount;
uniform int u_scene;
uniform int u_appearance;
uniform int u_profile;
uniform int u_refractionModel;
uniform float u_refractionLab;
uniform vec2 u_cursor;
uniform float u_cursorActive;
uniform sampler2D u_text;
uniform sampler2D u_background;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float luminance(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
float checkerAt(vec2 px) {
  vec2 cell = floor(px / 52.0);
  return mod(cell.x + cell.y, 2.0);
}

vec3 sourceColor(vec2 uv) {
  vec2 px = uv * u_resolution;
  vec3 col;
  if (u_scene == 0) {
    float check = checkerAt(px);
    // Les dérivées décrivent le pixel après lensing. Quatre taps sur cette
    // empreinte évitent que la grille réfractée saute d'une case à l'autre
    // au niveau d'un arrondi très courbé.
    if (u_refractionLab > .5) {
      vec2 dx = dFdx(px) * .42;
      vec2 dy = dFdy(px) * .42;
      check = .25 * (
        checkerAt(px - dx - dy) + checkerAt(px + dx - dy) +
        checkerAt(px - dx + dy) + checkerAt(px + dx + dy)
      );
    }
    col = mix(vec3(.10, .13, .20), vec3(.84, .87, .94), check);
    col = mix(col, vec3(.17, .44, .94), smoothstep(.0, 1.0, abs(sin(px.y * .021))) * .12);
  } else if (u_scene == 1) {
    col = mix(vec3(.05, .075, .12), vec3(.19, .14, .10), uv.x);
    float verticalDistance = abs(mod(px.x, 142.0) - 72.0);
    float horizontalDistance = abs(mod(px.y, 176.0) - 92.0);
    float vertical = 1.0 - smoothstep(0.0, 2.0, verticalDistance);
    float horizontal = 1.0 - smoothstep(0.0, 2.0, horizontalDistance);
    if (u_refractionLab > .5) {
      float lineAAx = max(1.0, fwidth(px.x));
      float lineAAy = max(1.0, fwidth(px.y));
      vertical = 1.0 - smoothstep(2.0 - lineAAx, 2.0 + lineAAx, verticalDistance);
      horizontal = 1.0 - smoothstep(2.0 - lineAAy, 2.0 + lineAAy, horizontalDistance);
    }
    col += vec3(1.0) * vertical * .72 + vec3(.08, .32, 1.0) * horizontal * .68;
  } else if (u_scene == 2) {
    col = vec3(.80, .84, .92);
    vec4 text = texture(u_text, vec2(uv.x, 1.0 - uv.y));
    col = mix(col, text.rgb, text.a);
  } else if (u_scene == 3) {
    vec2 a = uv - vec2(.26, .30);
    vec2 b = uv - vec2(.74, .70);
    col = vec3(.045, .06, .13);
    col += vec3(.06, .55, 1.0) * exp(-dot(a,a) * 18.0);
    col += vec3(.82, .23, .92) * exp(-dot(b,b) * 13.0);
    col += vec3(1.0, .60, .15) * exp(-dot(uv - vec2(.54,.42), uv - vec2(.54,.42)) * 30.0);
  } else if (u_scene == 4) {
    col = vec3(.965, .975, 1.0);
  } else {
    col = vec3(.012, .016, .026);
  }
  return col;
}

void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 uv = p / u_resolution;
  // La page de réfraction ne change pas le matériau : le fond de base et le
  // tint du rim restent ceux de Matière. Seul l'échantillon déplacé passe par
  // la texture mipmappée.
  vec3 base = sourceColor(uv);

  // Les panneaux ne se chevauchent pas : on applique la même matière au cadre
  // SDF le plus proche. Une capsule historique reste supportée via u_lens.
  vec4 lens = u_lens;
  float nearestLensDistance = 1e6;
  for (int i = 0; i < 3; i++) {
    if (i >= u_lensCount) break;
    vec2 candidateHalfSize = .5 * u_lenses[i].zw;
    float candidateRadius = min(candidateHalfSize.y, 33.0);
    float candidateDistance = sdRoundBox(p - u_lenses[i].xy - .5 * u_lenses[i].zw, candidateHalfSize, candidateRadius);
    if (candidateDistance < nearestLensDistance) {
      nearestLensDistance = candidateDistance;
      lens = u_lenses[i];
    }
  }

  vec2 local = p - lens.xy - .5 * lens.zw;
  vec2 halfSize = .5 * lens.zw;
  float radius = min(halfSize.y, 33.0);
  float d = sdRoundBox(local, halfSize, radius);
  float edgeAA = u_refractionLab > .5 ? max(.75, fwidth(d)) : 1.0;
  float inside = 1.0 - smoothstep(-edgeAA, edgeAA, d);
  float outside = smoothstep(9.0, 0.0, d) * (1.0 - inside);

  vec2 e = vec2(1.0, 0.0);
  vec2 grad = vec2(
    sdRoundBox(local + e.xy, halfSize, radius) - sdRoundBox(local - e.xy, halfSize, radius),
    sdRoundBox(local + e.yx, halfSize, radius) - sdRoundBox(local - e.yx, halfSize, radius)
  );
  vec2 normal = grad / max(length(grad), .0001);
  // Un bevel étroit conserve le « rebond » perceptible au bord au lieu de
  // diffuser le matériau sur toute la hauteur de la capsule.
  float bevel = 1.0 - smoothstep(.5, 11.5, -d);
  float sizeFactor = clamp(halfSize.y / 33.0, .7, 1.3);
  // La transmission reste majoritaire : la capsule doit déplacer l'image,
  // pas la recouvrir d'un voile. L'intensité est concentrée près du bevel.
  float calibratedProfile = .28 * bevel + .72 * bevel * bevel;
  float quarticProfile = bevel * bevel * bevel * bevel;
  float sphericalProfile = sin(bevel * 1.5707963);
  float refractionProfile = u_profile == 1 ? quarticProfile : (u_profile == 2 ? sphericalProfile : calibratedProfile);
  vec2 calibratedOffset = normal * refractionProfile * 17.0 * sizeFactor;
  // Variante de diagnostic : même profil d'épaisseur, mais direction issue
  // d'une pseudo-normale 3D et d'une réfraction inspirée de Snell.
  float pseudoSlope = mix(.16, 1.55, refractionProfile) * bevel;
  vec3 pseudoNormal = normalize(vec3(normal * pseudoSlope, 1.0));
  vec3 transmitted = refract(vec3(0.0, 0.0, -1.0), pseudoNormal, 1.0 / 1.16);
  vec2 snellOffset = -transmitted.xy * 44.0 * sizeFactor;
  vec2 refractPx = u_refractionModel == 1 ? snellOffset : calibratedOffset;
  vec2 refractedPx = p + refractPx;
  vec2 refractedUV = refractedPx / u_resolution;
  vec3 refracted = sourceColor(refractedUV);
  // Les scènes à basse fréquence sont déjà stables et doivent garder leur
  // rendu analytique exact. La texture filtrée sert seulement aux détails
  // durs susceptibles d'aliaser : grille, lignes et texte.
  if (u_refractionLab > .5 && u_scene <= 2) {
    vec2 textureUV = vec2(refractedUV.x, 1.0 - refractedUV.y);
    vec2 gradX = dFdx(textureUV);
    vec2 gradY = dFdy(textureUV);
    refracted = textureGrad(u_background, textureUV, gradX, gradY).rgb;
  }

  // L'apparence ne doit pas basculer à cause d'un seul détail passant sous
  // le centre. Cette première policy emploie la luminance ambiante de la
  // scène ; la vraie analyse locale arrivera avec le pass d'adaptivité.
  float fieldLuma = .28;
  if (u_scene == 2) fieldLuma = .82;
  if (u_scene == 4) fieldLuma = 1.0;
  if (u_scene == 5) fieldLuma = 0.0;
  float lightMaterial = u_appearance == 1 ? 1.0 : (u_appearance == 2 ? 0.0 : smoothstep(.32, .70, fieldLuma));
  vec3 darkMaterial = vec3(.055, .075, .12);
  vec3 lightMaterialColor = vec3(.96, .975, 1.0);
  vec3 material = mix(darkMaterial, lightMaterialColor, lightMaterial);
  float baseOpacity = mix(.18, .13, lightMaterial);
  float opacity = baseOpacity * (.26 + .74 * bevel);

  vec2 keyLight = normalize(vec2(-.62, .78));
  float key = pow(max(0.0, dot(normal, keyLight)), 3.2) * bevel;
  float rimProfile = smoothstep(1.35, .10, abs(d));
  // Même largeur optique, mais davantage d'énergie : le bord reste fin et
  // lisible même lorsqu'il ne fait pas directement face à la key light.
  float rim = rimProfile * (.22 + .88 * key);
  vec2 reflectedUV = clamp((p - normal * 10.0) / u_resolution, vec2(0.0), vec2(1.0));
  vec3 reflectedColor = sourceColor(reflectedUV);
  vec3 reflectionTint = mix(vec3(1.0), min(reflectedColor * 1.35, vec3(1.0)), .46);
  // Sur un champ presque blanc, un reflet blanc ne peut pas dessiner la
  // géométrie. Une fine composante d'encre froide rétablit le contraste ;
  // elle disparaît sur les scènes colorées et sombres.
  vec3 adaptedReflectionTint = mix(reflectionTint, vec3(.10, .15, .24), lightMaterial * .38);
  // Un seul champ lumineux continu : la surface plane en reçoit une trace
  // discrète, que le même champ concentre naturellement sur le bevel. On
  // évite ainsi de juxtaposer un « point intérieur » et un « contour ».
  vec2 cursorDelta = u_cursor - p;
  vec2 cursorLocal = u_cursor - lens.xy - .5 * lens.zw;
  float cursorSurfaceDistance = max(0.0, sdRoundBox(cursorLocal, halfSize, radius));
  float cursorNearSurface = 1.0 - smoothstep(12.0, 250.0, cursorSurfaceDistance);
  float cursorRadius = mix(250.0, 50.0, cursorNearSurface);
  float cursorEnergy = mix(.78, 2.10, cursorNearSurface);
  float cursorField = cursorEnergy * exp(-dot(cursorDelta, cursorDelta) / (2.0 * cursorRadius * cursorRadius));
  // Le bevel est déjà le profil SDF continu : 1 au pixel de frontière,
  // puis 0 à l'intérieur. Il remplace l'ancien anneau de 1 px, qui laissait
  // un espace visible avant le rebond interne.
  float edgeReceiver = pow(bevel, .78);
  float cursorReflection = u_cursorActive * inside * min(cursorField, 1.0);
  vec3 cursorTint = mix(vec3(.10, .72, 1.0), vec3(1.0, .24, .73), smoothstep(-120.0, 120.0, cursorDelta.x));
  // Le contour n'est plus dessiné en blanc puis éclairé « sous » lui. La
  // même lumière teinte sa contribution optique avant son ajout au verre.
  float rimLight = u_cursorActive * cursorField * edgeReceiver;
  vec3 litRimTint = mix(adaptedReflectionTint, cursorTint, clamp(rimLight * .94, 0.0, 1.0));
  // Même source, seconde échelle perceptuelle : à très courte distance, la
  // lumière devient un point spéculaire de grazing sur le bevel. Elle ne
  // peut pas toucher le plateau, ni apparaître de l'autre côté du curseur.
  vec2 cursorDirection = cursorDelta / max(length(cursorDelta), .001);
  float grazing = pow(max(dot(normal, cursorDirection), 0.0), 10.0);
  float closeFocus = 1.0 - smoothstep(8.0, 88.0, cursorSurfaceDistance);
  float edgeHotspot = u_cursorActive * rimProfile * cursorField * grazing * closeFocus;
  float rimEnergy = rim + rimProfile * rimLight * .92 + edgeHotspot * .03;
  vec3 glass = mix(refracted, material, opacity);
  // Les fonds colorés/noirs supportent une addition lumineuse. Sur blanc,
  // cette addition sature : le bord est donc composé par contraste, ce qui
  // rend à la fois sa forme et la couleur du reflet visibles.
  glass += (adaptedReflectionTint * key * .30 + litRimTint * rimEnergy) * (1.0 - lightMaterial);
  float clearRimMix = clamp(rimEnergy * .80, 0.0, .70) * lightMaterial;
  glass = mix(glass, litRimTint, clearRimMix);
  vec3 cursorSurface = cursorTint * .075 + vec3(1.0) * .025;
  glass += cursorSurface * cursorReflection * (1.0 - lightMaterial);
  glass = mix(glass, cursorTint, cursorReflection * .07 * lightMaterial);

  // La tâche spéculaire vit sur la face intérieure du bevel. Son énergie ne
  // participe pas au rim : le contour garde donc sa largeur au survol.
  float innerDepth = max(-d, 0.0);
  // Hors du verre, la normale pointe vers le curseur ; dedans, elle pointe
  // nécessairement à l'opposé. La valeur absolue conserve donc le même halo
  // de surface des deux côtés du contour, sans l'étaler dans le plateau.
  float innerFacing = pow(abs(dot(normal, cursorDirection)), 1.65);
  // Même origine SDF que le contour, avec une pénétration courte dans le verre.
  float innerHaloProfile = exp(-innerDepth * innerDepth / (2.0 * 4.5 * 4.5));
  float innerHalo = u_cursorActive * cursorField * closeFocus * innerFacing * innerHaloProfile * inside;
  glass += cursorTint * innerHalo * .55 + vec3(1.0) * innerHalo * .20;

  float shadow = outside * mix(.12, .065, lightMaterial);
  vec3 shadedBase = base * (1.0 - shadow);
  outColor = vec4(mix(shadedBase, glass, inside), 1.0);
}`;

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

const program = gl.createProgram();
gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));

const buffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
const position = gl.getAttribLocation(program, 'a_position');
const uniforms = Object.fromEntries(['u_resolution','u_lens','u_lenses[0]','u_lensCount','u_scene','u_appearance','u_profile','u_refractionModel','u_refractionLab','u_cursor','u_cursorActive','u_text','u_background'].map(name => [name, gl.getUniformLocation(program, name)]));

const textCanvas = document.createElement('canvas');
const textContext = textCanvas.getContext('2d');
const textTexture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, textTexture);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

const backgroundCanvas = document.createElement('canvas');
const backgroundContext = backgroundCanvas.getContext('2d');
const backgroundTexture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, backgroundTexture);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

const scenes = { grid: 0, lines: 1, text: 2, gradient: 3, white: 4, black: 5 };
const appearances = { auto: 0, light: 1, dark: 2 };
const profiles = { calibrated: 0, quartic: 1, spherical: 2 };
const refractionModels = { calibrated: 0, snell: 1 };
let state = { scene: (isBestiaryLab || isMaterialAppLab) ? 'gradient' : 'grid', appearance: 'auto', profile: 'calibrated', refractionModel: 'calibrated' };
let lensRect = [0, 0, 1, 1];
let lensRects = [lensRect];
let cursor = { x: -1000, y: -1000, active: 0 };

function paintTextTexture() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  textCanvas.width = Math.round(innerWidth * dpr);
  textCanvas.height = Math.round(innerHeight * dpr);
  textContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  textContext.clearRect(0, 0, innerWidth, innerHeight);
  textContext.translate(innerWidth * .48, innerHeight * .46);
  textContext.rotate(-.14);
  textContext.fillStyle = 'rgba(15, 23, 42, .74)';
  textContext.font = '800 clamp(34px, 6vw, 78px) / 1.16 Inter, Segoe UI, sans-serif';
  textContext.textAlign = 'center';
  ['RÉFRACTION', 'CONTINUE', 'SANS RUPTURE'].forEach((line, index) => textContext.fillText(line, 0, (index - 1) * 92));
  gl.bindTexture(gl.TEXTURE_2D, textTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
}

function paintBackgroundTexture() {
  if (!isRefractionLab) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  backgroundCanvas.width = Math.round(innerWidth * dpr);
  backgroundCanvas.height = Math.round(innerHeight * dpr);
  backgroundContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  backgroundContext.clearRect(0, 0, innerWidth, innerHeight);

  if (state.scene === 'grid') {
    const cell = 52;
    for (let y = 0; y < innerHeight + cell; y += cell) {
      for (let x = 0; x < innerWidth + cell; x += cell) {
        backgroundContext.fillStyle = ((x / cell + y / cell) % 2 === 0) ? '#1a2133' : '#d6deef';
        backgroundContext.fillRect(x, y, cell, cell);
      }
    }
    backgroundContext.globalAlpha = .12;
    backgroundContext.strokeStyle = '#2b70f0';
    backgroundContext.lineWidth = 2;
    for (let y = 0; y < innerHeight; y += 48) { backgroundContext.beginPath(); backgroundContext.moveTo(0, y); backgroundContext.lineTo(innerWidth, y); backgroundContext.stroke(); }
    backgroundContext.globalAlpha = 1;
  } else if (state.scene === 'lines') {
    const gradient = backgroundContext.createLinearGradient(0, 0, innerWidth, 0);
    gradient.addColorStop(0, '#0d131f'); gradient.addColorStop(1, '#30251e');
    backgroundContext.fillStyle = gradient; backgroundContext.fillRect(0, 0, innerWidth, innerHeight);
    backgroundContext.lineWidth = 2;
    for (let x = 72; x < innerWidth; x += 142) { backgroundContext.strokeStyle = 'rgba(255,255,255,.72)'; backgroundContext.beginPath(); backgroundContext.moveTo(x, 0); backgroundContext.lineTo(x, innerHeight); backgroundContext.stroke(); }
    for (let y = 92; y < innerHeight; y += 176) { backgroundContext.strokeStyle = 'rgba(30,102,255,.72)'; backgroundContext.beginPath(); backgroundContext.moveTo(0, y); backgroundContext.lineTo(innerWidth, y); backgroundContext.stroke(); }
  } else if (state.scene === 'text') {
    backgroundContext.fillStyle = '#ccd6eb'; backgroundContext.fillRect(0, 0, innerWidth, innerHeight);
    backgroundContext.translate(innerWidth * .48, innerHeight * .54); backgroundContext.rotate(-.14);
    backgroundContext.fillStyle = 'rgba(15,23,42,.74)'; backgroundContext.font = '800 clamp(34px, 6vw, 78px) Inter, Segoe UI, sans-serif'; backgroundContext.textAlign = 'center';
    ['RÉFRACTION', 'CONTINUE', 'SANS RUPTURE'].forEach((line, index) => backgroundContext.fillText(line, 0, (index - 1) * 92));
    backgroundContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  } else if (state.scene === 'gradient') {
    backgroundContext.fillStyle = '#0b0f21'; backgroundContext.fillRect(0, 0, innerWidth, innerHeight);
    const blue = backgroundContext.createRadialGradient(innerWidth * .26, innerHeight * .30, 0, innerWidth * .26, innerHeight * .30, innerWidth * .44);
    blue.addColorStop(0, 'rgba(15,140,255,.95)'); blue.addColorStop(1, 'rgba(15,140,255,0)'); backgroundContext.fillStyle = blue; backgroundContext.fillRect(0, 0, innerWidth, innerHeight);
    const pink = backgroundContext.createRadialGradient(innerWidth * .74, innerHeight * .70, 0, innerWidth * .74, innerHeight * .70, innerWidth * .48);
    pink.addColorStop(0, 'rgba(210,58,235,.86)'); pink.addColorStop(1, 'rgba(210,58,235,0)'); backgroundContext.fillStyle = pink; backgroundContext.fillRect(0, 0, innerWidth, innerHeight);
  } else {
    backgroundContext.fillStyle = state.scene === 'white' ? '#f6f9ff' : '#03050a';
    backgroundContext.fillRect(0, 0, innerWidth, innerHeight);
  }

  gl.bindTexture(gl.TEXTURE_2D, backgroundTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backgroundCanvas);
  gl.generateMipmap(gl.TEXTURE_2D);
}

function updateLensRect() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const controls = [...document.querySelectorAll('[data-optical-lens]')];
  const targets = controls.length ? controls.slice(0, 3) : [control];
  lensRects = targets.filter(Boolean).map((target) => {
    const rect = target.getBoundingClientRect();
    return [rect.left * dpr, (innerHeight - rect.bottom) * dpr, rect.width * dpr, rect.height * dpr];
  });
  lensRect = lensRects[0] || [0, 0, 1, 1];
}

function resolvedInk() {
  if (state.appearance === 'light') return 'dark';
  if (state.appearance === 'dark') return 'light';
  return state.scene === 'white' || state.scene === 'text' ? 'dark' : 'light';
}

function syncUI() {
  const ink = resolvedInk();
  lab.dataset.ink = ink;
  if (inkValue) inkValue.textContent = ink === 'dark' ? 'foncé' : 'clair';
  document.querySelectorAll('[data-scene]').forEach(button => button.classList.toggle('active', button.dataset.scene === state.scene));
  document.querySelectorAll('[data-appearance]').forEach(button => button.classList.toggle('active', button.dataset.appearance === state.appearance));
  document.querySelectorAll('[data-profile]').forEach(button => button.classList.toggle('active', button.dataset.profile === state.profile));
  document.querySelectorAll('[data-refraction-model]').forEach(button => button.classList.toggle('active', button.dataset.refractionModel === state.refractionModel));
  const profileValue = document.querySelector('#profile-value');
  const modelValue = document.querySelector('#model-value');
  if (profileValue) profileValue.textContent = ({ calibrated: 'calibré', quartic: 'quartique', spherical: 'sphérique' })[state.profile];
  if (modelValue) modelValue.textContent = state.refractionModel === 'snell' ? 'pseudo-Snell' : 'calibré';
}

function render() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(innerWidth * dpr);
  const height = Math.round(innerHeight * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width; canvas.height = height;
    gl.viewport(0, 0, width, height);
    paintTextTexture();
    paintBackgroundTexture();
    updateLensRect();
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(uniforms.u_resolution, width, height);
  gl.uniform4f(uniforms.u_lens, ...lensRect);
  const packedLenses = new Float32Array(12);
  lensRects.forEach((rect, index) => packedLenses.set(rect, index * 4));
  gl.uniform4fv(uniforms['u_lenses[0]'], packedLenses);
  gl.uniform1i(uniforms.u_lensCount, lensRects.length);
  gl.uniform1i(uniforms.u_scene, scenes[state.scene]);
  gl.uniform1i(uniforms.u_appearance, appearances[state.appearance]);
  gl.uniform1i(uniforms.u_profile, profiles[state.profile]);
  gl.uniform1i(uniforms.u_refractionModel, refractionModels[state.refractionModel]);
  gl.uniform1f(uniforms.u_refractionLab, isRefractionLab ? 1 : 0);
  gl.uniform2f(uniforms.u_cursor, cursor.x, cursor.y);
  gl.uniform1f(uniforms.u_cursorActive, cursor.active);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, textTexture);
  gl.uniform1i(uniforms.u_text, 0);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, backgroundTexture);
  gl.uniform1i(uniforms.u_background, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

document.querySelectorAll('[data-scene]').forEach(button => button.addEventListener('click', () => { state.scene = button.dataset.scene; syncUI(); paintBackgroundTexture(); render(); }));
document.querySelectorAll('[data-appearance]').forEach(button => button.addEventListener('click', () => { state.appearance = button.dataset.appearance; syncUI(); render(); }));
document.querySelectorAll('[data-profile]').forEach(button => button.addEventListener('click', () => { state.profile = button.dataset.profile; syncUI(); render(); }));
document.querySelectorAll('[data-refraction-model]').forEach(button => button.addEventListener('click', () => { state.refractionModel = button.dataset.refractionModel; syncUI(); render(); }));
addEventListener('pointermove', event => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cursor = { x: event.clientX * dpr, y: (innerHeight - event.clientY) * dpr, active: 1 };
  if (cursorOrb) {
    cursorOrb.style.left = `${event.clientX}px`;
    cursorOrb.style.top = `${event.clientY}px`;
    document.body.classList.add('custom-cursor');
  }
  render();
}, { passive: true });
addEventListener('pointerleave', () => { cursor.active = 0; document.body.classList.remove('custom-cursor'); render(); });
const lensTargets = [...document.querySelectorAll('[data-optical-lens]')];
const observedLensTargets = lensTargets.length ? lensTargets : [control];
const lensObserver = new ResizeObserver(() => { updateLensRect(); render(); });
observedLensTargets.filter(Boolean).forEach((target) => lensObserver.observe(target));
addEventListener('resize', render, { passive: true });
addEventListener('scroll', () => { updateLensRect(); render(); }, { passive: true });
syncUI();
render();
