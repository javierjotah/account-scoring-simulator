/* THE ROWS: each input is a folder passed along its row, input, audit trail, action. No column lines, only open
   space. A thin connector in the folders' tan, ending in a small chevron, runs from the input to its audit entry, and
   on to the action only when one went out; a row with no action leaves the right empty. The audit and action folders
   keep the cream and the tab; the action's tab and left edge take its colour. The three folders share a top edge.
   The hovers are the Comp Plan's card.

   From the Account Scoring Simulator, built by Javier J. Hernandez. */
window.ROWVIEW = (function(){
  var C = COPY.dash, E = HC.esc;
  var BMAX = {B: 20, R: 20, I: 10, E: 20, F: 30};
  var BCOL = {B: "#7F77DD", R: "#1D9E75", I: "#D85A30", E: "#D4537E", F: "#378ADD"};
  var SYSTEMS = ["Routing", "Marketing"];
  var shown = {};

  function bold(s){ return E(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function acct(r, cls){
    return '<span class="' + cls + '"' + (r.acc ? ' data-acc="' + E(r.acc) + '"' : '') + '>' + E(r.account) +
      (r.acc ? '<span class="accid"> (' + E(r.acc) + ')</span>' : '') + '</span>';
  }
  /* The BRIEF circles: 42px, the letter bold and set right on its circle, the number bold inside, the
     ring filled to the letter's share; on the audit entry, the points that moved as green or red badges, and points at
     risk as amber dashed badges with their day. */
  function brief(v, was, risk){
    if (!v) return "";
    return '<div class="dbrief">' + Object.keys(BMAX).map(function(k){
      var c = 2 * Math.PI * 16, p = Math.max(0, Math.min(1, v[k] / BMAX[k])), dv = was ? v[k] - was[k] : 0;
      var bd = "";
      if (risk && risk.letters[k] && !dv) bd = '<span class="bd risk">' + E(String(risk.letters[k]) + " " + risk.by.slice(0, 3)) + '</span>';
      else if (was && dv) bd = '<span class="bd ' + (dv > 0 ? "up" : "down") + '">' + (dv > 0 ? "+" : "") + dv + '</span>';
      return '<div class="bl"><span>' + k + '</span><svg width="42" height="42" viewBox="0 0 42 42">' +
        '<circle cx="21" cy="21" r="16" fill="#fff" stroke="#e2d9c6" stroke-width="4"/>' +
        '<circle cx="21" cy="21" r="16" fill="none" stroke="' + BCOL[k] + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' +
        (c * p).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 21 21)"/>' +
        '<text x="21" y="25.5" text-anchor="middle" font-size="13" font-weight="700" fill="#1f2a37">' + v[k] + '</text></svg>' + bd + '</div>';
    }).join("") + '</div>';
  }
  function riskText(rk){
    var ks = Object.keys(BMAX).filter(function(k){ return rk.letters[k]; });
    var parts = ks.map(function(k, i){ return C.riskPart(Math.abs(rk.letters[k]), i === 0, C.letters[k], k); });
    return C.riskOpen(parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0], rk.by);
  }
  /* The verdict: the agent's own explanation, or code's. Cut by space, not by sentence: two lines of whole
     words, then … Show more; in full when it fits in three, so Show more never opens a few words. Show more opens it
     inside the folder and Show less closes it. Measured in the folder itself, so a wider screen shows more. */
  var LINES = 2, FULL = 3;
  function verdictHTML(r){
    var agent = r.settled === "Agent", open = DASH.ST.open[r.id];
    var fmt = function(x){ return agent ? E(x) : bold(x); };
    return fmt(r.verdict || "") + (open ? ' <button class="more" data-more="' + E(r.id) + '">' + E(C.less) + '</button>' : '');
  }
  /* Measured with the canvas, not by laying the page out again for every try: one read of each folder's width, the
     lines worked out in JavaScript, then one write. The page's own wrapping can break at more places than whole words
     (after a hyphen), so it never needs more lines than this count; a cut that fits here fits on screen. */
  var CV = document.createElement("canvas").getContext("2d"), FN = null;
  function fonts(n){
    var cs = getComputedStyle(n), fam = cs.fontFamily, size = cs.fontSize, w = cs.fontWeight;
    FN = {reg: w + " " + size + " " + fam, b: "700 " + size + " " + fam, more: "600 12px " + fam};
  }
  var WC = {};
  function wd(t, f){ var k = f + "|" + t; if (!(k in WC)){ CV.font = f; WC[k] = CV.measureText(t).width; } return WC[k]; }
  function tokens(r){                       /* words, each marked bold or not (code's verdicts carry **bold**) */
    var out = [], b = false, agent = r.settled === "Agent", gap = true;
    (r.verdict || "").split(agent ? /(?!)/ : /\*\*/).forEach(function(seg, k){
      if (k) b = !b;
      seg.split(/\s+/).forEach(function(w, m){
        if (!w) return;
        if (m === 0 && out.length && !gap && !/^\s/.test(seg)) out[out.length - 1].t += w;  /* bold glued to a word */
        else out.push({t: w, b: b});
      });
      if (seg) gap = /\s$/.test(seg);
    });
    return out;
  }
  function count(tk, n, width, tailW){     /* lines the first n words take, with the tail on the last line */
    var sp = wd(" ", FN.reg), lines = 1, x = 0;
    for (var i = 0; i < n; i++){
      var w = wd(tk[i].t, tk[i].b ? FN.b : FN.reg), add = x ? sp + w : w;
      if (x && x + add > width){ lines++; x = w; } else x += add;
    }
    if (tailW){ if (x + tailW > width){ lines++; } }
    return lines;
  }
  function plan(r, width){                 /* how many words show when closed; -1 means all of it, no Show more */
    var tk = tokens(r);
    if (count(tk, tk.length, width, 0) <= FULL) return -1;
    var tailW = wd("\u2026 ", FN.reg) + wd(C.more, FN.more), lo = 1, hi = tk.length - 1, best = 1;
    while (lo <= hi){ var k = (lo + hi) >> 1; if (count(tk, k, width, tailW) <= LINES){ best = k; lo = k + 1; } else hi = k - 1; }
    return best;
  }
  function closedHTML(r, k){
    var agent = r.settled === "Agent";
    if (k < 0) return agent ? E(r.verdict || "") : bold(r.verdict || "");
    var t = tokens(r).slice(0, k).map(function(x, i, a){
      var open = x.b && (i === 0 || !a[i - 1].b), close = x.b && (i === a.length - 1 || !a[i + 1].b);
      return (open && !agent ? "<b>" : "") + E(x.t) + (close && !agent ? "</b>" : ""); }).join(" ");
    t = t.replace(/[\s,;:.]+(<\/b>)?$/, "$1");
    return t + '\u2026 <button class="more" data-more="' + E(r.id) + '">' + E(C.more) + '</button>';
  }
  var PLAN = {};                           /* the closed cut per input, kept so Show less needs no new measure */
  function fitAll(root, all){
    var ns = [].slice.call(root.querySelectorAll(all ? ".verdict[data-v]" : ".verdict[data-v]:not([data-f])")); if (!ns.length) return;
    if (!FN) fonts(ns[0]);
    var ws = ns.map(function(n){ return n.clientWidth - 1; });            /* one read */
    ns.forEach(function(n, i){                                           /* then the writes */
      var id = n.getAttribute("data-v"), r = DASH.BY[id]; if (!r || ws[i] <= 0) return;
      var k = PLAN[id] = plan(r, ws[i]); n.setAttribute("data-f", "");
      n.innerHTML = DASH.ST.open[id] && k >= 0 ? verdictHTML(r) : closedHTML(r, k);
    });
  }
  function fit(n){
    var id = n.getAttribute("data-v"), r = DASH.BY[id]; if (!r) return;
    if (!(id in PLAN)){ n.removeAttribute("data-f"); fitAll(n.parentNode); return; }
    n.innerHTML = DASH.ST.open[id] && PLAN[id] >= 0 ? verdictHTML(r) : closedHTML(r, PLAN[id]);
  }
  var RT = null;
  window.addEventListener("resize", function(){ clearTimeout(RT); RT = setTimeout(function(){
    var b = document.getElementById("drows"); if (b && b.offsetParent) fitAll(b, true); }, 120); });

  function folder(cls, inner, hov, colour){
    return '<div class="fold ' + cls + '"' + (colour ? ' data-col="' + colour + '"' : '') + '><div class="ftab"></div>' +
      '<div class="fbody"' + (hov ? ' data-hov="' + hov + '"' : '') + '>' + inner + '</div></div>';
  }
  function inputCard(r){
    return folder("fin",
      '<div class="meta"><span class="rid">' + E(r.id) + '</span><span class="tag">' + E(C.weekName(r.week)) + ', ' + E(r.day) + '</span>' +
        '<span class="tag kind">' + E(r.kind) + '</span><span class="rid">' + E(C.source(r.source)) + '</span></div>' +
      acct(r, "acct") +
      '<div class="chead">' + E(r.head) + '</div><div class="cexp">' + E(r.explain) + '</div>' +
      (r.quote ? '<div class="quote">“' + E(r.quote) + '”</div>' : '') +
      brief(r.brief0), "in:" + r.id);
  }
  function auditCard(r){
    var agent = r.settled === "Agent";
    var risk = r.risk || null, st = r.action ? DASH.status(r) : null;
    var pills = [C.scorePill(r.score), C.tierPill(r.tier)].filter(Boolean);
    var out = '<div class="meta">' + acct(r, "aacct") + '<span class="tag ' + (agent ? "agent" : "code") + '">' + E(C.settledBy(agent)) + '</span></div>' +
      '<div class="dhead">' + E(r.decision) + '</div>' +
      '<div class="verdict" data-v="' + E(r.id) + '">' + verdictHTML(r) + '</div>' +
      brief(r.brief1, r.brief0, risk && risk.state === "open" ? risk : null) +
      '<div class="pills">' + pills.map(function(p){ return '<span class="tag sp">' + E(p) + '</span>'; }).join("") +
        (agent ? '<button class="behind-link" data-work="' + E(r.id) + '">' + E(COPY.cardLink) + '</button>' : '') + '</div>';
    if (risk && risk.state === "open") out += '<div class="riskline">' + E(riskText(risk)) + '</div>';
    if (risk && risk.state === "cleared") out += '<div class="riskline ok">' + E(C.riskCleared(risk.by)) + '</div>';
    if (risk && risk.state === "happened") out += '<div class="riskline">' + E(C.riskHappened(risk.by)) + '</div>';
    (r.closes_list || []).forEach(function(t, i){
      out += '<div class="closes">' + E(C.closes) + '<span class="golink" data-goto="' + E(r.closes_ids[i]) + '">' + E(t) + '</span></div>';
    });
    return folder("faud", out, "au:" + r.id);
  }
  function actionCard(r){
    var st = DASH.status(r), to = DASH.sentTo(r);
    var sys = to.length && to.every(function(t){ return SYSTEMS.indexOf(t) >= 0; });
    var out = acct(r, "facct") + '<b class="fh">' + E(r.finding) + '</b>' +
      '<div class="act"><span class="pill ' + r.colour + '">' + E(r.colour) + '</span> ' + E(r.action) + '</div>' +
      '<div class="to">' + E(sys ? C.carriedBy : C.sentTo) + E(r.to_roles || r.to) + '</div>' +
      (r.routed ? '<div class="to">' + E(C.routed) + E(r.routed) + '</div>' : '');
    if (r.risk && r.risk.state === "open" && !/^(Missed|Done)/.test(st.k)) out += '<div class="riskline">' + E(riskText(r.risk)) + '</div>';
    out += '<div class="status">' + E(C.statusLbl) + (st.link ? '<span class="golink" data-goto="' + E(st.link) + '">' + E(st.text) + '</span>' : E(st.text)) + '</div>';
    return folder("fact " + r.colour, out, "ac:" + r.id, r.colour);
  }

  /* Rows arrive in chunks (17 December 2026): the first screenful at once, the rest a chunk at a time between frames,
     so a late week with Quarter so far (about 150 rows, 14,000 elements) never holds the page while it draws. A new
     render cancels the chunks still to come; ensure() draws on until a row exists, for links that jump to it. */
  var FIRST = 12, STEP = 10, CUR = null;
  function rowHTML(r){
    return '<div class="drowi" data-row="' + E(r.id) + '">' + inputCard(r) +
      '<div class="cell2"><i class="conn"></i>' + auditCard(r) + '</div>' +
      '<div class="cell3"><i class="conn"></i>' + (r.action ? actionCard(r) : '<div class="noact">' + E(C.noAction) + '</div>') + '</div></div>';
  }
  function chunk(c, n){
    var html = "", end = Math.min(c.R.length, c.i + n);
    for (; c.i < end; c.i++) html += rowHTML(c.R[c.i]);   /* no week label between weeks */
    c.box.insertAdjacentHTML("beforeend", html);
    fitAll(c.box);
    pulses(c.box);
  }
  function draw(box, R){
    var ST = DASH.ST;
    if (CUR) CUR.dead = true;
    if (OBS){ OBS.disconnect(); OBS = null; }
    if (!R.length){ CUR = null; box.innerHTML = '<div class="dempty">' +
      (ST.scorechg === "down" || ST.tile === "score:down" ? E(C.emptyDown) + ' ' : '') + E(C.empty(ST.sofar)) +
      (DASH.filtered && DASH.filtered() ? ' <span class="clearf" data-clear>' + E(C.clearFilters) + '</span>' : '') + '</div>'; return; }
    box.innerHTML = "";
    var c = CUR = {box: box, R: R, i: 0, dead: false};
    chunk(c, FIRST);
    (function next(){
      if (c.dead || c.i >= c.R.length) return;
      setTimeout(function(){ if (c.dead) return; chunk(c, STEP); next(); }, 0);
    })();
  }
  function ensure(id){
    var c = CUR; if (!c || c.dead) return;
    while (c.i < c.R.length && !c.box.querySelector('[data-row="' + id + '"]')) chunk(c, STEP);
  }

  /* a moved badge pulses the first time its card comes into view, and again on hover; never off screen. No
     motion otherwise: moving the week lever shows the week's rows at once. */
  var OBS = null;
  function pulses(root){
    var cells = [].filter.call(root.querySelectorAll(".faud .fbody:not([data-p])"), function(c){ return c.querySelector(".bd.up, .bd.down, .bd.risk"); });
    function replay(c){ c.classList.remove("pulse"); void c.offsetWidth; c.classList.add("pulse"); }
    cells.forEach(function(c){ c.setAttribute("data-p", ""); c.addEventListener("mouseenter", function(){ replay(c); }); });
    if (!("IntersectionObserver" in window)) return;
    if (!OBS) OBS = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (e.isIntersecting){ replay(e.target); OBS.unobserve(e.target); } }); }, {root: document.getElementById("dscroll"), threshold: 0.6});
    cells.forEach(function(c){ OBS.observe(c); });
  }

  /* ---- the hovers ---- */
  function cmps(v, crit, was){
    if (!v) return "";
    return '<div class="cmps">' + Object.keys(BMAX).map(function(k){
      var parts = (crit || []).filter(function(x){ return x[0] === k; }).map(function(x){ return x[1] + " " + x[2]; }).join(" · ");
      var dv = was ? v[k] - was[k] : 0;
      return '<div class="cmp"><span class="cl"><b style="color:' + BCOL[k] + '">' + k + '</b>&nbsp; ' + E(C.letters[k]) +
        (dv ? ' <span class="' + (dv > 0 ? "up" : "dn") + '">' + (dv > 0 ? "▲ " : "▼ ") + Math.abs(dv) + '</span>' : '') + '</span>' +
        '<span class="cv">' + v[k] + ' <em>of ' + BMAX[k] + '</em></span>' +
        '<div class="cb"><b style="width:' + (100 * v[k] / BMAX[k]).toFixed(1) + '%;background:' + BCOL[k] + '"></b></div>' +
        (parts ? '<div class="parts">' + E(parts) + '</div>' : '') + '</div>';
    }).join("") + '</div>';
  }
  function total(v){ return v ? Object.keys(v).reduce(function(a, k){ return a + v[k]; }, 0) : 0; }
  function dl(rows, cls){
    /* one line each; a long label or value takes the card's full width, label over value, so nothing squeezes */
    return '<dl class="' + (cls || "") + '">' + rows.filter(function(x){ return x && x[1]; }).map(function(x){
      var w = String(x[1]).length > 34 || String(x[0]).length > 24 ? ' class="w"' : '';
      return '<dt' + w + '>' + E(x[0]) + '</dt><dd' + w + '>' + E(x[1]) + '</dd>'; }).join("") + '</dl>';
  }
  HC.provide(function(el){
    var k = el.getAttribute("data-hov"); if (!k) return null;
    var t = k.slice(0, 3), r = DASH.BY[k.slice(3)]; if (!r || ["in:", "au:", "ac:"].indexOf(t) < 0) return null;
    var when = r.account + " · " + C.weekName(r.week) + ", " + r.day;
    if (t === "in:"){
      /* The record's fields, one line each (the date is in the title), then BRIEF as the input arrives. */
      var f = (r.fields || []).filter(function(x){ return x[0] !== "Date"; });
      return HC.head(r.head, when) + dl(f, "kv1") +
        (r.brief0 ? '<p class="fw band">' + E(C.hInput.brief(total(r.brief0))) + '</p>' + cmps(r.brief0, r.crit0) : '');
    }
    if (t === "au:"){
      var agent = r.settled === "Agent";
      var rows = [[C.hAudit.settled, agent ? C.hAudit.agent : C.hAudit.code], [C.hAudit.score, C.scorePill(r.score)],
                  [C.hAudit.tier, C.tierPill(r.tier)], [C.hAudit.held, r.held], [C.hAudit.routedTo, r.routed],
                  [C.hAudit.rule, r.rule_shown], [C.hAudit.wrote, (r.crm || []).join("; ")]];
      return HC.head(r.decision, when) + dl(rows, "kv1") +
        (r.brief1 ? '<p class="fw band">' + E(C.hAudit.brief(total(r.brief1))) + '</p>' + cmps(r.brief1, r.crit, r.brief0) : '');
    }
    /* The action: its name in its colour, the account and week; when the Agent Guide sends it and when it is done; then what became of it, Sent, Replied, Done or Missed with the week and day of each, as of the week in
       view. */
    var tone = {Red: "bad", Amber: "warn", Green: "good"}[r.colour] || "", a = DASH.asof();
    var tl = [[C.hAction.sent, C.dayName(r.n)]];
    function has(v){ return v !== null && v !== undefined && v !== ""; }
    if (r.msg_info) tl.push([C.hAction.info, ""]);
    if (has(r.msg_replied) && r.msg_replied <= a) tl.push([C.hAction.replied, C.dayName(r.msg_replied)]);
    if (has(r.msg_done) && r.msg_done <= a) tl.push([C.hAction.done, C.dayName(r.msg_done)]);
    if (has(r.msg_missed) && r.msg_missed <= a) tl.push([C.hAction.missed, C.hAction.faded(C.dayName(r.msg_missed))]);
    if (tl.length === 1) tl.push([C.hAction.noneYet, ""]);
    return HC.head(r.action, when, tone, {text: r.colour, cls: "htag " + tone}) +
      whenBlocks(r) +
      '<ol class="tline">' + tl.map(function(x){ return '<li><b>' + E(x[0]) + '</b>' + (x[1] ? '<span>' + E(cap(x[1])) + '</span>' : '') + '</li>'; }).join("") + '</ol>';
  });
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  /* Sent when and Done when, word for word from the Agent Guide; the card already shows the headline and who
     it went to, so the hover does not repeat them. */
  var GUIDE = {}; (window.QDATA.actions || []).forEach(function(g){ GUIDE[g.name] = g; });
  function whenBlocks(r){
    var g = GUIDE[r.action]; if (!g) return "";
    function b(l, t){ return t ? '<div class="awhen"><span>' + E(l) + '</span><p>' + E(t.replace(/\.?$/, ".")) + '</p></div>' : ""; }
    return b(C.hAction.sentWhen, g.when) + b(C.hAction.doneWhen, g.done);
  }

  /* Show more / Show less: swaps the one verdict in place, so nothing else on the page moves. */
  function verdict(id){
    var n = document.querySelector('#drows .verdict[data-v="' + id + '"]');
    if (n) fit(n);
  }
  /* The phone page shows one input's three cards as they stood in a given week: the same folders, built by the
     same code, read with the dashboard's week set to that week for the moment of building. */
  function cardsAt(id, week){
    var ST = DASH.ST, w = ST.week, so = ST.sofar, r = DASH.BY[id], out;
    ST.week = week; ST.sofar = false;
    try { out = {input: inputCard(r), audit: auditCard(r), action: r.action ? actionCard(r) : ""}; }
    finally { ST.week = w; ST.sofar = so; }
    return out;
  }
  /* The phone's explanation, open in full with Show less, or cut to two lines with Show more. */
  function fitPhone(n, open){
    var id = n.getAttribute("data-v"), r = DASH.BY[id]; if (!r) return;
    if (!FN) fonts(n);
    var k = plan(r, n.clientWidth - 1), agent = r.settled === "Agent";
    if (open || k < 0) n.innerHTML = (agent ? E(r.verdict) : bold(r.verdict)) +
      (k >= 0 ? ' <button class="more" data-more="' + E(id) + '">' + E(C.less) + '</button>' : '');
    else n.innerHTML = closedHTML(r, k);
  }
  return {draw: draw, verdict: verdict, ensure: ensure, cardsAt: cardsAt, fitPhone: fitPhone};
})();

/* Everything is defined: draw the quarter at week 1. */
DASH.render(true);
