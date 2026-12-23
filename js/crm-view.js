/* RESONANCE AI'S CRM. A read-only copy of every tab, the whole
   quarter at once, in a plain spreadsheet look: column letters, row numbers, tabs along the bottom. Only the agent's
   changes this quarter are highlighted; dates are shown exactly as stored. Show the agent's changes works as a filter
   on the sheet: every tab keeps only the rows the agent changed (the log keeps all its rows, each an action the agent
   sent). Rows are drawn only as they scroll into view, so the 6,900-row tabs stay quick. Hovers go through hovcard.js. */
window.CRMVIEW = (function(){
  var C = window.COPY, V = C.crmView, D = null, built = false;
  var RH = 22, NUMW = 46;
  var st = {tab: 0, account: null, only: false, rows: null};
  var el = {}, marks = {}, fx = {}, histMarks = {}, marked = {}, widths = {}, accOf = {}, names = {};

  function letters(i){ var s = ""; i++; while (i){ var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function tabByName(n){ for (var i = 0; i < D.tabs.length; i++) if (D.tabs[i].name === n) return D.tabs[i]; }

  function build(){
    D = window.CRM_DATA;
    D.tabs.forEach(function(t){ marked[t.name] = {}; });
    D.changes.forEach(function(c, k){
      var key = c.tab + "|" + c.row + "|" + c.col;
      (marks[key] = marks[key] || []).push(k);
      marked[c.tab][c.row] = true;
      if (c.history){ histMarks[c.history.tab + "|" + c.history.row] = k; marked[c.history.tab][c.history.row] = true; }
    });
    /* The engine's changes the agent's writes caused: the account's score, and its tier where it moved. */
    (D.effects || []).forEach(function(f, k){
      f.cols.forEach(function(c){ var key = "Accounts|" + f.row + "|" + c; (fx[key] = fx[key] || []).push(k); });
      marked["Accounts"][f.row] = true;
    });
    tabByName("Contacts").rows.forEach(function(r, i){ if (i) accOf[r[0]] = r[1]; });
    tabByName("Accounts").rows.forEach(function(r, i){ if (i) names[r[0]] = r[1]; });
    D.tabs.forEach(function(t){
      widths[t.name] = t.rows[0].map(function(h, c){
        var m = h.length;
        for (var i = 1; i < Math.min(t.rows.length, 400); i++){ var v = t.rows[i][c]; if (v && v.length > m) m = v.length; }
        return Math.max(64, Math.min(280, Math.round(m * 7.3) + 18));
      });
    });

    var b = document.getElementById("crm-body");
    b.innerHTML =
      '<div class="crmtools">' +
        '<div class="strip"><b>' + U.esc(V.changed(D.changes.length)) + '</b>' +
        '<button class="linkbtn" id="crm-toggle">' + U.esc(V.showChanges) + '</button></div>' +
        '<div class="find"><input id="crm-find" list="crm-accounts" placeholder="' + U.esc(V.find) + '" autocomplete="off">' +
        '<datalist id="crm-accounts"></datalist>' +
        '<button class="linkbtn" id="crm-clear" hidden>' + U.esc(V.clear) + '</button></div>' +
        '<span class="rowcount" id="crm-count"></span>' +
      '</div>' +
      '<div class="grid" id="crm-grid"><div class="gin" id="crm-gin"></div></div>' +
      '<div class="tabs" id="crm-tabs"></div>';
    el.grid = document.getElementById("crm-grid"); el.gin = document.getElementById("crm-gin");
    el.tabs = document.getElementById("crm-tabs"); el.count = document.getElementById("crm-count");
    el.find = document.getElementById("crm-find"); el.clear = document.getElementById("crm-clear");
    el.toggle = document.getElementById("crm-toggle");

    document.getElementById("crm-accounts").innerHTML = Object.keys(names)
      .sort(function(a, b){ return names[a].localeCompare(names[b]); })
      .map(function(id){ return '<option value="' + U.esc(names[id] + " (" + id + ")") + '">'; }).join("");
    el.find.addEventListener("change", pickAccount);
    el.find.addEventListener("keydown", function(e){ if (e.key === "Enter") pickAccount(); });
    el.clear.addEventListener("click", function(){ setAccount(null); });
    el.toggle.addEventListener("click", function(){ setOnly(!st.only); });
    el.tabs.addEventListener("click", function(e){
      var n = e.target.closest(".tab"); if (n) setTab(+n.getAttribute("data-i"));
    });
    el.grid.addEventListener("scroll", draw);
    window.addEventListener("resize", draw);
    built = true;
  }

  function accountOf(t, r){
    var ai = t.rows[0].indexOf("Account ID");
    if (ai >= 0) return r[ai];
    if (t.name === "Contact History") return accOf[r[1]];
    return null;
  }
  function keep(t, i){
    if (st.account && accountOf(t, t.rows[i]) !== st.account) return false;
    if (st.only && t.sheet !== "log" && !marked[t.name][i]) return false;
    return true;
  }
  function count(t){ var n = 0; for (var i = 1; i < t.rows.length; i++) if (keep(t, i)) n++; return n; }

  function pickAccount(){
    var v = el.find.value.trim(); if (!v) return;
    var m = v.match(/\((ACC-\d+)\)\s*$/), id = m ? m[1] : null;
    if (!id){
      var low = v.toLowerCase();
      id = Object.keys(names).filter(function(k){ return names[k].toLowerCase().indexOf(low) >= 0 || k.toLowerCase() === low; })[0];
    }
    if (id) setAccount(id);
  }
  function setAccount(id){
    st.account = id;
    el.find.value = id ? names[id] + " (" + id + ")" : "";
    el.clear.hidden = !id;
    tabs(); filter(); draw();
  }
  function setOnly(on){
    st.only = on;
    el.toggle.textContent = on ? V.showAll : V.showChanges;
    el.toggle.parentNode.classList.toggle("on", on);
    if (on && !count(D.tabs[st.tab])){                /* land on the first tab that has changes */
      for (var i = 0; i < D.tabs.length; i++) if (count(D.tabs[i])){ st.tab = i; break; }
    }
    tabs(); filter(); el.grid.scrollTop = 0; draw();
  }
  function setTab(i){
    st.tab = i; tabs(); filter(); el.grid.scrollTop = 0; el.grid.scrollLeft = 0; draw();
  }
  /* The tab bar. With a filter on, each tab shows how many rows it keeps, and a tab that keeps none is greyed. */
  function tabs(){
    var filtered = st.only || st.account;
    el.tabs.innerHTML = D.tabs.map(function(t, i){
      var n = filtered ? count(t) : null;
      return (t.sheet === "log" ? '<span class="tabsep"></span>' : "") +
        '<button class="tab' + (i === st.tab ? " on" : "") + (n === 0 ? " none" : "") + '" data-i="' + i + '">' +
        U.esc(t.name) + (n === null ? "" : ' <span class="n">(' + n.toLocaleString("en-CA") + ')</span>') + '</button>';
    }).join("");
  }

  function filter(){
    var t = D.tabs[st.tab];
    st.rows = [];
    for (var i = 1; i < t.rows.length; i++) if (keep(t, i)) st.rows.push(i);
    el.count.textContent = V.rows(st.rows.length);
    el.gin.style.width = widths[t.name].reduce(function(a, b){ return a + b; }, NUMW) + "px";
    el.gin.style.height = (RH * (st.rows.length + 2)) + "px";
  }

  function cell(t, ri, c, v, mark){
    var f = !mark && ri && fx[t.name + "|" + ri + "|" + c];
    var kind = mark ? "cell" : f ? "fx" : "";
    return '<div class="c' + (mark ? " mk" : f ? " fx" : "") + '" style="width:' + widths[t.name][c] + 'px"' +
      (kind ? ' data-hov="' + kind + '" data-tab="' + U.esc(t.name) + '" data-ri="' + ri + '" data-ci="' + c + '"' : "") +
      (v && v.length > 38 ? ' title="' + U.esc(v) + '"' : "") + '>' + U.esc(v) + '</div>';
  }
  function draw(){
    if (!built) return;
    var t = D.tabs[st.tab], cols = t.rows[0].length;
    var top = el.grid.scrollTop, h = el.grid.clientHeight;
    var first = Math.max(0, Math.floor(top / RH) - 2), last = Math.min(st.rows.length, Math.ceil((top + h) / RH) + 2);
    var html = '<div class="gr head"><div class="n"></div>';
    for (var c = 0; c < cols; c++) html += '<div class="c" style="width:' + widths[t.name][c] + 'px">' + letters(c) + '</div>';
    html += '</div><div class="gr hrow"><div class="n">1</div>';
    for (c = 0; c < cols; c++) html += cell(t, 0, c, t.rows[0][c]);
    html += '</div>';
    for (var k = first; k < last; k++){
      var ri = st.rows[k], r = t.rows[ri];
      var hist = histMarks[t.name + "|" + ri] != null, log = t.sheet === "log";
      html += '<div class="gr' + (hist ? " hist" : "") + (log ? " logrow" : "") + '"' +
        (hist ? ' data-hov="hist"' : log ? ' data-hov="log"' : "") +
        ' data-tab="' + U.esc(t.name) + '" data-ri="' + ri + '" style="top:' + (RH * (k + 2)) + 'px">' +
        '<div class="n">' + (ri + 1) + '</div>';
      for (c = 0; c < cols; c++) html += cell(t, ri, c, r[c], marks[t.name + "|" + ri + "|" + c]);
      html += '</div>';
    }
    el.gin.innerHTML = html;
  }

  /* ---- the hover cards, through hovcard.js ---- */
  function changeCard(ks){
    return ks.map(function(k, i){
      var c = D.changes[k];
      return (i ? '<div class="hsep"></div>' : "") +
        HC.head(c.field + ": " + c.value, c.when) +
        HC.verdict((c.name ? c.name + " · " : "") + c.account) +
        (c.evidence ? HC.note(V.evidence + ": " + c.evidence) : "") +
        '<button class="cardgo" data-go="' + U.esc(c.input) + '">' + U.esc(V.seeInput) + '</button>';
    }).join("");
  }
  function fxCard(ks){
    return ks.map(function(k, i){
      var f = D.effects[k];
      return (i ? '<div class="hsep"></div>' : "") +
        HC.head(V.fxTitle(f.before, f.after, f.tier_before, f.tier_after), f.when) +
        HC.verdict(f.account) + HC.note(V.fxNote(f.fields)) +
        (f.now ? HC.note(V.fxNow(f.now.score, f.now.tier, f.now.when, f.now.lines)) : "") +
        '<button class="cardgo" data-go="' + U.esc(f.input) + '">' + U.esc(V.seeInput) + '</button>';
    }).join("");
  }
  function logCard(r, h){
    var d = {}; h.forEach(function(k, i){ d[k] = r[i] || ""; });
    var rows = [[V.logSent, d["Sent"]], [V.logReplied, d["Replied"]], [V.logDone, d["Done"]], [V.logMissed, d["Missed"]]]
      .filter(function(x){ return x[1]; })
      .map(function(x){ return '<dt>' + U.esc(x[0]) + '</dt><dd>' + U.esc(U.when(x[1])) + '</dd>'; }).join("");
    if (d["No Reply Needed"]) rows += '<dt>' + U.esc(V.logNoReply) + '</dt><dd></dd>';
    return HC.head(d["Action"], names[d["Account ID"]] || "") + '<dl>' + rows + '</dl>' +
      '<button class="cardgo" data-go="' + U.esc(d["Log ID"]) + '">' + U.esc(V.logSeeInput) + '</button>';
  }
  HC.provide(function(node){
    var kind = node.getAttribute("data-hov");
    if (!kind || !D || !node.closest("#crm-gin")) return null;
    var t = tabByName(node.getAttribute("data-tab")), ri = node.getAttribute("data-ri");
    if (kind === "cell") return changeCard(marks[t.name + "|" + ri + "|" + node.getAttribute("data-ci")]);
    if (kind === "fx") return fxCard(fx[t.name + "|" + ri + "|" + node.getAttribute("data-ci")]);
    if (kind === "hist") return changeCard([histMarks[t.name + "|" + ri]]);
    if (kind === "log") return logCard(t.rows[+ri], t.rows[0]);
    return null;
  });
  HC.go(function(id){ LAYERS.hide(); QUARTER.goTo(id); });

  function open(opts){
    LAYERS.show("crmlayer");
    document.getElementById("crm-title").textContent = C.crm.button;
    document.getElementById("crm-line").textContent = C.crm.tip;
    LAYERS.note("crm");
    var go = function(){
      if (!built){ build(); setTab(0); }
      if (opts && opts.account) setAccount(opts.account);
      else draw();
    };
    if (window.CRM_DATA) return go();
    document.getElementById("crm-body").innerHTML = '<p class="loading">' + U.esc(V.loading) + '</p>';
    LAYERS.load("data/crm.js", go);
  }

  return {open: open};
})();
