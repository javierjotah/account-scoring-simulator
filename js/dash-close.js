/* The main area once the lever moves past week 13: the quarter close, one folder in two columns. Left, what
   the agent says: its recommendation (verdict, the move, why) and its watch list, word for word from the recording.
   Right, what the quarter measured: the evidence lines the agent picked, the BRIEF points on the day each deal opened
   (won against lost), and the back-test, all from code. A footer under both: who approves it, and the quarter's
   results. The filters and the BAN tiles stay; the cards go, and the Week filter brings them back. */
window.CLOSEVIEW = (function(){
  var C = COPY.dash.close, E = HC.esc;
  var MAX = {B: 20, R: 20, I: 10, E: 20, F: 30};
  var COL = {B: "#7F77DD", R: "#1D9E75", I: "#D85A30", E: "#D4537E", F: "#378ADD"};
  var L = "BRIEF".split("");
  function ring(k, v, lab){                  /* the card rings: points out of the letter's maximum */
    var c = 2 * Math.PI * 16, p = Math.max(0, Math.min(1, v / MAX[k]));
    return '<div class="bl"><span' + (lab ? "" : ' class="nolab"') + '>' + k + '</span><svg width="42" height="42" viewBox="0 0 42 42">' +
      '<circle cx="21" cy="21" r="16" fill="#fff" stroke="#e2d9c6" stroke-width="4"/>' +
      '<circle cx="21" cy="21" r="16" fill="none" stroke="' + COL[k] + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' +
      (c * p).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 21 21)"/>' +
      '<text x="21" y="25" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1f2a37">' + v.toFixed(1) + '</text></svg></div>';
  }
  function badge(k, from, to){               /* a letter's weight; the letters that move are filled in their colour */
    var ch = from !== to;
    return '<div class="wb' + (ch ? ' ch' : '') + '"><svg width="42" height="42" viewBox="0 0 42 42"><circle cx="21" cy="21" r="16" fill="' +
      (ch ? COL[k] : '#fff') + '" stroke="' + (ch ? COL[k] : '#d8d2c4') + '" stroke-width="3"/><text x="21" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="' +
      (ch ? '#fff' : '#8a93a0') + '">' + k + '</text></svg><div class="wv">' + (ch ? from + ' \u2192 <b>' + to + '</b>' : from) + '</div></div>';
  }
  function pct(a){ return Math.round(100 * a[0] / a[1]); }
  function cmp(label, a, tone, note){
    return '<div class="crow"><div class="cl">' + E(label) + '</div><div class="cb"><i class="' + tone + '" style="width:' + pct(a) + '%"></i></div>' +
      '<div class="cn"><b>' + pct(a) + '%</b> ' + E(C.wonOf(a[0], a[1])) + ' <span class="sep">\u00b7</span> ' + E(note) + '</div></div>';
  }
  function head(t, sub, first){
    return '<div class="chead' + (first ? '' : ' c2') + '"><span class="ctitle">' + E(t) + '</span><span class="csub">' + E(sub) + '</span></div>';
  }
  function moved(w){                         /* the move, from code: how many points, from which letter to which */
    var from = L.filter(function(k){ return w.trial[k] < w.today[k]; }), to = L.filter(function(k){ return w.trial[k] > w.today[k]; });
    return from.length === 1 && to.length === 1 ? {n: w.today[from[0]] - w.trial[from[0]], from: from[0], to: to[0]} : null;
  }
  function tierRows(b){
    return ["A", "B", "C", "D"].filter(function(t){ return b.live.tiers[t] || b.trial.tiers[t]; }).map(function(t){
      var f = function(x){ return x ? E(C.ofPct(x[0], x[1], pct(x))) : "\u2013"; };
      return '<tr><td>' + E(C.tier(t)) + '</td><td>' + f(b.live.tiers[t]) + '</td><td><b>' + f(b.trial.tiers[t]) + '</b></td></tr>';
    }).join("");
  }
  function draw(box){
    var Z = window.QDATA.close, A = Z.agent, w = Z.weights, m = moved(w), b = Z.back, res = Z.results;
    box.innerHTML =
    '<div class="fold crec"><div class="ftab"></div><div class="fbody"><div class="q2">' +
     '<section class="qa">' +
      '<div class="meta"><span class="tag">' + E(C.pillClose) + '</span><span class="tag kind">' + E(C.pillRec) + '</span><span class="rid">' + E(C.to) + '</span></div>' +
      '<div class="rhead">' + E(A.verdict) + '</div>' +
      (m ? '<div class="rmove">' + E(C.move(m.n, A.from, A.to)) + '</div>' : '') +
      '<div class="wbs">' + L.map(function(k){ return badge(k, w.today[k], w.trial[k]); }).join("") + '</div>' +
      '<p class="rwhy">' + E(A.why) + '</p>' +
      head(C.watch, C.watchSub) +
      A.watch.map(function(x){ return '<div class="watch">' + E(x) + '</div>'; }).join("") +
     '</section>' +
     '<section class="qb">' + head(C.says, C.saysSub, true) +
      cmp(C.champ, Z.champ, "good", C.history(Z.champ_history[0], Z.champ_history[1])) +
      cmp(C.surge, Z.surge, "bad", C.surgeA(Z.surge_tier_a[0], Z.surge_tier_a[1])) +
      '<div class="rings"><div class="rgrid">' +
       '<div class="rrow"><span class="rl">' + E(C.wonDeals) + '</span><div class="dbrief">' + L.map(function(k){ return ring(k, Z.points.won[k], true); }).join("") + '</div></div>' +
       '<div class="rrow lostr"><span class="rl">' + E(C.lostDeals) + '</span><div class="dbrief">' + L.map(function(k){ return ring(k, Z.points.lost[k], false); }).join("") + '</div></div>' +
      '</div><div class="fnote">' + E(C.pointsNote) + '</div></div>' +
      head(C.back, C.backSub(res.won + res.lost)) +
      '<table class="bt"><tr><th>' + E(C.avgHead) + '</th><th>' + E(C.today) + '</th><th>' + E(C.trialCol) + '</th></tr>' +
       '<tr><td>' + E(C.wonDeals) + '</td><td>' + b.live.won_avg.toFixed(1) + '</td><td><b>' + b.trial.won_avg.toFixed(1) + '</b></td></tr>' +
       '<tr><td>' + E(C.lostDeals) + '</td><td>' + b.live.lost_avg.toFixed(1) + '</td><td><b>' + b.trial.lost_avg.toFixed(1) + '</b></td></tr>' +
       '<tr><td>' + E(C.gap) + '</td><td>' + b.live.gap.toFixed(1) + '</td><td><b>' + b.trial.gap.toFixed(1) + '</b></td></tr></table>' +
      '<table class="bt"><tr><th>' + E(C.tierHead) + '</th><th>' + E(C.today) + '</th><th>' + E(C.trialCol) + '</th></tr>' + tierRows(b) + '</table>' +
     '</section>' +
     '<footer class="qf"><div>' + E(Z.approval) + ' ' + E(C.background) + '</div><div>' + E(C.results(res)) + '</div></footer>' +
    '</div></div></div>';
  }
  return {draw: draw};
})();
