/* Prototype 3D Tea Time mug, dibuat dengan three.js */
(function () {
  "use strict";
  var T = THREE;
  var stage = document.getElementById("stage");

  /* ---------- Parameter dari gambar teknik (mm) ---------- */
  var P = {
    H: 85,            // tinggi badan + kaki
    footH: 20,        // tinggi kaki
    wall: 4,          // tebal dinding
    floorY: 14,       // dasar bagian dalam
    lidD: 105, lidT: 5,
    sheet: 3, holeD: 3, pitch: 5,
    handleOuterH: 68, handleInnerH: 38, handleW: 15, handleReach: 42
  };

  /* ---------- Palet varian ---------- */
  var PRESETS = [
    { name: "Charcoal & Olive",       body: "#303234", accent: "#44603f", lidTop: "#303234", lidEdge: "#44603f" },
    { name: "Warm Ivory & Forest",    body: "#e8e0cf", accent: "#3a5a3e", lidTop: "#3a5a3e", lidEdge: "#e8e0cf" },
    { name: "Forest Green & Ivory",   body: "#4b6650", accent: "#e8e0cf", lidTop: "#e8e0cf", lidEdge: "#e8e0cf" },
    { name: "Dusty Rose & Charcoal",  body: "#c4888a", accent: "#2e3032", lidTop: "#c4888a", lidEdge: "#2e3032" }
  ];
  var INTERIOR = "#f1ead9", RUBBER = "#17181a";

  /* ---------- Renderer, scene, kamera ---------- */
  var renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.localClippingEnabled = false;
  renderer.outputEncoding = T.sRGBEncoding;
  stage.appendChild(renderer.domElement);

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(30, 1, 5, 3000);
  var controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(8, 44, 0);
  controls.minDistance = 80;
  controls.maxDistance = 700;

  scene.add(new T.HemisphereLight(0xfff6e8, 0x8a8478, 0.85));
  var key = new T.DirectionalLight(0xffffff, 0.95);
  key.position.set(120, 220, 160);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  var sc = key.shadow.camera; sc.left = -120; sc.right = 120; sc.top = 120; sc.bottom = -120; sc.near = 50; sc.far = 600;
  key.shadow.bias = -0.0004;
  scene.add(key);
  var fill = new T.DirectionalLight(0xdfe8ff, 0.35);
  fill.position.set(-160, 80, -60);
  scene.add(fill);
  var under = new T.DirectionalLight(0xffffff, 0.25);
  under.position.set(0, -200, 40);
  scene.add(under);

  var ground = new T.Mesh(new T.PlaneGeometry(600, 600), new T.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------- Tekstur bintik keramik matte ---------- */
  function speckle() {
    var c = document.createElement("canvas"); c.width = c.height = 128;
    var g = c.getContext("2d"), d = g.createImageData(128, 128);
    for (var i = 0; i < d.data.length; i += 4) {
      var v = 128 + (Math.random() - 0.5) * 120;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(8, 4);
    return t;
  }
  var grain = speckle();

  function ceramic(hex) {
    return new T.MeshStandardMaterial({ color: hex, roughness: 0.72, metalness: 0, bumpMap: grain, bumpScale: 0.35, side: T.DoubleSide });
  }
  var mBody = ceramic("#000"), mAccent = ceramic("#000"), mInner = ceramic(INTERIOR),
      mLidTop = ceramic("#000"), mLidEdge = ceramic("#000");
  var mRubber = new T.MeshStandardMaterial({ color: RUBBER, roughness: 0.96, metalness: 0, side: T.DoubleSide });
  var mLiquid = new T.MeshStandardMaterial({ color: "#b8812f", roughness: 0.15, transparent: true, opacity: 0.88, side: T.DoubleSide });
  var mLeaf = new T.MeshStandardMaterial({ color: "#3f4a22", roughness: 0.9 });

  /* ---------- Profil badan (r, y) ---------- */
  var ctrl = [[36.8,3.5],[39.4,5],[40,8],[38.2,13],[35.8,18.5],[35.4,20.5],[37.5,25],[43,36],[47.6,50],[49.8,64],[49.7,76],[48.4,83]];
  var outer = new T.SplineCurve(ctrl.map(function (p) { return new T.Vector2(p[0], p[1]); })).getPoints(200);
  function rOut(y) {
    for (var i = 1; i < outer.length; i++) {
      if (outer[i].y >= y) {
        var a = outer[i - 1], b = outer[i], t = (y - a.y) / ((b.y - a.y) || 1);
        return a.x + (b.x - a.x) * t;
      }
    }
    return outer[outer.length - 1].x;
  }
  function rIn(y) { return rOut(y) - P.wall; }

  var root = new T.Group();
  scene.add(root);
  function add(geo, mat, parent, shadow) {
    var m = new T.Mesh(geo, mat);
    m.castShadow = shadow !== false; m.receiveShadow = true;
    (parent || root).add(m);
    return m;
  }

  /* Kaki keramik (y 3.5 sampai 20) */
  var footPts = outer.filter(function (p) { return p.y <= P.footH; });
  add(new T.LatheGeometry(footPts, 96), mAccent);
  /* Badan atas + bibir */
  var bodyPts = outer.filter(function (p) { return p.y >= P.footH; });
  var rimC = new T.Vector2((rOut(83) + rIn(83)) / 2, 83), rimR = P.wall / 2;
  for (var a = 0; a <= 12; a++) {
    var th = (a / 12) * Math.PI;
    bodyPts.push(new T.Vector2(rimC.x + Math.cos(th) * rimR, rimC.y + Math.sin(th) * rimR));
  }
  add(new T.LatheGeometry(bodyPts, 96), mBody);
  /* Bagian dalam glasir krem */
  var inPts = [];
  for (var y = 83; y >= P.floorY; y -= 1.5) inPts.push(new T.Vector2(rIn(y), y));
  var rf = rIn(P.floorY);
  for (var k = 1; k <= 8; k++) inPts.push(new T.Vector2(rf * (1 - k / 8), P.floorY - 0.0));
  add(new T.LatheGeometry(inPts, 96), mInner, root, false);

  /* ---------- Karet anti slip di alas ---------- */
  var rp = [new T.Vector2(0, 0.8)];
  for (var r = 6; r < 33; r += 3) {
    rp.push(new T.Vector2(r, 0.8), new T.Vector2(r + 0.7, 0), new T.Vector2(r + 2.1, 0), new T.Vector2(r + 2.8, 0.8));
  }
  rp.push(new T.Vector2(34.5, 0), new T.Vector2(37, 0.15), new T.Vector2(38.6, 1.1), new T.Vector2(39, 2.2),
          new T.Vector2(38.4, 3.2), new T.Vector2(37.2, 3.7), new T.Vector2(0, 3.7));
  add(new T.LatheGeometry(rp, 96), mRubber);

  /* ---------- Gagang ergonomis: sandaran jempol, alur jari, penyangga jari bawah ---------- */
  var HS = [ // x, y, tebal sisi dalam, tebal sisi luar, setengah lebar (mm)
    [rOut(70) - 2.5, 70.0, 7.0, 7.0, 11.5],   // pangkal atas melebar agar kuat
    [57.0, 71.4, 6.3, 7.0, 11.0],
    [66.0, 71.2, 5.8, 7.4, 10.5],             // sandaran jempol: pipih dan lebar
    [74.0, 68.5, 5.5, 6.2, 9.0],
    [80.5, 59.0, 5.2, 5.8, 8.2],
    [81.8, 46.5, 5.0, 5.6, 8.0],              // punggung gagang: 2 alur jari
    [78.5, 34.0, 5.0, 5.6, 8.2],
    [69.0, 24.0, 5.4, 6.0, 9.2],              // penyangga jari manis / kelingking
    [55.0, 19.5, 5.8, 6.3, 10.0],
    [rOut(18) - 2.5, 18.5, 6.5, 6.8, 11.5]    // pangkal bawah melebar
  ];
  var hCurve = new T.CatmullRomCurve3(HS.map(function (r) { return new T.Vector3(r[0], r[1], 0); }), false, "centripetal");
  function hpar(t, k) {
    var p = t * (HS.length - 1), i = Math.min(HS.length - 2, Math.floor(p)), f = p - i;
    f = f * f * (3 - 2 * f);
    return HS[i][k] + (HS[i + 1][k] - HS[i][k]) * f;
  }
  function hsec(t) {                                            // penampang di posisi t
    var hi = hpar(t, 2), ho = hpar(t, 3), hw = hpar(t, 4);
    var s = (t - 4 / 9) / (2 / 9);
    if (s > 0 && s < 1) hi -= 1.0 * (0.5 - 0.5 * Math.cos(4 * Math.PI * s));   // dua alur jari di sisi dalam
    return [hi, ho, hw];
  }
  var HN = 240, HM = 36, hv = [], hix = [];
  for (var hi = 0; hi <= HN; hi++) {
    var ht = hi / HN, hc = hCurve.getPoint(ht), htg = hCurve.getTangent(ht), hs = hsec(ht);
    var hnx = -htg.y, hny = htg.x;                              // normal bidang: sisi luar lengkung
    for (var hj = 0; hj < HM; hj++) {
      var hph = hj / HM * Math.PI * 2, hcs = Math.cos(hph), hsn = Math.sin(hph);
      var hn = Math.sign(hcs) * Math.pow(Math.abs(hcs), 0.77) * (hcs >= 0 ? hs[1] : hs[0]);
      var hz = Math.sign(hsn) * Math.pow(Math.abs(hsn), 0.77) * hs[2];   // oval agak pipih
      hv.push(hc.x + hnx * hn, hc.y + hny * hn, hz);
    }
  }
  for (var gi = 0; gi < HN; gi++) {
    for (var gj = 0; gj < HM; gj++) {
      var ga = gi * HM + gj, gb = gi * HM + (gj + 1) % HM, gc = (gi + 1) * HM + gj, gd = (gi + 1) * HM + (gj + 1) % HM;
      hix.push(ga, gc, gb, gb, gc, gd);
    }
  }
  var hGeo = new T.BufferGeometry();
  hGeo.setAttribute("position", new T.Float32BufferAttribute(hv, 3));
  hGeo.setIndex(hix); hGeo.computeVertexNormals();
  add(hGeo, mAccent);
  [0, HN].forEach(function (ri) {                               // tutup ujung di dalam dinding
    var cv = [], cx = [], cc = hCurve.getPoint(ri / HN);
    cv.push(cc.x, cc.y, 0);
    for (var m = 0; m < HM; m++) { var o = ri * HM * 3 + m * 3; cv.push(hv[o], hv[o + 1], hv[o + 2]); cx.push(0, 1 + m, 1 + (m + 1) % HM); }
    var cg = new T.BufferGeometry();
    cg.setAttribute("position", new T.Float32BufferAttribute(cv, 3)); cg.setIndex(cx); cg.computeVertexNormals();
    add(cg, mAccent);
  });

  /* ---------- Sekat infuser berlubang (tebal 3, lubang Ø3) ---------- */
  var topY = 82.5, botY = P.floorY - 0.5;
  var sh = new T.Shape();
  sh.moveTo(-rIn(botY) + 0.3, botY);
  sh.lineTo(rIn(botY) - 0.3, botY);
  for (var yy = botY; yy <= topY; yy += 2) sh.lineTo(rIn(yy) - 0.3, yy);
  for (var yy2 = topY; yy2 >= botY; yy2 -= 2) sh.lineTo(-rIn(yy2) + 0.3, yy2);
  for (var hy = 22; hy <= 78; hy += P.pitch) {
    for (var hz = -45; hz <= 45; hz += P.pitch) {
      if (Math.abs(hz) < 8 || Math.abs(hz) > rIn(hy) - 8) continue;
      var h = new T.Path();
      h.absarc(hz, hy, P.holeD / 2, 0, Math.PI * 2, true);
      sh.holes.push(h);
    }
  }
  var sheetGeo = new T.ExtrudeGeometry(sh, { depth: P.sheet, bevelEnabled: false, curveSegments: 10 });
  sheetGeo.translate(0, 0, -P.sheet / 2);
  var sheet = add(sheetGeo, mInner);
  sheet.rotation.y = Math.PI / 2;

  /* ---------- Isi teh (cairan + daun) ---------- */
  var tea = new T.Group(); root.add(tea);
  var liquid = new T.Mesh(new T.CircleGeometry(rIn(60) - 0.2, 64), mLiquid);
  liquid.rotation.x = -Math.PI / 2; liquid.position.y = 60; tea.add(liquid);
  var leafGeo = new T.SphereGeometry(1, 8, 6);
  var leaves = new T.InstancedMesh(leafGeo, mLeaf, 160);
  var dummy = new T.Object3D();
  for (var i = 0; i < 160; i++) {
    var ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 27;
    var px = -4 - Math.abs(Math.cos(ang)) * rr * 0.95 - 1, pz = Math.sin(ang) * rr * 0.95;
    dummy.position.set(px, P.floorY + 1 + Math.random() * 7 * (1 - rr / 34), pz);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    var s = 2.4 + Math.random() * 3;
    dummy.scale.set(s, 0.55, s * 0.32);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  leaves.castShadow = false;
  tea.add(leaves);

  /* ---------- Tutup: lubang sip + lubang udara, gasket silikon, bibir karet ---------- */
  var lid = new T.Group(); root.add(lid);
  var lr = P.lidD / 2 - 0.5, L0 = P.H + 0.45, SX = 37, VX = -20;   // L0: alas tutup di atas karet bibir; SX: ujung dalam celah sip (di tepi, sisi gagang); VX: lubang udara
  var SW = 4.8, SB = 5.6, TIP = lr + 2.6;                          // setengah lebar celah, radius ujung bulat, ujung bibir
  function addVent(s) { var v = new T.Path(); v.absarc(VX, 0, 1.3, 0, Math.PI * 2, true); s.holes.push(v); }
  function outline(s, r, b) {                                      // tepi lingkaran + bibir membulat di mulut sip
    var ex = r * Math.cos(b), ey = r * Math.sin(b);
    s.moveTo(ex, ey); s.absarc(0, 0, r, b, Math.PI * 2 - b, false);
    return [ex, ey];
  }
  function baseShape(r, spout) {                                   // lapis bawah: UTUH di mulut sip, hanya berlubang bulat
    var s = new T.Shape();
    if (spout) {
      var e = outline(s, r, 0.22);
      s.quadraticCurveTo(r + 0.4, -8.5, TIP, -5);
      s.quadraticCurveTo(TIP + 1.4, 0, TIP, 5);
      s.quadraticCurveTo(r + 0.4, 8.5, e[0], e[1]);
    } else s.absarc(0, 0, r, 0, Math.PI * 2, false);
    var h = new T.Path(); h.absarc(SX, 0, SB, 0, Math.PI * 2, true); s.holes.push(h);
    addVent(s); return s;
  }
  function topShape() {                                            // lapis atas: celah terbuka sampai tepi
    var s = new T.Shape(), ja = Math.asin(SW / SB), e = outline(s, lr, 0.22);
    s.quadraticCurveTo(lr + 0.4, -8.5, TIP, -6.2);
    s.quadraticCurveTo(TIP + 1, -SW, TIP - 1.2, -SW);
    s.lineTo(SX + SB * Math.cos(ja), -SW);
    s.absarc(SX, 0, SB, -ja, ja, true);
    s.lineTo(TIP - 1.2, SW);
    s.quadraticCurveTo(TIP + 1, SW, TIP, 6.2);
    s.quadraticCurveTo(lr + 0.4, 8.5, e[0], e[1]);
    addVent(s); return s;
  }
  function rimShape() {                                            // bibir tutup yang menonjol, putus di celah
    var s = new T.Shape(), ri = lr - 5, o = 0.22, i = Math.asin((SW + 0.6) / ri), e = outline(s, lr - 0.4, o);
    s.quadraticCurveTo(lr, -8.3, TIP - 0.6, -6.6);
    s.quadraticCurveTo(TIP, -SW - 0.6, TIP - 1.8, -SW - 0.6);
    s.lineTo(ri * Math.cos(i), -SW - 0.6);
    s.absarc(0, 0, ri, Math.PI * 2 - i, i, true);
    s.lineTo(TIP - 1.8, SW + 0.6);
    s.quadraticCurveTo(TIP, SW + 0.6, TIP - 0.6, 6.6);
    s.quadraticCurveTo(lr, 8.3, e[0], e[1]);
    return s;
  }
  function slab(shape, depth, bevel, y, mat) {
    var m = add(new T.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel * 0.4, bevelSegments: 6, curveSegments: 96 }), mat, lid);
    m.rotation.x = -Math.PI / 2; m.position.y = y;
  }
  slab(baseShape(lr, true), 0.6, 0.4, L0, mLidEdge);               // lapis bawah
  slab(topShape(), 1.0, 0.5, L0 + 1.5, [mLidTop, mLidEdge]);       // lapis atas
  slab(rimShape(), 0.4, 0.9, L0 + 3.4, mLidTop);                   // bibir atas membulat
  var pr = rIn(83) - 0.6;
  var plug = add(new T.ExtrudeGeometry(baseShape(pr, false), { depth: 2.5, bevelEnabled: false, curveSegments: 96 }), mLidEdge, lid);
  plug.rotation.x = -Math.PI / 2; plug.position.y = L0 - 2.45;       // sumbat dalam berlubang
  var cp = [], cr = rimR + 0.45;                                     // karet silikon membungkus bibir mug
  for (var u = 0; u <= 16; u++) { var w = u / 16 * Math.PI; cp.push(new T.Vector2(rimC.x + Math.cos(w) * cr, rimC.y + Math.sin(w) * cr)); }
  for (var u2 = 16; u2 >= 0; u2--) { var w2 = u2 / 16 * Math.PI; cp.push(new T.Vector2(rimC.x + Math.cos(w2) * (rimR + 0.03), rimC.y + Math.sin(w2) * (rimR + 0.03))); }
  add(new T.LatheGeometry(cp, 96), mRubber, lid);
  var skirt = add(new T.TorusGeometry(pr + 0.1, 0.8, 10, 96), mRubber, lid);   // gasket dalam
  skirt.rotation.x = Math.PI / 2; skirt.position.y = L0 - 1.2;
  var vent = add(new T.TorusGeometry(2.0, 0.7, 8, 32), mRubber, lid);  // cincin karet lubang udara
  vent.rotation.x = Math.PI / 2; vent.position.set(VX, L0 + 3.0, 0);
  lid.rotation.y = -Math.PI / 3;                                   // sip 60° dari gagang: nyaman untuk tangan kanan

  /* ---------- Warna ---------- */
  function setPreset(i) {
    window.dispatchEvent(new CustomEvent("preset", { detail: i }));
    var p = PRESETS[i];
    mBody.color.set(p.body); mAccent.color.set(p.accent);
    mLidTop.color.set(p.lidTop); mLidEdge.color.set(p.lidEdge);
    Array.prototype.forEach.call(document.querySelectorAll(".sw"), function (b, j) { b.setAttribute("aria-pressed", String(i === j)); });
  }
  var sw = document.getElementById("swatches");
  PRESETS.forEach(function (p, i) {
    var b = document.createElement("button");
    b.className = "sw"; b.type = "button";
    b.innerHTML = '<span class="chips"><i style="background:' + p.body + '"></i><i style="background:' + p.accent + '"></i></span><span class="t">' + p.name + "</span>";
    b.addEventListener("click", function () { setPreset(i); });
    sw.appendChild(b);
  });
  setPreset(0);
  window.setMugPreset = setPreset;

  /* ---------- Kamera: tampak standar ---------- */
  var ortho = false, FRAME_H = 150, tween = null;
  var DIRS = {
    iso:    new T.Vector3(0.75, 0.55, 0.95),
    front:  new T.Vector3(0, 0, 1),
    side:   new T.Vector3(1, 0, 0),
    top:    new T.Vector3(0, 1, 0.0001),
    bottom: new T.Vector3(0, -1, 0.0001)
  };
  function distFor() { return FRAME_H / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2))); }
  function goView(name) {
    var tgt = (name === "top" || name === "bottom") ? new T.Vector3(8, 44, 0) : new T.Vector3(8, 44, 0);
    var from = camera.position.clone(), fromT = controls.target.clone();
    var to = tgt.clone().add(DIRS[name].clone().normalize().multiplyScalar(distFor()));
    tween = { t0: performance.now(), dur: 650, from: from, to: to, fromT: fromT, toT: tgt };
    Array.prototype.forEach.call(document.querySelectorAll("#views button"), function (b) { b.classList.toggle("on", b.dataset.v === name); });
  }
  document.getElementById("views").addEventListener("click", function (e) {
    if (e.target.dataset && e.target.dataset.v) goView(e.target.dataset.v);
  });

  /* ---------- Tombol tampilan ---------- */
  function toggle(id, fn) {
    var b = document.getElementById(id);
    b.addEventListener("click", function () {
      var on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on)); fn(on);
    });
  }
  var lidTarget = 0;
  toggle("tLid", function (on) { lidTarget = on ? 42 : 0; });
  toggle("tTea", function (on) { tea.visible = on; });
  var clip = new T.Plane(new T.Vector3(0, 0, -1), 0);
  toggle("tCut", function (on) { renderer.localClippingEnabled = true; renderer.clippingPlanes = on ? [clip] : []; });
  toggle("tSpin", function (on) { controls.autoRotate = on; controls.autoRotateSpeed = 2.2; });
  tea.visible = true;

  /* ---------- Ukuran & loop ---------- */
 
var cameraReady = false;

function resize() {
  var w = stage.clientWidth;
  var h = stage.clientHeight;

  if (w <= 0 || h <= 0) return;

  renderer.setSize(w, h, false);
  camera.aspect = w / h;

  FRAME_H = Math.max(
    150,
    150 / Math.min(1, camera.aspect * 0.95)
  );

  camera.updateProjectionMatrix();

  if (!cameraReady) {
    camera.position.copy(
      controls.target.clone().add(
        DIRS.iso.clone().normalize().multiplyScalar(distFor())
      )
    );

    cameraReady = true;
  }
}

new ResizeObserver(resize).observe(stage);
window.addEventListener("resize", resize);
resize();

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function loop(now) {
    if (tween) {
      var k = reduce ? 1 : Math.min(1, (now - tween.t0) / tween.dur), e = ease(k);
      camera.position.lerpVectors(tween.from, tween.to, e);
      controls.target.lerpVectors(tween.fromT, tween.toT, e);
      if (k >= 1) tween = null;
    }
    lid.position.y += (lidTarget - lid.position.y) * (reduce ? 1 : 0.12);
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
