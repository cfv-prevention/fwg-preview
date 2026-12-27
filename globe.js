/* Femicide Watch Global: the globe on the front page.
   It turns slowly, and the light follows the real position of the sun. */
(function () {
var C=[['al',8,'Albania',20,41.2],['ng',566,'Nigeria',8,9.5],['am',51,'Armenia',44.5,40.5],['ar',32,'Argentina',-64,-34.5],['at',40,'Austria',14.5,47.5],['be',56,'Belgium',4.5,50.5],['by',112,'Belarus',28,53.7],['ca',124,'Canada',-96.5,56],['cd',180,'Congo',24.5,-3.5],['co',170,'Colombia',-74,4.5],['de',276,'Germany',10.5,51.5],['dk',208,'Denmark',10,56],['fi',246,'Finland',26,62],['fr',250,'France',2.5,46.5],['ge',268,'Georgia',43.5,42.2],['hr',191,'Croatia',15.5,45.5],['id',360,'Indonesia',117,-1.5],['ie',372,'Ireland',-8,53],['is',352,'Iceland',-19,65],['jm',388,'Jamaica',-77.5,18.1],['ke',404,'Kenya',38,.5],['lt',440,'Lithuania',24,55.5],['mt',470,'Malta',14.4,35.9],['mx',484,'Mexico',-102.5,24],['no',578,'Norway',9,61.5],['np',524,'Nepal',84,28.5],['pk',586,'Pakistan',69.5,30],['pl',616,'Poland',19.5,52],['pt',620,'Portugal',-8,39.5],['ro',642,'Romania',25,46],['rs',688,'Serbia',21,44],['rw',646,'Rwanda',29.9,-2],['se',752,'Sweden',18,63],['tz',834,'Tanzania',35,-6.5],['tr',792,'Turkey',35,39],['us',840,'United States',-98,39.5],['za',710,'South Africa',25,-29],['cy',196,'Cyprus',33.2,35],['lv',428,'Latvia',25,57],['nl',528,'Netherlands',5.5,52.2],['es',724,'Spain',-3.7,40.2],['gb',826,'United Kingdom',-1.8,53],['gl',304,'Greenland',-42,71],['fo',234,'Faroe Islands',-6.9,62],['ec',218,'Ecuador',-78.4,-1.4]].map(([k,id,n,x,y])=>({k,id,n,x,y}));
var INFO={ng:['Partner','DOHS Cares Foundation counts femicides in Nigeria and has said yes to links and to sharing its data on the map (23 December 2026).'],dk:['Secretariat','Database with cases back to 2000. More than 400 killings of women registered, and 65% were committed by a partner or ex-partner.'],fi:['Active project','A femicide watch set up with Women\u2019s Line.'],lt:['Active project','A femicide watch set up with Women\u2019s Information Center. Part of comparative research on killings of women outside heterosexual relationships.'],is:['Active project','Contribution to an Icelandic report on femicide.'],tr:['Active project','Co-founder of the network: We Will Stop Femicide Platform. Pupils in Denmark and Turkey learned about femicide through interviews with bereaved families.'],mx:['Active project','Documentary on femicide from Denmark to Mexico, made with activists in Mexico.'],gl:['Partner','Part of the Femicide Watch Analysis 2024, the first to include Greenland.'],fo:['Partner','Part of the network. No data on the map yet.'],no:['Active project','Part of comparative research with Denmark and Lithuania on killings of women outside heterosexual relationships.']};

function sunPos(d) {
  var n = d || new Date(), u = n.getUTCHours() + n.getUTCMinutes() / 60,
      doy = Math.floor((n - Date.UTC(n.getUTCFullYear(), 0, 0)) / 864e5);
  return [-15 * (u - 12), 23.44 * Math.sin(2 * Math.PI * (doy - 81) / 365)];
}
var feats = null, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function load() { return feats ? Promise.resolve(feats) : fetch('world.json').then(function (r) { return r.json(); }).then(function (w) { feats = topojson.feature(w, w.objects.countries).features; return feats; }); }

function mount(box) {
  if (box._globe) return; box._globe = true;
  var size = box.clientWidth || 590, dpr = Math.min(2, window.devicePixelRatio || 1);
  var cv = document.createElement('canvas'); cv.width = size * dpr; cv.height = size * dpr;
  cv.style.width = size + 'px'; cv.style.height = size + 'px'; cv.style.cursor = 'grab'; cv.style.touchAction = 'none';
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', 'Globe showing the countries in the Femicide Watch Global network. It turns slowly, and the lit side shows where it is day right now.');
  box.appendChild(cv);
  var tip = document.createElement('div');
  tip.style.cssText = 'position:absolute;pointer-events:none;background:#FFFFFF;color:#00556B;font:700 15px Lora,"Times New Roman",serif;padding:6px 10px;border-radius:8px;box-shadow:0 2px 8px rgba(0,85,107,.25);display:none;white-space:nowrap';
  box.appendChild(tip);
  var g = cv.getContext('2d'); g.scale(dpr, dpr);
  var sun = sunPos(), rot = [-sun[0] + 25, -18], drag = null, hover = null, last = 0;
  var byId = {}; C.forEach(function (c) { byId[c.id] = c; });
  var proj = d3.geoOrthographic().fitExtent([[6, 6], [size - 6, size - 6]], { type: 'Sphere' });
  var path = d3.geoPath(proj, g), R = proj.scale(), cx = size / 2, cy = size / 2;
  function fill(c) { if (!c) return '#72A1AE'; if (c.k === 'dk') return '#FFFFFF'; var i = INFO[c.k]; return i && i[0] === 'Active project' ? '#FF8B65' : '#FFBBA4'; }
  function draw() {
    proj.rotate(rot);
    g.clearRect(0, 0, size, size);
    var centre = [-rot[0], -rot[1]], sunVis = d3.geoDistance(sun, centre) < Math.PI / 2, sp = proj(sun);
    // soft halo on the side of the sun
    var hx = cx, hy = cy;
    if (sp) { var dx = sp[0] - cx, dy = sp[1] - cy, l = Math.hypot(dx, dy) || 1, k = sunVis ? 1 : 1.04; hx = cx + dx / l * Math.min(l, R) * k; hy = cy + dy / l * Math.min(l, R) * k; }
    var halo = g.createRadialGradient(hx, hy, R * 0.2, hx, hy, R * 1.25);
    halo.addColorStop(0, 'rgba(213,227,231,.55)'); halo.addColorStop(1, 'rgba(213,227,231,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.fill();
    g.beginPath(); path({ type: 'Sphere' }); g.fillStyle = '#397B8D'; g.fill();
    g.beginPath(); path(d3.geoGraticule10()); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .7; g.stroke();
    feats.forEach(function (f) {
      var c = byId[+f.id]; g.beginPath(); path(f); g.fillStyle = fill(c); g.fill();
      g.strokeStyle = '#00556B'; g.lineWidth = .6; g.stroke();
      if (hover && hover === f) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.2; g.stroke(); }
    });
    // night side
    var anti = [sun[0] + 180, -sun[1]];
    g.beginPath(); path(d3.geoCircle().center(anti).radius(97)()); g.fillStyle = 'rgba(0,85,107,.22)'; g.fill();
    g.beginPath(); path(d3.geoCircle().center(anti).radius(90)()); g.fillStyle = 'rgba(0,85,107,.38)'; g.fill();
    // daylight
    if (sunVis && sp) {
      var dl = g.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], R * .95);
      dl.addColorStop(0, 'rgba(255,255,255,.34)'); dl.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.beginPath(); path({ type: 'Sphere' }); g.clip(); g.fillStyle = dl; g.fillRect(0, 0, size, size); g.restore();
    }
    // pins
    C.forEach(function (c) {
      if (d3.geoDistance([c.x, c.y], centre) > 1.5) return;
      var p = proj([c.x, c.y]); g.beginPath(); g.arc(p[0], p[1], c.k === 'dk' ? 5 : 3.5, 0, 7);
      g.fillStyle = c.k === 'dk' ? '#FFFFFF' : '#00556B'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#FFFFFF'; g.stroke();
    });
    g.beginPath(); path({ type: 'Sphere' }); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke();
  }
  function tick(t) {
    if (!drag && !still) rot[0] += 0.06;
    if (t - last > 60000) { sun = sunPos(); last = t; }
    draw(); requestAnimationFrame(tick);
  }
  function at(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener('pointerdown', function (e) { drag = { p: at(e), r: rot.slice() }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', function (e) {
    var p = at(e);
    if (drag) { rot = [drag.r[0] + (p[0] - drag.p[0]) * .3, Math.max(-60, Math.min(60, drag.r[1] - (p[1] - drag.p[1]) * .3))]; tip.style.display = 'none'; return; }
    var ll = proj.invert(p), f = null;
    if (ll && d3.geoDistance(ll, [-rot[0], -rot[1]]) < Math.PI / 2) f = feats.find(function (x) { return byId[+x.id] && d3.geoContains(x, ll); });
    hover = f || null;
    if (f) { var c = byId[+f.id], i = INFO[c.k]; tip.textContent = c.n + (i ? ' \u00b7 ' + i[0] : ''); tip.style.display = 'block'; tip.style.left = (p[0] + 14) + 'px'; tip.style.top = (p[1] - 10) + 'px'; }
    else tip.style.display = 'none';
  });
  cv.addEventListener('pointerup', function () { drag = null; cv.style.cursor = 'grab'; });
  cv.addEventListener('pointerleave', function () { hover = null; tip.style.display = 'none'; });
  requestAnimationFrame(tick);
}
window.FWGlobe = function (root) {
  var box = (root || document).querySelector('#globe-box'); if (!box) return;
  load().then(function () { mount(box); });
};
})();
