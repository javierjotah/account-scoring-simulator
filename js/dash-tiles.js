/* THE SIX BAN TILES and their hovers. The Comp Plan's tile model: a
   label, the big figure, a small picture, a caption line. Six equal tiles with equal gaps: Inputs handled,
   Actions sent, Needs a look, Tier changes, Score changes, Cost. Every tile follows the filters and
   counts the period in view: the selected week, or week 1 to it with Quarter so far. Clicking a tile sets its filter
   and shows its items for the quarter so far; a second click clears it. Clicking one part of a tile (a column, a
   legend entry, a tier's row) filters to that part alone, the same way (Javier, 22 December 2026). The look of the donut, the bars with their
   start-of-quarter ticks and the hovers is Javier's, 16 December 2026.

   From the Account Scoring Simulator, built by Javier J. Hernandez. */
window.TILES = (function(){
  /* Below 700px tall the tiles go compact, as the Comp Plan's do (its mock.css, 7 October); the columns are drawn in
     pixels, so crossing that line redraws them. */
  var SHORT = window.matchMedia("(max-height: 700px)");
  (SHORT.addEventListener ? SHORT.addEventListener.bind(SHORT, "change") : SHORT.addListener.bind(SHORT))(function(){ if (window.DASH) DASH.render(false); });
  var C = COPY.dash, E = HC.esc;
  var BLUES = {A: "#1f4e79", B: "#4f7aa8", C: "#8fb0cf", D: "#c6d4e2", Disqualified: "#d4dde6"};
  /* The agent's six decisions in blues and ambers; grey is code's alone, so the two never look alike (Javier). */
  var DEC = [["Score moved", "#1f4e79"], ["Rule met", "#3a6ea5"], ["Logged", "#6c98c7"], ["Score held", "#a9c6e4"],
             ["Data flag", "#c8881f"], ["Noise", "#e8c98f"]];
  var BCOL = {B: "#7F77DD", R: "#1D9E75", I: "#D85A30", E: "#D4537E", F: "#378ADD"};
  var CODE = "#d4dde6";
  var STAT = [["Done", "#2f7d55"], ["Replied", "#4f7aa8"], ["No response yet", "#c3ccd8"], ["Missed", "#b4433b"],
              ["No reply needed", "#9fd0b4"]];
  var TIERS = ["A", "B", "C", "D", "Disqualified"], RANK = {A: 0, B: 1, C: 2, D: 3, Disqualified: 4};
  var cards = {};

  function count(xs, f){ var m = {}; xs.forEach(function(x){ var k = f(x); m[k] = (m[k] || 0) + 1; }); return m; }
  function cents(d){ return (Math.round(d * 1000) / 10).toFixed(1) + "¢"; }
  function dollars(d){ return "$" + d.toFixed(2); }
  function big(n){ return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n); }
  function sw(c){ return '<span class="zsw" style="background:' + c + '"></span>'; }
  function hbar(parts, total){
    return '<div class="hbar">' + parts.filter(function(p){ return p[1]; }).map(function(p){
      return '<b style="width:' + (100 * p[1] / Math.max(1, total)).toFixed(2) + '%;background:' + p[2] + '"></b>'; }).join("") + '</div>';
  }
  function rowsDl(parts){
    return '<dl class="cnt">' + parts.map(function(p){ return '<dt>' + sw(p[2]) + E(p[0]) + '</dt><dd>' + p[1] + '</dd>'; }).join("") + '</dl>';
  }
  /* A labelled bar with an optional tick (where it stood at the start) and a change marker, the tier row. */
  function trow(label, sub, val, max, colour, tick, chg, cls){
    var w = max ? Math.min(100, 100 * val / max) : 0;
    return '<div class="trow ' + (cls || "") + '"><div class="l"><span><b>' + E(label) + '</b>' + (sub ? " " + sub : "") + '</span>' +
      (chg === null || chg === undefined ? "" : '<span class="tpill">' + E(C.hTier.signed(chg)) + '</span>') + '</div>' +
      '<div class="tb"><i style="width:' + w.toFixed(1) + '%;background:' + colour + '"></i>' +
      (tick === null || tick === undefined ? "" : '<u style="left:' + Math.min(100, 100 * tick / max).toFixed(1) + '%"></u>') + '</div></div>';
  }
  /* The donut: the figure inside, the legend under it (Javier's design for Inputs handled). */
  function donut(total, parts, key){
    var acc = 0, stops = parts.map(function(p){ var a = acc; acc += total ? 100 * p[1] / total : 0;
      return p[2] + " " + a.toFixed(2) + "% " + acc.toFixed(2) + "%"; });
    if (!total) stops = [CODE + " 0 100%"];
    return '<div class="donut"><div class="ring" style="background:conic-gradient(' + stops.join(", ") + ')"><span>' + total + '</span></div>' +
      '<div class="lg">' + parts.map(function(p){ var q = tp(key, p[3]); return '<span class="' + q.c.trim() + '"' + q.a + '>' + sw(p[2]) + E(p[0]) + ' ' + p[1] + '</span>'; }).join("") + '</div></div>';
  }
  /* Small columns with the count on top and the label under, for Actions sent and Score changes. */
  /* Bare columns, each as tall as its number, the largest setting the height; no track behind them (Javier). With
     legend, no labels under the columns: a colour legend under the chart, like the donuts'. */
  var COLH = 64;                                     /* the tallest column, in px */
  /* A part a click can pick (Javier, 22 December 2026): its data-tpart, and once its tile has a part picked, on for
     that part and off, faded back, for the others. */
  function tp(key, part){
    if (!key || part === undefined) return {a: "", c: ""};
    var cur = DASH.ST.tile || "", any = cur.indexOf(key + ":") === 0;
    return {a: ' data-tpart="' + E(part) + '"', c: " tp" + (any ? (cur === key + ":" + part ? " on" : " off") : "")};
  }
  function columns(parts, cls, legend, hmax, key){
    var H = (hmax || COLH) * (SHORT.matches ? 0.5 : 1);   /* the Comp Plan's short windows: half-height columns */
    var max = Math.max.apply(null, parts.map(function(p){ return p[1]; }).concat([1]));
    return '<div class="colwrap"><div class="cols4 ' + (cls || "") + '">' + parts.map(function(p){
      var q = tp(key, p[3]);
      return '<div class="c4' + q.c + '"' + q.a + '><span class="n">' + p[1] + '</span><i style="height:' + Math.round(H * p[1] / max) + 'px;background:' + p[2] + '"></i>' +
        (legend ? '' : '<span class="l">' + (p[0] === C.hActions.amber ? '<span class="lfull">' + E(p[0]) + '</span><span class="lshort">' + E(C.hActions.amberShort) + '</span>' : E(p[0])) + '</span>') + '</div>'; }).join("") + '</div>' +
      (legend ? '<div class="lg">' + parts.map(function(p){ return '<span>' + sw(p[2]) + E(p[0]) + '</span>'; }).join("") + '</div>' : '') + '</div>';
  }
  function tile(key, label, fig, art, cap, extra){
    var cur = DASH.ST.tile || "", picked = cur === key || cur.indexOf(key + ":") === 0;
    return '<div class="tile dt-' + key + (picked ? " picked" : "") + '" data-tilef="' + key + '" data-hovs="tile:' + key + '">' +
      '<div class="k">' + E(label) + '</div>' + (fig !== null ? '<div class="v">' + fig + '</div>' : '') +
      '<div class="art">' + art + '</div>' + (cap ? '<div class="cap">' + cap + '</div>' : '') + (extra || "") + '</div>';
  }

  function draw(box, R, A){
    var ST = DASH.ST, Q = DASH.Q, p = DASH.period(), b0 = p.from - 1, b1 = p.to, per = C.period(p.from, p.to);
    var html = [];

    /* 1. Inputs handled: a donut in two colours, settled by the agent and by code */
    var agent = R.filter(function(r){ return r.settled === "Agent"; }), code = R.length - agent.length;
    html.push(tile("inputs", C.tiles.inputs, null, donut(R.length, [[C.byAgent, agent.length, "#1f4e79", "agent"], [C.byCode, code, CODE, "code"]], "inputs")));
    var dc = count(agent, function(r){ return r.decision; });
    var iparts = [[C.hInputs.code, code, CODE]].concat(DEC.map(function(d){ return [d[0], dc[d[0]] || 0, d[1]]; }));
    cards.inputs = HC.head(C.hInputs.title(R.length), per) + HC.verdict(C.hInputs.vd(code, agent.length)) +
      hbar(iparts, R.length) + rowsDl(iparts) + HC.note(C.hInputs.note);

    /* 2. Actions sent: three columns in the actions' own colours, risk, needs attention, good news; the hover breaks
       each colour down by status in words, so red, amber and green only ever mean the action's colour (Javier,
       16 December 2026). */
    var acts = R.filter(function(r){ return r.action; });
    var COLS = [["Red", C.hActions.red, "#b4433b"], ["Amber", C.hActions.amber, "#c8881f"], ["Green", C.hActions.green, "#2f7d55"]];
    var byc = {}; COLS.forEach(function(c){ byc[c[0]] = acts.filter(function(r){ return r.colour === c[0]; }); });
    html.push(tile("actions", C.tiles.actions, null, columns(COLS.map(function(c){ return [c[1], byc[c[0]].length, c[2], c[0]]; }), "c3", false, 0, "actions"), ""));
    cards.actions = HC.head(C.hActions.title(acts.length), per) +
      hbar(COLS.map(function(c){ return [c[1], byc[c[0]].length, c[2]]; }), acts.length) +
      '<div class="cgroups">' + COLS.map(function(c){
        var sc = count(byc[c[0]], function(r){ return DASH.status(r).k; });
        var words = STAT.map(function(x){ return sc[x[0]] ? C.hActions.part(sc[x[0]], x[0]) : null; }).filter(Boolean);
        return '<div class="cg"><div class="ch">' + sw(c[2]) + '<b>' + E(c[1]) + '</b><span class="cn">' + byc[c[0]].length + '</span></div>' +
          '<div class="cw">' + E(words.length ? words.join(", ") : C.hActions.noneSent) + '</div></div>'; }).join("") + '</div>' +
      HC.note(C.hActions.note);

    /* 3. Needs a look: from reps, and for Revenue Operations */
    var nd = R.filter(function(r){ return DASH.NEEDS[r.id]; });
    var fr = nd.filter(function(r){ return DASH.NEEDS[r.id] === "rep"; }).length, ro = nd.length - fr;
    html.push(tile("needs", C.tiles.needs, null, donut(nd.length, [[C.fromReps, fr, "#1f4e79", "rep"], [C.forRO, ro, "#6c98c7", "ro"]], "needs")));
    cards.needs = HC.head(C.hNeeds.title(nd.length), per) +
      (nd.length ? '<div class="nlist">' + nd.map(function(r){
        return '<div class="ni"><span class="nw">' + E(C.weekName(r.week)) + ', ' + E(r.day) + '</span><b>' + E(r.account) + '</b><span>' + E(needText(r)) + '</span>' +
          '<span class="golink ngo" data-go="' + E(r.id) + '">' + E(C.hNeeds.see) + '</span></div>'; }).join("") + '</div>'
        : HC.verdict(C.hNeeds.none)) + HC.note(C.hNeeds.note);

    /* 4. Tier changes: each tier shows what it gained and what it lost, kept apart, never netted, so the bar adds up:
       start + gained - lost = now. An account that moved shows on both tiers, a gain where it landed and a loss where
       it left; the headline counts accounts, once each. A new account is a gain on its tier. Grey pills: a gain is not
       always good news (Javier, 17 December 2026). Tiers A and B in the tile, all five in the hover. */
    var cnt0 = {}, cnt1 = {}, inn = {}, out = {}, up = 0, dn = 0;
    function add(m, t, k){ m[t] = m[t] || {}; m[t][k] = (m[t][k] || 0) + 1; }
    /* Once anything narrows the cards (CM), the moves counted are the ones on the cards in view, so the tile never
       shows a move the cards don't (Javier, 22 December 2026); with nothing narrowing them, each account's tier at the
       start of the period against the end, as before. */
    var CM = DASH.cardFiltered();
    A.forEach(function(a){
      var t0 = DASH.tierAt(a, b0), t1 = DASH.tierAt(a, b1);
      if (t0) cnt0[t0] = (cnt0[t0] || 0) + 1; if (t1) cnt1[t1] = (cnt1[t1] || 0) + 1;
      if (CM) return;
      if (!t0 && t1){ add(inn, t1, "new"); return; }
      if (t0 && t1 && t0 !== t1){
        if (RANK[t1] < RANK[t0]) up++; else dn++;
        add(inn, t1, t0); add(out, t0, t1);
      }
    });
    if (CM){
      var inV = {}; A.forEach(function(a){ inV[a] = 1; });
      R.forEach(function(r){
        if (!r.acc || !inV[r.acc]) return;
        var m = /^(\S+) to (\S+)$/.exec(r.tier || ""), nw = /^New, (\S+)$/.exec(r.tier || "");
        if (nw){ add(inn, nw[1], "new"); return; }
        if (!m || m[1] === m[2]) return;
        if (RANK[m[2]] < RANK[m[1]]) up++; else dn++;
        add(inn, m[2], m[1]); add(out, m[1], m[2]);
      });
    }
    function sum(m){ return m ? Object.keys(m).reduce(function(a, k){ return a + m[k]; }, 0) : 0; }
    var tmax = 1.25 * Math.max.apply(null, TIERS.map(function(t){ return Math.max(cnt0[t] || 0, cnt1[t] || 0); }).concat([1]));
    function pills(t){
      var g = sum(inn[t]), l = sum(out[t]);
      if (!g && !l) return '<span class="mp zero">0</span>';
      return (g ? '<span class="mp gz">+' + g + '</span>' : '') + (l ? '<span class="mp gz">−' + l + '</span>' : '');
    }
    function where(t){
      var parts = [], g = inn[t] || {}, l = out[t] || {};
      var came = TIERS.filter(function(x){ return g[x]; }).map(function(x){ return C.hTier.from(g[x], x); });
      if (g["new"]) came.push(C.hTier.newAcc(g["new"]));
      var went = TIERS.filter(function(x){ return l[x]; }).map(function(x){ return C.hTier.to(l[x], x); });
      if (came.length) parts.push(came.join(", ")); if (went.length) parts.push(went.join(", "));
      return parts.length ? '<div class="tw">' + E(parts.join(" · ")) + '</div>' : '';
    }
    function tierRow(t, hov){
      var a0 = cnt0[t] || 0, a1 = cnt1[t] || 0, w = Math.min(100, 100 * a1 / tmax);
      var q = hov ? {a: "", c: ""} : tp("tier", t);
      return '<div class="trow' + q.c + '"' + q.a + '><div class="l"><span><b>' + E(C.tierName(t)) + '</b> ' + (hov ? a0 + " → " + a1 : a1) + '</span><span class="mps">' + pills(t) + '</span></div>' +
        '<div class="tb"><i style="width:' + w.toFixed(1) + '%;background:' + BLUES[t] + '"></i><u style="left:' + Math.min(100, 100 * a0 / tmax).toFixed(1) + '%"></u></div>' + (hov ? where(t) : '') + '</div>';
    }
    /* a zero is grey, never green or red */
    html.push(tile("tier", C.tiles.tier, '<span class="' + (up ? "up" : "zero") + '">' + E(C.hTier.nUp(up)) + '</span> <span class="sepdot">·</span> <span class="' + (dn ? "dn" : "zero") + '">' + E(C.hTier.nDown(dn)) + '</span>',
      tierRow("A") + tierRow("B"), ""));
    cards.tier = HC.head(C.hTier.title(up + dn), per) +
      '<p class="vd"><span class="' + (up ? "up" : "zero") + '">' + E(C.hTier.upLine(up)) + '</span> · <span class="' + (dn ? "dn" : "zero") + '">' + E(C.hTier.downLine(dn)) + '</span></p>' +
      '<div class="rows">' + TIERS.map(function(t){ return tierRow(t, true); }).join("") + '</div>' + HC.note(C.hTier.note(p.from));

    /* 5. Score changes: two columns, up and down, the accounts in view in the caption; the agent's share in the hover */
    var su = 0, sd = 0, same = 0, fresh = 0, rise = null, fall = null;
    /* CM: each account's score moves on the cards in view, added up, from the first card's score before to the last
       card's after; with nothing narrowing the cards, the start of the period against the end, as before. */
    var CS = {};
    if (CM) R.forEach(function(r){
      var m = /^(\d+) to (\d+)$/.exec(r.score || ""); if (!r.acc) return;
      var c = CS[r.acc] || (CS[r.acc] = {s0: null, s1: null, nw: false, l0: null, l1: null});
      if (/^New, /.test(r.score || "")) c.nw = true;
      if (m){ if (c.s0 === null) c.s0 = +m[1]; c.s1 = (c.s1 === null ? +m[1] : c.s1) + (+m[2] - +m[1]); }
    });
    A.forEach(function(a){
      var s0 = DASH.scoreAt(a, b0), s1 = DASH.scoreAt(a, b1), no = function(v){ return v === null || v === undefined || v === ""; };
      if (CM){ var c = CS[a]; if (!c){ same++; return; } if (c.nw){ fresh++; return; } s0 = c.s0; s1 = c.s1; if (s0 === null){ same++; return; } }
      if (no(s0) && !no(s1)){ fresh++; return; }          /* created during the period: no score to compare with */
      if (no(s0) || no(s1)) { same++; return; }
      var d = s1 - s0;
      if (d > 0){ su++; if (!rise || d > rise.d) rise = {a: a, d: d, s0: s0, s1: s1}; }
      else if (d < 0){ sd++; if (!fall || d < fall.d) fall = {a: a, d: d, s0: s0, s1: s1}; }
      else same++;
    });
    var inA = {}; A.forEach(function(a){ inA[a] = 1; });
    var moved = {}; Q.moved_by_agent.forEach(function(m){ if (inA[m.acc] && m.week >= p.from && m.week <= p.to) moved[m.acc] = 1; });
    var nm = Object.keys(moved).length;
    html.push(tile("score", C.tiles.score, null,
      columns([[C.up, su, "#2f7d55", "up"], [C.down, sd, "#b4433b", "down"]], "c2", false, 48, "score"),
      E(C.accountsInView(A.length))));
    /* Where the points moved: for every account in view, each BRIEF letter at the end of the period against the start,
       gains and losses added up by letter. Per account the letters add up to its score change exactly, so this covers
       every move, the ones the inputs made and the ones time made when a signal aged out. */
    var gain = {B: 0, R: 0, I: 0, E: 0, F: 0}, loss = {B: 0, R: 0, I: 0, E: 0, F: 0}, LK = ["B", "R", "I", "E", "F"];
    if (CM){
      var net = {}, inL = {}; A.forEach(function(a){ inL[a] = 1; });
      R.forEach(function(r){
        if (!r.acc || !inL[r.acc] || !r.brief0 || !r.brief1 || /^New, /.test(r.score || "")) return;
        var n = net[r.acc] || (net[r.acc] = {B: 0, R: 0, I: 0, E: 0, F: 0});
        LK.forEach(function(k){ n[k] += (r.brief1[k] || 0) - (r.brief0[k] || 0); });
      });
      Object.keys(net).forEach(function(a){ LK.forEach(function(k){ var x = net[a][k]; if (x > 0) gain[k] += x; else loss[k] -= x; }); });
    } else A.forEach(function(a){
      var l0 = DASH.lettersAt(a, b0), l1 = DASH.lettersAt(a, b1);
      if (!l0 || !l1 || DASH.scoreAt(a, b0) === "" || DASH.scoreAt(a, b1) === "" || DASH.scoreAt(a, b0) === null) return;
      LK.forEach(function(k, i){ var x = (l1[i] || 0) - (l0[i] || 0); if (x > 0) gain[k] += x; else loss[k] -= x; });
    });
    var lmax = Math.max.apply(null, Object.keys(gain).map(function(k){ return Math.max(gain[k], loss[k]); }).concat([1]));
    var letters = '<div class="hgrp"><div class="hk">' + E(C.hScore.letters) + '</div><div class="lets2">' + Object.keys(gain).map(function(k){
      return '<div class="lr"><span class="ll"><b style="color:' + BCOL[k] + '">' + k + '</b> ' + E(C.letters[k]) + '</span>' +
        '<span class="lneg"><span class="n ' + (loss[k] ? "dn" : "zero") + '">' + (loss[k] ? "−" + loss[k] : "0") + '</span><i><b style="width:' + (100 * loss[k] / lmax).toFixed(1) + '%"></b></i></span>' +
        '<span class="lpos"><i><b style="width:' + (100 * gain[k] / lmax).toFixed(1) + '%"></b></i><span class="n ' + (gain[k] ? "up" : "zero") + '">' + (gain[k] ? "+" + gain[k] : "0") + '</span></span></div>'; }).join("") + '</div><p class="lnote">' + E(C.hScore.lettersNote) + '</p></div>';
    function mv(x){ return x ? E(Q.accounts[x.a].n) + ' <span class="nwr"><span class="' + (x.d > 0 ? "up" : "dn") + '">' + (x.d > 0 ? "+" : "−") + Math.abs(x.d) + '</span> <span class="fa">' + x.s0 + " → " + x.s1 + '</span></span>' : E(C.hScore.none); }
    var srows = [[C.up, su, "#2f7d55"], [C.down, sd, "#b4433b"], [C.unchanged, same, "#e3e9ef"]];
    if (fresh) srows.push([C.hScore.fresh, fresh, "#c6d4e2"]);
    cards.score = HC.head(C.hScore.title(su + sd), per) + HC.verdict(C.hScore.vd(su, sd, A.length)) + rowsDl(srows) +
      '<dl class="mv"><dt>' + E(C.hScore.rise) + '</dt><dd>' + mv(rise) + '</dd><dt>' + E(C.hScore.fall) + '</dt><dd>' + mv(fall) + '</dd>' +
      '</dl>' + HC.verdict(C.hScore.agentShare(nm, su + sd)) + letters + HC.note(C.hScore.note);

    /* 6. Cost: the agent's decisions in view */
    var cost = 0, cmax = 0, secs = 0, smx = 0, tok = [0, 0, 0], back = 0;
    agent.forEach(function(r){ cost += r.cost || 0; cmax = Math.max(cmax, r.cost || 0); secs += r.secs || 0; smx = Math.max(smx, r.secs || 0);
      if (r.tok){ tok[0] += r.tok[0]; tok[1] += r.tok[1]; tok[2] += r.tok[2]; } back += r.back || 0; });
    var n = agent.length, avg = n ? cost / n : 0;
    /* By week: the agent's decisions under every filter, weeks 1 to the week in view (the quarter close as the last
       bar), whichever the mode, with the week in view darker in This week (Javier, 16 December 2026). */
    var last = p.to, byw = [];
    for (var k = 1; k <= last; k++){
      if (k > 13 && k < Q.closed) continue;
      var wr = DASH.rowsFor(k).filter(function(r){ return r.settled === "Agent"; });
      byw.push({w: k, c: wr.reduce(function(a, r){ return a + (r.cost || 0); }, 0), n: wr.length});
    }
    var wmax = Math.max.apply(null, byw.map(function(x){ return x.c; }).concat([0.0001]));
    var spark = '<div class="spark">' + byw.map(function(x){
      return '<s class="' + (!DASH.sofar() && x.w === last ? "on" : "") + '" style="height:' + Math.max(4, 100 * x.c / wmax).toFixed(0) + '%"></s>'; }).join("") + '</div>';
    html.push(tile("cost", C.tiles.cost(DASH.sofar()), dollars(cost), spark, E(C.costCap(cents(avg), back, 0))));
    var tt = tok[0] + tok[1] + tok[2];
    var codeN = R.length - n;
    cards.cost = HC.head(dollars(cost), per) + HC.verdict(C.hCost.vd(n, codeN)) +
      '<div class="hgrp"><div class="hk">' + E(C.hCost.perDecision) + '</div><dl class="cnt"><dt>' + E(C.hCost.cost) + '</dt><dd>' +
        E(C.hCost.avgMax(cents(avg), cents(cmax))) + '</dd><dt>' + E(C.hCost.time) + '</dt><dd>' +
        E(C.hCost.avgMax(Math.round(n ? secs / n : 0) + " s", smx + " s")) + '</dd></dl></div>' +
      '<div class="hgrp"><div class="hk">' + E(C.hCost.tokens) + '</div>' +
        '<dl class="cnt">' + [[C.hCost.read, big(tok[0])], [C.hCost.fresh, big(tok[1])], [C.hCost.output, big(tok[2])]].map(function(x){
          return '<dt>' + E(x[0]) + '</dt><dd>' + x[1] + '</dd>'; }).join("") + '</dl></div>' +
      '<dl class="cnt"><dt>' + E(C.hCost.back) + '</dt><dd>' + back + '</dd><dt>' + E(C.hCost.errors) + '</dt><dd>0</dd></dl>' +
      /* By week: a small table, one row a week, its bar, its cost and its decisions; the quarter close is Close, never
         week 14; the costliest week in bold with the accent bar (Javier, 17 December 2026) */
      '<div class="hgrp"><table class="wtab"><thead><tr><th>' + E(C.hCost.thWeek) + '</th><th></th><th>' +
        E(C.hCost.thCost) + '</th><th>' + E(C.hCost.thDec) + '</th></tr></thead><tbody>' + byw.map(function(x){
        /* the week in view with This week, as on the tile; the costliest with Quarter so far */
        var top = DASH.sofar() ? (x.c === wmax && x.c > 0) : x.w === last;
        return '<tr' + (top ? ' class="top"' : '') + '><td>' + E(x.w >= Q.closed ? C.hCost.closeShort : C.weekName(x.w)) + '</td>' +
          '<td class="wb"><i><b style="width:' + (100 * x.c / wmax).toFixed(1) + '%"></b></i></td><td class="num">' + dollars(x.c) + '</td><td class="num">' + x.n + '</td></tr>'; }).join("") +
        '</tbody></table></div>' +
      HC.note(C.hCost.note);

    box.innerHTML = html.join("");   /* six equal tiles, no group gaps */
  }

  /* What happened, for the Needs a look hover, from the input's own fields. */
  function needText(r){
    var f = {}; (r.fields || []).forEach(function(x){ f[x[0]] = x[1]; });
    if (r.kind === "Score dispute") return C.hNeeds.dispute(f["Submitted by"] || "");
    if (DASH.NEEDS[r.id] === "ro") return C.hNeeds.toRO(r.action);
    /* the rep's override, from the field change itself: who changed it, which contact, which field */
    var who = f["Changed by"] || "", contact = (f["Contact"] || "").replace(/ \(.*$/, "");
    if (f["Field"] === "Champion status") return C.hNeeds.dismissed(who, contact);
    return C.hNeeds.removed(who, contact);
  }

  HC.provide(function(el){
    var k = el.getAttribute("data-hovs"); if (!k || k.indexOf("tile:") !== 0) return null;
    return cards[k.slice(5)] || null;
  });
  return {draw: draw};
})();
