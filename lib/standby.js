/* 🛰 4대 동시 대기화면 v5 (대표 2026-12-11 "심장 누르면 1,2,3,4번이 버버버버 대기화면", "누가 봐도 멋있게", "끊겨")
   - 어느 화면이든 가운데 심장을 누르면 /api/show → tools/자비스쇼.ps1 이 standby.json 을 켜고/끔
     (끌 때는 쇼 도구가 /api/recheck 로 진짜 점검을 한 번 하고, 결과·시작 시각 t0 를 네 화면에 똑같이 나눠 줌)
   - 모든 화면이 같은 시계(t0)로 움직인다. 목소리·소리는 2번 화면 한 곳만.
   - 점검 장면: 리액터 안 0→100%, 둘레 묶음 노드에 빛줄기 연결, 왼쪽 점검 기록, 오른쪽 지금 점검 중. 표시는 진짜 점검 값만.
   - 끊김 방지: 돌아가는 고리는 각자 div 로 나눠 그래픽카드가 돌림(transform), 번짐 필터 없음, 별가루는 절반 해상도 30fps. */
(function () {
  if (window.top !== window) return;   // 대기화면 속에 끼워 넣은 1번 화면 안에서는 또 켜지 않음
  if (window.__jvsb) return; window.__jvsb = 1;   // 12/28: 못 받아서 다시 부를 때 두 번 켜지지 않게
  const css = `
#jvsb{position:fixed;inset:0;z-index:99999;display:none;overflow:hidden;cursor:pointer;font-family:Orbitron,Rajdhani,sans-serif;color:#cfefff;background:radial-gradient(ellipse 120% 90% at 50% 53%,#08151f 0%,#02070b 55%,#000 100%)}
#jvsb.on{display:block}
#jvsb canvas{position:absolute;inset:0;width:100%;height:100%}
#jvsb .vg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 53%,transparent 38%,rgba(0,0,0,.88) 100%);pointer-events:none}
#jvsb .sl{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.028) 0 1px,transparent 1px 3px);pointer-events:none}
#jvsb .glw{position:absolute;left:50%;top:53%;width:120vh;height:120vh;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(95,227,255,.17) 0%,rgba(95,216,255,.07) 33%,transparent 64%);pointer-events:none}
#jvsb .ar{position:absolute;left:50%;top:53%;width:60vh;height:60vh;transform:translate(-50%,-50%);transition:width .9s cubic-bezier(.2,.9,.3,1),height .9s cubic-bezier(.2,.9,.3,1)}
#jvsb .rg{position:absolute;inset:0;will-change:transform}
#jvsb .rg svg{width:100%;height:100%;overflow:visible;display:block}
#jvsb .rg1{animation:sbR 30s linear infinite}#jvsb .rg2{animation:sbR 14s linear infinite reverse}#jvsb .rg3{animation:sbR 7s linear infinite}#jvsb .rg4{animation:sbR 60s linear infinite reverse}#jvsb .rg5{animation:sbR 90s linear infinite}
#jvsb .rd{position:absolute;inset:6%;border-radius:50%;background:conic-gradient(from 0deg,transparent 0deg 318deg,rgba(95,227,255,.14) 356deg,rgba(255,255,255,.4) 360deg);will-change:transform;animation:sbR 4s linear infinite}
#jvsb .cr{position:absolute;left:50%;top:50%;width:24%;height:24%;margin:-12% 0 0 -12%;border-radius:50%;background:radial-gradient(circle,#fff 0%,#e6fbff 16%,#86ecff 36%,rgba(40,170,255,.5) 58%,transparent 72%);will-change:transform,opacity;animation:sbHb 1.6s ease-in-out infinite;transition:opacity .5s}
#jvsb .pct{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-family:Rajdhani,Orbitron;font-weight:300;font-size:9vh;color:#fff;letter-spacing:.3vh;opacity:0;transition:opacity .5s}
#jvsb .pct small{display:block;font-family:Orbitron;font-size:1.3vh;letter-spacing:.8vh;color:#5fd8ff;margin-top:-.6vh}
#jvsb.diag .pct{opacity:1}#jvsb.diag .cr{opacity:.35}
#jvsb.diag .ar{width:50vh;height:50vh}
#jvsb .tt{position:absolute;left:0;right:0;top:4.5vh;text-align:center}
#jvsb .tt b{display:block;font-weight:500;font-size:5.6vh;letter-spacing:3.4vh;margin-right:-3.4vh;background:linear-gradient(180deg,#ffffff 0%,#dff6ff 45%,#7fa6b8 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
#jvsb .tt small{display:flex;align-items:center;justify-content:center;gap:2vh;margin-top:1.2vh;color:#bfe9f7;font-size:1.5vh;letter-spacing:1.4vh}
#jvsb .tt small:before,#jvsb .tt small:after{content:"";width:16vh;height:1px;background:linear-gradient(90deg,transparent,#5fd8ff)}#jvsb .tt small:after{transform:scaleX(-1)}
#jvsb .ft{position:absolute;left:4vh;right:4vh;bottom:3.6vh;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}
#jvsb .ft .tm{font-family:Rajdhani,Orbitron;font-weight:300;font-size:7.4vh;letter-spacing:.8vh;color:#fff;line-height:1}
#jvsb .ft .dt{font-size:1.6vh;letter-spacing:.7vh;color:#bfe9f7;margin-top:.8vh}
#jvsb .ft .st{text-align:right;font-size:1.5vh;letter-spacing:.4vh;color:rgba(191,233,247,.85);line-height:2}
#jvsb .ft .st em{font-style:normal;color:#7fffc0}
#jvsb svg.ln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#jvsb svg.ln line{stroke:#9ff1ff;stroke-width:1.5;opacity:.85;transition:stroke-dashoffset .5s ease-out,stroke .4s}
#jvsb svg.ln line.ok{stroke:#5fd8ff;opacity:.5}#jvsb svg.ln line.bad{stroke:#ffb35d;opacity:.6}
#jvsb .nd{position:absolute;transform:translate(-50%,-50%) scale(.4);opacity:0;min-width:14vh;padding:.8vh 1.2vh;text-align:center;background:linear-gradient(160deg,rgba(10,26,38,.92),rgba(3,10,16,.92));border:1px solid rgba(95,227,255,.28);clip-path:polygon(1.2vh 0,100% 0,100% calc(100% - 1.2vh),calc(100% - 1.2vh) 100%,0 100%,0 1.2vh);transition:transform .5s cubic-bezier(.2,1.5,.4,1),opacity .4s,border-color .3s,background .3s}
#jvsb.diag .nd{transform:translate(-50%,-50%) scale(1);opacity:.55}
#jvsb .nd b{display:block;font-size:1.35vh;letter-spacing:.45vh;color:#cfefff;font-weight:500}
#jvsb .nd em{display:block;font-style:normal;font-family:Rajdhani;font-size:2.4vh;color:#9ff1ff;margin-top:.2vh;letter-spacing:.2vh}
#jvsb .nd.act{opacity:1;border-color:#9ff1ff;background:linear-gradient(160deg,rgba(20,70,95,.95),rgba(5,25,38,.95));transform:translate(-50%,-50%) scale(1.12)}
#jvsb .nd.act em{color:#fff}
#jvsb .nd.ok{opacity:1;border-color:rgba(95,216,255,.7)}#jvsb .nd.ok em{color:#7fffc0}
#jvsb .nd.bad{opacity:1;border-color:rgba(255,179,93,.8)}#jvsb .nd.bad em{color:#ffb35d}
#jvsb .nd.fx{animation:sbNf .7s ease-out}
@keyframes sbNf{0%{background:rgba(235,250,255,.9)}100%{}}
#jvsb .term,#jvsb .now{position:absolute;top:22vh;width:19vw;max-width:46vh;opacity:0;transition:transform .7s cubic-bezier(.2,.9,.3,1),opacity .5s}
#jvsb .term{left:2vw;transform:translateX(-6vh)}#jvsb .now{right:2vw;transform:translateX(6vh)}
#jvsb.diag .term,#jvsb.diag .now{opacity:1;transform:none}
#jvsb .term h4,#jvsb .now h4{margin:0 0 1.2vh;font-size:1.3vh;letter-spacing:.7vh;color:#5fd8ff;font-weight:500;border-bottom:1px solid rgba(95,216,255,.4);padding-bottom:.8vh}
#jvsb .term .lg{height:50vh;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font-family:Rajdhani,monospace;font-size:1.85vh;line-height:1.75;-webkit-mask:linear-gradient(transparent,#000 22%);mask:linear-gradient(transparent,#000 22%)}
#jvsb .term .lg div{display:flex;justify-content:space-between;gap:1vh;color:#bfe3ef;white-space:nowrap}
#jvsb .term .lg div span{overflow:hidden;text-overflow:ellipsis}
#jvsb .term .lg div.g{color:#5fd8ff;letter-spacing:.3vh;font-family:Orbitron;font-size:1.3vh;margin-top:.6vh}
#jvsb .term .lg i{font-style:normal;font-family:Orbitron;font-size:1.35vh;letter-spacing:.2vh}
#jvsb .term .lg i.w{color:#9ff1ff}#jvsb .term .lg i.ok{color:#7fffc0}#jvsb .term .lg i.no{color:#ffb35d}
#jvsb .now .gn{font-size:1.4vh;letter-spacing:.6vh;color:#9ff1ff}
#jvsb .now .it{font-family:Rajdhani;font-weight:600;font-size:3.6vh;color:#fff;margin:.8vh 0 .4vh;line-height:1.15}
#jvsb .now .dt2{font-family:Rajdhani;font-size:2vh;color:#bfe3ef;min-height:2.6vh}
#jvsb .now .rs{margin-top:1.4vh;font-size:3vh;letter-spacing:.8vh}
#jvsb .now .rs.w{color:#9ff1ff;animation:sbBl .45s ease-in-out infinite}#jvsb .now .rs.ok{color:#7fffc0}#jvsb .now .rs.no{color:#ffb35d}
#jvsb .now .bar{margin-top:3vh;height:2px;background:rgba(95,216,255,.18)}#jvsb .now .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7fa6b8,#e8f8ff,#9ff1ff);transition:width .3s}
#jvsb .now .cn{margin-top:1vh;font-family:Rajdhani;font-size:2vh;color:#bfe9f7;letter-spacing:.3vh}
#jvsb .dsL,#jvsb .dsR{position:absolute;top:20vh;bottom:20vh;width:12vh;overflow:hidden;font-family:monospace;font-size:1.2vh;line-height:1.7;color:rgba(95,216,255,.22);-webkit-mask:linear-gradient(transparent,#000 15%,#000 85%,transparent);mask:linear-gradient(transparent,#000 15%,#000 85%,transparent)}
#jvsb .dsL{left:1vh}#jvsb .dsR{right:1vh;text-align:right}
#jvsb .dsL div,#jvsb .dsR div{will-change:transform;animation:sbUp 16s linear infinite}
#jvsb.diag .dsL,#jvsb.diag .dsR{opacity:.25}
#jvsb .ol{position:absolute;left:50%;top:53%;transform:translate(-50%,-50%);font-family:Orbitron;font-weight:500;font-size:12vh;letter-spacing:4vh;margin-right:-4vh;opacity:0;white-space:nowrap;pointer-events:none;color:#ffffff;text-shadow:0 0 1vh #000,0 0 2.4vh rgba(95,216,255,.95),0 0 7vh rgba(95,227,255,.6)}
#jvsb .ol small{display:block;text-align:center;font-size:2vh;letter-spacing:1.4vh;color:#bfe9f7;margin-top:1vh;text-shadow:0 0 1vh #000}
#jvsb .ol.v{animation:sbSt .7s cubic-bezier(.2,1.6,.4,1) forwards}
#jvsb .sw,#jvsb .sw2{position:absolute;left:50%;top:53%;width:200vh;height:200vh;margin:-100vh 0 0 -100vh;border-radius:50%;transform:scale(0);border:.5vh solid #e8f8ff;opacity:0;pointer-events:none;will-change:transform,opacity}
#jvsb .sw2{border-color:#9ff1ff;border-width:.3vh}
#jvsb .sw.v{animation:sbSw 1s ease-out forwards}#jvsb .sw2.v{animation:sbSw 1.4s .15s ease-out forwards}
#jvsb .fl{position:absolute;left:0;right:0;top:53%;height:1px;background:linear-gradient(90deg,transparent,#fff,transparent);opacity:0;pointer-events:none}
#jvsb .fl.v{animation:sbFl .8s ease-out forwards}
#jvsb .ar.surge .rg1,#jvsb .ar.surge .rg2,#jvsb .ar.surge .rg3,#jvsb .ar.surge .rg4,#jvsb .ar.surge .rg5,#jvsb .ar.surge .rd{animation-duration:.6s}
#jvsb .ar.surge .cr{animation:sbSg 1.9s ease-in forwards;opacity:1}
#jvsb.shake{animation:sbSk .55s cubic-bezier(.36,.07,.19,.97)}
#jvsb .ar.asm{animation:sbAsm 1.5s cubic-bezier(.16,1.3,.3,1) both}
#jvcrt{position:fixed;inset:0;z-index:100001;pointer-events:none;display:none}
#jvcrt i{position:absolute;left:0;right:0;top:50%;height:100%;transform:translateY(-50%);background:#fff}
#jvcrt.off{display:block}#jvcrt.off i{animation:sbOff .55s ease-in forwards}
#jvcrt.on{display:block;background:#000}#jvcrt.on i{animation:sbOn .6s ease-out forwards}
html.jvglitch body{animation:sbG .07s steps(2) infinite}
html.jvsbon body>*:not(#jvsb):not(#jvcrt){visibility:hidden}
@keyframes sbG{0%{transform:translate(1.2vh,-.6vh) skewX(2deg)}50%{transform:translate(-1.4vh,.8vh) skewX(-3deg)}100%{transform:translate(.6vh,.2vh)}}
@keyframes sbOff{0%{height:100%;opacity:0}15%{opacity:.9}55%{height:.4vh;left:0;right:0;opacity:1}85%{height:.4vh;left:49.6%;right:49.6%}100%{height:.4vh;left:50%;right:50%;opacity:0}}
@keyframes sbOn{0%{height:.4vh;left:50%;right:50%;opacity:1}30%{height:.4vh;left:0;right:0}70%{height:100%;opacity:.8}100%{height:100%;opacity:0}}
@keyframes sbR{to{transform:rotate(360deg)}}
@keyframes sbHb{0%,100%{transform:scale(.92)}12%{transform:scale(1.08)}24%{transform:scale(.97)}36%{transform:scale(1.05)}}
@keyframes sbBl{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes sbUp{from{transform:translateY(0)}to{transform:translateY(-50%)}}
@keyframes sbSt{0%{opacity:0;transform:translate(-50%,-50%) scale(2.2)}60%{opacity:1;transform:translate(-50%,-50%) scale(.95)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}
@keyframes sbSw{0%{opacity:1;transform:scale(.05)}100%{opacity:0;transform:scale(1.1)}}
@keyframes sbFl{0%{opacity:1;transform:scaleY(1)}30%{opacity:1;transform:scaleY(40)}100%{opacity:0;transform:scaleY(1)}}
@keyframes sbSg{0%{transform:scale(1)}85%{transform:scale(2.1)}100%{transform:scale(1.2)}}
@keyframes sbSk{10%,90%{transform:translate(-.3vh,.2vh)}20%,80%{transform:translate(.8vh,-.6vh)}30%,50%,70%{transform:translate(-1.4vh,.9vh)}40%,60%{transform:translate(1.4vh,-.9vh)}}
@keyframes sbAsm{0%{transform:translate(-50%,-50%) scale(2.6) rotate(-120deg);opacity:0}60%{opacity:1}100%{transform:translate(-50%,-50%) scale(1) rotate(0)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const C = 2 * Math.PI;
  const seg = (r, n, w, col, op) => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-dasharray="${(C * r / n) * .7} ${(C * r / n) * .3}"/>`;
  const ticks = Array.from({ length: 72 }, (_, i) => { const a = i * 5 * Math.PI / 180, r1 = 48, r2 = i % 6 ? 46.5 : 44.5; return `<line x1="${50 + r1 * Math.cos(a)}" y1="${50 + r1 * Math.sin(a)}" x2="${50 + r2 * Math.cos(a)}" y2="${50 + r2 * Math.sin(a)}"/>`; }).join('');
  const sv = b => `<svg viewBox="0 0 100 100">${b}</svg>`;
  const reactor = `
    <div class="rg rg4">${sv(`<g stroke="#5fd8ff" stroke-width=".25" stroke-opacity=".8">${ticks}</g>`)}</div>
    <div class="rg rg5">${sv(`<path id="sbtp" d="M50,50 m-42.6,0 a42.6,42.6 0 1,1 85.2,0 a42.6,42.6 0 1,1 -85.2,0" fill="none"/><text font-family="Orbitron" font-size="2.2" letter-spacing=".55" fill="#5fd8ff" fill-opacity=".7"><textPath href="#sbtp">JANGWOO GARDEN  ·  SINCE 1986  ·  JANGWOO F&amp;B  ·  HACCP  ·  ISO 22000  ·  </textPath></text>`)}</div>
    <div class="rg rg1">${sv(seg(39, 3, .5, '#5fd8ff', .9) + '<circle cx="50" cy="50" r="37.6" fill="none" stroke="#5fd8ff" stroke-width=".12" stroke-opacity=".5"/>')}</div>
    <div class="rg rg2">${sv(seg(32, 12, 1.7, '#5fe3ff', .8))}</div>
    <div class="rg rg3">${sv(seg(25.5, 36, .8, '#9ff1ff', .6) + '<path d="M50 21.5 L53.6 28 L46.4 28 Z" fill="#9ff1ff" fill-opacity=".9"/>')}</div>
    <div class="rd"></div><i class="cr"></i><div class="pct"></div>`;
  const hex = () => Array.from({ length: 50 }, () => Math.random().toString(16).slice(2, 10).toUpperCase()).join('<br>');
  const el = document.createElement('div'); el.id = 'jvsb';
  el.innerHTML = `<div class="glw"></div><canvas></canvas><div class="vg"></div>
    <div class="dsL"><div>${hex()}<br>${hex()}</div></div><div class="dsR"><div>${hex()}<br>${hex()}</div></div>
    <svg class="ln"></svg><div class="ar">${reactor}</div><div class="nds"></div>
    <div class="term"><h4>DIAGNOSTIC LOG</h4><div class="lg"></div></div>
    <div class="now"><h4>NOW SCANNING</h4><div class="gn"></div><div class="it">—</div><div class="dt2"></div><div class="rs"></div><div class="bar"><i></i></div><div class="cn"></div></div>
    <div class="tt"><b>J.A.R.V.I.S.</b><small>STANDBY MODE</small></div>
    <div class="ft"><div><div class="tm"></div><div class="dt"></div></div><div class="st"></div></div>
    <div class="fl"></div><div class="sw"></div><div class="sw2"></div><div class="ol"></div><i class="sl"></i>`;
  document.body.appendChild(el);
  const crt = document.createElement('div'); crt.id = 'jvcrt'; crt.innerHTML = '<i></i>'; document.body.appendChild(crt);
  const $ = q => el.querySelector(q);

  const WD = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  setInterval(() => { if (!el.classList.contains('on')) return; const d = new Date(); $('.tm').textContent = d.toTimeString().slice(0, 8); $('.dt').textContent = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${WD[d.getDay()]}`; }, 1000);
  async function stats() {
    if (!el.classList.contains('on')) return;
    try {
      const c = (await (await fetch('/api/status', { cache: 'no-store' })).json()).conns || [];
      const ok = c.filter(x => x.ok).length, t = c.length ? c[0].checkedAt || '' : '';
      $('.st').innerHTML = c.length ? `CONNECTIONS <em>${ok}/${c.length}</em><br>LAST CHECK ${t}<br>JANGWOO · SINCE 1986` : 'JANGWOO · SINCE 1986';
    } catch (e) {}
  }
  setInterval(stats, 30000);

  const cv = $('canvas'), cx = cv.getContext('2d'); let P = [];
  function rs() { cv.width = innerWidth / 2; cv.height = innerHeight / 2; P = Array.from({ length: 140 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, z: Math.random() + .2 })); }
  rs(); addEventListener('resize', rs);
  let lf = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!el.classList.contains('on') || now - lf < 32) return; lf = now;
    cx.clearRect(0, 0, cv.width, cv.height);
    const mx = cv.width / 2, my = cv.height * .53;
    for (const p of P) {
      const dx = p.x - mx, dy = p.y - my, r = Math.hypot(dx, dy) + .001;
      p.x += (-dy / r) * .3 * p.z + dx / r * .12; p.y += (dx / r) * .3 * p.z + dy / r * .12;
      if (p.x < 0 || p.x > cv.width || p.y < 0 || p.y > cv.height) { const a = Math.random() * 6.28, d = Math.random() * 30; p.x = mx + Math.cos(a) * d; p.y = my + Math.sin(a) * d; }
      cx.fillStyle = `rgba(${150 + 60 * p.z | 0},230,255,${.25 + .5 * p.z})`; cx.fillRect(p.x, p.y, .9 * p.z, .9 * p.z);
    }
  })(0);

  const SPEAKER = (/work\.html/.test(location.pathname) && new URLSearchParams(location.search).get('s') === '2') || !!window.JV_REMOTE;   // 12/20 대표 "노트북 소리가 안 나오네" → 노트북·원격판도 소리
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let ac = null;
  function A() { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); return ac; }
  function buzz() { if (!SPEAKER) return; try { const a = A(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain();
      o.type = 'sawtooth'; o.frequency.value = 70; l.frequency.value = 14; lg.gain.value = .5; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(a.destination);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .9); o.start(t); l.start(t); o.stop(t + .95); l.stop(t + .95); } catch (e) {} }
  function tick(f) { if (!SPEAKER) return; try { const a = A(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.045, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); o.start(t); o.stop(t + .06); } catch (e) {} }
  function whoosh() { if (!SPEAKER) return; try { const a = A(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(1800, t + .35); o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .1); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.start(t); o.stop(t + .45); } catch (e) {} }
  function voice(k) { if (SPEAKER) { const a = new Audio('./voice/' + encodeURIComponent(k) + '.mp3'); a.play().catch(() => {}); } }

  /* 12/26 대표 "컴퓨터 대기화면을 지금 우리 1번 화면으로 바꾸고" → 대기화면에 1번 본부 화면(hq.html)을 띄운다.
     잠금·번호판·점검 장면은 그대로. 예전 파란 대기화면은 아래에 깔려 있어 1번 화면이 안 뜨면 그대로 보인다. 되돌리기: HQ = false */
  const HQ = location.hostname === '127.0.0.1', IS1 = /\/hq\.html$/.test(location.pathname);
  const hs = document.createElement('style'); hs.textContent = `
#jvsb iframe.hq{position:absolute;inset:0;width:100%;height:100%;border:0;z-index:10;opacity:0;pointer-events:none;transition:opacity .8s;background:#0a0705}
#jvsb iframe.hq.v{opacity:1}#jvsb.diag iframe.hq{opacity:0}
#jvsb .lk{z-index:15}
html.sb1.jvsbon:not(.sbdiag) body>*:not(#jvsb):not(#jvcrt){visibility:visible}
html.sb1:not(.sbdiag) #jvsb{background:none}html.sb1:not(.sbdiag) #jvsb>*:not(#jvpad):not(.lk){visibility:hidden}`;
  document.head.appendChild(hs);
  if (HQ && IS1) document.documentElement.classList.add('sb1');
  const HQ_ALL = false;   // 12/28 대표 "1번만 그 화면이고 나머지는 그전 걸로" → 2·3·4번은 예전 파란 대기화면. 네 대 다 1번 화면으로 하려면 true
  let hf = null, hfAt = 0;
  function hqSync() {
    if (!HQ) return;
    if (IS1) { document.documentElement.classList.toggle('sbdiag', busy && !cur); return; }
    const want = HQ_ALL && el.classList.contains('on') && !(busy && !cur);
    if (hf && !hf.classList.contains('v') && Date.now() - hfAt > 15000) { hf.remove(); hf = null; }   // 15초 안에 안 뜨면 다시 부름
    if (want && !hf) { hfAt = Date.now(); hf = document.createElement('iframe'); hf.className = 'hq'; hf.tabIndex = -1; const f = hf;
      hf.onload = () => setTimeout(() => { try { if (f.contentDocument.getElementById('emb')) f.classList.add('v'); } catch (e) {} }, 1500);
      hf.src = 'hq.html?sb=1'; el.appendChild(hf); }
    else if (!want && hf) { hf.remove(); hf = null; }
  }
  setInterval(hqSync, 250);

  let T0 = 0;
  const at = ms => sleep(Math.max(0, T0 + ms - Date.now()));
  const GORDER = ['예약', '판매', '배송', '경리', '매장', '응대', '홍보', '메일', '원격', '시스템'];
  const GNAME = { 예약: 'RESERVATION', 판매: 'SALES', 배송: 'LOGISTICS', 경리: 'FINANCE', 매장: 'STORE', 응대: 'CUSTOMER', 홍보: 'MARKETING', 메일: 'MAIL', 원격: 'REMOTE', 시스템: 'CORE SYSTEMS', 기타: 'OTHER' };
  function plan(conns) {   // 자비스쇼.ps1 과 같은 셈: 시작 3.6초 + 묶음마다 max(1.7초, 항목×0.38초)+0.25초 + 끝 7.6초
    const groups = GORDER.map(g => [g, conns.filter(c => c.group === g)]).filter(x => x[1].length);
    const rest = conns.filter(c => !GORDER.includes(c.group)); if (rest.length) groups.push(['기타', rest]);
    let t = 3600; const P = [];
    for (const [g, list] of groups) { const per = Math.max(380, 1700 / list.length); P.push({ g, list, t, per }); t += Math.max(1700, list.length * 380) + 250; }
    return { P, end: t };
  }
  function layout(P) {   // 리액터 둘레에 묶음 노드 + 빛줄기
    const W = innerWidth, H = innerHeight, cxp = W / 2, cyp = H * .53, R = H * .35, RX = Math.min(H * .46, W * .27 - H * .1);
    const ln = $('svg.ln'); ln.setAttribute('viewBox', `0 0 ${W} ${H}`); ln.innerHTML = '';
    const nds = $('.nds'); nds.innerHTML = '';
    return P.map((p, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / P.length, x = cxp + RX * Math.cos(a), y = cyp + R * Math.sin(a);
      const sx = cxp + H * .26 * Math.cos(a), sy = cyp + H * .26 * Math.sin(a);
      const L = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      L.setAttribute('x1', sx); L.setAttribute('y1', sy); L.setAttribute('x2', x); L.setAttribute('y2', y);
      const len = Math.hypot(x - sx, y - sy); L.style.strokeDasharray = len; L.style.strokeDashoffset = len; ln.appendChild(L);
      const n = document.createElement('div'); n.className = 'nd'; n.style.left = x + 'px'; n.style.top = y + 'px'; n.style.transitionDelay = (i * 60) + 'ms';
      n.innerHTML = `<b>${GNAME[p.g] || p.g}</b><em>0/${p.list.length}</em>`; nds.appendChild(n);
      return { n, L };
    });
  }
  async function bootCheck(conns) {   // 진짜 점검 값만: 쇼 도구가 방금 /api/recheck 로 다시 점검한 결과
    const lg = $('.term .lg'), pct = $('.pct'), it = $('.now .it'), gn = $('.now .gn'), dt2 = $('.now .dt2'), rsx = $('.now .rs'), bar = $('.now .bar i'), cn = $('.now .cn'), ol = $('.ol');
    lg.innerHTML = ''; it.textContent = '—'; gn.textContent = ''; dt2.textContent = ''; rsx.textContent = ''; rsx.className = 'rs'; bar.style.width = '0'; cn.textContent = '';
    ol.className = 'ol'; ol.innerHTML = '';
    pct.innerHTML = '0<span style="font-size:.45em">%</span><small>DIAGNOSTIC</small>';
    voice('diag');
    if (!conns.length) { el.classList.add('diag'); it.textContent = 'NO DATA'; await at(2500); el.classList.remove('diag'); return; }
    const { P, end } = plan(conns), total = conns.length, nb = conns.filter(c => !c.ok).length;
    const NL = layout(P);
    await at(150); el.classList.add('diag'); whoosh();
    const vEnd = SPEAKER ? new Audio(nb ? './jv_attention.mp3' : './jv_online.mp3') : null; if (vEnd) vEnd.preload = 'auto';
    const log = (h, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = h; lg.appendChild(d); while (lg.children.length > 26) lg.firstChild.remove(); return d; };
    log('<span>SYSTEM DIAGNOSTIC · ' + total + ' LINKS</span>', 'g');
    let done = 0;
    for (let gi = 0; gi < P.length; gi++) {
      const { g, list, t, per } = P[gi], { n, L } = NL[gi];
      await at(t);
      n.classList.add('act'); L.style.strokeDashoffset = 0; whoosh();
      gn.textContent = GNAME[g] || g; log(`<span>▸ ${GNAME[g] || g}</span>`, 'g'); voice(g);
      let ok = 0;
      for (let k = 0; k < list.length; k++) {
        const c = list[k];
        await at(t + k * per);
        it.textContent = c.name; dt2.textContent = ''; rsx.textContent = 'SCANNING'; rsx.className = 'rs w';
        const row = log(`<span>${c.name}</span><i class="w">···</i>`); tick(1500);
        await at(t + k * per + per * .7);
        const good = !!c.ok; if (good) ok++;
        row.querySelector('i').className = good ? 'ok' : 'no'; row.querySelector('i').textContent = good ? 'OK' : 'CHECK';
        dt2.textContent = c.detail || ''; rsx.textContent = good ? 'OK' : 'CHECK'; rsx.className = 'rs ' + (good ? 'ok' : 'no');
        tick(good ? 2400 : 330);
        done++; const pc = Math.round(done / total * 100);
        pct.innerHTML = `${pc}<span style="font-size:.45em">%</span><small>DIAGNOSTIC</small>`; bar.style.width = pc + '%'; cn.textContent = `${done} / ${total} LINKS`;
        n.querySelector('em').textContent = `${ok}/${list.length}`;
      }
      await at(t + Math.max(1700, list.length * 380));
      const bad = list.length - ok; n.classList.remove('act'); n.classList.add(bad ? 'bad' : 'ok'); L.classList.add(bad ? 'bad' : 'ok');
    }
    await at(end);
    if (SPEAKER && window.JVFX) { try { JVFX.sting(); } catch (e) {} }
    voice('final'); log(`<span>DIAGNOSTIC COMPLETE</span><i class="${nb ? 'no' : 'ok'}">${total - nb}/${total}</i>`, 'g');
    it.textContent = 'COMPLETE'; gn.textContent = 'ALL GROUPS'; dt2.textContent = nb ? `${nb}곳 확인 필요` : '모두 정상'; rsx.textContent = nb ? `${total - nb}/${total}` : 'ALL OK'; rsx.className = 'rs ' + (nb ? 'no' : 'ok');
    NL.forEach(({ n }, i) => setTimeout(() => n.classList.add('fx'), i * 70));
    $('.ar').classList.add('surge');
    await at(end + 1880);
    $('.ar').classList.remove('surge'); el.classList.remove('diag'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    ol.innerHTML = nb ? `ONLINE<small>${total - nb}/${total} READY · ${nb} TO CHECK</small>` : `ONLINE<small>ALL SYSTEMS GO</small>`;
    ol.classList.add('v'); $('.sw').classList.add('v'); $('.sw2').classList.add('v'); $('.fl').classList.add('v');
    $('svg.ln').innerHTML = ''; $('.nds').innerHTML = '';
    await at(end + 2400);
    if (vEnd) vEnd.play().catch(() => {});
    await at(end + 7200);
  }

  let cur = null, curT = null, busy = false;
  function apply(j) {
    const on = !!j.on, t0 = j.t0 || 0;
    if (busy || (cur === on && curT === t0)) return;
    const first = cur === null; cur = on; curT = t0; T0 = t0;
    const late = Date.now() - t0 > (on ? 3000 : 6000);
    if (first || late) { el.classList.toggle('on', on); el.classList.remove('diag'); document.documentElement.classList.toggle('jvsbon', on); if (on) stats(); return; }
    busy = true;
    (async () => {
      if (on) {
        await at(0);
        if (SPEAKER) new Audio('./jv_standby.mp3').play().catch(() => {});
        buzz(); document.documentElement.classList.add('jvglitch');
        await at(800); document.documentElement.classList.remove('jvglitch');
        crt.className = 'off';
        await at(1360);
        el.classList.add('on'); document.documentElement.classList.add('jvsbon'); stats(); crt.className = '';
        $('.ar').classList.add('asm'); setTimeout(() => $('.ar').classList.remove('asm'), 1600);
      } else {
        await bootCheck(j.conns || []);
        document.documentElement.classList.add('jvglitch'); await sleep(350);
        document.documentElement.classList.remove('jvglitch');
        document.documentElement.classList.remove('jvsbon'); el.classList.remove('on', 'diag', 'shake');
        ['.ol', '.sw', '.sw2', '.fl'].forEach(q => $(q).classList.remove('v'));
        crt.className = 'on'; await sleep(620); crt.className = '';
      }
      busy = false;
    })();
  }
  async function poll() { try { apply(await (await fetch('./standby.json?' + Date.now(), { cache: 'no-store' })).json()); } catch (e) {} }
  setInterval(poll, 250); poll();
  window.jvStandbyToggle = () => { fetch('/api/show').catch(() => {}); };
  /* 🔒 12/14 대표 "대기화면에서 보안" → 켜진 대기화면은 번호판으로만 끈다. 번호는 서버가 확인(화면에는 번호를 두지 않음).
     처음엔 번호가 없으니 '새 번호 정하기'(두 번 넣기). 5번 틀리면 윈도우 잠금. */
  const pcss = `#jvpad{position:absolute;left:50%;top:53%;transform:translate(-50%,-50%) scale(.96);z-index:20;width:34vh;padding:3.4vh 3vh 3vh;background:rgba(3,14,22,.82);border:1px solid rgba(95,216,255,.45);box-shadow:0 0 6vh rgba(40,170,255,.25),inset 0 0 3vh rgba(95,216,255,.08);border-radius:1.6vh;text-align:center;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;cursor:default;backdrop-filter:blur(6px)}
#jvpad.v{opacity:1;pointer-events:auto;transform:translate(-50%,-50%) scale(1)}
#jvpad .pt{font-family:Orbitron;font-size:1.5vh;letter-spacing:.6vh;color:#5fd8ff}
#jvpad .pm{font-family:"Malgun Gothic",sans-serif;font-size:1.7vh;color:#dff6ff;margin-top:1vh;min-height:2.2vh}
#jvpad .pm.bad{color:#ff8f7a}
#jvpad .dots{display:flex;justify-content:center;gap:1.4vh;margin:2.2vh 0 2.4vh;min-height:1.6vh}
#jvpad .dots i{width:1.5vh;height:1.5vh;border-radius:50%;border:1px solid #5fd8ff;box-shadow:0 0 1vh rgba(95,216,255,.4)}
#jvpad .dots i.f{background:#bff3ff}
#jvpad .ks{display:grid;grid-template-columns:repeat(3,1fr);gap:1.2vh}
#jvpad .ks button{height:6.4vh;border-radius:50%;width:6.4vh;margin:auto;background:rgba(95,216,255,.06);border:1px solid rgba(95,216,255,.35);color:#fff;font-family:Rajdhani,Orbitron;font-size:3vh;cursor:pointer;transition:background .15s}
#jvpad .ks button:hover{background:rgba(95,216,255,.2)}
#jvpad .ks button.s{font-size:1.5vh;font-family:"Malgun Gothic",sans-serif;border-color:transparent;background:none}
#jvpad.shk{animation:pdS .4s}
@keyframes pdS{0%,100%{margin-left:0}20%,60%{margin-left:-1.4vh}40%,80%{margin-left:1.4vh}}
#jvsb .lk{position:absolute;left:0;right:0;bottom:14vh;text-align:center;font-family:Orbitron;font-size:1.3vh;letter-spacing:.7vh;color:rgba(95,216,255,.7);pointer-events:none}`;
  const ps = document.createElement('style'); ps.textContent = pcss; document.head.appendChild(ps);
  const pad = document.createElement('div'); pad.id = 'jvpad';
  pad.innerHTML = `<div class="pt">SECURE LOCK</div><div class="pm"></div><div class="dots"></div>
<div class="ks">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button class="s" data-k="x">지우기</button><button data-k="0">0</button><button class="s" data-k="ok">확인</button></div>`;
  el.appendChild(pad);
  const lk = document.createElement('div'); lk.className = 'lk'; lk.textContent = 'LOCKED · TOUCH TO UNLOCK'; el.appendChild(lk);
  let pin = '', mode = 'unlock', first = '', hideT = null, pending = '';
  let doneAt = 0;   // 12/29 대표 "비밀번호 한 번만": 번호가 맞았거나 풀리는 장면이면 번호판을 다시 띄우지 않는다
  const freed = () => cur === false || Date.now() - doneAt < 8000;
  const pm = pad.querySelector('.pm'), dots = pad.querySelector('.dots');
  const msg = (t, bad) => { pm.textContent = t; pm.classList.toggle('bad', !!bad); };
  const draw = () => { dots.innerHTML = Array.from({length: 8}, (_, i) => `<i class="${i < pin.length ? 'f' : ''}"></i>`).join(''); };
  const shake = () => { pad.classList.remove('shk'); void pad.offsetWidth; pad.classList.add('shk'); };
  const keep = () => { clearTimeout(hideT); hideT = setTimeout(closePad, 30000); };
  function closePad() { pad.classList.remove('v'); pin = ''; first = ''; draw(); }
  let opening = null;
  async function openPad(k0) {
    // 12/17 대표 "왜 두 번 쳐야 해" → 번호판을 연 첫 숫자도 버리지 않고 넣는다
    if (freed()) { pending = ''; return; }
    if (k0 !== undefined) pending += k0;
    if (opening) return opening;
    opening = (async () => {
      let st = {set: true};
      try { st = await (await fetch('/api/lock/status', {cache: 'no-store'})).json(); } catch (e) {}
      mode = st.set ? 'unlock' : 'new'; pin = ''; first = '';
      msg(st.set ? '번호를 눌러 주세요' : '처음입니다 · 새 번호 8자리'); pad.classList.add('v'); keep();
      const q = pending; pending = ''; opening = null; draw();
      for (const c of q) key(c);
    })();
    return opening;
  }
  async function post(u, p) { try { return await (await fetch(u, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({pin: p})})).json(); } catch (e) { return {ok: false, error: '서버 연결 안 됨'}; } }
  async function ok() {
    if (pin.length !== 8) { msg('8자리를 눌러 주세요', true); shake(); return; }
    if (mode === 'new') { first = pin; pin = ''; mode = 'again'; msg('한 번 더 똑같이 눌러 주세요'); draw(); return; }
    if (mode === 'again') {
      if (pin !== first) { mode = 'new'; first = ''; pin = ''; msg('두 번이 달라요 · 처음부터 다시', true); draw(); shake(); return; }
      const r = await post('/api/lock/setup', pin); pin = ''; first = '';
      if (r.ok) { mode = 'unlock'; msg('번호를 정했습니다 · 풀려면 번호를 눌러 주세요'); } else { mode = 'new'; msg(r.error || '저장 안 됨', true); shake(); }
      draw(); return;
    }
    const r = await post('/api/unlock', pin); pin = ''; draw();
    if (r.ok) { doneAt = Date.now(); msg('확인됐습니다'); setTimeout(closePad, 500); return; }
    shake();
    if (r.locked) msg('5번 틀려 컴퓨터를 잠갔습니다', true);
    else msg(r.fails ? `번호가 틀렸습니다 (${r.fails}/${r.max})` : (r.error || '다시 눌러 주세요'), true);
  }
  function key(k) {
    keep();
    if (k === 'x') pin = pin.slice(0, -1);
    else if (k === 'ok') return ok();
    else if (pin.length < 8) pin += k;
    draw();
    if (mode === 'unlock' && pin.length === 8) return ok();   // 8자리 다 누르면 바로 확인 (한 번에 풀림)
  }
  pad.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (b) key(b.dataset.k); });
  document.addEventListener('keydown', e => {
    if (!el.classList.contains('on') || freed()) return;
    if (!pad.classList.contains('v') || opening) { openPad(/^[0-9]$/.test(e.key) ? e.key : undefined); return; }
    if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('x'); else if (e.key === 'Enter') key('ok'); else if (e.key === 'Escape') closePad();
  });
  el.addEventListener('click', async () => {
    if (busy || freed()) return;
    if (pad.classList.contains('v')) { closePad(); return; }
    let st = {locked: false};
    try { st = await (await fetch('/api/lock/status', {cache: 'no-store'})).json(); } catch (e) {}
    if (st.locked || !st.set) openPad(); else window.jvStandbyToggle();
  });
  lk.style.display = 'none';   // 진짜 잠겼을 때만 LOCKED 글씨 (가짜 표시 금지)
  setInterval(async () => {
    if (!el.classList.contains('on')) { if (pad.classList.contains('v')) closePad(); lk.style.display = 'none'; return; }
    try { const st = await (await fetch('/api/lock/status', {cache: 'no-store'})).json(); lk.style.display = st.locked ? '' : 'none'; } catch (e) {}
  }, 2000);
})();
