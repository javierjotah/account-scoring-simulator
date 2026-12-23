/* THE AGENT'S WORK. Every agent input in one table, in the
   Comp Plan's table style; a row's arrow (the Comp Plan's org-tree arrow) opens its breakdown under it and closes
   the one that was open. The breakdown: the input, in the Comp Plan's finding style; the steps, each tinted by what
   happened (read, tested, sent back, accepted, wrote to the CRM, sent to the rep) in the Comp Plan's finding tones;
   the agent's own wrap-up note. Every line comes from the recorded run. */
window.WORKVIEW = (function(){
  var C = window.COPY, V = C.workView, W = null, built = false, openRow = null, CONTACTS = {};

  function build(){
    W = window.WORK_DATA;
    var b = document.getElementById("work-body");
    b.innerHTML = '<div class="box wkbox"><div class="scroll wkscroll" id="work-scroll"><table class="tree wklist"><thead><tr>' +
      V.cols.map(function(h, i){ return '<th' + (i >= 4 ? ' class="num"' : "") + '>' + U.esc(h) + '</th>'; }).join("") +
      '</tr></thead><tbody>' +
      W.inputs.map(function(x){
        var act = x.decision.action && x.decision.action !== "None" ? x.decision.action : "";
        return '<tr class="wkrow" data-id="' + x.id + '" id="wk-' + x.id + '"><td class="nm"><span class="caret tw">▸</span>' + U.esc(x.when) + '</td>' +
          '<td>' + U.esc(x.account) + '</td><td>' + U.esc(x.decision.decision) + '</td><td>' + U.esc(act) + '</td>' +
          '<td class="num">' + x.calls + '</td><td class="num">' + (x.sent_back ? '<span class="pill a">' + x.sent_back + '</span>' : "") + '</td></tr>';
      }).join("") + '</tbody></table></div></div>';
    document.getElementById("work-scroll").addEventListener("click", function(e){
      var t = e.target.closest("[data-more]");
      if (t){
        var d = t.parentNode.querySelector(".ans");
        d.hidden = !d.hidden; t.textContent = d.hidden ? V.showAnswer : V.hideAnswer;
        return;
      }
      var g = e.target.closest("[data-crm]");
      if (g){ LAYERS.hide(); CRMVIEW.open({account: g.getAttribute("data-crm")}); return; }
      var r = e.target.closest(".wkrow");
      if (r) toggle(r.getAttribute("data-id"));
    });
    built = true;
  }

  /* One breakdown open at a time: opening a row closes the one that was open. */
  function toggle(id, force){
    var on = force || openRow !== id;
    if (openRow) close(openRow);
    if (!on) return;
    var row = document.getElementById("wk-" + id);
    row.classList.add("open"); row.querySelector(".caret").textContent = "▾";
    var tr = document.createElement("tr"); tr.className = "det";
    tr.innerHTML = '<td colspan="6">' + detail(id) + '</td>';
    row.parentNode.insertBefore(tr, row.nextSibling);
    openRow = id;
  }
  function close(id){
    var row = document.getElementById("wk-" + id);
    row.classList.remove("open"); row.querySelector(".caret").textContent = "▸";
    var n = row.nextElementSibling; if (n && n.classList.contains("det")) n.remove();
    openRow = null;
  }

  /* ---- one-line summaries of what each tool gave back ---- */
  var LET = [["Buying group (B)", "B"], ["Reachability (R)", "R"], ["Intent (I)", "I"], ["Engagement (E)", "E"], ["Fit (F)", "F"]];
  /* The five letters as their own small group, the letter in bold, apart from the tier so "Tier B" and "B 12" don't run together. */
  function letters(s){ return '<span class="lets">' + LET.map(function(l){ return '<span><b>' + l[1] + '</b> ' + s.letters[l[0]].points + '</span>'; }).join("") + '</span>'; }
  function who(id){ return CONTACTS[id] || id; }
  var lastPlain = null;                              /* the score after the input, before the agent wrote anything */
  function summary(call){
    var r = call.result, S = V.sum;
    if (typeof r === "string") return r;
    if (call.name === "get_account")
      return S.account(r.account.name, r.contacts.length, r.open_opportunities.length, r.activity.length);
    if (call.name === "score"){
      if (!r.before && !r.after) return S.disqualified((r.disqualified || []).join("; "));
      var pw = call.input.planned_writes;
      if (pw && pw.length){
        var list = pw.map(function(w){ return S.plannedItem(w.field, who(w.record), w.value); }).join("; ");
        /* the change is measured against the score the agent read for this input, not the one before it */
        return S.planned(list) + " " + (lastPlain != null ? S.after(r.after.total, r.after.tier, r.after.total - lastPlain)
                                                          : S.afterNew(r.after.total, r.after.tier));
      }
      var x = r.after || r.before;                    /* an account new this quarter has no score before */
      lastPlain = r.after ? r.after.total : null;
      if (r.before && r.after && r.before.total !== r.after.total)
        return {html: U.esc(S.scoreMove(r.before.total, r.after.total, r.after.tier)) + letters(r.after)};
      return {html: U.esc(S.score(x.total, x.tier)) + letters(x)};
    }
    if (call.name === "get_the_log"){
      if (!r.actions.length) return S.noLog;
      return S.log(r.actions.length, r.actions.map(function(a){ return a.action + " (" + a.status + ")"; }).join("; "));
    }
    return "";
  }

  /* ---- a readable view of any answer: lists for records, tables for rows, never raw code ---- */
  function human(k){ k = String(k).replace(/_/g, " "); return k.charAt(0).toUpperCase() + k.slice(1); }
  function readable(v){
    if (v === null || v === undefined || v === "") return '<span class="none">' + U.esc(V.none) + '</span>';
    if (Array.isArray(v)){
      if (!v.length) return '<span class="none">' + U.esc(V.none) + '</span>';
      if (typeof v[0] !== "object") return U.esc(v.join(", "));
      var keys = []; v.forEach(function(o){ Object.keys(o).forEach(function(k){ if (keys.indexOf(k) < 0) keys.push(k); }); });
      return '<table class="rt"><tr>' + keys.map(function(k){ return '<th>' + U.esc(human(k)) + '</th>'; }).join("") + '</tr>' +
        v.map(function(o){ return '<tr>' + keys.map(function(k){
          var x = o[k]; return '<td>' + (x !== null && typeof x === "object" ? readable(x) : U.esc(x == null ? "" : x)) + '</td>';
        }).join("") + '</tr>'; }).join("") + '</table>';
    }
    if (typeof v === "object"){
      return '<dl class="rd">' + Object.keys(v).map(function(k){
        return '<dt>' + U.esc(human(k)) + '</dt><dd>' + readable(v[k]) + '</dd>';
      }).join("") + '</dl>';
    }
    return U.esc(v);
  }

  /* ---- the agent's wrap-up note: bold and bullet lists, as it wrote them ---- */
  function note(md){
    var out = [], depth = 0;
    var inline = function(t){ return U.esc(HC.widow(t)).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); };
    md.split("\n").forEach(function(line){
      var m = line.match(/^(\s*)- (.*)$/);
      if (m){
        var lvl = Math.floor(m[1].length / 2) + 1;
        while (depth > lvl){ out.push("</ul>"); depth--; }
        while (depth < lvl){ out.push("<ul>"); depth++; }
        out.push("<li>" + inline(m[2]) + "</li>");
      } else {
        while (depth){ out.push("</ul>"); depth--; }
        if (line.trim()) out.push("<p>" + inline(line) + "</p>");
      }
    });
    while (depth){ out.push("</ul>"); depth--; }
    return out.join("");
  }

  /* ---- the input, in the Comp Plan's finding style: the source as its title, the details as label and value,
          then what someone wrote, set apart ---- */
  function inputBox(lines){
    var title = "", rows = [], quotes = [];
    lines.forEach(function(l){
      var i = l.indexOf(": "), k = i > 0 ? l.slice(0, i) : "", v = i > 0 ? l.slice(i + 2) : l;
      v = v.charAt(0).toUpperCase() + v.slice(1);       /* every value starts with a capital: "A signal fades", "None" */
      if (k === "Source") title = v;
      else if (V.quoteKeys.indexOf(k) >= 0 || /^Reply /.test(k)) quotes.push([k, v]);
      else rows.push([k, v]);
    });
    return '<div class="finding wkin"><b>' + U.esc(title) + '</b>' +
      (rows.length ? '<dl class="kv">' + rows.map(function(r){ return '<dt>' + U.esc(r[0]) + '</dt><dd>' + U.esc(HC.widow(r[1])) + '</dd>'; }).join("") + '</dl>' : "") +
      quotes.map(function(q){ return '<div class="quote"><span class="k">' + U.esc(q[0]) + '</span>' + U.esc(HC.widow(q[1])) + '</div>'; }).join("") +
      '</div>';
  }

  function toolLine(c, seen, extra){
    var T = V.tools[c.name], first = !seen[c.name]; seen[c.name] = true;
    return '<div class="call"><span class="tool">' + U.esc(T.name) + '</span>' +
      (first ? '<span class="q" data-pin data-tip-title="' + U.esc(T.name) + '" data-tip="' + U.esc(T.tip) + '">?</span>' : "") +
      '<span class="sum">' + (function(v){ return v && v.html ? v.html : U.esc(HC.widow(v)); })(extra != null ? extra : summary(c)) + '</span>' +
      '<button class="linkbtn more" data-more>' + U.esc(V.showAnswer) + '</button>' +
      '<div class="ans" hidden><div class="ak">' + U.esc(V.asked) + '</div>' + readable(c.input) +
      '<div class="ak">' + U.esc(V.showAnswer) + '</div>' + readable(c.result) + '</div></div>';
  }

  var ICON = {
    pencil: '<svg class="ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M11.3 1.9a1.6 1.6 0 0 1 2.3 0l.5.5a1.6 1.6 0 0 1 0 2.3L5.6 13.2 2 14l.8-3.6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    envelope: '<svg class="ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="1.5" y="3.5" width="13" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2 4.5l6 4.5 6-4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>'
  };
  function step(tone, title, body, icon){
    return '<li class="' + tone + '"><div class="stepbox"><div class="st">' + U.esc(title) + (icon ? ICON[icon] : "") + '</div>' + body + '</div></li>';
  }

  function detail(id){
    var cur = W.inputs.filter(function(x){ return x.id === id; })[0], N = V.stepNames, seen = {};
    CONTACTS = {};
    var acc = cur.steps[0] && cur.steps[0].calls.filter(function(c){ return c.name === "get_account"; })[0];
    if (acc) acc.result.contacts.forEach(function(c){ CONTACTS[c.id] = c.name; });

    lastPlain = null;
    var h = '<div class="wkdet">' + inputBox(cur.input) + '<ol class="tl">';
    cur.steps.forEach(function(st){
      var sub = st.calls.filter(function(c){ return c.name === "submit_decision"; })[0];
      if (sub){
        var g = st.gates && st.gates[st.gates.length - 1], ok = !g || g.ok;
        var line = ok ? V.sum.decision(sub.input.decision, sub.input.named_action) : g.reasons.join("; ");
        h += step(ok ? "ok" : "no", ok ? V.accepted : V.rejected, toolLine(sub, seen, line));
        return;
      }
      var test = st.calls.some(function(c){ return c.name === "score" && c.input.planned_writes && c.input.planned_writes.length; });
      var parts = [];
      st.calls.forEach(function(c){
        var p = c.name === "score" && c.input.planned_writes && c.input.planned_writes.length ? N.scoreTest : N[c.name];
        if (parts.indexOf(p) < 0) parts.push(p);
      });
      var title = parts.join("|") === [N.get_account, N.score, N.get_the_log].join("|") ? V.readAll : V.join(parts);
      title = title.charAt(0).toUpperCase() + title.slice(1);
      h += step(test ? "test" : "read", title, st.calls.map(function(c){ return toolLine(c, seen); }).join(""));
    });

    /* What it wrote, and what that did to the account's score */
    var w = cur.fields.length
      ? cur.fields.map(function(f){ return '<div class="line">' + U.esc(V.fieldOn(f.field, f.name, f.value)) + '</div>'; }).join("") +
        (cur.effect ? '<div class="line moved">' + U.esc(V.moved(cur.effect.before, cur.effect.after, cur.effect.tier_before, cur.effect.tier_after)) + '</div>' : "") +
        '<button class="linkbtn" data-crm="' + U.esc(cur.account_id) + '">' + U.esc(V.seeWritten) + '</button>'
      : '<div class="line">' + U.esc(V.nothingWritten) + '</div>';
    h += step("read", V.written, w, "pencil");

    /* What went to the rep */
    h += cur.action
      ? step("test", V.sent, '<div class="line"><b>' + U.esc(V.sentLine(cur.action.action, cur.action.to)) + '</b></div>' +
          '<div class="line">' + U.esc(HC.widow(cur.action.headline)) + '</div>', "envelope")
      : step("read", V.notSent, '<div class="line">' + U.esc(HC.widow(cur.no_action || "")) + '</div>', "envelope");
    h += '</ol>';

    h += '<div class="finding own"><b>' + U.esc(V.ownWords) + '</b>' + note(cur.note) + '</div></div>';
    return h;
  }

  function open(id){
    LAYERS.show("worklayer");
    document.getElementById("work-title").textContent = C.work.button;
    document.getElementById("work-line").textContent = C.work.tip;
    LAYERS.note("work");
    var go = function(){
      if (!built) build();
      if (id){                                         /* from a card: open that input and bring it into view */
        toggle(id, true);
        var r = document.getElementById("wk-" + id), sc = document.getElementById("work-scroll");
        sc.scrollTop = r.offsetTop - sc.querySelector("thead").offsetHeight;
      }
    };
    if (window.WORK_DATA) return go();
    document.getElementById("work-body").innerHTML = '<p class="loading">' + U.esc(V.loading) + '</p>';
    LAYERS.load("data/work.js", go);
  }

  return {open: open};
})();
