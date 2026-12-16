/*
 * IT-Portal GOA – Screenshots randlos mit Fokus anzeigen.
 *
 * <img data-focus="x y b h" …> innerhalb eines positionierten Rahmens: Das Bild wird so
 * skaliert, dass der Fokusbereich (Pixel im Bild) möglichst groß und ganz sichtbar ist –
 * mindestens aber so groß, dass der Rahmen vollständig gefüllt ist. Der Fokus steht
 * mittig, ohne dass ein Bildrand ins Sichtfeld rutscht.
 * Ohne JavaScript greift object-fit: cover aus der CSS.
 */
(function () {
  var bilder = Array.prototype.slice.call(document.querySelectorAll("img[data-focus]"));
  if (!bilder.length) return;

  function setze(img) {
    var rahmen = img.parentElement;
    var W = rahmen.clientWidth, H = rahmen.clientHeight;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    if (!W || !H || !iw || !ih) return;
    var f = img.getAttribute("data-focus").split(/\s+/).map(Number);
    var fx = f[0], fy = f[1], fw = f[2], fh = f[3];

    var s = Math.min(W / fw, H / fh);          // Fokus passt hinein
    s = Math.max(s, W / iw, H / ih);           // Rahmen bleibt gefüllt
    var bw = iw * s, bh = ih * s;
    var x = W / 2 - (fx + fw / 2) * s;
    var y = H / 2 - (fy + fh / 2) * s;
    x = Math.min(0, Math.max(W - bw, x));
    y = Math.min(0, Math.max(H - bh, y));

    img.style.objectFit = "fill";
    img.style.width = bw + "px";
    img.style.height = bh + "px";
    img.style.left = x + "px";
    img.style.top = y + "px";
  }

  function alle() { bilder.forEach(setze); }

  bilder.forEach(function (img) {
    if (img.complete) setze(img);
    img.addEventListener("load", function () { setze(img); });
  });
  var plan = 0;
  window.addEventListener("resize", function () {
    cancelAnimationFrame(plan);
    plan = requestAnimationFrame(alle);
  });
})();
