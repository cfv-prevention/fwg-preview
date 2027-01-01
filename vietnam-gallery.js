/* Pictures for the Vietnam page, section "Remembering the women".
   To add a picture: put the file in img/ (name it vietnam-...jpg) and add one line below.
   The section shows no pictures until this list has at least one line. */
var VN_PHOTOS = [
  { file: "vietnam-bowl-of-love-visitors.jpg", caption: "Visitors at A Bowl of Love, Vietnamese Women's Museum, Hanoi.", credit: "Nguyen Anh" },
  // { file: "vietnam-bowl-of-love-01.jpg", caption: "A Bowl of Love, Vietnamese Women's Museum, Hanoi", credit: "Vuong Linh" },
];

(function () {
  function fill(box) {
    box.innerHTML = VN_PHOTOS.map(function (p) {
      var alt = (p.caption || 'A Bowl of Love').replace(/"/g, '&quot;');
      return '<figure><img loading="lazy" src="img/' + p.file + '" alt="' + alt + '">'
        + '<figcaption>' + (p.caption || '') + (p.credit ? ' Photo: ' + p.credit + '.' : '') + '</figcaption></figure>';
    }).join('');
  }
  var tries = 0, t = setInterval(function () {
    var box = document.getElementById('vn-gallery');
    if (box) { clearInterval(t); if (VN_PHOTOS.length) fill(box); }
    else if (++tries > 100) clearInterval(t);
  }, 100);
})();
