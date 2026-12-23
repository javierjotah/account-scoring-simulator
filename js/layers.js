/* EVERY VIEW OPENS THE SAME WAY: a layer over the quarter, which blurs behind it, as How did I build this? does on
   the live Comp Plan (its open() and close(): one class on the frame, removed on every exit). Closing it returns to
   the quarter. The two back-end views also show a first-time note in the Comp Plan's tour card (#tour-card, its
   markup and styles, with the title, the X and the text, and no buttons), which the "?" beside the view's title
   reopens. Data load only when a view is first opened. */
(function(){
  var frame = document.getElementById("frame");
  var open = null;

  function show(id){
    if (open) hide();
    var l = document.getElementById(id);
    l.hidden = false; frame.classList.add("blurred"); open = l;
    HC.close();
  }
  function hide(){
    if (!open) return;
    open.hidden = true; frame.classList.remove("blurred"); open = null;
    HC.close(); closeNote();
  }
  document.addEventListener("click", function(e){
    if (e.target.closest("[data-close]")) hide();
    else if (open && e.target === open) hide();      /* a click on the dimmed space outside the sheet */
  });
  function touring(){ return !!(window.TOUR && TOUR.live()); }   /* while the tour runs, the card and Escape are its own */
  document.addEventListener("keydown", function(e){
    if (e.key !== "Escape" || touring()) return;
    if (card.style.display === "block") closeNote(); else hide();
  });

  /* ---- the first-time note: shown the first time a view opens on each visit, reopened by the "?" ---- */
  var card = document.getElementById("tour-card"), noteKey = null;
  /* Seen once per visit: kept in the page, so it shows again after the page is closed or reloaded (Javier). */
  var seenNotes = {};
  function seen(k){ return !!seenNotes[k]; }
  function mark(k){ seenNotes[k] = true; }
  function note(k, force){
    if (!force && seen(k)) return;
    var c = COPY[k];
    document.getElementById("tour-title").textContent = c.button;
    var body = document.getElementById("tour-body");
    body.innerHTML = c.note.concat([c.how]).map(function(p){ return "<p>" + HC.esc(HC.widow(p)) + "</p>"; }).join("");
    card.style.display = "block"; noteKey = k;
    card.style.left = (scrollX + innerWidth / 2 - card.offsetWidth / 2) + "px";
    card.style.top = (scrollY + innerHeight / 2 - card.offsetHeight / 2) + "px";
  }
  function closeNote(){
    if (card.style.display !== "block" || touring()) return;
    card.style.display = "none";
    if (noteKey) mark(noteKey);
    noteKey = null;
  }
  document.getElementById("tour-x").addEventListener("click", closeNote);
  document.addEventListener("mousedown", function(e){
    if (!touring() && card.style.display === "block" && !card.contains(e.target) && !e.target.closest("[data-note]")) closeNote();
  });
  document.addEventListener("click", function(e){
    var q = e.target.closest("[data-note]"); if (q) note(q.getAttribute("data-note"), true);
  });

  /* Data files load once, on first open, by script tag so the page also works opened straight from a folder. */
  var loaded = {};
  function load(src, cb){
    if (loaded[src] === true) return cb();
    if (loaded[src]) return loaded[src].push(cb);
    loaded[src] = [cb];
    var s = document.createElement("script");
    s.src = src;
    s.onload = function(){ var q = loaded[src]; loaded[src] = true; q.forEach(function(f){ f(); }); };
    document.body.appendChild(s);
  }

  window.LAYERS = {show: show, hide: hide, note: note, load: load};
})();

/* Small helpers every view uses. */
window.U = {
  esc: function(s){ return HC.esc(s); },
  /* "Week 3, Monday" for a date in the quarter; the history before it keeps its calendar date. */
  when: function(iso){
    if (!iso) return "";
    var d0 = Date.UTC(2027, 0, 4), p = iso.split("-");
    var d = Date.UTC(+p[0], +p[1] - 1, +p[2]), k = Math.round((d - d0) / 864e5);
    if (k < 0 || k > 90) return iso;
    var days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    return "Week " + (Math.floor(k / 7) + 1) + ", " + days[k % 7];
  }
};
