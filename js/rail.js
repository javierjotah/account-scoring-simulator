/* THE DOCUMENTS RAIL, the Comp Plan's file rail with its title and files changed.
   The five library documents download; My Resume opens in a new tab. */
(function(){
  var C = window.COPY;
  var LIBRARY = "library/";   /* the fixed files served with the page */
  var DOCS = "docs/";
  var WORD = '<svg width="32" height="39" viewBox="0 0 38 46"><path d="M2 4a3 3 0 0 1 3-3h19l12 12v29a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#2b579a"/><path d="M24 1l12 12H27a3 3 0 0 1-3-3Z" fill="#5c83bd"/><g fill="#fff"><rect x="9" y="22" width="20" height="2.4" rx="1.2"/><rect x="9" y="28" width="20" height="2.4" rx="1.2"/><rect x="9" y="34" width="13" height="2.4" rx="1.2"/></g></svg>';
  var PDF = '<svg width="32" height="39" viewBox="0 0 38 46"><path d="M2 4a3 3 0 0 1 3-3h19l12 12v29a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#9b2423"/><path d="M24 1l12 12H27a3 3 0 0 1-3-3Z" fill="#c4615f"/><text x="19" y="34" text-anchor="middle" fill="#fff" font-family="Arial" font-size="10.5" font-weight="700">PDF</text></svg>';

  var rail = document.getElementById("rail");
  var ttl = document.createElement("div"); ttl.className = "railttl"; ttl.textContent = C.railTitle;
  rail.appendChild(ttl);

  function tile(id, icon, label){
    var d = document.createElement("div");
    d.className = "file doc"; d.id = id; d.innerHTML = icon;
    d.appendChild(document.createTextNode(label));
    rail.appendChild(d); return d;
  }
  function go(href, download){
    var a = document.createElement("a");
    a.href = href; a.rel = "noopener";
    if (download) a.download = download; else a.target = "_blank";
    document.body.appendChild(a); a.click(); a.remove();
  }
  C.files.forEach(function(f){
    var d = tile(f.id, WORD, f.label);
    d.setAttribute("data-tip-title", f.tipTitle); d.setAttribute("data-tip", f.tip);
    d.addEventListener("click", function(){ go(LIBRARY + encodeURIComponent(f.file), f.file); });
  });
  var gap = document.createElement("div"); gap.className = "railgap"; rail.appendChild(gap);
  var r = tile("f-resume", PDF, C.resume.label);
  r.classList.remove("doc");
  r.addEventListener("click", function(){ go(DOCS + encodeURIComponent(C.resume.file)); });
})();
