/* HOW DID I BUILD THIS?, the Comp Plan's build page: its markup, styles and behaviour copied from the live site
   (index.html and app.js). A layer over the blurred quarter; the lede scrolls on its own; six sections open one at a
   time, so the sheet never grows past the screen and the closing line stays reachable; every link opens a new tab,
   because the reader is standing in the build page for a reason and should still be there afterwards. The words are
   COPY.buildPage, approved by Javier. From the Account Scoring Simulator, built by Javier J. Hernandez. */
(function(){
  var C = window.COPY, B = C.buildPage;
  function $(id){ return document.getElementById(id); }

  /* A paragraph: escaped, no orphan word at its end, [text](key) made a link from B.links and **text** bold. */
  function para(t){
    var out = HC.esc(HC.widow(t)).replace(/\[([^\]]+)\]\((\w+)\)/g, function(m, text, key){
      var href = B.links[key];
      if (!href) return text;
      if (href.indexOf("http") !== 0) href = href.split("/").map(encodeURIComponent).join("/");
      return '<a href="' + href + '" target="_blank" rel="noopener">' + text + '</a>';
    }).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    return "<p>" + out + "</p>";
  }

  $("build-title").textContent = C.build;
  $("build-lede").innerHTML = B.lede.map(para).join("");
  $("build-secs").innerHTML = B.secs.map(function(s){
    return '<details><summary>' + HC.esc(s.t) + '</summary><div class="sbody">' + s.p.map(para).join("") + '</div></details>';
  }).join("");
  $("build-close").innerHTML = para(B.close).replace(/^<p>|<\/p>$/g, "");

  /* One section at a time, as on the Comp Plan (Javier, 10 Oct). */
  var secs = [].slice.call($("buildlayer").querySelectorAll("details"));
  secs.forEach(function(d){
    d.addEventListener("toggle", function(){
      if (!d.open) return;
      secs.forEach(function(o){ if (o !== d) o.open = false; });
    });
  });

  function open(){
    LAYERS.show("buildlayer");
    $("buildlayer").scrollTop = 0;
    $("build-lede").scrollTop = 0;
  }
  window.BUILDPAGE = {open: open};
})();
