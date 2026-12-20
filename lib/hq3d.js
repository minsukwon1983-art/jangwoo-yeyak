// 🏛 1번 본부 화면 3D 무대 (2026-12-20, 대표 "3D로 멋지게 한다는 거 아니었어?", "더 멋지게")
// 본보기: 대표가 보낸 3D 홈페이지 릴스 — 제품 하나를 가운데 크게 + 주위를 휘감는 액체(enkywebstudio), 큰 글자 한 단어(grannydev_).
// 무대: 금으로 된 장우 소나무 메달(앞면에 상징이 새겨짐)이 천천히 돌고, 그 둘레를 금빛 양념 리본 5줄이 감아 돌며,
//       리본을 따라 빛 알갱이가 흐르고, 뒤 깊은 곳에 "長宇" 큰 글씨, 앞뒤로 금가루가 떠다닌다. 빛 번짐(블룸).
// 고기는 띄우지 않는다(대표 기준). 마우스를 움직이면 카메라가 살짝 따라온다.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const cv = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
// 그래픽이 끊기면(대표 12/20 "로고가 없어졌네") 스스로 다시 켠다
const note = w => { try { const L = JSON.parse(localStorage.hq3dLog || '[]'); L.push(new Date().toTimeString().slice(0, 8) + ' ' + w); localStorage.hq3dLog = JSON.stringify(L.slice(-20)); } catch (e) {} };
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); note('그래픽 끊김'); setTimeout(() => location.reload(), 1500); });
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, .1, 400);
cam.position.set(0, 0, 60);

/* 배경: 가운데가 따뜻한 어두운 갈색으로 번지는 판 */
{ const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 220, 0, 32, 220, 300); gr.addColorStop(0, '#24170c'); gr.addColorStop(.5, '#0d0906'); gr.addColorStop(1, '#040302');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }
const bgC = document.createElement('canvas'); bgC.width = 1024; bgC.height = 576;
{ const g = bgC.getContext('2d'); const gr = g.createRadialGradient(512, 250, 10, 512, 250, 620);
  gr.addColorStop(0, '#2a1b0d'); gr.addColorStop(.45, '#100b07'); gr.addColorStop(1, '#030202'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 576); }
const bgT = new THREE.CanvasTexture(bgC); bgT.colorSpace = THREE.SRGBColorSpace; scene.background = bgT;

/* 금속이 빛나도록 주변 빛(환경)을 따로 만들어 굽는다 */
{ const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ color: 0x1a120a, side: THREE.BackSide })); es.add(sky);
  const panel = (c, x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  panel(0xffe2b0, -18, 22, 20, 30, 10, 6); panel(0xffc070, 26, 4, 14, 8, 30, 4); panel(0xfff3dc, 0, -20, 26, 40, 6, 2.5); panel(0x8a5a2a, -30, -6, -10, 20, 30, 2);
  scene.environment = pm.fromScene(es, .04).texture; }

/* 빛 */
const key = new THREE.DirectionalLight(0xffe0b0, 2.4); key.position.set(-20, 26, 30); scene.add(key);
const rim = new THREE.DirectionalLight(0xffa040, 2.0); rim.position.set(30, -10, -20); scene.add(rim);
scene.add(new THREE.AmbientLight(0x3a2814, .6));

/* 뒤 큰 "長宇" 글씨는 뺌 (대표 12/20 "별로야, 바보 같은데") */
/* 뒤에서 천천히 흐르는 금빛 안개 (대표 12/20 "조금 더 멋지게") */
const neb = new THREE.Mesh(new THREE.PlaneGeometry(260, 150), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uT: { value: 0 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `varying vec2 vU; uniform float uT;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * n(p); p = p * 2.03 + 1.7; a *= .5; } return v; }
    void main(){ vec2 p = vU * vec2(3.2, 1.8);
      float q = fbm(p + vec2(uT*.018, uT*.01)); float r = fbm(p*1.4 + q*2.2 - vec2(uT*.012, 0.));
      float m = smoothstep(.55, 1., r) * (1. - smoothstep(.15, .75, distance(vU, vec2(.5,.52))) * .35);
      float edge = smoothstep(0., .25, vU.x) * smoothstep(1., .75, vU.x) * smoothstep(0., .3, vU.y) * smoothstep(1., .7, vU.y);
      vec3 c = mix(vec3(.35,.18,.05), vec3(1.,.72,.32), r);
      gl_FragColor = vec4(c * m * .13 * edge, 1.); }` }));
neb.position.z = -60; scene.add(neb);
/* 앞쪽에서 흐릿하게 떠다니는 큰 빛망울 */
const BN = 26, bg2 = new THREE.BufferGeometry(), bp = new Float32Array(BN * 3), bv = new Float32Array(BN);
for (let i = 0; i < BN; i++) { bp[i * 3] = (Math.random() - .5) * 70; bp[i * 3 + 1] = (Math.random() - .5) * 40; bp[i * 3 + 2] = 18 + Math.random() * 22; bv[i] = .3 + Math.random() * .6; }
bg2.setAttribute('position', new THREE.BufferAttribute(bp, 3));
function bokehTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, 'rgba(255,220,160,.35)'); gr.addColorStop(.75, 'rgba(255,210,140,.22)'); gr.addColorStop(.9, 'rgba(255,230,180,.35)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
const bokeh = new THREE.Points(bg2, new THREE.PointsMaterial({ map: bokehTex(), size: 2.2, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending }));
// 빛망울은 회색 얼룩처럼 보여 뺌 (12/20)

/* 뒤 배경을 가끔 가로지르는 금빛 별똥별 */
const stars = [];
function starTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,210,130,0)'); gr.addColorStop(.85, 'rgba(255,230,170,.8)'); gr.addColorStop(1, 'rgba(255,255,240,1)');
  g.fillStyle = gr; g.fillRect(0, 2, 256, 4); return new THREE.CanvasTexture(c); }
const stTex = starTex();
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(22, .35), new THREE.MeshBasicMaterial({ map: stTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.z = -30; scene.add(m); stars.push({ m, life: 0, vx: 0, vy: 0, wait: 2 + i * 3 }); }

/* 무대 묶음 (메달 + 리본) — 화면의 #emb 자리에 맞춘다 */
const stage = new THREE.Group(); scene.add(stage);

/* 금 메달 */
const R = 6.2, TH = 1.1;
const gold = new THREE.MeshStandardMaterial({ color: 0xd9a44e, metalness: 1, roughness: .28 });
const medal = new THREE.Group(); stage.add(medal);
const rimGeo = new THREE.CylinderGeometry(R, R, TH, 128, 1, true); rimGeo.rotateX(Math.PI / 2);
medal.add(new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({ color: 0xc9923f, metalness: 1, roughness: .22 })));
const ring = new THREE.Mesh(new THREE.TorusGeometry(R, TH * .55, 24, 160), new THREE.MeshStandardMaterial({ color: 0xe8b860, metalness: 1, roughness: .18 }));
medal.add(ring);
const img = new Image(); img.src = './jw_pine.png';
img.onload = () => {
  const S = 1024, mk = (bg, fg, glow) => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, S, S); if (glow) { g.shadowColor = fg; g.shadowBlur = glow; }
    g.drawImage(img, S * .03, S * .03, S * .94, S * .94);
    if (fg) { g.globalCompositeOperation = 'source-in'; } return c; };
  // 높낮이(새김): 상징이 있는 곳 = 밝음
  const bc = document.createElement('canvas'); bc.width = bc.height = S; { const g = bc.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    g.filter = 'grayscale(1) brightness(2.2) blur(2px)'; g.drawImage(img, S * .03, S * .03, S * .94, S * .94); }
  // 거칠기: 바탕은 무광(사포질), 상징은 반짝
  const rc = document.createElement('canvas'); rc.width = rc.height = S; { const g = rc.getContext('2d'); g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; g.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
    g.filter = 'grayscale(1) brightness(0) contrast(1)'; g.globalAlpha = .85; g.drawImage(img, S * .03, S * .03, S * .94, S * .94); }
  // 은은하게 스스로 빛나는 결
  const ec = document.createElement('canvas'); ec.width = ec.height = S; { const g = ec.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.globalAlpha = .55; g.drawImage(img, S * .03, S * .03, S * .94, S * .94); }
  const T = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
  const em = T(ec); em.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.MeshStandardMaterial({ color: 0xd7a24a, metalness: 1, roughness: 1, roughnessMap: T(rc), bumpMap: T(bc), bumpScale: 5, emissive: 0x6a4a1c, emissiveMap: em, emissiveIntensity: .55 });
  const front = new THREE.Mesh(new THREE.CircleGeometry(R, 128), face); front.position.z = TH / 2; medal.add(front);
};
/* 뒷면: 장우에프앤비 로고 (대표 12/20 "장우에프앤비 로고는 없어") — 메달이 천천히 돌며 두 회사를 번갈아 보여 준다 */
const img2 = new Image(); img2.src = './jw_fnb_gold.png';
img2.onload = () => {
  const S = 1024, w = S * .74, h = w * img2.height / img2.width, x = (S - w) / 2, y = (S - h) / 2 + S * .02;
  const cvs = f => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); f(g); return c; };
  const bc = cvs(g => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.filter = 'grayscale(1) brightness(3) blur(2px)'; g.drawImage(img2, x, y, w, h);
    g.filter = 'none'; g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.arc(S / 2, S / 2, S * .44, 0, 7); g.stroke(); });
  const rc = cvs(g => { g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, S, S); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; g.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
    g.filter = 'brightness(0)'; g.globalAlpha = .85; g.drawImage(img2, x, y, w, h); g.filter = 'none'; g.strokeStyle = '#000'; g.lineWidth = 14; g.beginPath(); g.arc(S / 2, S / 2, S * .44, 0, 7); g.stroke(); });
  const ec = cvs(g => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.globalAlpha = .6; g.drawImage(img2, x, y, w, h); });
  const T = c => { const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; return tx; };
  const em = T(ec); em.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ color: 0xd7a24a, metalness: 1, roughness: 1, roughnessMap: T(rc), bumpMap: T(bc), bumpScale: 5, emissive: 0x6a4a1c, emissiveMap: em, emissiveIntensity: .6 });
  const back = new THREE.Mesh(new THREE.CircleGeometry(R, 128), mat); back.position.z = -TH / 2; back.rotation.y = Math.PI; medal.add(back);
};

/* 메달 뒤 천천히 도는 빛줄기 + 둥근 후광 (대표 12/20 "조금 더 화려하게") */
function rayTex() { const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(S / 2, S / 2);
  for (let i = 0; i < 36; i++) { g.rotate(Math.PI * 2 / 36); const w = (i % 3 ? .018 : .04) * S, gr = g.createLinearGradient(0, 0, S / 2, 0);
    gr.addColorStop(0, 'rgba(255,225,160,.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(S / 2, -w); g.lineTo(S / 2, w); g.closePath(); g.fill(); }
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, S / 2); rg.addColorStop(0, 'rgba(255,230,170,.9)'); rg.addColorStop(.25, 'rgba(255,190,100,.25)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.fillRect(-S / 2, -S / 2, S, S); return new THREE.CanvasTexture(c); }
const rayMat = new THREE.MeshBasicMaterial({ map: rayTex(), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
const rays = new THREE.Mesh(new THREE.PlaneGeometry(25, 25), rayMat); rays.position.z = -4; stage.add(rays);
const rays2 = new THREE.Mesh(new THREE.PlaneGeometry(19, 19), rayMat.clone()); rays2.material.opacity = .35; rays2.position.z = -3.5; stage.add(rays2);
/* 가끔 메달에서 튀는 금빛 불꽃 */
const SN = 140, sg = new THREE.BufferGeometry(), sp = new Float32Array(SN * 3), sv = new Float32Array(SN * 3), sl = new Float32Array(SN);
sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffe2a0, size: .7, map: dotTex(), transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
stage.add(sparks); let nextBurst = 3;
function burst() { for (let i = 0; i < SN; i++) { const a = Math.random() * Math.PI * 2, r = R * (.9 + Math.random() * .2);
  sp[i * 3] = Math.cos(a) * r; sp[i * 3 + 1] = Math.sin(a) * r; sp[i * 3 + 2] = (Math.random() - .5) * 2; const v = 4 + Math.random() * 9;
  sv[i * 3] = Math.cos(a) * v; sv[i * 3 + 1] = Math.sin(a) * v; sv[i * 3 + 2] = (Math.random() - .5) * 4; sl[i] = 1; } }

/* 금빛 양념 리본 5줄: 메달 둘레를 서로 다른 기울기로 감아 돈다 */
const ribbons = [];
const ribMat = (o) => new THREE.MeshStandardMaterial({ color: 0xf0b957, metalness: .85, roughness: .2, emissive: 0x7a4a12, emissiveIntensity: .7, transparent: true, opacity: o, side: THREE.DoubleSide });
for (let i = 0; i < 5; i++) {
  const pts = [], rr = 8.2 + i * 1.1, wob = .9 + (i % 3) * .5, tilt = [-.42, .3, -.15, .55, -.62][i];
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * rr * 1.12, Math.sin(a * 2 + i) * wob, Math.sin(a) * rr * .8)); }
  const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', .5);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 360, .1 + (i % 3) * .07, 10, true), ribMat(.55 + (i % 2) * .3));
  const g = new THREE.Group(); g.add(tube); g.rotation.set(.32 + tilt * .45, 0, (i - 2) * .14); stage.add(g);
  // 리본을 따라 흐르는 빛 알갱이
  const N = 46, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const pts3 = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe6b0, size: .42, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending, map: dotTex(), sizeAttenuation: true }));
  g.add(pts3);
  ribbons.push({ g, curve, geo, N, sp: (.018 + i * .006) * (i % 2 ? -1 : 1), off: Math.random(), rs: (.04 + i * .01) * (i % 2 ? 1 : -1) });
}
function dotTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,220,160,.8)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

/* 떠다니는 금가루 (앞뒤 깊이) */
const DN = 1600, dg = new THREE.BufferGeometry(), dp = new Float32Array(DN * 3), dv = new Float32Array(DN);
for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - .5) * 140; dp[i * 3 + 1] = (Math.random() - .5) * 80; dp[i * 3 + 2] = -60 + Math.random() * 90; dv[i] = .2 + Math.random(); }
dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xf3cf8a, size: .32, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, map: dotTex() }));
scene.add(dust);

/* 메달 아래 금빛 바닥 고리 (무대 받침) */
const base = new THREE.Mesh(new THREE.RingGeometry(7.5, 7.8, 128), new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: .45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
base.rotation.x = -Math.PI / 2; base.position.y = -9;  // 글씨를 가려서 무대에 안 넣음 (12/20)
const base2 = base.clone(); base2.scale.setScalar(1.6); base2.material = base.material.clone(); base2.material.opacity = .18; 

/* 빛 번짐 */
const comp = new EffectComposer(renderer);
comp.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .85, .6, .74); comp.addPass(bloom);
comp.addPass(new OutputPass());

/* 화면의 #emb 자리에 무대를 맞추기 */
function place() {
  renderer.setSize(innerWidth, innerHeight); comp.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  const e = document.getElementById('emb'); if (!e) return; const r = e.getBoundingClientRect();
  const ny = 1 - 2 * ((r.top + r.height / 2) / innerHeight), h = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
  stage.position.set(0, ny * h, 0);
  const want = r.height / innerHeight * 2 * h;   // #emb 높이 = 메달 지름
  stage.scale.setScalar(want / (R * 2));
}
addEventListener('resize', place); setTimeout(place, 50); setTimeout(place, 800);

let mx = 0, my = 0; addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
const clock = new THREE.Clock(); let acc = 0;
renderer.setAnimationLoop(() => { try {
  const dt = Math.min(.05, clock.getDelta()); acc += dt; if (acc < 1 / 40) return; const t = clock.elapsedTime; acc = 0;
  { const c = t % 18, k = c < 6 ? 0 : c < 9 ? (c - 6) / 3 : c < 15 ? 1 : 1 + (c - 15) / 3; const e = x => x - Math.floor(x); const f = k % 1, s = f * f * (3 - 2 * f);
    medal.rotation.y = (Math.floor(k) + (k % 1 ? s : 0)) * Math.PI + Math.sin(t * .35) * .35; } medal.rotation.x = Math.sin(t * .23) * .08; medal.position.y = Math.sin(t * .6) * .35;
  for (const r of ribbons) { r.g.rotation.y += r.rs * dt; const P = r.geo.attributes.position.array;
    for (let i = 0; i < r.N; i++) { const u = ((i / r.N) + r.off + t * r.sp) % 1, v = r.curve.getPointAt((u + 1) % 1); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    r.geo.attributes.position.needsUpdate = true; }
  for (let i = 0; i < DN; i++) { dp[i * 3 + 1] += dv[i] * dt * .8; if (dp[i * 3 + 1] > 40) dp[i * 3 + 1] = -40; dp[i * 3] += Math.sin(t * .3 + i) * dt * .15; }
  dg.attributes.position.needsUpdate = true;
  // 25초마다 메달과 고리 전체가 크게 한 바퀴 돌며 불꽃 (대표 12/20 "조금 더 멋지게")
  { const c = t % 25, D = 4; if (c < D) { const k = c / D, e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; stage.rotation.y = e * Math.PI * 2; stage.rotation.x = Math.sin(k * Math.PI) * .35;
      bloom.strength = .85 + Math.sin(k * Math.PI) * .6; if (c > D * .45 && c < D * .5 && nextBurst - t > 1) { burst(); sparks.material.opacity = 1; nextBurst = t + 9; } }
    else { stage.rotation.y = 0; stage.rotation.x = 0; bloom.strength = .85; } }
  for (const s of stars) { if (s.life <= 0) { s.wait -= dt; if (s.wait <= 0) { const dir = Math.random() < .5 ? 1 : -1; s.m.position.set(-dir * (40 + Math.random() * 30), 15 + Math.random() * 25, -30 - Math.random() * 20);
        s.vx = dir * (55 + Math.random() * 30); s.vy = -(14 + Math.random() * 10); s.m.rotation.z = Math.atan2(s.vy, s.vx); s.life = 1.6; } s.m.material.opacity = 0; continue; }
    s.life -= dt; s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.material.opacity = Math.min(1, s.life * 1.5) * .9; if (s.life <= 0) s.wait = 3 + Math.random() * 6; }
  rays.rotation.z = t * .05; rays2.rotation.z = -t * .08; rayMat.opacity = .45 + Math.sin(t * .8) * .12;
  if (t > nextBurst) { burst(); nextBurst = t + 7 + Math.random() * 5; sparks.material.opacity = 1; }
  if (sparks.material.opacity > 0) { for (let i = 0; i < SN; i++) { sp[i * 3] += sv[i * 3] * dt; sp[i * 3 + 1] += sv[i * 3 + 1] * dt - dt * 1.5; sp[i * 3 + 2] += sv[i * 3 + 2] * dt; sv[i * 3] *= .97; sv[i * 3 + 1] *= .97; }
    sg.attributes.position.needsUpdate = true; sparks.material.opacity = Math.max(0, sparks.material.opacity - dt * .55); }
  neb.material.uniforms.uT.value = t;
  for (let i = 0; i < BN; i++) { bp[i * 3 + 1] += bv[i] * dt * .6; bp[i * 3] += Math.sin(t * .2 + i) * dt * .4; if (bp[i * 3 + 1] > 22) bp[i * 3 + 1] = -22; }
  bg2.attributes.position.needsUpdate = true; bokeh.material.opacity = .13 + Math.sin(t * .5) * .04;
  cam.position.z = 60 - Math.sin(t * .09) * 2.2;
  base.material.opacity = .32 + Math.sin(t * 1.2) * .12;
  cam.position.x += (mx * 6 - cam.position.x) * .03; cam.position.y += (-my * 3.5 - cam.position.y) * .03; cam.lookAt(cam.position.x * .6, cam.position.y * .6, 0);
  comp.render(); window.__hq3dAt = Date.now();
  } catch (err) { console.error('3D 멈춤', err); note('멈춤 ' + err.message); renderer.setAnimationLoop(null); setTimeout(() => location.reload(), 3000); }
});
