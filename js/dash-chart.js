/* THE ACCOUNT CHART: only when one account is picked, and only when its score moved this quarter; a flat
   account gets one line instead. It sits at the top of the scrolling area, under the BAN tiles, so it moves up out of
   the way as the rows scroll. The chart: a straight line from input to input, about 150px tall, no
   numbers up the side, only the tier lines near the account's range, dashed and labelled at the left, W1 to W13 along
   the bottom, the range fitted to the account. The line runs to the end of the selected week, flat where nothing
   happened, and stops there. Dots: the agent's in the colour of the action it sent, blue when it sent none; code's
   hollow grey. Hover on a dot: the Comp Plan's card, with See the input; on the line, a small label only.

   From the Account Scoring Simulator, built by Javier J. Hernandez. */
window.CHART = (function(){
  var C = COPY.dash, CC = C.chart, E = HC.esc;
  var ACOL = {Red: "#b3261e", Amber: "#a8620a", Green: "#1a6b47"}, BLUE = "#1f4e79";
  var LINES = [["A", 70], ["B", 45], ["C", 25]];
  var pts = [], geo = null;

  function draw(box){
    var ST = DASH.ST, Q = DASH.Q;
    if (!ST.acc){ box.innerHTML = ""; pts = []; return; }
    var a = ST.acc, acc = Q.accounts[a], w = ST.week, end = w >= Q.closed ? 90 : (w - 1) * 7 + 4;
    var mine = Q.rows.filter(function(r){ return r.acc === a; });
    var sofar = mine.filter(function(r){ return r.n <= end; });
    var s0 = DASH.scoreAt(a, 0), tNow = DASH.tierAt(a, w);
    var moved = mine.some(function(r){ return r.after !== null && r.after !== undefined && r.after !== s0; });
    var head = '<div class="chead2"><b>' + E(acc.n) + '</b><span>' + E(CC.right(C.tierName(tNow), sofar.length)) + '</span></div>';
    if (!moved){
      box.innerHTML = '<div class="dbox achart">' + head + '<div class="flat">' +
        E(CC.flat(s0, C.tierName(DASH.tierAt(a, 0)), mine.length)) + '</div></div>';
      pts = []; return;
    }
    /* the points: the start, each input so far with the score after it, the end of the selected week */
    pts = [{n: 0, s: s0, start: true}];
    sofar.forEach(function(r){ if (r.after !== null && r.after !== undefined) pts.push({n: r.n, s: r.after, r: r}); });
    pts.push({n: end, s: pts[pts.length - 1].s, end: true});
    var all = mine.map(function(r){ return r.after; }).concat([s0]).filter(function(v){ return v !== null && v !== undefined; });
    var lo = Math.max(0, Math.floor((Math.min.apply(null, all) - 8) / 5) * 5), hi = Math.min(100, Math.ceil((Math.max.apply(null, all) + 8) / 5) * 5);
    var W = Math.max(600, box.clientWidth - 30), H = 150, L = 58, Rr = 14, T = 8, B = 22;
    var x = function(n){ return L + (n / 90) * (W - L - Rr); }, y = function(v){ return T + (1 - (v - lo) / (hi - lo)) * (H - T - B); };
    geo = {x: x, y: y, W: W, H: H, L: L, Rr: Rr};
    var s = '<svg class="acsvg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">';
    LINES.forEach(function(l){ if (l[1] >= lo && l[1] <= hi)
      s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y(l[1]) + '" y2="' + y(l[1]) + '" stroke="#c9d2dc" stroke-dasharray="4 4"/>' +
           '<text x="2" y="' + (y(l[1]) + 4) + '" font-size="10.5" fill="#8a95a3">' + E(CC.tierLine(l[0], l[1])) + '</text>'; });
    for (var k = 1; k <= 13; k++) s += '<text x="' + x((k - 1) * 7 + 3) + '" y="' + (H - 4) + '" font-size="10" fill="#9aa4b1" text-anchor="middle">W' + k + '</text>';
    /* the line: flat until the next input, then straight to it */
    var d = "";
    pts.forEach(function(p, i){ d += (i ? " L " : "M ") + x(p.n).toFixed(1) + " " + y(p.s).toFixed(1); });
    s += '<path d="' + d + '" fill="none" stroke="' + BLUE + '" stroke-width="2" stroke-linejoin="round"/>';
    s += '<rect class="hit" x="' + L + '" y="0" width="' + (x(end) - L) + '" height="' + (H - B) + '" fill="transparent"/>';
    pts.forEach(function(p, i){
      if (!p.r) return;
      var r = p.r, agent = r.settled === "Agent";
      s += agent ? '<circle cx="' + x(p.n) + '" cy="' + y(p.s) + '" r="5" fill="' + (r.action ? ACOL[r.colour] : BLUE) + '" stroke="#fff" stroke-width="1.5" data-hov="pt:' + i + '"/>'
                 : '<circle cx="' + x(p.n) + '" cy="' + y(p.s) + '" r="4" fill="#fff" stroke="#8a95a3" stroke-width="1.8" data-hov="pt:' + i + '"/>';
    });
    s += '<g class="lbl" visibility="hidden"><rect rx="4" height="18" fill="#fff" stroke="#c3ccd8"/><text font-size="11" fill="#14181f" y="13"></text></g></svg>';
    box.innerHTML = '<div class="dbox achart">' + head + '<div class="acwrap">' + s + '</div>' +
      '<div class="aclg"><span><i class="dot" style="background:' + BLUE + '"></i>' + E(CC.legendAgent) + '</span>' +
      '<span><i class="dot hollow"></i>' + E(CC.legendCode) + '</span></div></div>';
    var svg = box.querySelector("svg");
    svg.addEventListener("mousemove", label); svg.addEventListener("mouseleave", function(){ svg.querySelector(".lbl").setAttribute("visibility", "hidden"); });
  }

  /* On the line: a small label with the week, the score and the tier at that point, no guide line. */
  function label(e){
    var svg = e.currentTarget, g = svg.querySelector(".lbl");
    if (e.target.tagName === "circle" || !geo){ g.setAttribute("visibility", "hidden"); return; }
    var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * (geo.W / r.width);
    var n = Math.round((px - geo.L) / (geo.W - geo.L - geo.Rr) * 90), last = pts[pts.length - 1];
    if (n < 0 || n > last.n){ g.setAttribute("visibility", "hidden"); return; }
    var p = pts[0]; pts.forEach(function(q){ if (q.n <= n) p = q; });
    var wk = Math.min(13, Math.floor(n / 7) + 1), t = tierOn(n);
    var txt = CC.point(wk, p.s, C.tierName(t)), tx = g.querySelector("text"), rc = g.querySelector("rect");
    tx.textContent = txt;
    var w = txt.length * 6 + 12, X = Math.min(geo.W - w - 2, Math.max(geo.L, geo.x(n) - w / 2)), Y = Math.max(0, geo.y(p.s) - 26);
    rc.setAttribute("width", w); rc.setAttribute("x", X); rc.setAttribute("y", Y);
    tx.setAttribute("x", X + 6); tx.setAttribute("y", Y + 13);
    g.setAttribute("visibility", "visible");
  }
  function tierOn(n){
    var a = DASH.ST.acc, t = DASH.tierAt(a, 0);
    DASH.Q.rows.forEach(function(r){ if (r.acc === a && r.n <= n && r.tier_after) t = r.tier_after; });
    return t;
  }

  /* The dot's card: the input's header, its week and day, the score move with the tier, the decision, the action and
     its status, and See the input, which moves the lever to that week and brings the card into view. */
  HC.provide(function(el){
    var k = el.getAttribute("data-hov"); if (!k || k.indexOf("pt:") !== 0) return null;
    var p = pts[+k.slice(3)]; if (!p || !p.r) return null;
    var r = p.r, dl = [[C.hAudit.score, C.scorePill(r.score)], [C.hAudit.tier, C.tierPill(r.tier)], ["Decision", r.decision]];
    if (r.action) dl.push(["Action", r.action + " · " + DASH.status(r).text]);
    return HC.head(r.head, C.weekName(r.week) + ", " + r.day) +
      '<dl>' + dl.map(function(x){ return '<dt>' + E(x[0]) + '</dt><dd>' + E(x[1]) + '</dd>'; }).join("") + '</dl>' +
      '<button class="cardgo" data-go="' + E(r.id) + '">' + E(CC.seeInput) + '</button>';
  });
  /* A See the input link is a [data-go] link: crm-view.js already sends it to QUARTER.goTo. */
  return {draw: draw};
})();
