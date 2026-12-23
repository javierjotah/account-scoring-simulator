/* The phone page. Below 820px wide, or 500px tall, the dashboard does not show, as in the Comp Plan. This
   page has a life of its own: the short version of the project. The agent first, one real input's three cards as the
   dashboard draws them (Cindervale Security, week 12), then BRIEF, with an animation that brings in the five letters
   and their reasons and ends on the five circles. Then LinkedIn and the resume, as in the Comp Plan; the resume downloads (Javier, 18 December). */
(function(){
  var P = COPY.dash.phone, E = HC.esc;
  var COL = {B: "#7F77DD", R: "#1D9E75", I: "#D85A30", E: "#D4537E", F: "#378ADD"}, MAX = {B: 20, R: 20, I: 10, E: 20, F: 30};
  var L = "BRIEF".split("");
  var box = document.getElementById("phone"); if (!box) return;

  /* The cards, as plain page elements: no hovers, no links that lead nowhere on a phone. */
  function tame(html){
    var d = document.createElement("div"); d.innerHTML = html;
    [].forEach.call(d.querySelectorAll("[data-hov]"), function(n){ n.removeAttribute("data-hov"); });
    [].forEach.call(d.querySelectorAll("[data-acc]"), function(n){ n.removeAttribute("data-acc"); });
    [].forEach.call(d.querySelectorAll(".behind-link"), function(n){ n.remove(); });
    [].forEach.call(d.querySelectorAll(".golink"), function(n){ n.removeAttribute("data-goto"); n.className = "plain"; });
    return d.innerHTML;
  }
  var ex = P.example, cards = ROWVIEW.cardsAt(ex.id, ex.week), r = DASH.BY[ex.id], pts = r.brief1;
  function step(i, card){
    return '<div class="step"><div class="sn">' + (i + 1) + '</div><div><h3>' + E(P.steps[i][0]) + '</h3><p>' + E(P.steps[i][1]) + '</p></div></div>' +
      '<div class="card">' + tame(card) + '</div>';
  }
  var arrow = '<div class="varrow"><i></i></div>';
  function ring(k, v){
    var c = 2 * Math.PI * 16;
    return '<div class="bl"><span>' + k + '</span><svg width="42" height="42" viewBox="0 0 42 42">' +
      '<circle cx="21" cy="21" r="16" fill="#fff" stroke="#e2d9c6" stroke-width="4"/>' +
      '<circle class="arc" cx="21" cy="21" r="16" fill="none" stroke="' + COL[k] + '" stroke-width="4" stroke-linecap="round" data-len="' +
      (c * v / MAX[k]).toFixed(1) + '" stroke-dasharray="' + (c * v / MAX[k]).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 21 21)"/>' +
      '<text x="21" y="25.5" text-anchor="middle" font-size="13" font-weight="700" fill="#1f2a37">' + v + '</text></svg></div>';
  }
  box.innerHTML =
    '<header><h1>' + E(P.title) + '</h1><p class="by">' + E(P.by) + '</p></header>' +
    '<p class="laptop">' + E(P.laptop) + '</p>' +
    '<h2>' + E(P.agentH) + '</h2><p>' + E(P.agent) + '</p>' +
    step(0, cards.input) + arrow + step(1, cards.audit) + arrow + step(2, cards.action) +
    '<h2 class="h2b">' + E(P.briefH) + '</h2><p>' + E(P.brief) + '</p>' +
    '<div class="anim" id="ph-anim">' +
      L.map(function(k, i){ return '<div class="lrow" style="--i:' + i + '"><span class="lb" style="background:' + COL[k] + '">' + k + '</span><div>' +
        '<div class="ln"><b>' + E(P.letters[k][0]) + '</b><span class="lw">' + E(P.points(MAX[k])) + '</span></div><div class="ly">' + E(P.letters[k][1]) + '</div></div></div>'; }).join("") +
      '<div class="dbrief endrings">' + L.map(function(k){ return ring(k, pts[k]); }).join("") + '</div>' +
    '</div>' +
    '<p>' + E(P.close) + '</p>' +
    '<nav class="links"><a href="https://www.linkedin.com/in/javierjotah" target="_blank" rel="noopener">' + E(P.linkedin) + '</a>' +
      '<a href="docs/' + encodeURIComponent(COPY.resume.file) + '" download>' + E(P.resume) + '</a></nav>';

  /* The explanation opens in full with Show less, as Javier asked; Show less and Show more work here as on the cards. */
  var open = true, v = box.querySelector(".verdict[data-v]");
  function fit(){ if (v && v.clientWidth) ROWVIEW.fitPhone(v, open); }
  box.addEventListener("click", function(e){ if (e.target.closest("[data-more]")){ open = !open; fit(); } });
  var RT; window.addEventListener("resize", function(){ clearTimeout(RT); RT = setTimeout(fit, 120); });
  fit();

  /* The animation: when the box scrolls into view, the five letters come in one by one with their reasons, then the
     circles fill to Cindervale's points. It plays once. Anyone whose phone asks for less motion sees the end at once. */
  var anim = document.getElementById("ph-anim");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fill(){
    var arcs = [].slice.call(anim.querySelectorAll(".arc")), t0 = null;
    function frame(t){
      if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3);
      arcs.forEach(function(a){ var n = parseFloat(a.getAttribute("data-len")), c = 2 * Math.PI * 16;
        a.setAttribute("stroke-dasharray", (n * e).toFixed(1) + " " + c.toFixed(1)); });
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function play(){
    anim.classList.add("play");
    if (still){ anim.classList.add("done"); return; }
    [].forEach.call(anim.querySelectorAll(".arc"), function(a){ a.setAttribute("stroke-dasharray", "0 " + (2 * Math.PI * 16).toFixed(1)); });
    setTimeout(function(){ anim.classList.add("done"); fill(); }, L.length * 450 + 350);
  }
  if (still || !("IntersectionObserver" in window)) { anim.classList.add("play", "done"); }
  else {
    var ob = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ ob.disconnect(); play(); } }, {threshold: 0.35});
    ob.observe(anim);
  }
})();
