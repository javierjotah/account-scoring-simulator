/* THE HOVER CARD, ported from the Comp Plan Simulator's live cards.js (head, note, widow, ensure, place, show, hide,
   unpin and the hover wiring), with its content providers swapped for this simulator's. Behaviour as there: opens
   120ms after the pointer arrives, beside the element (right, or left when there is no room), vertically centred on
   it; closes 260ms after the pointer leaves, 80ms after it leaves the card; a click on the card pins it with an X;
   Escape and resize close it. A click on a sheet cell or row, or on a tool's "?", pins its card too. widow() keeps the last two words of a text together, so no line ends on one word.
   A [data-hovs] element hovers the same way but a click on it selects instead of pinning, as a click on a row does on
   the Comp Plan (the BAN tiles: a click sets their filter); its card is pinned by clicking the card itself.
   Providers: HC.provide(fn) adds fn(el) -> html or null; HC.go(fn) handles a click on a [data-go] link in the card. */
window.HC = (function(){
  var box = null, pinned = null, over = false, inT = null, outT = null, lastEl = null;
  var providers = [], goFn = null;

  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
    return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function widow(t){ return String(t).replace(/\s+(\S+)\s*$/, " $1"); }
  function head(name, role, tone, tag){
    return '<div class="hh ' + (tone || "") + '">' +
      (tag ? '<span class="tag ' + (tag.cls || "") + '">' + esc(tag.text) + '</span>' : '') +
      '<h5>' + esc(name) + '</h5>' +
      (role ? '<span class="rol">' + esc(role) + '</span>' : '') + '</div>';
  }
  function verdict(s){ return s ? '<p class="vd">' + esc(s) + '</p>' : ''; }
  function note(s){ return s ? '<p class="nt">' + esc(widow(s)) + '</p>' : ''; }

  function ensure(){
    if (box) return box;
    box = document.getElementById("hov");
    box.addEventListener("mouseenter", function(){ over = true; clearTimeout(outT); });
    box.addEventListener("mouseleave", function(){ over = false; if (!pinned) hide(80); });
    return box;
  }
  function place(el){
    var r = el.getBoundingClientRect(), b = ensure().getBoundingClientRect();
    var pad = 10, left = r.right + pad;
    if (left + b.width > window.innerWidth - 8) left = r.left - b.width - pad;
    if (left < 8) left = 8;
    var top = r.top + r.height / 2 - b.height / 2;
    top = Math.max(8, Math.min(top, window.innerHeight - b.height - 8));
    box.style.left = Math.round(left) + "px";
    box.style.top  = Math.round(top) + "px";
  }
  function show(el, html, pin){
    clearTimeout(outT);
    ensure().innerHTML = (pin ? '<button class="hovx" title="Close">×</button>' : '') + html;
    box.classList.add("on");
    box.classList.toggle("pinned", !!pin);
    place(el);
    pinned = pin ? el : null;
  }
  function hide(ms){
    clearTimeout(inT);
    outT = setTimeout(function(){
      if (over || pinned) return;
      if (box){ box.classList.remove("on"); box.innerHTML = ""; }
    }, ms === undefined ? 260 : ms);
  }
  function unpin(){ pinned = null; over = false; hide(0); }

  function htmlFor(el){
    for (var i = 0; i < providers.length; i++){ var h = providers[i](el); if (h) return h; }
    return null;
  }
  function hoverable(t){
    if (!t.closest) return null;
    return t.closest("[data-tip], [data-hov], [data-hovs]");
  }
  document.addEventListener("mouseover", function(e){
    if (pinned) return;
    var el = hoverable(e.target);
    if (!el || (box && box.contains(el))) return;
    clearTimeout(inT); clearTimeout(outT);
    inT = setTimeout(function(){
      var html = null;
      try { html = htmlFor(el); } catch (err){ html = null; }
      if (html){ lastEl = el; show(el, html, false); }
    }, 120);
  });
  document.addEventListener("mouseout", function(e){
    if (pinned) return;
    if (hoverable(e.target)){ clearTimeout(inT); hide(); }
  });
  document.addEventListener("click", function(e){
    if (!e.target.closest) return;
    var g = box && box.contains(e.target) ? e.target.closest("[data-go]") : null;
    if (g){ e.stopPropagation(); var v = g.getAttribute("data-go"); unpin(); if (goFn) goFn(v); return; }
    if (e.target.closest(".hovx")){ unpin(); return; }
    /* A click on a sheet cell or row, or on a tool's "?", pins its card, the way the Comp Plan's "?" does. The rail's
       documents are not pinned: a click there downloads. */
    var pk = (box && box.contains(e.target)) ? null : e.target.closest("[data-hov], [data-pin]");
    /* A link or button inside a pinnable card does its own job (an account name, Closes, Behind this decision). */
    if (pk && !pk.hasAttribute("data-pin")){
      var ctl = e.target.closest("button, a, select, input, [data-acc], [data-goto], [data-work]");
      if (ctl && pk.contains(ctl)) pk = null;
    }
    if (pk){
      var html = null;
      try { html = htmlFor(pk); } catch (err){ html = null; }
      if (html){ e.stopPropagation(); clearTimeout(inT); lastEl = pk; show(pk, html, true); return; }
    }
    if (box && box.contains(e.target)){
      if (!pinned && lastEl) show(lastEl, box.innerHTML, true);
      return;
    }
    if (pinned){ unpin(); return; }
  }, true);
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") unpin(); });
  window.addEventListener("resize", function(){ unpin(); });
  document.addEventListener("scroll", function(e){ if (!pinned && box && !box.contains(e.target)) hide(0); }, true);

  return {provide: function(f){ providers.push(f); }, go: function(f){ goFn = f; },
          close: unpin, head: head, note: note, verdict: verdict, widow: widow, esc: esc};
})();
