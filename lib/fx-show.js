/* 처음 부팅 쇼 소리 (index.html FX 에서 떼어 옴, 12/11 대표 '처음 할 때 빠바바 삐삐삐') */
window.JVFX = (() => {  const MODE = "x";
  let ac, master, pad, padGain, hum;
  let lastSting = 0;
  let verb;
  const init = () => { if (ac){ if (ac.state === 'suspended') ac.resume(); return; } ac = new AudioContext();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 6; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .18;
    const out = ac.createGain(); out.gain.value = 1.6; comp.connect(out); out.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 1; master.connect(comp);
    // 극장 같은 울림 (리버브): 2.6초 동안 줄어드는 잡음으로 만든 울림
    const len = ac.sampleRate*2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++){ const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random()*2 - 1)*Math.pow(1 - i/len, 3.2); }
    const cv2 = ac.createConvolver(); cv2.buffer = ir; verb = ac.createGain(); verb.gain.value = .45; verb.connect(cv2); cv2.connect(comp); };
  const wet = (node) => { if (verb) node.connect(verb); };
  const tone = (f, t0, dur, type='sine', vol=.15, f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, ac.currentTime + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, ac.currentTime + t0 + dur);
    g.gain.setValueAtTime(0, ac.currentTime + t0); g.gain.linearRampToValueAtTime(vol, ac.currentTime + t0 + .02);
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t0 + dur); o.connect(g); g.connect(master); wet(g); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + .05); };
  const noise = (t0, dur, vol=.08, from=400, to=6000) => { const b = ac.createBuffer(1, ac.sampleRate*dur, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(from, ac.currentTime + t0); f.frequency.exponentialRampToValueAtTime(to, ac.currentTime + t0 + dur);
    g.gain.setValueAtTime(vol, ac.currentTime + t0); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t0 + dur); s.connect(f); f.connect(g); g.connect(master); wet(g); s.start(ac.currentTime + t0); };
  return {
    boot(){ init(); noise(0, 1.6, .12, 200, 8000); tone(55, 0, 1.8, 'sawtooth', .07, 220); tone(110, .1, 1.7, 'triangle', .08, 440);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 1.2 + i*.09, 1.4, 'sine', .07)); tone(1568, 1.7, .6, 'sine', .04); },
    // 🎵 부르면 나오는 영화 같은 등장 음악 (808 쿵 + 하이햇 + 신스, 약 6초)
    sting(){ init(); if (Date.now() - lastSting < 9000) return false; lastSting = Date.now(); const bpm = 140, b = 60/bpm, S0 = 2.2;   // 🤖 로봇 변신 소리(1.4초) → 🗣 "Jarvis. Online." → 등장 음악 (대표 11/27)
      { const t0 = ac.currentTime;   // 🦾 아이언맨 슈트 v3 (대표 11/27 "더 멋지게"): 바람 휘익 → 묵직한 모터 → 갑옷 판 '척-칭' 5번 → 리펄서 충전 → 쿠웅! (직접 만든 소리)
        const sweep = (at, f1, f2, dur, v, ty, q = 1.5, lp1 = 200, lp2 = 3000) => { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
          o.type = ty; o.frequency.setValueAtTime(f1, t0 + at); o.frequency.exponentialRampToValueAtTime(f2, t0 + at + dur);
          f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(lp1, t0 + at); f.frequency.exponentialRampToValueAtTime(lp2, t0 + at + dur);
          g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(v, t0 + at + dur*.6); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + dur);
          o.connect(f); f.connect(g); g.connect(master); wet(g); o.start(t0 + at); o.stop(t0 + at + dur + .05); };
        const lock = (at, v) => { noise(at, .07, v, 9000, 2000);                                   // 척
          [1247, 1873, 2651].forEach((f, i) => tone(f*(1 + Math.random()*.02), at + .01, .5 - i*.1, 'sine', v*.18));   // 칭 (금속 울림)
          tone(110, at, .22, 'sine', v*1.8, 55); };                                                 // 묵직한 바닥
        noise(0, .9, .12, 150, 5000);                                           // 휘이익 (바람)
        sweep(0, 41, 82, 1.7, .22, 'sawtooth', 4, 120, 1800);                   // 브으으응 (묵직한 모터)
        sweep(.05, 82, 164, 1.6, .08, 'sawtooth', 2, 200, 3000);
        [.38, .62, .84, 1.02, 1.18].forEach((at, i) => lock(at, .16 + i*.03));
        sweep(1.15, 300, 4200, .7, .1, 'sine', 1, 2000, 9000);                  // 위이이이잉 (리펄서 충전)
        sweep(1.15, 600, 8400, .7, .03, 'triangle', 1, 3000, 12000);
        noise(1.88, .5, .32, 3500, 60); tone(52, 1.88, 1.4, 'sine', .55, 28); tone(104, 1.88, .6, 'triangle', .2, 50);   // 쿠웅!
        [55, 82.4, 110, 164.8].forEach(f => sweep(1.9, f, f*.98, 1.8, .07, 'sawtooth', 3, 1200, 250)); }   // 브아앙 (영화 예고편 금관)
      // (목소리는 standby.js 가 'President' 로)
      // 🎵 묵직한 영화 같은 트랩 비트 (직접 만든 곡, 4마디 약 7초) — 목소리 밑으로 깔림
      const at = x => ac.currentTime + x;
      const b808 = (t, f, len) => { const o = ac.createOscillator(), g = ac.createGain(), sh = ac.createWaveShaper(); const c = new Float32Array(256); for (let i = 0; i < 256; i++){ const x = i/128 - 1; c[i] = Math.tanh(x*2.2); } sh.curve = c;
        o.frequency.setValueAtTime(f*2.2, at(t)); o.frequency.exponentialRampToValueAtTime(f, at(t) + .06);
        g.gain.setValueAtTime(.0001, at(t)); g.gain.linearRampToValueAtTime(.95, at(t) + .008); g.gain.setValueAtTime(.8, at(t) + len*.6); g.gain.exponentialRampToValueAtTime(.0001, at(t) + len);
        o.connect(sh); sh.connect(g); g.connect(master); o.start(at(t)); o.stop(at(t) + len + .05); };
      const clap = t => { [0, .012, .026].forEach(d => noise(t + d, .14, .26, 1600, 1100)); noise(t, .35, .1, 900, 600); tone(200, t, .09, 'triangle', .2, 140); };
      const hat = (t, v=.07) => noise(t, .035, v, 8000, 10000);
      const punch = t => { tone(160, t, .09, 'sine', .7, 45); noise(t, .015, .25, 3000, 1500); };   // 쿵 (킥)
      const B0 = S0;   // 비트 시작 (슈트 '퉁' 뒤)
      const A = 55, F = 43.65, D = 36.71, E = 41.2;   // 808 음: 라-파-레-미 (어둡고 묵직하게)
      [[0, A, .9], [1.5, A, .4], [2.5, A, .5], [4, F, .9], [5.5, F, .4], [6.5, F, .5], [8, D, .9], [9.5, D, .4], [10.5, D, .5], [12, E, .9], [13, E, .4], [14, E, .3], [14.5, E, .3], [15, E*2, .6]]
        .forEach(([k, f, l]) => { b808(B0 + k*b/2, f, l*b*2); punch(B0 + k*b/2); });
      [2, 6, 10, 14].forEach(k => clap(B0 + k*b/2));
      for (let k = 0; k < 32; k++){ if (k % 8 === 7) continue; hat(B0 + k*b/4, k % 2 ? .045 : .075); }
      [7, 15, 23, 31].forEach(k => { for (let j = 0; j < 3; j++) hat(B0 + k*b/4 + j*b/12, .04); });   // 하이햇 굴림(트릴)
      const pads = [[220, 261.6, 329.6], [174.6, 220, 261.6], [146.8, 174.6, 220], [164.8, 207.7, 246.9]];
      pads.forEach((c, i) => c.forEach(f => { tone(f, B0 + i*b*2, b*2, 'sawtooth', .03); tone(f/2, B0 + i*b*2, b*2, 'sawtooth', .035); tone(f/4, B0 + i*b*2, b*1.2, 'square', .02); }));   // 금관 브아앙 느낌으로 두껍게
      [[880, 0], [1046.5, .5], [1318.5, 1], [1046.5, 1.5]].forEach(([f, k]) => tone(f, B0 + k*b, b*.45, 'sine', .06));   // 위에 반짝 멜로디
      noise(B0 + 8*b, .6, .3, 4000, 80); tone(45, B0 + 8*b, 1.6, 'sine', .6, 30);   // 끝 쿠웅
      return true;
    },
    ping(){ init(); tone(1318.5, 0, .25, 'sine', .12); tone(1975.5, .07, .35, 'sine', .09); },
    blip(){ init(); tone(880, 0, .12, 'square', .03); tone(1760, .06, .18, 'sine', .05); },
    think(on){ init(); if (on && !hum){ hum = ac.createOscillator(); const g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
        hum.type = 'sawtooth'; hum.frequency.value = 82; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
        l.frequency.value = 6; lg.gain.value = 200; l.connect(lg); lg.connect(f.frequency); g.gain.value = .035;
        hum.connect(f); f.connect(g); g.connect(master); hum.start(); l.start(); hum._s = [l, g]; }
      else if (!on && hum){ hum._s[1].gain.setTargetAtTime(0, ac.currentTime, .1); const h = hum; setTimeout(() => { try{ h.stop(); h._s[0].stop(); }catch(e){} }, 400); hum = null; } },
    music(on){ init(); if (on && !pad){ padGain = ac.createGain(); padGain.gain.value = 0; padGain.connect(master);
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 4; f.connect(padGain);
        const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .07; lg.gain.value = 380; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
        pad = [55, 82.41, 110, 164.81, 220.6].map((fr, i) => { const o = ac.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.value = fr; o.detune.value = (i - 2)*6; o.connect(f); o.start(); return o; });
        padGain.gain.linearRampToValueAtTime(.05, ac.currentTime + 4);
        const arp = [659.25, 783.99, 987.77, 1174.66, 987.77, 783.99]; let k = 0;
        pad.timer = setInterval(() => { if (MODE === 'idle') tone(arp[k++ % arp.length], 0, 1.6, 'sine', .018); }, 2200);
        (()=>{})||localStorage.setItem('hud_bgm', '1'); }
      else if (!on && pad){ padGain.gain.setTargetAtTime(0, ac.currentTime, .5); clearInterval(pad.timer); const p = pad; setTimeout(() => p.forEach(o => o.stop()), 2500); pad = null; (()=>{})||localStorage.setItem('hud_bgm', '0'); } },
    duck(d){ if (padGain) padGain.gain.setTargetAtTime(d ? .012 : .05, ac.currentTime, .3); },
    get musicOn(){ return !!pad; }
  };
})();
