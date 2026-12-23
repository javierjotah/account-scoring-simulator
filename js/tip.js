/* THE "?" CARD for anything marked data-tip: the Comp Plan's head() over note(), shown through hovcard.js, so it
   opens, places and closes exactly as the Comp Plan's cards do. data-tip-title gives the title, data-tip the text.
   The top-bar buttons carry none: they only turn blue, as on the Comp Plan. */
HC.provide(function(el){
  var t = el.getAttribute("data-tip"); if (!t) return null;
  var h = el.getAttribute("data-tip-title");
  return (h ? HC.head(h) : "") + HC.note(t);
});
