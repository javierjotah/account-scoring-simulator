/* THE MAIN AREA: the dashboard Revenue Operations keeps about the Account Scoring Model agent. This file holds the state, the filters and the fixed header; dash-tiles.js draws the six BAN
   tiles, dash-chart.js the account chart, dash-rows.js the folders. Every word is in copy.js (COPY.dash).

   Layout: two rows of filters, the BAN tiles and the three small column headings are
   fixed at the top; everything under them scrolls together in one box with the Comp Plan's thin scrollbar, so the
   rows of input, audit trail and action stay lined up. The rail and the top bar never move.

   From the Account Scoring Simulator, built by Javier J. Hernandez. */
window.DASH = (function(){
  var Q = window.QDATA, C = COPY.dash, CLOSED = Q.closed;
  var ROWS = Q.rows, BY = {};
  ROWS.forEach(function(r){ r.week = +r.week; r.n = +r.n; BY[r.id] = r; });
  var NEEDS = {}; Q.needs.forEach(function(x){ NEEDS[x.id] = x.who; });

  /* The people: managers see their team's accounts; reps the accounts they own plus every action sent to
     them; Alex Morgan the Revenue Operations queue, the accounts no rep owns, plus actions sent to her. */
  var PEOPLE = [
    {name: "Rachel Thompson", title: "Sales Manager", team: ["Maria Delgado", "Tom Walker", "Jordan Ellis", "Priya Nair", "Sam Hughes", "Olivia Bennett", "Ryan Cooper"]},
    {name: "Sarah Mitchell", title: "Head of Customer Success", team: ["Hannah Moore", "James Wilson"]},
    {name: "Maria Delgado", title: "AE"}, {name: "Tom Walker", title: "AE"}, {name: "Jordan Ellis", title: "AE"},
    {name: "Priya Nair", title: "AE"}, {name: "Sam Hughes", title: "SDR"}, {name: "Olivia Bennett", title: "SDR"},
    {name: "Ryan Cooper", title: "SDR"}, {name: "Hannah Moore", title: "CSM"}, {name: "James Wilson", title: "CSM"},
    {name: "Alex Morgan", title: "Revenue Operations", owns: "Revenue Operations"}
  ];
  var PBY = {}; PEOPLE.forEach(function(p){ PBY[p.name] = p; });
  function owners(name){
    var p = PBY[name]; if (!p) return null;
    return p.team ? p.team : [p.owns || p.name];
  }
  function sentTo(r){ return r.to ? r.to.split(",").map(function(s){ return s.trim(); }) : []; }

  var ST = {week: 1, sofar: false, acc: "", tier: "", person: "", decision: "", scorechg: "", action: "", status: "",
            tile: "", open: {}};

  /* ---- accounts at the end of a week: index 0 is the quarter's start, 1 to 13 the weeks, 14 the quarter closed ---- */
  function at(a, key, i){ var v = Q.accounts[a][key]; return Array.isArray(v) ? v[Math.max(0, Math.min(i, v.length - 1))] : v; }
  function tierAt(a, i){ return at(a, "t", i); }
  function scoreAt(a, i){ return at(a, "s", i); }
  function ownerAt(a, i){ return at(a, "o", i); }
  /* the BRIEF letters [B, R, I, E, F] at the end of a week; one list when they never changed */
  function lettersAt(a, i){ var v = Q.accounts[a].b; if (!v) return null;
    return Array.isArray(v[0]) ? v[Math.max(0, Math.min(i, v.length - 1))] : v; }

  /* ---- an action's status as of the week in view; a week ends on Friday ---- */
  function has(v){ return v !== null && v !== undefined && v !== ""; }
  function asof(){ return ST.week >= CLOSED ? Infinity : (ST.week - 1) * 7 + 4; }
  function status(r){
    var t = asof();
    if (r.msg_info) return {k: "No reply needed", text: C.status.info};
    if (has(r.msg_missed) && r.msg_missed <= t) return {k: "Missed", text: C.status.missed(C.dayName(r.msg_missed))};
    if (has(r.msg_done) && r.msg_done <= t) return {k: "Done", text: C.status.done(C.dayName(r.msg_done)), link: r.closed_by};
    if (has(r.msg_replied) && r.msg_replied <= t) return {k: "Replied", text: C.status.replied(C.dayName(r.msg_replied))};
    return {k: "No response yet", text: C.status.none};
  }
  var NOACT = "none";   /* the Action filter's No action option */
  function delta(r){
    var m = /^(\d+) to (\d+)$/.exec(r.score || "");
    return m ? +m[2] - +m[1] : (/^New, /.test(r.score || "") ? 1 : 0);
  }
  function tierMoved(r){ return / to /.test(r.tier || ""); }

  /* ---- which rows and accounts are in view ---- */
  /* At Quarter closed the tiles always count the whole quarter, the closing input and its cost included: This week has
     no meaning once the quarter is over (Javier, 17 December 2026). */
  function sofar(){ return ST.sofar || ST.week >= CLOSED; }
  function period(){ return {from: sofar() ? 1 : ST.week, to: ST.week}; }
  function personHasRow(r, name){
    var own = owners(name), to = sentTo(r);
    if (to.indexOf(name) >= 0) return true;
    if (PBY[name].team && PBY[name].team.some(function(m){ return to.indexOf(m) >= 0; })) return true;
    return !!(r.owner && own.indexOf(r.owner) >= 0);
  }
  function accountFilters(r){
    if (ST.acc && r.acc !== ST.acc) return false;
    if (ST.tier && (!r.acc || tierAt(r.acc, ST.week) !== ST.tier)) return false;
    if (ST.person && !personHasRow(r, ST.person)) return false;
    return true;
  }
  /* A tile, or one part of it (Javier, 22 December 2026): ST.tile is "actions" for the whole tile or "actions:Red" for
     one part. A part filters the same rows its tile does, cut to that part; a second click on it clears it. */
  var TILE = {
    inputs: function(r, p){ return !p || (p === "agent" ? r.settled === "Agent" : r.settled !== "Agent"); },
    actions: function(r, p){ return !!r.action && (!p || r.colour === p); },
    needs: function(r, p){ return !!NEEDS[r.id] && (!p || NEEDS[r.id] === p); },
    tier: function(r, p){ return tierMoved(r) && (!p || new RegExp("\\b" + p + "\\b").test(r.tier)); },
    /* Up and Down show the inputs that moved a score that way, as Actions sent shows the inputs that set off an action,
       so a part always narrows the cards, one account in view included (Javier, 22 December 2026). The tile counts
       accounts, so the two numbers can differ, and a score that fell because a signal aged out has no card. */
    score: function(r, p){ var d = delta(r); return d !== 0 && (!p || (p === "up" ? d > 0 : d < 0)); },
    cost: function(r){ return r.settled === "Agent"; }
  };
  function rowFilters(r){
    if (ST.decision && r.decision !== ST.decision) return false;
    if (ST.scorechg){
      var d = delta(r);
      if (ST.scorechg === "up" && !(d > 0)) return false;
      if (ST.scorechg === "down" && !(d < 0)) return false;
      if (ST.scorechg === "any" && !d) return false;
      if (ST.scorechg === "none" && d) return false;
    }
    /* No action (Javier, 22 December 2026): the cards whose Actions column reads No action. */
    if (ST.action && (ST.action === NOACT ? !!r.action : r.action !== ST.action)) return false;
    if (ST.status && (!r.action || status(r).k !== ST.status)) return false;
    if (ST.tile){ var tk = ST.tile.split(":"); if (!TILE[tk[0]](r, tk[1])) return false; }
    return true;
  }
  function inPeriod(r){ var p = period(); return r.week >= p.from && r.week <= p.to; }
  function rows(){ return ROWS.filter(function(r){ return inPeriod(r) && accountFilters(r) && rowFilters(r); }); }
  function rowsFor(w){ return ROWS.filter(function(r){ return r.week === w && accountFilters(r) && rowFilters(r); }); }
  /* The accounts the account-level tiles count: People, Tier and Account apply; the row filters do not. */
  /* A person's accounts in view: the ones they own, and the ones whose cards they are on because an action went to
     them (Javier, 22 December 2026), so every card's account is counted in the tiles and the People "?" holds true. */
  function accounts(){
    var w = ST.week, own = ST.person ? owners(ST.person) : null, theirs = {};
    if (own) ROWS.forEach(function(r){ if (r.acc && inPeriod(r) && accountFilters(r)) theirs[r.acc] = 1; });
    return Object.keys(Q.accounts).filter(function(a){
      if (!tierAt(a, w)) return false;                       /* not created yet */
      if (ST.acc && a !== ST.acc) return false;
      if (ST.tier && tierAt(a, w) !== ST.tier) return false;
      if (own && own.indexOf(ownerAt(a, w)) < 0 && !theirs[a]) return false;
      return true;
    });
  }

  /* ---- the header ---- */
  var view = document.getElementById("view");
  function opt(v, t, sel){ return '<option value="' + U.esc(v) + '"' + (sel ? " selected" : "") + '>' + U.esc(t) + '</option>'; }
  function q(id){ return '<span class="q" data-pin data-q="' + id + '">?</span>'; }
  view.classList.add("dash");
  /* The filters (Javier, 16 December 2026). Week is the one card with a title: two
     lines, WEEK and its "?", the This week | Quarter so far switch as two legend squares and the value on top, the
     track under it, always filled from the start. The other seven are one-line picklists with no title, every default
     saying what it is, the "?" inside the card's right edge behind a thin divider. They sit in a grid: Account and
     Decision 170px, the rest 148px, row two exactly under row one, Action status starting at Week's left edge. A long
     value is cut at the card's edge; the open list shows it in full. */
  function pick(id, qid){
    return '<div class="fsel"><select id="' + id + '"></select>' + (qid ? '<span class="dv"></span>' + q(qid) : '') + '</div>';
  }
  view.innerHTML =
    '<div class="dtop">' +
      '<div class="dhead">' +
        /* no title on the page: Resonance AI shows on the CRM button and the rail; the tour introduces it */
        '<div class="fgrid">' +
          pick("f-acc") + pick("f-tier") + pick("f-person", "people") +
          '<div class="wcard" id="lever-week"><div class="wtop"><span class="lab">' + U.esc(C.q.week[0]) + q("week") + '</span>' +
            '<span class="wopts" id="f-sofar"><span class="wopt" data-v="0"><i></i>' + U.esc(C.weekSwitch[0]) + '</span>' +
            '<span class="wopt" data-v="1"><i></i>' + U.esc(C.weekSwitch[1]) + '</span></span>' +
            '<span class="val" id="weekval"></span></div>' +
            '<div class="track" id="wtrack"><i></i><u></u></div></div>' +
          pick("f-decision", "decision") + pick("f-scorechg") + pick("f-action", "action") + pick("f-status", "status") +
        '</div>' +
      '</div>' +
      '<div class="tiles dtiles" id="dtiles"></div>' +
      '<div class="dheads">' + C.headings.map(function(h, i){
        return '<div>' + U.esc(h) + q(["inputs", "audit", "actions"][i]) + (i === 2 ? '<span class="clearf" id="clearf" data-clear hidden></span>' : '') + '</div>'; }).join("") + '</div>' +
    '</div>' +
    '<div class="dscroll" id="dscroll"><div id="dchart"></div><div id="drows"></div></div>' +
    '<div class="dclose" id="dclose" hidden></div>';   /* the quarter close */

  /* The "?" cards: the Comp Plan's head() over note(), one note per paragraph; opened by a click and pinned, as the
     Comp Plan's "?" are (cards.js qCard). */
  HC.provide(function(el){
    var id = el.getAttribute("data-q"); if (!id || !C.q[id]) return null;
    var c = C.q[id], out = HC.head(c[0]);
    for (var i = 1; i < c.length; i++){
      out += '<p class="nt' + (i > 1 && c.length > 3 ? " tight" : "") + '">' +
        HC.esc(HC.widow(c[i])).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + '</p>';
    }
    return out;
  });

  /* The picklists. Account: busiest first, with its tier at the end of the week in view and its inputs. */
  var ACC = {};
  ROWS.forEach(function(r){ if (r.acc && Q.accounts[r.acc]) ACC[r.acc] = (ACC[r.acc] || 0) + 1; });
  var ACCS = Object.keys(ACC).sort(function(a, b){ return ACC[b] - ACC[a] || Q.accounts[a].n.localeCompare(Q.accounts[b].n); });
  function fill(){
    var w = ST.week, el = function(id){ return document.getElementById(id); };
    el("f-acc").innerHTML = opt("", C.all.account, !ST.acc) + ACCS.map(function(a){
      return opt(a, C.accountOpt(Q.accounts[a].n, C.tierName(tierAt(a, w)), ACC[a]), ST.acc === a); }).join("");
    el("f-tier").innerHTML = opt("", C.all.tier, !ST.tier) + ["A", "B", "C", "D", "Disqualified"].map(function(t){
      return opt(t, C.tierName(t), ST.tier === t); }).join("");
    el("f-person").innerHTML = opt("", C.all.people, !ST.person) + PEOPLE.map(function(p){
      return opt(p.name, C.personOpt(p.name, p.title), ST.person === p.name); }).join("");
    el("f-decision").innerHTML = opt("", C.all.decision, !ST.decision) +
      ["Score moved", "Rule met", "Logged", "Score held", "Data flag", "Noise"].map(function(d){ return opt(d, d, ST.decision === d); }).join("");
    el("f-scorechg").innerHTML = opt("", C.all.scorechg, !ST.scorechg) + C.scoreChanges.map(function(s){
      return opt(s[0], s[1], ST.scorechg === s[0]); }).join("");
    el("f-action").innerHTML = opt("", C.all.action, !ST.action) + opt(NOACT, C.noAction, ST.action === NOACT) + Q.actions.map(function(a){
      return opt(a.name, a.name, ST.action === a.name); }).join("");
    el("f-status").innerHTML = opt("", C.all.status, !ST.status) + C.statuses.map(function(s){
      return opt(s, C.statusOpt(s), ST.status === s); }).join("");
  }
  [["f-acc", "acc"], ["f-tier", "tier"], ["f-person", "person"], ["f-decision", "decision"], ["f-scorechg", "scorechg"],
   ["f-action", "action"], ["f-status", "status"]].forEach(function(p){
    document.getElementById(p[0]).addEventListener("change", function(e){
      ST[p[1]] = e.target.value;
      if (p[1] === "acc" && ST.acc) ST.sofar = true;    /* one account's story reads as the quarter so far */
      render(true);
    });
  });

  /* The week lever, the Comp Plan's: the thirteen weeks share the first 84% of the track and the quarter closed sits
     at the far end. Drag or click; the arrow keys step one week. */
  var STEPS = []; for (var s = 1; s <= 13; s++) STEPS.push(s); STEPS.push(CLOSED);
  function posOf(w){ return w >= CLOSED ? 1 : (w - 1) / 12 * 0.84; }
  function drawLever(){
    var t = document.getElementById("wtrack"), p = posOf(ST.week) * 100;
    t.querySelector("i").style.width = p + "%"; t.querySelector("u").style.left = p + "%";
    document.getElementById("weekval").textContent = C.weekValue(ST.week, sofar());
    [].forEach.call(document.querySelectorAll("#f-sofar .wopt"), function(b){ b.classList.toggle("on", (b.getAttribute("data-v") === "1") === sofar()); });
  }
  function setWeekAt(x){
    var r = document.getElementById("wtrack").getBoundingClientRect(), f = Math.min(1, Math.max(0, (x - r.left) / r.width));
    var best = STEPS[0], d = 9;
    STEPS.forEach(function(w){ var k = Math.abs(posOf(w) - f); if (k < d){ d = k; best = w; } });
    if (best !== ST.week){ ST.week = best; soon(); }
  }
  /* Moving the week by drag or by holding an arrow key asks for many renders in a row. The lever and its value move at
     once; the page under it renders once per frame with the latest week, so it never queues up and freezes. */
  var queued = false;
  function soon(){
    drawLever();
    if (queued) return; queued = true;
    requestAnimationFrame(function(){ queued = false; render(true); });
  }
  var drag = false;
  document.getElementById("lever-week").addEventListener("mousedown", function(e){
    if (e.target.closest(".q") || e.target.closest(".wopts")) return; drag = true; setWeekAt(e.clientX); e.preventDefault(); });
  window.addEventListener("mousemove", function(e){ if (drag) setWeekAt(e.clientX); });
  window.addEventListener("mouseup", function(){ drag = false; });
  window.addEventListener("keydown", function(e){
    if (/SELECT|INPUT|TEXTAREA/.test(e.target.tagName) || document.querySelector(".layer:not([hidden])")) return;
    var i = STEPS.indexOf(ST.week);
    if (e.key === "ArrowRight" && i < STEPS.length - 1){ ST.week = STEPS[i + 1]; soon(); }
    if (e.key === "ArrowLeft" && i > 0){ ST.week = STEPS[i - 1]; soon(); }
  });
  document.getElementById("f-sofar").addEventListener("click", function(e){
    var b = e.target.closest(".wopt"); if (!b) return;
    ST.sofar = b.getAttribute("data-v") === "1"; render(true);
  });

  /* Clicking an account's name on any card sets the Account filter. */
  view.addEventListener("click", function(e){
    var a = e.target.closest("[data-acc]");
    if (a && !e.target.closest(".hovcard")){ ST.acc = a.getAttribute("data-acc"); ST.sofar = true; render(true); return; }
    var w = e.target.closest("[data-work]"); if (w){ WORKVIEW.open(w.getAttribute("data-work")); return; }
    var m = e.target.closest("[data-more]"); if (m){ var id = m.getAttribute("data-more"); ST.open[id] = !ST.open[id]; ROWVIEW.verdict(id); return; }
    var g = e.target.closest("[data-goto]"); if (g){ goTo(g.getAttribute("data-goto")); return; }
    if (e.target.closest("[data-clear]")){ clearAll(); return; }
    var t = e.target.closest("[data-tilef]");
    if (t){
      var pt = e.target.closest("[data-tpart]");
      var k = t.getAttribute("data-tilef") + (pt && t.contains(pt) ? ":" + pt.getAttribute("data-tpart") : "");
      ST.tile = ST.tile === k ? "" : k; if (ST.tile) ST.sofar = true; render(true);
    }
  });

  /* Clear filters, the Comp Plan's "Back to the plan as designed" pattern (Javier, 22 December 2026): shown only while
     something is filtered, it clears every filter and any tile or part picked, never the week or This week | Quarter so
     far, which choose when you are looking, not what. */
  var FILTERS = ["acc", "tier", "person", "decision", "scorechg", "action", "status", "tile"];
  /* The accounts Tier changes and Score changes count (Javier, 22 December 2026): every account under the account
     filters, and once anything narrows the cards (a decision, a score change, an action, a status, a tile or one of its
     parts) only the accounts on the cards in view, so every tile describes what is on screen. */
  var CARDF = ["decision", "scorechg", "action", "status", "tile"];
  function cardFiltered(){ return CARDF.some(function(k){ return !!ST[k]; }); }
  function tileAccounts(R){
    var A = accounts();
    if (!cardFiltered()) return A;
    /* Narrowing the cards only ever narrows these two tiles: the accounts in view that are on the cards. */
    var on = {}; R.forEach(function(r){ if (r.acc) on[r.acc] = 1; });
    return A.filter(function(a){ return on[a]; });
  }
  function nFiltered(){ return FILTERS.filter(function(k){ return !!ST[k]; }).length; }
  function clearAll(){ FILTERS.forEach(function(k){ ST[k] = ""; }); render(true); }
  function drawClear(){
    var c = document.getElementById("clearf"), n = nFiltered(); if (!c) return;
    c.hidden = !n; c.innerHTML = n ? U.esc(C.clearFilters) + ' <span class="n">(' + n + ')</span>' : "";
  }
  function render(top){
    HC.close();
    drawLever(); fill(); drawClear();
    var R = rows();
    TILES.draw(document.getElementById("dtiles"), R, tileAccounts(R));
    /* Past week 13 the cards give way to the quarter close; the filters and the tiles stay. */
    var closed = ST.week >= Q.closed, cl = document.getElementById("dclose");
    document.querySelector(".dheads").hidden = closed; document.getElementById("dscroll").hidden = closed; cl.hidden = !closed;
    if (closed){ ROWVIEW.draw(document.getElementById("drows"), []); if (!cl.firstChild) CLOSEVIEW.draw(cl); if (top) cl.scrollTop = 0; return; }
    CHART.draw(document.getElementById("dchart"));
    ROWVIEW.draw(document.getElementById("drows"), R);
    if (top) document.getElementById("dscroll").scrollTop = 0;
  }

  /* Bring one input into view: its week, every filter that would hide it cleared, scrolled to and flashed.
     Used by the Closes and Done links, the account chart and the two back-end views. */
  function goTo(id){
    var r = BY[id]; if (!r) return;
    ST.week = r.week;
    if (!(accountFilters(r) && rowFilters(r))){
      ST.tier = ST.person = ST.decision = ST.scorechg = ST.action = ST.status = ST.tile = "";
      if (ST.acc && ST.acc !== r.acc) ST.acc = "";
    }
    render(false);
    ROWVIEW.ensure(id);
    var n = document.querySelector('[data-row="' + id + '"]'); if (!n) return;
    n.scrollIntoView({block: "center"});
    n.classList.add("flash"); setTimeout(function(){ n.classList.remove("flash"); }, 2200);
  }

  return {ST: ST, sofar: sofar, rowsFor: rowsFor, Q: Q, BY: BY, NEEDS: NEEDS, PBY: PBY, period: period, status: status, delta: delta, tierAt: tierAt,
          scoreAt: scoreAt, ownerAt: ownerAt, lettersAt: lettersAt, sentTo: sentTo, render: render, goTo: goTo, filtered: nFiltered, cardFiltered: function(){ return cardFiltered(); }, asof: asof};
})();
/* The two back-end views reach a card through this name. */
window.QUARTER = {goTo: function(id){ DASH.goTo(id); }};
