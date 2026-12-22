/* 🛰 자비스 화면 — 원격판 (2026-11-28 대표 "학교 노트북에도 어제 화면 해줘")
   사무실 컴퓨터의 자비스HUD.py 서버 없이, 어느 컴퓨터 브라우저에서든 같은 화면을 띄운다.
   /api/* 요청을 가로채 Apps Script 웹 앱(휴대폰 자비스·운영판과 같은 곳)으로 바로 묻는다.
   - 예약: ?p=cal (손님 이름은 첫 글자만 보이게 가림, 전화번호는 쓰지 않음)
   - 매장 매출: ?p=offline
   - 말 걸기: POST (휴대폰 [장우 예약] 마이크와 같은 자비스)
   - 목소리: 브라우저 기본 한국어 목소리 (사무실의 낮은 자비스 목소리는 사무실 컴퓨터에서만)
   - 택배 건수·자동화 불빛·컴퓨터 상태는 사무실 컴퓨터 안의 자료라 원격판에는 없다.
   열쇠는 이 파일에 넣지 않는다: 주소 끝 ?k=열쇠 로 한 번 열면 그 브라우저에 기억하고 주소에서 지운다. */
(() => {
  const h = location.hostname;
  if (h === '127.0.0.1' || h === 'localhost') return;   // 사무실 서버로 열렸으면 원래대로
  const API = 'https://script.google.com/macros/s/AKfycbwPOkSzu48JYIuWm_2B0cKNOdfr_rwQ3VTt1shG05Ew1wMB92dqQj2maYzbq36Mw0-_/exec';
  const q = new URLSearchParams(location.search);
  // 12/9: 휴대폰 홈 화면 앱(m.html)은 사파리와 저장소가 따로라 열쇠를 주소에 남겨 둔다 → 홈 화면에 추가할 때 열쇠가 같이 들어감
  if (q.get('k') && location.pathname.endsWith('m.html')) localStorage.setItem('jv_key', q.get('k'));
  else if (q.get('k')){ localStorage.setItem('jv_key', q.get('k')); q.delete('k');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '')); }
  // 같은 주소(github.io)의 휴대폰 마이크 화면(jw_k)·장우 운영판 임원 링크(jc_k)를 한 번 연 브라우저면 그 열쇠를 같이 쓴다
  const KEY = localStorage.getItem('jv_key') || localStorage.getItem('jw_k') || localStorage.getItem('jc_k') || '';
  window.JV_REMOTE = true;
  // 📱 12/9 대표 '휴대폰에 맞게': 휴대폰으로 hud.html 을 열면 휴대폰 전용 화면(m.html)으로 (?full=1 이면 큰 화면 그대로)
  if (location.pathname.endsWith('hud.html') && window.top === window.self && !q.has('full') && Math.min(screen.width, screen.height) < 600) { const kk = localStorage.getItem('jv_key') || localStorage.getItem('jw_k') || localStorage.getItem('jc_k') || ''; location.replace('m.html' + (kk ? '?k=' + encodeURIComponent(kk) : '')); return; }
  if (!KEY) addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99;background:rgba(40,8,16,.92);border:1px solid #ff4d6a;color:#ffd6dc;padding:14px 22px;font:16px "Malgun Gothic",sans-serif;border-radius:10px;text-align:center;line-height:1.6';
    d.innerHTML = location.pathname.endsWith('m.html') ? '🔑 이 화면에는 열쇠가 없어요.<br>지메일 <b>「📱 자비스 휴대폰 앱 링크」</b> 메일에서 <b>▶ 자비스 열기</b>를 누르고,<br>그 화면에서 <b>공유 → 홈 화면에 추가</b>를 해 주세요.<br>예전 자비스 아이콘은 지워 주세요.' : '🔑 이 컴퓨터는 아직 열쇠가 없습니다.<br>지메일 <b>「[장우가든 예약] 예약 달력 링크 (임원용·직원용)」</b> 메일의 <b>임원용 링크</b>를 이 크롬에서 한 번 열고,<br>다시 이 화면을 열어 주세요.';
    document.body.appendChild(d);
  });
  const real = window.fetch.bind(window);
  const hm = () => new Date().toTimeString().slice(0, 5);
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const mask = n => { n = String(n || '').trim(); if (!n || n.includes('확인')) return '이름 확인'; return n.length > 1 ? n[0] + '*'.repeat(n.length - 1) : n; };
  const ok = v => String(v || '').startsWith('✅');
  const json = o => new Response(JSON.stringify(o), {headers: {'Content-Type': 'application/json'}});
  const ST = {resv: null, money: null, mkt: null, updated: {}}, last = {resv: 0, money: 0, mkt: 0};

  async function resv(){
    const now = new Date(), tm = new Date(now.getTime() + 864e5), today = ymd(now), tmr = ymd(tm);
    const nm = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const months = [...new Set([today.slice(0, 7), tmr.slice(0, 7), ymd(nm).slice(0, 7)])];
    let rows = [];
    for (const m of months){ const j = await (await real(API + '?p=cal&m=' + m + '&k=' + encodeURIComponent(KEY))).json(); rows = rows.concat(j.rows || []); }
    const live = rows.filter(x => x.status !== '취소' && x.status !== '노쇼');
    // ⚠ 이유 메모: 손님 이름 가리고 긴 숫자(전화번호) 지움 — 메인 서버(자비스HUD.py clean_memo)와 같은 규칙
    const memo = x => { let s = String(x.request || '').replace(/\\/g, ''); const n = String(x.name || '').replace(/\s/g, '');
      if (n.length > 1 && !n.includes('확인')) s = s.replace(new RegExp(n.split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s?'), 'g'), mask(n));
      return s.replace(/\d[\d\- ]{6,}\d/g, '…').replace(/⚠\s*/g, '').replace(/^[ /]+|[ /]+$/g, '').slice(0, 90); };
    // 종류는 자르기 전 전체 메모로 가름 (화면 index.html warnKind · 서버 warn_kind 와 같은 규칙)
    const kind = x => { const c = String(x.check || ''), m = String(x.request || ''), rm = String(x.rooms || '').trim();
      const cap = (rm.match(/\d(?=번룸)/g) || []).reduce((a, d) => a + ({1:8,2:6,3:16,4:16,5:10,6:10,7:10,8:8}[d] || 0), 0);
      if (/겹침|초과/.test(c) || m.includes('모자라') || (!rm.includes('1층') && cap > 0 && cap < (x.people || 0))) return 0; if (m.includes('중복')) return 1;
      if (!rm || rm === '룸 미정' || m.includes('룸 미정')) return 2; return 3; };
    const pick = d => live.filter(x => x.date === d).sort((a, b) => String(a.time).localeCompare(String(b.time)))
      .map(x => ({time: x.time || '', name: mask(x.name), people: x.people || 0, rooms: x.rooms || '룸 미정', meal: x.meal || '', warn: !ok(x.check), check: x.check || '', memo: memo(x), kind: kind(x)}));
    const t = pick(today), n = pick(tmr);
    const p2 = v => String(v).padStart(2, '0'), nowkey = today + ' ' + p2(now.getHours()) + ':' + p2(now.getMinutes());
    const warn = live.filter(x => ((x.date || '') + ' ' + (x.time || '23:59')) >= nowkey && !ok(x.check))
      .map(x => ({date: x.date || '', time: x.time || '', name: mask(x.name), people: x.people || 0, rooms: x.rooms || '', check: x.check || '', memo: memo(x), kind: kind(x)}))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return {today: t, tomorrow: n, todayPeople: t.reduce((a, x) => a + x.people, 0), tomorrowPeople: n.reduce((a, x) => a + x.people, 0),
            warn, warnCount: warn.length};
  }
  async function money(){
    const j = await (await real(API + '?p=offline&k=' + encodeURIComponent(KEY))).json();
    const m = (j.months || [{}]).slice(-1)[0];
    return {live: j.live || [], month: m.month, biz: (m.biz || []).map(b => ({name: b.name, sales: b.sales})), readAt: String(j.readAt || '').slice(16, 21)};
  }
  async function mkt(){ try{ return await (await real('mkt.json?' + Date.now())).json(); }catch(e){ return {}; } }
  // 사무실 컴퓨터가 1분마다 맡겨 두는 것: 택배 건수·자동화 불빛·작업 기록·컴퓨터 상태
  async function office(){
    const j = await (await real(API + '?p=hud&k=' + encodeURIComponent(KEY))).json();
    return j.snap || null;
  }
  async function refresh(force){
    const jobs = [['resv', resv, 120e3], ['money', money, 600e3], ['mkt', mkt, 1800e3], ['office', office, 60e3]];
    await Promise.all(jobs.map(async ([k, fn, every]) => {
      if (!force && Date.now() - last[k] < every) return;
      last[k] = Date.now();
      try{ ST[k] = await fn(); ST.updated[k] = hm(); }catch(e){ console.warn('자비스 원격', k, e); }
    }));
  }
  let first = refresh(true);
  function status(){
    const O = ST.office;
    if (O) return {resv: ST.resv, ship: O.ship, money: ST.money, mkt: ST.mkt || {},
      updated: Object.assign({}, ST.updated, {ship: (O.updated || {}).ship}),
      lights: (O.lights || []).concat([{name: '사무실 연결', ok: true, note: O.at + ' 기준 · 1분마다'}]),
      log: O.log || [], sys: O.sys || {cpu: 0, ram: 0, disk: 0}, conns: O.conns || [], connsAt: O.connsAt || '', gov: O.gov || [], gov2: O.gov2 || [], now: new Date().toISOString()};
    return {resv: ST.resv, ship: null, money: ST.money, mkt: ST.mkt || {}, updated: ST.updated,
      lights: [{name: '원격 보기', ok: !!KEY, note: KEY ? '노트북 · 휴대폰 어디서나' : '열쇠 없음 — 메일의 주소로 여세요'},
               {name: '예약 장부', ok: !!ST.resv, note: '노션 · 2분마다'},
               {name: '매장 매출', ok: !!ST.money, note: '포스 · 10분마다'},
               {name: '인터넷', ok: navigator.onLine, note: '이 컴퓨터'}],
      log: [{t: hm(), tag: '원격', msg: '사무실 컴퓨터 상태(택배·불빛)는 사무실 화면에서 보입니다'}],
      sys: {cpu: 0, ram: 0, disk: 0}, now: new Date().toISOString()};
  }
  async function post(body){
    const r = await real(API, {method: 'POST', body: JSON.stringify(Object.assign({key: KEY, who: '권민수'}, body))});
    return r.text();
  }
  window.fetch = async (url, opt) => {
    const u = String(url);
    // 12/20 노트북 금빛 본부: 팀 보고·회의 상태는 사무실이 맡긴 것으로
    if (/(^|\/)teams-today\.json/.test(u)) { await first; return json((ST.office || {}).teams || {}); }
    if (/(^|\/)meeting\.json/.test(u)) { await first; return json((ST.office || {}).meeting || {}); }
    if (u.startsWith('/api/gov_open')) { const t = new URL(u, location.href).searchParams.get('t'); const g = (((ST.office || {}).gov2) || []).find(x => x.t === t && x.url); if (g) window.open(g.url, '_blank'); return json({ok: !!g}); }
    if (!u.startsWith('/api/')) return real(url, opt);
    try{
      if (u.startsWith('/api/status')){ await first; if (u.includes('force=1')){ last.office = 0; await refresh(false); } else refresh(false); return json(status()); }
      if (u.startsWith('/api/show')) return json({ok: true});
      if (u.startsWith('/api/results')){
        const since = Number(new URL(u, location.href).searchParams.get('since') || 0);
        try{ return json(JSON.parse(await post({type: 'jvresults', since}))); }catch(e){ return json({ok: false}); }
      }
      if (u.startsWith('/api/plog')){   // 12/22 휴대폰 안에서 생긴 일을 메인 자비스가 보게 (원인 찾기용)
        const B = (opt && opt.body) || ''; try{ await post({type: 'jvblobput', k: 'plog', data: String(B).slice(0, 20000)}); }catch(e){} return json({ok: true});
      }
      if (u.startsWith('/api/blob')){   // 🔊 12/18 메인 자비스 남자 목소리 파일
        const k = new URL(u, location.href).searchParams.get('k') || '';
        try{ return json(JSON.parse(await post({type: 'jvblob', k}))); }catch(e){ return json({ok: false}); }
      }
      if (u.startsWith('/api/ask')){
        const B = JSON.parse((opt && opt.body) || '{}'); const text = (B.text || '').trim();
        // 12/12 대표 "거짓으로 보고하네": 정상·오류·문제 같은 상태 질문은 빠른 비서가 지어내지 않게, 사무실 상태판의 진짜 점검 결과로만 대답
        const PHONE = location.pathname.endsWith('m.html');   // 12/17 대표: 휴대폰 앱 말은 전부 메인 자비스(메인 컴퓨터 Claude 대화)로
        if (!PHONE && /정상|오류|에러|문제|고장|빨간|안\s?되|멈췄|연결\s?상태|점검|확인\s?필요/.test(text) && !text.startsWith('본부')){
          await first; await refresh(false); const S = status(); const C = S.conns || [];
          if (C.length){
            const bad = C.filter(c => c.ok === false), unk = C.filter(c => c.ok == null), ok = C.length - bad.length - unk.length;
            let r = `${S.connsAt || ''} 점검 기준, ${C.length}곳 중 ${ok}곳 정상입니다.`;
            r += bad.length ? ` 문제 ${bad.length}곳: ` + bad.map(c => `${c.name}(${c.detail || '확인 필요'})`).join(', ') + '.' : ' 문제 있는 곳은 없습니다.';
            if (unk.length) r += ` 확인 안 된 곳 ${unk.length}: ` + unk.map(c => c.name).join(', ') + '.';
            return json({reply: r});
          }
          return json({reply: '사무실 점검 결과를 아직 못 받았습니다. 잠시 뒤 다시 물어봐 주세요.'});
        }
        const hq = PHONE || text.startsWith('본부');
        let reply = (await post(Object.assign({mode: hq ? 'hq' : '', text: hq ? (text.replace(/^본부[\s,]*/, '') || text) : text}, PHONE ? {audio: B.audio, mime: B.mime, images: B.images} : {}))).replace(/\n?#job:\S*/g, '').trim();   // 12/18 녹음·사진도
        try{ const j = JSON.parse(reply); reply = j.reply || j.text || j.message || reply; }catch(e){}
        if (PHONE && hq) reply = '🧠 메인 자비스에게 전했어요. 대답이 여기 뜹니다.';
        return json({reply: reply || '네, 알겠어요.'});
      }
    }catch(e){ return json({error: String(e)}); }
    return new Response('', {status: 404});
  };
})();
