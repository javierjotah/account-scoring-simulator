/* THE TOP BAR, the Comp Plan's: Behind the dashboard in the middle with its label to the left, Take the tour and
   How did I build this? at the right. Hover turns a button the Comp Plan's blue,
   which compplan-mock.css already does. */
(function(){
  var C = window.COPY;
  function set(id, text, tip){
    var n = document.getElementById(id); n.textContent = text;
    if (tip){ n.setAttribute("data-tip", tip); }
    return n;
  }
  document.getElementById("behind").textContent = C.behindLabel;
  set("nav-crm", C.crm.button).addEventListener("click", function(){ CRMVIEW.open(); });
  set("nav-work", C.work.button).addEventListener("click", function(){ WORKVIEW.open(); });
  set("nav-tour", C.tour).addEventListener("click", function(){ TOUR.start(); });
  /* The page's centre sits in the gap between the two back-end buttons, not in the middle of label and buttons. */
  var mid = document.getElementById("mid"), crm = document.getElementById("nav-crm");
  function centre(){
    var gap = parseFloat(getComputedStyle(mid).columnGap) || 8;
    mid.style.transform = "translateX(-" + (crm.offsetWidth + gap / 2) + "px)";
  }
  centre(); window.addEventListener("load", centre); window.addEventListener("resize", centre);
  if (document.fonts) document.fonts.ready.then(centre);

  set("nav-build", C.build).addEventListener("click", function(){ BUILDPAGE.open(); });
})();
