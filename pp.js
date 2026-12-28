/* 💳 VIP 선물 선불카드 화면 (2026-12-28). 운영판 탭(cal.html·netlify/index.html)과 카드 QR 화면(pp.html)이 같이 쓴다.
   서버: 선불카드.gs (POST {type:"prepaid"}). 손님 이름·돈은 이 공개 코드에 없다. */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbwPOkSzu48JYIuWm_2B0cKNOdfr_rwQ3VTt1shG05Ew1wMB92dqQj2maYzbq36Mw0-_/exec";
  var box, authFn = null, H = null, C = null, code = "", headHtml = "", find = "", form = "", F = {}, busy = false, note = null, seq = 0, lastB = null;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function won(n) { return String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원"; }
  function num(s) { return Number(String(s || "").replace(/\D/g, "")) || 0; }
  function rid() { var a = new Uint8Array(20), s = "", AB = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"; crypto.getRandomValues(a); for (var i = 0; i < 20; i++) s += AB[a[i] % AB.length]; return s; }
  function g(id) { return box.querySelector("#" + id); }
  function post(b) {
    b.type = "prepaid"; b.tk = ls("pp_tk") || "";
    return (authFn ? authFn() : Promise.resolve({})).then(function (a) {
      for (var k in a) b[k] = a[k];
      var ctl = window.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 30000);
      return fetch(API, { method: "POST", body: JSON.stringify(b), signal: ctl ? ctl.signal : undefined }).then(function (r) { clearTimeout(t); return r.json(); });
    });
  }
  var CSS = '.pp{max-width:560px;margin:0 auto;padding:0 16px 110px;color:#2b2118;font-size:17px}.pp *{box-sizing:border-box}.pp{word-break:keep-all}.nl .pp{padding-bottom:180px}.pp .bx{background:#fff;border-radius:18px;padding:16px;margin-bottom:12px;box-shadow:0 1px 6px rgba(0,0,0,.06)}' +
    '.pp .tp{border-radius:22px;padding:18px;color:#fff;background:linear-gradient(135deg,#1b3526,#2f5a42);margin-bottom:12px}.pp .tp .s{font-size:15px;opacity:.88}.pp .tp .m{font-size:38px;font-weight:800;letter-spacing:-1px;margin:2px 0}' +
    '.pp h3{font-size:18px;margin:0 0 10px}.pp label{display:block;font-size:15px;color:#6b5a48;margin:12px 0 4px}.pp input{width:100%;font-size:20px;padding:13px;border:1.5px solid #ddd0bc;border-radius:14px;background:#fff;color:#2b2118;font-family:inherit}' +
    '.pp button{font-family:inherit;cursor:pointer}.pp .b{width:100%;border:0;border-radius:16px;background:#1b3526;color:#fff;font-size:20px;font-weight:800;padding:16px;margin-top:14px}.pp .b.ask{background:#b3541e}.pp .b:disabled{opacity:.5}.pp .w{background:#fff;color:#1b3526;border:1.5px solid #1b3526;font-size:17px;padding:12px;margin-top:8px}' +
    '.pp .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pp .g button{border:1.5px solid #ddd0bc;background:#fff;border-radius:14px;font-size:17px;font-weight:700;padding:13px 4px;color:#2b2118}.pp .g button.on{background:#1b3526;border-color:#1b3526;color:#fff}.pp .g.t2{grid-template-columns:1fr 1fr}' +
    '.pp .l{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:12px 0;border-top:1px solid #ece4d8;width:100%;background:none;border-left:0;border-right:0;border-bottom:0;text-align:left;font-size:17px;color:#2b2118}.pp .l:first-of-type{border-top:0}.pp .l small{display:block;color:#8c7f70;font-size:14px;margin-top:2px}.pp .l b{white-space:nowrap}' +
    '.pp .o{white-space:pre-line;border-radius:14px;padding:13px;font-size:17px;font-weight:600;margin:12px 0}.pp .o.k{background:#e3f4ea;color:#1c5a37}.pp .o.n{background:#fde6e3;color:#9b2c1c}.pp .x{border:1px solid #c9b79c;background:#fff;border-radius:10px;font-size:14px;padding:7px 10px;color:#7a2e1b;margin-left:6px}.pp .mu{color:#8c7f70;font-size:15px}.pp .big{font-size:26px;font-weight:800;text-align:right}';
  function draw(h) {
    if (!document.getElementById("ppcss")) { var s = document.createElement("style"); s.id = "ppcss"; s.textContent = CSS; document.head.appendChild(s); }
    box.innerHTML = headHtml + '<div class="pp">' + (note ? '<div class="o ' + (note.ok ? "k" : "n") + '" id="ppo" role="status">' + esc(note.msg) + '</div>' : "") + h + '</div>';
  }
  function wait() { draw('<div class="bx mu">불러오는 중…</div>'); }
  function fail(r) {
    if (r && r.error === "login") { ls("pp_tk", null); note = { ok: false, msg: r.msg }; return login(); }
    note = { ok: false, msg: r && r.msg && r.error !== "key" ? r.msg : r && r.error === "key" ? "선불카드는 임원 링크나 본사 로그인으로 열 수 있어요." : "인터넷을 확인하고 다시 해 주세요." };
    draw('<button class="b w" data-a="re">다시 열기</button>');
  }

  /* ---- 비밀번호 ---- */
  function login(nopin) {
    var nm = ls("pp_nm") || "", first = nopin && nopin.length;
    var fam = H && H.family ? H.family : null;
    draw('<div class="bx"><h3>누가 쓰시나요?</h3>' + (fam ? '<div class="g t2">' + fam.map(function (n) { return '<button data-n="' + esc(n) + '"' + (n === nm ? ' class="on"' : '') + '>' + esc(n) + '</button>'; }).join("") + '</div>' : '<label for="ppn">이름</label><input id="ppn" value="' + esc(nm) + '" autocomplete="username">') +
      '<label for="ppp" id="ppl">숫자 비밀번호 6자리</label><input id="ppp" type="password" inputmode="numeric" maxlength="6" autocomplete="off"><div id="pp2w" hidden><label for="pp2">한 번 더</label><input id="pp2" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div>' +
      '<button class="b" data-a="login" id="ppb">들어가기</button><p class="mu" style="margin:12px 0 0">이 휴대폰은 30일 동안 기억합니다.</p></div>' + (code && !authFn ? '<button class="b w" data-a="cust">남은 돈 보기로 돌아가기</button>' : ''));
    F = { nm: nm, first: first ? nopin : [] }; pick();
  }
  function pick() {
    var n = F.first.indexOf(F.nm) >= 0; F.isnew = n;
    g("pp2w").hidden = !n; g("ppl").textContent = n ? "처음이세요. 쓰실 숫자 6자리를 정해 주세요" : "숫자 비밀번호 6자리"; g("ppb").textContent = n ? "이 비밀번호로 정하기" : "들어가기";
    [].forEach.call(box.querySelectorAll("[data-n]"), function (x) { x.className = x.getAttribute("data-n") === F.nm ? "on" : ""; });
  }
  function doLogin(b) {
    var n = g("ppn") ? g("ppn").value.trim() : F.nm, p = g("ppp").value;
    if (!n) return say("이름을 골라 주세요."); if (!/^\d{6}$/.test(p)) return say("숫자 6자리를 넣어 주세요."); if (F.isnew && p !== g("pp2").value) return say("두 번 넣은 숫자가 달라요.");
    run(b, { op: F.isnew ? "setpin" : "login", name: n, pin: p }, function (r) { ls("pp_tk", r.tk); ls("pp_nm", r.name); note = null; reload(); });
  }
  function say(m, ok) {
    note = { ok: !!ok, msg: m }; var o = g("ppo");
    if (!o) { o = document.createElement("div"); o.id = "ppo"; o.setAttribute("role", "status"); }
    // 누른 단추 바로 위에 보여 준다 (칸이 길면 맨 위 글과 단추가 한 화면에 안 보여서)
    var at = lastB && box.contains(lastB) ? (lastB.closest(".l") || lastB) : box.querySelector(".pp").firstChild; at.parentNode.insertBefore(o, at);
    o.className = "o " + (ok ? "k" : "n"); o.textContent = m; o.scrollIntoView({ block: "center" });
  }
  function run(b, body, ok) {
    if (busy) return; busy = true; var t = b.textContent; b.disabled = true; b.textContent = "잠시만요…";
    function back() { busy = false; b.disabled = false; b.textContent = t; }
    post(body).then(function (r) { back(); if (r.ok) return ok(r); if (r.error === "login") return fail(r); if (r.need === "force") F.force = 1; if (r.error !== "retry" && r.error !== "server" && r.need !== "force") F.rid = null; say(r.msg || "다시 해 주세요."); },
      function () { back(); say("답을 못 받았어요. 아래 단추를 한 번 더 눌러 주세요.\n같은 일은 두 번 처리되지 않습니다."); });
  }

  /* ---- 모아 보기 (운영판 탭) ---- */
  function home(keep) {
    C = null; form = ""; var me = ++seq; if (!keep) wait();
    post({ op: "home" }).then(function (r) { if (me !== seq) return; if (!r.ok) return fail(r); H = r; if (r.login) return login(r.nopin); drawHome(); }, function (e) { if (me === seq) { if (window.ppAuthFail && window.ppAuthFail(e)) return; fail(); } });
  }
  function drawHome() {
    draw('<div class="tp"><div class="s">아직 안 쓴 돈 모두</div><div class="m">' + won(H.total) + '</div><div class="s">쓰는 카드 ' + H.cards.filter(function (c) { return c.st === "사용중"; }).length + '장 · 빈 카드 ' + H.blank + '장</div></div>' +
      '<div class="bx"><h3>카드 열기</h3><p class="mu" style="margin:0 0 8px">휴대폰 카메라로 카드 QR을 찍거나, 카드 번호를 넣으세요.</p><input id="ppno" inputmode="numeric" placeholder="카드 번호 (예: 7)" aria-label="카드 번호"><button class="b" data-a="open">카드 열기</button></div>' +
      '<div class="bx"><h3>카드 목록</h3><input id="ppq" placeholder="이름으로 찾기" aria-label="이름으로 찾기" value="' + esc(find) + '"><div id="ppls" style="margin-top:8px"></div></div>' +
      '<div class="bx"><h3>직원</h3>' + H.staff.map(function (s) { return '<div class="l"><span>' + esc(s.name) + '<small>' + (s.fam ? "가족" : "빼기만") + (s.on && s.pin ? "" : " · 꺼짐") + '</small></span>' + (s.on && s.pin && s.name !== H.me.name ? '<button class="x" data-off="' + esc(s.name) + '">' + (s.fam ? "비밀번호 지우기" : "못 쓰게 하기") + '</button>' : '') + '</div>'; }).join("") +
      (form === "staff" ? '<label for="ppsn">직원 이름</label><input id="ppsn" autocomplete="off"><label for="ppsp">숫자 비밀번호 6자리</label><input id="ppsp" inputmode="numeric" maxlength="6" autocomplete="off"><button class="b" data-a="staff">직원 넣기</button>' : '<button class="b w" data-a="staffon">＋ 직원 넣기 · 비밀번호 바꾸기</button>') + '</div>' +
      '<button class="b w" data-a="out">' + esc(H.me.name) + '님 나가기</button>');
    list();
  }
  function list() {
    var a = H.cards.filter(function (c) { return !find || (c.name + " " + c.buyer).indexOf(find) >= 0 || (/^\d+$/.test(find) && Number(c.no) === Number(find)); });
    g("ppls").innerHTML = a.length ? a.slice(0, 100).map(function (c) { return '<button class="l" data-c="' + esc(c.no) + '"><span>' + esc(c.name) + '<small>' + esc(c.no) + '번 · ' + esc(c.buyer) + '님이 드림' + (c.st !== "사용중" ? ' · ' + esc(c.st) : '') + (c.over ? ' · 기간 지남' : '') + '</small></span><b>' + (c.bal ? won(c.bal) : "0원") + '</b></button>'; }).join("") : '<div class="mu" style="padding:8px 0">' + (find ? "찾는 카드가 없어요." : "아직 끊은 카드가 없어요.") + '</div>';
  }

  /* ---- 카드 한 장 ---- */
  function openCard(q) {
    var me = ++seq; form = ""; F = {}; wait(); q.op = "card";
    post(q).then(function (r) { if (me !== seq) return; if (r.ok) { C = r; note = null; return drawCard(); } if (r.error === "login") return fail(r); if (r.error === "nocard" && authFn) { note = { ok: false, msg: r.msg }; return drawHome(); } fail(r); }, function () { if (me === seq) fail(); });
  }
  function cust() {
    var me = ++seq; wait();
    post({ op: "bal", c: code }).then(function (r) {
      if (me !== seq) return; if (!r.ok) return fail(r); note = null;
      draw('<div class="tp"><div class="s">장우가든 선물카드 ' + esc(r.no) + '번 · 남은 돈</div><div class="m">' + won(r.bal) + '</div><div class="s">' + (r.st === "빈카드" ? "아직 켜지지 않은 카드입니다." : r.st === "멈춤" || r.st === "옮김" ? "지금은 쓸 수 없는 카드입니다. 가게로 문의해 주세요." : r.exp + "까지 쓰실 수 있습니다." + (r.over ? " (기간 지남)" : "")) + '</div></div>' +
        '<div class="bx">장우가든 본점에서 식사하실 때 이 카드를 보여 주세요.<p class="mu" style="margin:8px 0 0">경기도 남양주시 진접읍 금강로 1586<br>예약·문의 <a href="tel:0315723493" style="color:#1b3526;font-weight:700">031-572-3493</a></p></div><button class="b w" data-a="staffin">직원용</button>');
    }, function () { if (me === seq) fail(); });
  }
  var PAY = ["카드", "현금", "이체"];
  function pays() { return '<label>돈을 무엇으로 받았나요?</label><div class="g">' + PAY.map(function (p) { return '<button data-pay="' + p + '"' + (F.pay === p ? ' class="on"' : '') + '>' + p + '</button>'; }).join("") + '</div>'; }
  function amts() { return '<label for="ppa">금액</label><div class="g" style="margin-bottom:8px">' + [100000, 300000, 500000].map(function (n) { return '<button data-amt="' + n + '">' + n / 10000 + '만원</button>'; }).join("") + '</div><input id="ppa" class="big" inputmode="numeric" placeholder="직접 넣기" autocomplete="off">'; }
  function drawCard() {
    var c = C.card, fam = C.me.fam, h = "";
    if (c.st === "빈카드") {
      h = '<div class="tp"><div class="s">' + esc(c.no) + '번 카드</div><div class="m">빈 카드</div><div class="s">아직 0원입니다.</div></div>' + (fam ? '<div class="bx"><h3>새 카드 끊기</h3><label for="ppby">사는 분</label><input id="ppby" autocomplete="off"><label for="ppnm">받는 분</label><input id="ppnm" autocomplete="off">' + amts() + pays() + '<label for="ppm">메모 (선택)</label><input id="ppm" autocomplete="off"><button class="b" data-a="issue">카드 켜기</button></div>' : '<div class="bx">카드 끊기는 가족 네 분만 할 수 있어요.</div>');
    } else {
      h = '<div class="tp"><div class="s">' + esc(c.name) + '님 카드 · ' + esc(c.no) + '번' + (c.st !== "사용중" ? ' · ' + esc(c.st) : '') + '</div><div class="m">' + won(c.bal) + '</div><div class="s">' + (fam ? esc(c.buyer) + '님이 드림 · ' : '') + esc(c.exp) + '까지' + (c.over ? ' (지남)' : '') + '</div></div>';
      if (c.st === "사용중" && c.bal > 0 && !form && !c.over) h += '<div class="bx"><h3>쓴 돈 빼기</h3><input id="ppa" class="big" inputmode="numeric" placeholder="오늘 쓴 금액" aria-label="오늘 쓴 금액" autocomplete="off"><div id="ppaf" class="mu" style="text-align:right;margin-top:8px;min-height:22px"></div><button class="b" data-a="use">빼기</button></div>';
      if (form === "add") h += '<div class="bx"><h3>돈 더 넣기</h3>' + amts() + pays() + '<button class="b" data-a="add">더 넣기</button></div>';
      if (form === "move") h += '<div class="bx"><h3>새 카드로 옮기기</h3><p class="mu" style="margin:0">남은 돈 ' + won(c.bal) + '을 빈 카드로 옮깁니다. 이 카드는 못 쓰게 됩니다.</p><label for="ppto">새 카드 번호</label><input id="ppto" inputmode="numeric" autocomplete="off"><button class="b" data-a="move">옮기기</button></div>';
      if (form) h += '<button class="b w" data-a="noform">그만두기</button>';
      h += '<div class="bx"><h3>쓴 기록</h3>' + c.log.map(function (l) { return '<div class="l"><span>' + esc(l.kind) + '<small>' + esc(l.at.slice(2)) + ' · ' + esc(l.by) + (l.memo ? ' · ' + esc(l.memo) : '') + (l.undone ? ' · 되돌림' : '') + '</small></span><span><b>' + (l.amt ? (l.amt > 0 ? "+" : "−") + won(l.amt) : "") + '</b>' + (fam && l.kind === "빼기" && !l.undone && c.st === "사용중" ? '<button class="x" data-u="' + esc(l.id) + '">되돌리기</button>' : '') + '</span></div>'; }).join("") + '</div>';
      if (fam && !form && c.st !== "옮김") h += '<div class="bx"><h3>카드 관리</h3>' + (c.st === "사용중" ? '<button class="b w" data-f="add">돈 더 넣기</button><button class="b w" data-a="stop">잃어버림 · 카드 멈추기</button>' : '<button class="b w" data-a="resume">다시 켜기</button>') + (c.bal > 0 ? '<button class="b w" data-f="move">새 카드로 옮기기</button>' + (c.st === "사용중" ? '<button class="b w" data-a="refund">남은 돈 돌려주기</button>' : '') : '') + '</div>';
    }
    draw(h + (authFn ? '<button class="b w" data-a="home">카드 목록으로</button>' : '<button class="b w" data-a="out">' + esc(C.me.name) + '님 나가기</button>'));
  }
  /** 돈이 움직이는 단추: 한 번 누르면 무엇을 하는지 보여 주고, 한 번 더 눌러야 한다 */
  function act(b, op, x, ask) {
    var c = C.card, key = JSON.stringify([c.no, op, x]);
    if (F.key !== key) { F.key = key; F.rid = null; F.force = 0; [].forEach.call(box.querySelectorAll(".b.ask"), function (o) { o.classList.remove("ask"); if (o.dataset.t) o.textContent = o.dataset.t; }); b.dataset.t = b.textContent; b.classList.add("ask"); b.textContent = "네, 맞아요"; return say(ask + "\n맞으면 한 번 더 눌러 주세요.", true); }
    if (!F.rid) F.rid = rid();
    var body = { op: op, c: c.c, rid: F.rid }; for (var k in x) body[k] = x[k]; if (F.force) body.force = 1;
    run(b, body, function (r) { C.card = r.card; F = {}; form = ""; H = authFn ? H : null; note = { ok: true, msg: r.msg }; drawCard(); g("ppo").scrollIntoView({ block: "center" }); });
  }
  function reload() { if (code) return openCard({ c: code }); home(); }
  function click(e) {
    var t = e.target.closest && e.target.closest("button"); if (!t || !box || !box.contains(t) || busy) return;
    var d = t.dataset, a = d.a, c = C && C.card; lastB = t;
    if (d.n) { F.nm = d.n; return pick(); }
    if (d.c) { note = null; return openCard({ no: d.c }); }
    if (d.f) { form = d.f; F = {}; note = null; return drawCard(); }
    if (d.pay) { F.pay = d.pay; [].forEach.call(box.querySelectorAll("[data-pay]"), function (o) { o.className = o === t ? "on" : ""; }); return; }
    if (d.amt) { g("ppa").value = won(d.amt).slice(0, -1); return; }
    if (d.u) { var l = c.log.filter(function (q) { return q.id === d.u; })[0]; if (F.key !== JSON.stringify([c.no, "undo", { ref: d.u }])) t.textContent = "정말 되돌리기"; return act(t, "undo", { ref: d.u }, won(l.amt) + "을 카드에 다시 넣을까요?"); }
    if (d.off) { if (t.textContent !== "정말요?") { t.textContent = "정말요?"; return; } return run(t, { op: "staff", act: "off", name: d.off }, function (r) { note = { ok: true, msg: r.msg }; home(true); }); }
    if (!a) return;
    if (a === "re") { note = null; return reload(); }
    if (a === "login") return doLogin(t);
    if (a === "cust") { note = null; return cust(); }
    if (a === "staffin") { note = null; return ls("pp_tk") ? openCard({ c: code }) : login(); }
    if (a === "out") { ls("pp_tk", null); note = null; C = null; return authFn ? home() : cust(); }
    if (a === "home") { note = null; return home(); }
    if (a === "open") { var n = num(g("ppno").value); return n ? openCard({ no: String(n) }) : say("카드 번호를 넣어 주세요."); }
    if (a === "staffon") { form = "staff"; note = null; return drawHome(); }
    if (a === "staff") return run(t, { op: "staff", act: "set", name: g("ppsn").value, pin: g("ppsp").value }, function (r) { note = { ok: true, msg: r.msg }; home(true); });
    if (a === "noform") { form = ""; F = {}; note = null; return drawCard(); }
    var m = g("ppa") ? num(g("ppa").value) : 0;
    if (a === "issue") {
      var x = { buyer: g("ppby").value.trim(), name: g("ppnm").value.trim(), amt: m, pay: F.pay || "", memo: g("ppm").value.trim() };
      if (!x.buyer || !x.name) return say("사는 분과 받는 분 이름을 넣어 주세요."); if (m < 10000) return say("금액을 넣어 주세요. (1만 원부터)"); if (!x.pay) return say("돈을 무엇으로 받았는지 골라 주세요.");
      return act(t, "issue", x, x.name + "님 카드에 " + won(m) + "을 넣을까요?\n" + x.buyer + "님께 " + ({ "카드": "카드로", "현금": "현금으로", "이체": "이체로" })[x.pay] + " 받으셨지요?");
    }
    if (a === "use") { if (!m) return say("쓴 금액을 넣어 주세요."); if (m > c.bal) return say("남은 돈은 " + won(c.bal) + "이에요.\n" + won(c.bal) + "을 빼고, 모자란 " + won(m - c.bal) + "은 따로 받으세요."); return act(t, "use", { amt: m }, won(m) + "을 뺄까요? 빼고 나면 " + won(c.bal - m) + " 남아요."); }
    if (a === "add") { if (m < 10000) return say("금액을 넣어 주세요. (1만 원부터)"); if (!F.pay) return say("돈을 무엇으로 받았는지 골라 주세요."); return act(t, "add", { amt: m, pay: F.pay }, won(m) + "을 더 넣을까요?"); }
    if (a === "move") { var to = num(g("ppto").value); return to ? act(t, "move", { to: String(to) }, "남은 돈 " + won(c.bal) + "을 " + to + "번 카드로 옮길까요?") : say("새 카드 번호를 넣어 주세요."); }
    if (a === "stop") return act(t, "stop", {}, "이 카드를 멈출까요?");
    if (a === "resume") return act(t, "resume", {}, "이 카드를 다시 켤까요?");
    if (a === "refund") return act(t, "refund", {}, "남은 돈 " + won(c.bal) + "을 손님께 돌려주고 카드를 0원으로 만들까요?");
  }
  function input(e) {
    if (!box || !box.contains(e.target)) return; var i = e.target.id;
    if (i === "ppa") { var n = num(e.target.value); e.target.value = n ? won(n).slice(0, -1) : ""; var f = g("ppaf"); if (f) f.textContent = !n ? "" : n > C.card.bal ? "남은 돈보다 많아요" : "빼고 나면 " + won(C.card.bal - n); }
    if (i === "ppq") { find = e.target.value.trim(); list(); }
  }
  document.addEventListener("click", click); document.addEventListener("input", input);
  document.addEventListener("keydown", function (e) { if (e.key === "Enter" && box && box.contains(e.target) && e.target.id === "ppno") { e.preventDefault(); box.querySelector('[data-a="open"]').click(); } });
  window.PP = {
    /** 운영판 탭: auth = 운영판 열쇠를 주는 함수 */
    tab: function (el, head, auth, force) { box = el; headHtml = head; authFn = auth; code = ""; note = null; if (C && !force) return drawCard(); home(); },
    /** 카드 QR 화면 */
    card: function (el, c) { box = el; headHtml = ""; authFn = null; code = c; note = null; if (ls("pp_tk")) openCard({ c: c }); else cust(); },
    leave: function () { seq++; box = null; }
  };
})();
