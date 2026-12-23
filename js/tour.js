/* ===========================================================================
   TAKE THE TOUR, the Comp Plan Simulator's tour.js ported to this dashboard. The same card, highlight,
   per-panel blur, inert layer, Back and Next, arrow keys, the Leaving already? check, the closing note and the build
   page's gist with its curved arrow: the Comp Plan's own code, changed only where this screen differs from its.
   Every word is COPY.tutorial, approved by Javier on 21 December 2026.

   What is this dashboard's own:
   - It starts on arrival, as the Comp Plan's starts once the plan is built, and never on the phone page.
   - It always runs on, and always leaves, the default screen: week 1, This week, no filter, no tile picked, no view
     open. Step 4 says "This is the default screen", so it has to be true whatever the visitor did before.
   - The three column steps highlight one column and blur the other two, cell by cell, and the highlight is cut to
     what is on screen, so it never runs off the bottom with the rows.
   - The tiles step opens the Inputs handled hover, as the Comp Plan's hover step opens a person's, and the card sits
     beside the hover so it covers neither the tiles nor the hover.
   - The card is also the views' first-time notes (layers.js), which stand aside while the tour runs.

   Every act is idempotent: show() replays from step 0, so Back and the arrow keys land in the right state.
   From the Account Scoring Simulator, built by Javier J. Hernandez.
   ======================================================================== */
(function(){
"use strict";

var T = window.COPY.tutorial;

/* Where each step points and what it does; the words come from T.steps, in the same order.
   target : selector(s), or null for a centred card with the screen blurred behind it.
   prefer : where the card goes first: "left" | "right" | "below" | "above".
   clip   : cut the highlight to what this element shows on screen.
   act    : "hover" opens the hover of `at`.
   beat   : the rail tile that gets the heartbeat.
   pos    : "bottom" puts an untargeted card at the bottom of the screen.
   unblur : from this step on, the dashboard is sharp; only the highlight dims the rest.
   panel  : the build page's gist with the arrow; anchor is where the card sits. */
var PLAN = {
  welcome: {target:null, wide:true},
  behind:  {target:"#behind,#nav-crm,#nav-work", prefer:"below"},
  library: {target:"#rail .doc", prefer:"left", lines:[1, 5]},
  dash:    {target:null, pos:"bottom", unblur:true},
  week:    {target:"#lever-week", prefer:"below"},
  tiles:   {target:"#dtiles", prefer:"below", act:"hover", at:".dt-inputs"},
  filters: {target:".fgrid > .fsel", prefer:"below"},
  inputs:  {target:".dheads > div:nth-child(1), #drows .drowi > .fold", clip:"#dscroll", head:".dheads", prefer:"right"},
  audit:   {target:".dheads > div:nth-child(2), #drows .drowi > .cell2", clip:"#dscroll", head:".dheads", prefer:"right"},
  actions: {target:".dheads > div:nth-child(3), #drows .drowi > .cell3", clip:"#dscroll", head:".dheads", prefer:"left"},
  resume:  {target:"#f-resume", prefer:"left", beat:"#f-resume"},
  build:   {target:"#nav-build", prefer:"left", anchor:"#tour-build", panel:true},
  finish:  {target:"#nav-tour", prefer:"below"}
};
var STEPS = T.steps.map(function(s){ var p = PLAN[s.id] || {}, o = {}; for (var k in p) o[k] = p[k];
  o.id = s.id; o.title = s.title; o.body = s.body; return o; });

/* ---- small helpers ---------------------------------------------------- */
function el(id){ return document.getElementById(id); }
function $(s){ return document.querySelector(s); }
function $$(s){ return [].slice.call(document.querySelectorAll(s)); }
function esc(s){ return HC.esc(s); }
function frame(){ return $(".frame"); }
function phone(){ return document.documentElement.classList.contains("as-phone"); }

/* A paragraph: escaped, no orphan word at its end, [?] drawn as the real round icon, **x** bold. */
function para(t, cls){
  var h = esc(HC.widow(t)).replace(/\[\?\]/g, '<span class="q">?</span>').replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  return "<p" + (cls ? ' class="' + cls + '"' : "") + ">" + h + "</p>";
}

/* ---- the default screen ---------------------------------------------- */
/* Week 1, This week, no filter, no tile picked, no view open, the cards scrolled to the top, no hover. */
function home(){
  if (window.LAYERS) LAYERS.hide();
  if (window.HC) HC.close();
  var S = DASH.ST, dirty = S.week !== 1 || S.sofar ||
    ["acc", "tier", "person", "decision", "scorechg", "action", "status", "tile"].some(function(k){ return !!S[k]; });
  if (dirty){
    S.week = 1; S.sofar = false;
    ["acc", "tier", "person", "decision", "scorechg", "action", "status", "tile"].forEach(function(k){ S[k] = ""; });
    DASH.render(true);
  }
  var sc = el("dscroll"); if (sc) sc.scrollTop = 0;
}

/* ---- the acts, every one of them idempotent --------------------------- */
function ensureHover(sel){
  var n = $(sel); if (!n) return;
  n.dispatchEvent(new MouseEvent("mouseover", {bubbles:true}));
}
function clearActs(){
  $$(".ringed").forEach(function(e){ e.classList.remove("ringed"); });
  if (window.HC) try { HC.close(); } catch(e){}
}

/* THE PANELS THE BLUR WORKS ON, this screen's: fine enough that every step's target sits inside exactly one of them,
   down to each column's cell in every row, so a column step keeps its own column sharp and blurs the other two. */
var UNITS = ".topbar > .navbtn, .topbar .mid > *, .fgrid > *, #dtiles, .dheads > div, #drows .drowi > *, #dchart, #rail > *";
function setBlur(on, targetSel){
  $$(".tblur").forEach(function(e){ e.classList.remove("tblur"); });
  /* `tourblur` not `blurred`: `blurred` belongs to the layers and blurs the whole frame. */
  var f = frame(); if (f) f.classList.toggle("tourblur", !!on);
  if (!on) return;
  var tgts = targetSel ? $$(targetSel) : [];
  $$(UNITS).forEach(function(u){
    var keep = tgts.some(function(t){ return u === t || u.contains(t) || t.contains(u); });
    if (!keep) u.classList.add("tblur");
  });
}

/* ---- the build-page gist, the Comp Plan's ----------------------------- */
var cycle = null, filled = false;
/* Cloned out of #buildlayer: the heading, the opening paragraph and the six section titles come from the real page. */
function fillPreview(pan){
  var sheet = $("#buildlayer .sheet"); if (!sheet) return false;
  var h2 = sheet.querySelector("h2");
  var lede = sheet.querySelector(".lede p");
  var secs = $$("#buildlayer .secs details");
  var html = "";
  if (h2) html += "<h2>" + h2.innerHTML + "</h2>";
  if (lede) html += "<p>" + lede.innerHTML + "</p>";
  secs.forEach(function(d){
    var sm = d.querySelector("summary");
    var bp = d.querySelector(".sbody p");
    html += '<div class="sec"><b>' + (sm ? sm.innerHTML : "") + '</b><span class="c">\u25b8</span></div>' +
            '<div class="secbody">' + (bp ? bp.outerHTML : "") + '</div>';
  });
  pan.innerHTML = html;
  return !!html;
}
/* The curve leaves the button going left and slightly up, then turns down and arrives vertically: the Comp Plan's. */
function showPreview(on){
  var pan = el("tour-build"), arr = el("tour-arrow");
  if (!pan || !arr) return;
  if (cycle){ cycle.clear(); cycle = null; }
  if (!on){ pan.style.display = "none"; arr.style.display = "none"; return; }
  if (!filled) filled = fillPreview(pan);
  if (!filled){ pan.style.display = "none"; arr.style.display = "none"; return; }

  pan.style.display = "block";
  var btn = el("nav-build").getBoundingClientRect();
  var top = btn.bottom + scrollY + 74;
  pan.style.top = top + "px";
  pan.style.left = (btn.right + scrollX - pan.offsetWidth) + "px";

  var px = btn.right + scrollX - pan.offsetWidth, py = top;
  var S = { x: btn.left + scrollX + btn.width*0.35, y: btn.bottom + scrollY + 6 };
  var En = { x: px + 78, y: py - 16 };
  var PADX = 26, PADY = 22;
  var bx = Math.min(S.x, En.x) - PADX, by = Math.min(S.y, En.y) - PADY;
  var bw = Math.abs(S.x - En.x) + PADX*2, bh = Math.abs(S.y - En.y) + PADY*2;
  arr.style.display = "block";
  arr.style.left = bx + "px"; arr.style.top = by + "px";
  arr.setAttribute("width", bw); arr.setAttribute("height", bh);
  var sx = S.x - bx, sy = S.y - by, ex = En.x - bx, ey = En.y - by;
  el("tour-arrowpath").setAttribute("d",
    "M" + sx + "," + sy +
    " C " + (sx - (sx-ex)*0.55) + "," + (sy - 16) +
    " "   + ex + "," + (ey - (ey-sy)*0.8) +
    " "   + ex + "," + ey);
  el("tour-arrowhead").setAttribute("d",
    "M" + ex + "," + (ey+4) + " L" + (ex-8) + "," + (ey-11) + " L" + (ex+8) + "," + (ey-11) + " Z");

  /* Two sections, opened and closed, slowly enough to be seen. */
  var secs = $$("#tour-build .sec"), bods = $$("#tour-build .secbody");
  function set(k, open){
    if (!secs[k]) return;
    secs[k].classList.toggle("open", open);
    var c = secs[k].querySelector("span.c");
    if (c) c.textContent = open ? "\u25be" : "\u25b8";
    if (bods[k]) bods[k].classList.toggle("on", open);
  }
  secs.forEach(function(e, k){ set(k, false); });
  var timers = [ setTimeout(function(){ set(0,true);  }, 800),
                 setTimeout(function(){ set(0,false); }, 3000),
                 setTimeout(function(){ set(2,true);  }, 3700) ];
  cycle = { clear: function(){ timers.forEach(clearTimeout); } };
}

/* ---- placement, the Comp Plan's -------------------------------------- */
var spot, card, block;

function rectOf(sel, clipSel, headSel){
  var els = $$(sel);
  if (!els.length) return null;
  var t=1e9,l=1e9,b=-1e9,r=-1e9;
  els.forEach(function(e){ var q=e.getBoundingClientRect(); if (!q.width && !q.height) return;
    t=Math.min(t,q.top); l=Math.min(l,q.left); b=Math.max(b,q.bottom); r=Math.max(r,q.right); });
  if (!isFinite(t)) return null;
  /* A column's cells run on below the screen: cut the highlight to what the scroll box shows, plus the column title. */
  if (clipSel){
    var c = $(clipSel); if (c){ var cq = c.getBoundingClientRect(), top = cq.top;
      var hd = headSel ? $(headSel) : null; if (hd) top = Math.min(top, hd.getBoundingClientRect().top);
      t = Math.max(t, top); b = Math.min(b, cq.bottom); }
  }
  return { top:t+scrollY, left:l+scrollX, width:r-l, height:b-t };
}
/* The card must never cover what it points at. Candidates are tried in order and the first that fits wins. */
function place(r, prefer){
  var W = card.offsetWidth, H = card.offsetHeight, G = 16, M = 12;
  var topGuard = scrollY + M;
  var vb = scrollY + innerHeight - M;
  var vl = scrollX + M, vr = scrollX + innerWidth - M;
  var mid = { x: r.left + r.width/2 - W/2, y: r.top + r.height/2 - H/2 };
  var cand = {
    below:{ x:mid.x, y:r.top + r.height + G },
    above:{ x:mid.x, y:r.top - H - G },
    left: { x:r.left - W - G, y:mid.y },
    right:{ x:r.left + r.width + G, y:mid.y }
  };
  var order = prefer ? [prefer].concat(Object.keys(cand).filter(function(k){ return k!==prefer; }))
                     : ["below","above","right","left"];
  for (var n=0;n<order.length;n++){
    var k = order[n], x = cand[k].x, y = cand[k].y;
    x = Math.min(Math.max(x, vl), vr - W);
    y = Math.min(Math.max(y, topGuard), vb - H);
    var hit = !(x + W < r.left - 2 || x > r.left + r.width + 2 ||
                y + H < r.top - 2  || y > r.top + r.height + 2);
    if (!hit && y >= topGuard && y + H <= vb && x >= vl && x + W <= vr) return { x:x, y:y };
  }
  return { x: Math.min(Math.max(mid.x, vl), vr - W),
           y: Math.min(Math.max(mid.y, topGuard), vb - H) };
}

/* ---- the tour --------------------------------------------------------- */
var i = 0, live = false, warned = false, everFinished = false, hovT = null;

function show(n){
  i = Math.max(0, Math.min(STEPS.length-1, n));
  var s = STEPS[i], k;
  clearActs();
  clearTimeout(hovT);
  if (s.act === "hover"){
    ensureHover(s.at);
    hovT = setTimeout(function(){ if (live && STEPS[i] === s) beside(s); }, 260);
  }

  var clear = false;
  for (k = 0; k <= i; k++) if (STEPS[k].unblur) clear = true;
  /* The gist step re-blurs, as on the Comp Plan: the preview has to be the only sharp thing on screen. */
  setBlur(!clear || !!s.panel, s.target);
  showPreview(!!s.panel);

  $$(".file.beat").forEach(function(e){ e.classList.remove("beat"); });
  if (s.beat) $$(s.beat).forEach(function(e){ e.classList.add("beat"); });
  card.classList.add("tourmode");
  card.classList.toggle("wide", !!s.wide);
  el("tour-title").textContent = s.title;
  el("tour-body").innerHTML = s.body.map(function(p, k){
    return para(p, s.lines && k >= s.lines[0] && k <= s.lines[1] ? "ln" : ""); }).join("");
  el("tour-back").style.visibility = i ? "visible" : "hidden";
  el("tour-back").textContent = T.back;
  el("tour-next").textContent = i === STEPS.length-1 ? T.finish : T.next;
  card.style.display = "block";
  var PAD = 7;
  var r = s.target ? rectOf(s.target, s.clip, s.head) : null;
  if (!r){
    spot.style.display = "none";
    card.style.left = (scrollX + innerWidth/2 - card.offsetWidth/2) + "px";
    card.style.top  = s.pos === "bottom"
      ? (scrollY + innerHeight - card.offsetHeight - 22) + "px"
      : (scrollY + innerHeight/2 - card.offsetHeight/2) + "px";
    return;
  }
  spot.style.display = "block";
  spot.style.top = (r.top-PAD)+"px"; spot.style.left = (r.left-PAD)+"px";
  spot.style.width = (r.width+PAD*2)+"px"; spot.style.height = (r.height+PAD*2)+"px";
  /* `anchor` lets a step highlight one thing and sit the card beside another: the gist step. */
  var an = s.anchor ? rectOf(s.anchor) : null;
  var p = an ? place(an, s.prefer)
             : place({ top:r.top-PAD, left:r.left-PAD, width:r.width+PAD*2, height:r.height+PAD*2 }, s.prefer);
  card.style.top = p.y+"px"; card.style.left = p.x+"px";
}
/* Once the hover is on screen it moves under its tile, so the other five tiles stay in view, and the card sits beside
   it, below the tiles row: neither covers the tiles nor the other. The highlight stays on the tiles. */
function beside(s){
  var hc = $(".hovcard"); if (!hc || getComputedStyle(hc).display === "none") return;
  var tile = $(s.at), row = $(s.target); if (!tile || !row) return;
  var tq = tile.getBoundingClientRect(), rq = row.getBoundingClientRect(), M = 12;
  var hy = rq.bottom + 14;
  hc.style.left = (tq.left + scrollX) + "px"; hc.style.top = (hy + scrollY) + "px";
  var q = hc.getBoundingClientRect(), W = card.offsetWidth, H = card.offsetHeight;
  var x = q.right + 16 + scrollX, y = q.top + scrollY;
  if (x + W > scrollX + innerWidth - M) x = q.left - W - 16 + scrollX;
  y = Math.min(Math.max(y, scrollY + M), scrollY + innerHeight - H - M);
  card.style.left = x + "px"; card.style.top = y + "px";
}
function start(){
  if (phone()) return;
  if (live) return show(0);
  live = true; i = 0;
  home();
  block.style.display = "block";
  show(0);
}
/* THE ONE WAY OUT. Everything the tour turned on is turned off here, and the screen goes back to the default one. */
function stop(){
  live = false;
  clearTimeout(hovT);
  spot.style.display = "none";
  card.style.display = "none";
  card.classList.remove("tourmode", "wide");
  block.style.display = "none";
  clearActs();
  $$(".file.beat").forEach(function(e){ e.classList.remove("beat"); });
  showPreview(false);
  setBlur(false);
  home();
}
function finish(){
  everFinished = true; stop();
  var d = el("tour-done");
  d.innerHTML = para(T.done).replace(/^<p>|<\/p>$/g, ""); d.style.display = "block";
  setTimeout(function(){ d.style.display = "none"; }, 5000);
}
function tryClose(){
  if (warned || everFinished) return stop();
  warned = true;
  el("tour-cfttl").textContent  = T.confirm.title;
  el("tour-cfbody").textContent = T.confirm.body;
  el("tour-cfleave").textContent = T.confirm.leave;
  el("tour-cfstay").textContent  = T.confirm.stay;
  el("tour-confirm").style.display = "flex";
}

function mount(){
  spot = el("tour-spot"); card = el("tour-card"); block = el("tour-block");
  if (!spot || !card || !block) return;
  el("tour-next").addEventListener("click", function(){ if (!live) return; return i===STEPS.length-1 ? finish() : show(i+1); });
  el("tour-back").addEventListener("click", function(){ if (live) show(i-1); });
  el("tour-x").addEventListener("click", function(){ if (live) tryClose(); });
  el("tour-cfstay").onclick  = function(){ el("tour-confirm").style.display="none"; };
  el("tour-cfleave").onclick = function(){ el("tour-confirm").style.display="none"; stop(); };
  document.addEventListener("keydown", function(e){
    if (!live || el("tour-confirm").style.display === "flex") return;
    if (e.key === "ArrowRight"){ e.preventDefault(); e.stopImmediatePropagation(); el("tour-next").click(); }
    if (e.key === "ArrowLeft"){ e.preventDefault(); e.stopImmediatePropagation(); if (i) show(i-1); }
    if (e.key === "Escape") tryClose();
  }, true);
  addEventListener("resize", function(){ if (!live) return; if (phone()) stop(); else show(i); });
  /* It starts on arrival, never on the phone page. */
  setTimeout(function(){ if (!phone()) start(); }, 400);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
else mount();

window.TOUR = { start:start, stop:stop, show:show, steps:STEPS, at:function(){ return i; }, live:function(){ return live; } };
})();
