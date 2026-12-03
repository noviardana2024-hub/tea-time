(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n, d) { return n.toFixed(d).replace(".", ","); };

  /* =====================================================================
     DATA
     ===================================================================== */

  /* Kano: jumlah respons per kategori [A, O, M, I, R, Q] (Tabel 2 dokumen).
     Better, Worse, dan B+|W| dihitung ulang dari data ini. */
  var KANO = [
    { n: "Kenyamanan genggaman", c: [18, 25, 21, 29, 2, 5], d: "Pegangan nyaman dan tidak licin saat memegang dan menikmati teh sehari-hari." },
    { n: "Aksesibilitas bagi keterbatasan motorik", c: [17, 32, 15, 31, 2, 3], d: "Mug mudah dipegang dan digunakan tanpa tenaga genggam berlebihan atau gerakan tangan rumit." },
    { n: "Tampilan menarik", c: [25, 17, 7, 48, 1, 2], d: "Bentuk modern dan hasil akhir permukaan yang menarik secara visual." },
    { n: "Mudah dibersihkan", c: [17, 39, 19, 19, 0, 6], d: "Badan mug dan infuser mudah dijangkau sehingga sisa teh mudah dibersihkan." },
    { n: "Minim risiko tumpah", c: [21, 33, 14, 27, 0, 5], d: "Bentuk mug membantu mengendalikan cairan saat diangkat, dipindahkan, dan diminum." },
    { n: "Stabil saat diletakkan", c: [20, 33, 19, 25, 0, 3], d: "Bagian dasar menopang mug dengan baik pada permukaan meja." },
    { n: "Pilihan warna", c: [25, 14, 2, 55, 1, 3], d: "Tersedia variasi warna sesuai preferensi pengguna." },
    { n: "Keramik food grade, aman microwave", c: [32, 27, 8, 27, 3, 3], d: "Material aman untuk kontak dengan minuman dan sesuai untuk penggunaan microwave." },
    { n: "Lapisan antislip di dasar", c: [34, 16, 11, 36, 0, 3], d: "Lapisan pada dasar meningkatkan gesekan sehingga mug tidak mudah bergeser." },
    { n: "Dimensi produk", c: [19, 23, 8, 46, 0, 3], d: "Ukuran, kapasitas, dan berat kosong sesuai untuk menyeduh dan menikmati teh." },
    { n: "Sekat infuser built-in", c: [23, 17, 5, 53, 1, 1], d: "Penyaring teh terintegrasi sehingga tidak diperlukan alat penyaring terpisah." }
  ];
  var CATS = ["A", "O", "M", "I", "R", "Q"];
  var CATNAME = { A: "Attractive", O: "One-dimensional", M: "Must-be", I: "Indifferent", R: "Reverse", Q: "Questionable" };
  KANO.forEach(function (k) {
    var a = k.c[0], o = k.c[1], m = k.c[2], i = k.c[3], t = a + o + m + i;
    k.total = k.c.reduce(function (s, v) { return s + v; }, 0);
    k.cat = CATS[k.c.indexOf(Math.max.apply(null, k.c))];
    k.better = (a + o) / t; k.worse = (o + m) / t; k.p = k.better + k.worse;
  });
  var ranked = KANO.slice().sort(function (x, y) { return y.p - x.p; });
  KANO.forEach(function (k) { k.rank = ranked.indexOf(k) + 1; });
  var meanB = KANO.reduce(function (s, k) { return s + k.better; }, 0) / KANO.length;
  var meanW = KANO.reduce(function (s, k) { return s + k.worse; }, 0) / KANO.length;
  KANO.forEach(function (k) {
    k.quad = k.better >= meanB ? (k.worse >= meanW ? "O" : "A") : (k.worse >= meanW ? "M" : "I");
  });

  var HOQ = [
    ["H12", "Diameter bukaan mug", 14.3, 3.16, "mm", "Lebih besar, dengan batas desain", "Bukaan yang lebih lebar memudahkan akses untuk menuang dan membersihkan bagian dalam mug, dengan tetap mempertimbangkan kapasitas dan fungsi infuser."],
    ["H13", "Luas lubang saringan infuser", 10.4, 2.31, "mm²", "Dioptimalkan sesuai fungsi penyaringan", "Memengaruhi aliran air dan kemampuan menahan partikel teh; ukurannya perlu disesuaikan dengan jenis teh."],
    ["H7", "Koefisien gesek alas", 9.2, 2.05, "-", "Lebih besar", "Koefisien gesek yang lebih tinggi mengurangi kemungkinan mug bergeser di atas meja."],
    ["H1", "Diameter pegangan", 9.2, 2.04, "mm", "Disesuaikan dengan antropometri tangan", "Ukuran yang sesuai dengan dimensi tangan membantu mug digenggam dengan nyaman."],
    ["H9", "Kesesuaian material dengan standar kontak pangan", 9.0, 2.01, "status uji", "Memenuhi standar", "Material yang bersentuhan dengan minuman perlu memenuhi persyaratan keamanan kontak pangan."],
    ["H6", "Diameter alas mug", 8.8, 1.95, "mm", "Dioptimalkan untuk stabilitas", "Alas yang lebih lebar dapat meningkatkan stabilitas, tetapi perlu disesuaikan dengan dimensi produk."],
    ["H5", "Laju kebocoran", 7.7, 1.71, "mL/menit", "Lebih kecil (menuju nol)", "Menunjukkan kemampuan tutup dan sambungan mug mencegah cairan keluar."],
    ["H2", "Gaya untuk menggenggam atau mengoperasikan mug", 7.5, 1.66, "N", "Lebih kecil", "Gaya yang lebih rendah memudahkan penggunaan, khususnya bagi pengguna dengan keterbatasan kekuatan atau kemampuan motorik tangan."],
    ["H4", "Waktu pembersihan", 7.4, 1.65, "detik", "Lebih kecil", "Mengukur kemudahan pembersihan mug dan komponen infuser setelah digunakan."],
    ["H8", "Jumlah pilihan warna", 6.8, 1.50, "varian", "Lebih banyak", "Variasi warna memberi pilihan sesuai preferensi visual, dengan tetap mempertimbangkan biaya produksi dan permintaan pasar."],
    ["H3", "Massa kosong produk", 6.5, 1.45, "g", "Lebih kecil", "Massa yang lebih rendah meringankan beban saat mug diangkat dan dibawa."],
    ["H11", "Perubahan suhu minuman setelah durasi tertentu", 2.3, 0.51, "°C", "Selisih lebih kecil dari target", "Mengevaluasi kemampuan mug mempertahankan suhu minuman. Bobot relatifnya kecil, tetapi bukan berarti karakteristik ini dapat diabaikan."],
    ["H10", "Galat indikator suhu", 0.9, 0.19, "°C", "Lebih kecil", "Menunjukkan kedekatan suhu pada indikator dengan suhu minuman sebenarnya. Bobot relatifnya paling kecil, tetapi bukan berarti tidak diperlukan."]
  ];
  var hoqName = function (code) { return HOQ.filter(function (h) { return h[0] === code; })[0][1]; };

  /* Segmentasi: kebutuhan dan hambatan mengacu pada tabel "Target atau Sasaran" pada dokumen revisi.
     w = indeks atribut KANO terkait, h = kode HOWs, cov = cakupan pada kuesioner */
  var SEG = [
    { g: "Pengguna umum", n: "Mahasiswa",
      need: "Praktis, cepat, mudah dibawa dan dicuci di lingkungan kos atau kampus.",
      bar: "Waktu terbatas sehingga cenderung menghindari alat dengan banyak komponen lepasan yang mudah hilang.",
      w: [3, 9, 10], h: ["H4", "H3"], cov: "ok" },
    { g: "Pengguna umum", n: "Pekerja kantor",
      need: "Dapat digunakan di meja kerja, tidak berisik atau rumit, dan mudah diseduh ulang.",
      bar: "Interupsi kerja dan risiko tumpah di dekat perangkat elektronik.",
      w: [4, 5, 8], h: ["H5", "H6", "H7"], cov: "ok" },
    { g: "Pengguna umum", n: "Peminum teh harian",
      need: "Konsistensi rasa dan kemudahan mengatur lama seduh.",
      bar: "Sulit mengetahui kapan saringan harus diangkat tanpa alat bantu waktu.",
      w: [10], h: ["H13", "H12"], cov: "part",
      note: "Pengaturan lama seduh belum menjadi atribut pada kuesioner. Hanya fungsi infuser yang terwakili." },
    { g: "Pengguna umum", n: "Pengguna produk estetik",
      need: "Desain menarik, personal, dan layak ditampilkan.",
      bar: "Cenderung mengabaikan produk yang tampak generik meskipun fungsional.",
      w: [2, 6], h: ["H8"], cov: "ok" },
    { g: "Kebutuhan khusus (inklusif)", n: "Lansia",
      need: "Pegangan besar dan stabil, tidak perlu tenaga genggam besar, dan langkah penggunaan sederhana.",
      bar: "Kekuatan genggam dan koordinasi halus menurun, serta lebih sensitif terhadap permukaan panas.",
      w: [0, 1, 5], h: ["H1", "H2", "H6"], cov: "ok" },
    { g: "Kebutuhan khusus (inklusif)", n: "Kekuatan genggam terbatas",
      need: "Gaya genggam minimal dan mekanisme tanpa gerakan mencubit atau memutar dengan tenaga besar. Contoh: arthritis dan cedera tangan.",
      bar: "Sulit mengoperasikan mekanisme kecil berpresisi tinggi dan nyeri saat menggenggam pegangan sempit.",
      w: [0, 1], h: ["H1", "H2", "H3"], cov: "ok" },
    { g: "Kebutuhan khusus (inklusif)", n: "Koordinasi atau mobilitas tangan terbatas",
      need: "Produk stabil saat digenggam bergetar dan toleran terhadap gerakan tidak presisi. Contoh: tremor dan pasca stroke.",
      bar: "Risiko tumpah air panas akibat tangan tidak stabil dan sulit menyejajarkan komponen kecil.",
      w: [4, 5, 8], h: ["H5", "H6", "H7"], cov: "ok" },
    { g: "Kebutuhan khusus (inklusif)", n: "Penglihatan terbatas",
      need: "Penanda taktil berupa tekstur atau bentuk berbeda, serta indikator audiovisual berkontras tinggi.",
      bar: "Sulit mengetahui posisi saringan, level air, atau suhu tanpa indikator non visual.",
      w: [], h: ["H10"], cov: "no",
      note: "Belum terwakili pada 11 atribut kuesioner dan perlu ditambahkan pada pengumpulan data berikutnya." }
  ];
  var COV = { ok: ["Terwakili pada atribut Kano", ""], part: ["Terwakili sebagian", "part"], no: ["Belum terwakili", "no"] };

  var FR = function (a, b) { return '<span class="frac"><span>' + a + "</span><span>" + b + "</span></span>"; };
  var STEPS = [
    ["Pengumpulan data", "Kuesioner daring (Google Forms) kepada 100 calon pengguna. Setiap atribut dinilai melalui pertanyaan fungsional (atribut tersedia) dan disfungsional (atribut tidak tersedia)."],
    ["Klasifikasi Kano", "Pasangan jawaban dipetakan pada matriks evaluasi Kano ke dalam enam kategori: Must-be, One-dimensional, Attractive, Indifferent, Reverse, dan Questionable. Kategori akhir setiap atribut ditentukan berdasarkan modus jawaban seluruh responden."],
    ["Koefisien kepuasan", "Nilai Better mengukur potensi kenaikan kepuasan bila atribut dipenuhi, sedangkan Worse mengukur potensi ketidakpuasan bila atribut tidak dipenuhi. Atribut diurutkan menurut P, yaitu selisih absolut keduanya.",
      "<div>Better = " + FR("A + O", "A + O + M + I") + "</div><div>Worse = &minus;" + FR("O + M", "A + O + M + I") + "</div><div>P = |Better &minus; Worse|</div>"],
    ["Planning matrix", "Tingkat kepentingan dan kepuasan dibandingkan dengan produk pembanding untuk memperoleh bobot setiap kebutuhan."],
    ["Karakteristik teknis", "Penetapan 13 karakteristik teknis (H1 sampai H13) yang dapat diukur dan dirancang."],
    ["Relationship matrix", "Hubungan kebutuhan dan karakteristik teknis dinilai dengan skala 9, 3, dan 1. Roof of HoQ digunakan untuk melihat keterkaitan dan potensi trade-off antarkarakteristik."],
    ["Prioritas teknis", "Nilai Pj setiap karakteristik dinormalisasi menjadi persentase, kemudian diurutkan."]
  ];

  var DIRS = [
    ["Kemudahan pembersihan dan akses", "H12 diameter bukaan mug (14,3%) dan H4 waktu pembersihan (7,4%). Bukaan dirancang agar bagian dalam mug dan infuser mudah dijangkau serta dibersihkan."],
    ["Fungsi penyaringan", "H13 luas total lubang saringan (10,4%). Ukuran lubang dioptimalkan terhadap jenis teh agar penyaringan efektif dan infuser tetap mudah dibersihkan."],
    ["Kestabilan", "H7 koefisien gesek alas (9,2%) dan H6 diameter alas (8,8%). Cincin silikon antiselip dan luas bidang tumpu dievaluasi bersama."],
    ["Kenyamanan genggaman", "H1 diameter pegangan (9,2%), H2 gaya genggam (7,5%), dan H3 massa produk (6,5%). Disesuaikan dengan antropometri tangan dan pengguna dengan kemampuan motorik beragam."],
    ["Keamanan material dan kebocoran", "H9 kesesuaian material dengan standar kontak pangan (9,0%) dan H5 laju kebocoran (7,7%)."],
    ["Validasi dan spesifikasi", "Pembuatan prototipe dan pengujian langsung, penetapan nilai target (diameter bukaan, diameter pegangan, massa, luas lubang saringan), serta pengumpulan data dari responden yang lebih beragam, khususnya pengguna dengan keterbatasan motorik."]
  ];

  var COLORS = [
    { name: "Charcoal & Olive", img: "mug-charcoal-olive", a: "#303234", b: "#44603f", tint: "#dfe5d0" },
    { name: "Warm Ivory & Forest", img: "mug-ivory-forest", a: "#e8e0cf", b: "#3a5a3e", tint: "#efe6d0" },
    { name: "Forest Green & Ivory", img: "mug-forest-ivory", a: "#4b6650", b: "#e8e0cf", tint: "#d6e2cd" },
    { name: "Dusty Rose & Charcoal", img: "mug-dusty-rose", a: "#c4888a", b: "#2e3032", tint: "#f1dcd5" }
  ];

  var USERS = [
    ["Badan cangkir", "Keramik dengan lapisan akhir matte."],
    ["Pegangan ergonomis", "Satu pegangan terintegrasi. Diameternya (H1) disesuaikan dengan antropometri tangan pengguna."],
    ["Infuser bawaan", "Penyaring teh dari material yang aman untuk kontak dengan makanan; memisahkan daun teh dari seduhan."],
    ["Tutup keramik", "Membantu mempertahankan suhu teh selama penyeduhan."],
    ["Cincin silikon antiselip", "Terpasang pada bagian alas untuk mengurangi pergeseran produk pada permukaan."]
  ];

  /* =====================================================================
     NAVIGASI: satu tampilan per tab
     ===================================================================== */
  var panes = $$(".pane"), ids = panes.map(function (p) { return p.id; }), cur = -1;
  $("#nav").innerHTML = panes.map(function (p, i) {
    return '<button data-go="' + p.id + '"' + (p.id === "prototype" ? ' class="proto"' : "") + "><i>" + (i + 1) + "</i>" + p.dataset.title + "</button>";
  }).join("");
  $("#pDots").innerHTML = panes.map(function (p, i) { return '<button data-go="' + p.id + '" aria-label="' + p.dataset.title + '"></button>'; }).join("");

  function show(id) {
    var i = ids.indexOf(id); if (i < 0) i = 0;
    if (i === cur) return;
    cur = i;
    panes.forEach(function (p, j) { p.classList.toggle("active", j === i); });
    panes[i].scrollTop = 0;
    $$("#nav button").forEach(function (b, j) { b.classList.toggle("on", j === i); });
    $$("#pDots button").forEach(function (b, j) { b.classList.toggle("on", j === i); });
    $("#pCount").textContent = (i + 1) + " / " + panes.length;
    $("#pPrev").disabled = i === 0;
    var nx = $("#pNext");
    nx.disabled = i === panes.length - 1;
    document.title = panes[i].dataset.title + " | Tea Time";
    if (ids[i] === "hoq") animateBars();
    if (ids[i] === "prototype") setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 30);
  }
  function go(id) {
    if (location.hash.slice(1) !== id) location.hash = id; else show(id);
  }
  window.addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]"); if (b) go(b.dataset.go);
  });
  $("#pPrev").onclick = function () { go(ids[Math.max(0, cur - 1)]); };
  $("#pNext").onclick = function () { go(ids[Math.min(ids.length - 1, cur + 1)]); };
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target && e.target.tagName; if (t === "INPUT" || t === "TEXTAREA") return;
    if (e.key === "ArrowRight") { $("#pNext").click(); }
    if (e.key === "ArrowLeft") { $("#pPrev").click(); }
  });

  /* =====================================================================
     WARNA MUG (sinkron antara beranda, koleksi, dan prototype 3D)
     ===================================================================== */
  var heroImg = $("#heroMug"), dots = $("#heroDots");
  COLORS.forEach(function (c, i) {
    var d = document.createElement("button");
    d.className = "dot"; d.setAttribute("aria-label", c.name);
    d.style.setProperty("--a", c.a); d.style.setProperty("--b", c.b);
    d.onclick = function () { pick(i); };
    dots.appendChild(d);
  });
  function pick(i, fromProto) {
    var c = COLORS[i];
    heroImg.src = "assets/img/" + c.img + ".webp";
    heroImg.classList.remove("pop"); void heroImg.offsetWidth; heroImg.classList.add("pop");
    document.documentElement.style.setProperty("--tint", c.tint);
    $("#cname").textContent = c.name;
    [].forEach.call(dots.children, function (d, j) { d.setAttribute("aria-pressed", String(i === j)); });
    if (!fromProto && window.setMugPreset) window.setMugPreset(i);
  }
  window.addEventListener("preset", function (e) { pick(e.detail, true); });
  pick(0);

  $("#shelf").innerHTML = COLORS.map(function (c, i) {
    return '<div class="sticker item"><img src="assets/img/' + c.img + '.webp" alt="' + c.name + '"><h3>' + c.name + '</h3><button class="btn alt" data-i="' + i + '">Tampilkan di model 3D</button></div>';
  }).join("");
  $("#shelf").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    pick(+b.dataset.i); go("prototype");
  });

  /* =====================================================================
     PRODUK
     ===================================================================== */
  $("#users").innerHTML = USERS.map(function (u, i) { return '<button class="chip" data-i="' + i + '">' + u[0] + "</button>"; }).join("");
  $("#users").addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", $("#users")).forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
    $("#bubble").textContent = USERS[b.dataset.i][1];
  });
  $("#users").firstChild.click();

  /* =====================================================================
     SEGMENTASI
     ===================================================================== */
  var groups = [];
  SEG.forEach(function (s) { if (groups.indexOf(s.g) < 0) groups.push(s.g); });
  $("#segs").innerHTML = groups.map(function (g) {
    return '<div class="gl">' + g + '</div><div class="chips-row">' + SEG.map(function (s, i) {
      return s.g === g ? '<button class="chip" data-i="' + i + '">' + s.n + "</button>" : "";
    }).join("") + "</div>";
  }).join("");
  $("#segs").addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", $("#segs")).forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
    var s = SEG[b.dataset.i];
    var ws = s.w.length ? s.w.map(function (i) {
      return '<span class="rtag">W' + (i + 1) + " " + KANO[i].n + " &middot; " + CATNAME[KANO[i].cat] + "</span>";
    }).join("") : '<span class="rtag">Tidak ada atribut yang sesuai</span>';
    var hs = s.h.map(function (c) { return '<span class="rtag">' + c + " " + hoqName(c) + "</span>"; }).join("");
    $("#segPanel").innerHTML =
      "<h3>" + s.n + ' <span class="badge ' + COV[s.cov][1] + '">' + COV[s.cov][0] + "</span></h3>" +
      '<div class="gl">Kebutuhan utama</div><p>' + s.need + "</p>" +
      '<div class="gl">Potensi hambatan penggunaan</div><p>' + s.bar + "</p>" +
      '<div class="gl">Atribut Kano terkait</div><div class="rel">' + ws + "</div>" +
      '<div class="gl">Karakteristik teknis terkait (HOWs)</div><div class="rel">' + hs + "</div>" +
      (s.note ? '<p style="margin-top:10px;font-style:italic">' + s.note + "</p>" : "");
  });
  $("#segs").querySelector(".chip").click();

  /* =====================================================================
     METODOLOGI
     ===================================================================== */
  var stepsEl = $("#steps"), sc = 0;
  stepsEl.innerHTML = STEPS.map(function (s, i) { return (i ? "<i></i>" : "") + '<button class="step" data-i="' + i + '" aria-label="' + s[0] + '">' + (i + 1) + "</button>"; }).join("");
  function step(i) {
    sc = Math.max(0, Math.min(STEPS.length - 1, i));
    $$(".step", stepsEl).forEach(function (b, j) { b.setAttribute("aria-pressed", String(j === sc)); b.classList.toggle("done", j < sc); });
    $("#stepT").textContent = (sc + 1) + ". " + STEPS[sc][0];
    $("#stepP").textContent = STEPS[sc][1];
    var f = $("#stepF"); f.hidden = !STEPS[sc][2]; f.innerHTML = STEPS[sc][2] || "";
    $("#prev").disabled = sc === 0; $("#next").disabled = sc === STEPS.length - 1;
  }
  stepsEl.addEventListener("click", function (e) { var b = e.target.closest(".step"); if (b) step(+b.dataset.i); });
  $("#prev").onclick = function () { step(sc - 1); }; $("#next").onclick = function () { step(sc + 1); };
  step(0);

  /* =====================================================================
     KANO: rekapitulasi dan peta Better-Worse
     ===================================================================== */
  var sel = 0;
  $("#krows").innerHTML = KANO.map(function (k, i) {
    var t = k.c[0] + k.c[1] + k.c[2] + k.c[3];
    var bar = ["A", "O", "M", "I"].map(function (key, j) {
      return '<i class="' + key + '" style="width:' + (k.c[j] / t * 100) + '%" title="' + CATNAME[key] + ": " + k.c[j] + '"></i>';
    }).join("");
    return '<button class="kr" data-i="' + i + '"><span class="n">' + (i + 1) + "</span><span>" + k.n + '</span><span class="pbar">' + bar +
      '</span><span class="tag ' + k.cat + '">' + CATNAME[k.cat] + '</span><span class="num">' + fmt(k.better, 3) + '</span><span class="num">' + fmt(-k.worse, 3) +
      '</span><span class="num"><b>' + fmt(k.p, 3) + "</b></span></button>";
  }).join("");

  function kanoView(v) {
    $$("#kanoTog button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === v)); });
    $("#kTabel").hidden = v !== "tabel"; $("#kPeta").hidden = v !== "peta";
  }
  $("#kanoTog").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) kanoView(b.dataset.v); });
  $("#krows").addEventListener("click", function (e) {
    var b = e.target.closest(".kr"); if (!b) return;
    selectKano(+b.dataset.i); kanoView("peta");
  });

  /* diagram sebar */
  var L = 50, T = 16, W = 396, H = 296, X0 = 0.1, X1 = 0.7, Y0 = 0.35, Y1 = 0.7;
  var px = function (x) { return L + (x - X0) / (X1 - X0) * W; };
  var py = function (y) { return T + (Y1 - y) / (Y1 - Y0) * H; };
  function drawScatter() {
    var s = '<rect x="' + L + '" y="' + T + '" width="' + W + '" height="' + H + '" fill="#fbf6ea" stroke="#2e4830" stroke-width="2"/>';
    for (var x = 0.1; x <= 0.701; x += 0.1) {
      s += '<line x1="' + px(x) + '" x2="' + px(x) + '" y1="' + T + '" y2="' + (T + H) + '" stroke="#dfe5d0"/><text x="' + px(x) + '" y="' + (T + H + 16) + '" font-size="11" text-anchor="middle" fill="#51604f">' + fmt(x, 1) + "</text>";
    }
    for (var y = 0.4; y <= 0.701; y += 0.1) {
      s += '<line y1="' + py(y) + '" y2="' + py(y) + '" x1="' + L + '" x2="' + (L + W) + '" stroke="#dfe5d0"/><text x="' + (L - 8) + '" y="' + (py(y) + 4) + '" font-size="11" text-anchor="end" fill="#51604f">' + fmt(y, 1) + "</text>";
    }
    s += '<line x1="' + px(meanW) + '" x2="' + px(meanW) + '" y1="' + T + '" y2="' + (T + H) + '" stroke="#2e4830" stroke-width="1.8" stroke-dasharray="6 4"/>';
    s += '<line y1="' + py(meanB) + '" y2="' + py(meanB) + '" x1="' + L + '" x2="' + (L + W) + '" stroke="#2e4830" stroke-width="1.8" stroke-dasharray="6 4"/>';
    var ql = [["Attractive", L + 8, T + 18, "start"], ["One-dimensional", L + W - 8, T + 18, "end"], ["Indifferent", L + 8, T + H - 10, "start"], ["Must-be", L + W - 8, T + H - 10, "end"]];
    ql.forEach(function (q) { s += '<text x="' + q[1] + '" y="' + q[2] + '" text-anchor="' + q[3] + '" font-size="12.5" font-weight="800" fill="#6e7e3e" opacity=".9">' + q[0] + "</text>"; });
    s += '<text x="' + (L + W / 2) + '" y="' + (T + H + 36) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#2e4830">|Worse| atau ketidakpuasan bila tidak dipenuhi</text>';
    s += '<text transform="translate(13 ' + (T + H / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="#2e4830">Better atau kepuasan bila dipenuhi</text>';
    var fills = { A: "#e2b99a", O: "#6e7e3e", M: "#d08a72", I: "#a9b690" };
    KANO.forEach(function (k, i) {
      var diff = k.quad !== k.cat;
      s += '<g class="pt" data-i="' + i + '" style="cursor:pointer" tabindex="0" role="button" aria-label="' + k.n + '"><circle id="pt' + i + '" cx="' + px(k.worse) + '" cy="' + py(k.better) + '" r="11" fill="' + fills[k.cat] + '" stroke="#2e4830" stroke-width="2"' + (diff ? ' stroke-dasharray="3 2.5"' : "") + '/><text x="' + px(k.worse) + '" y="' + (py(k.better) + 4) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + (k.cat === "O" ? "#fff" : "#26382a") + '" pointer-events="none">' + (i + 1) + "</text></g>";
    });
    $("#scatter").innerHTML = s;
  }
  $("#scatter").addEventListener("click", function (e) { var g = e.target.closest(".pt"); if (g) selectKano(+g.dataset.i); });
  $("#scatter").addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return; var g = e.target.closest(".pt"); if (g) { e.preventDefault(); selectKano(+g.dataset.i); }
  });

  function selectKano(i) {
    sel = i; var k = KANO[i];
    KANO.forEach(function (_, j) {
      var c = $("#pt" + j); if (!c) return;
      c.setAttribute("r", j === i ? 14 : 11); c.setAttribute("stroke-width", j === i ? 4 : 2);
    });
    var sorted = k.c.slice(0, 4).map(function (v, j) { return [v, CATS[j]]; }).sort(function (a, b) { return b[0] - a[0]; });
    var margin = sorted[0][0] - sorted[1][0];
    var cnt = ["A", "O", "M", "I", "R", "Q"].map(function (key, j) { return "<span>" + key + " " + k.c[j] + "</span>"; }).join("");
    var diffTxt = k.quad !== k.cat ? " Pada peta Better Worse atribut ini masuk kuadran " + CATNAME[k.quad] + ", berbeda dari kategori terbanyak, sehingga perlu ditafsirkan hati-hati." : " Kuadran pada peta Better Worse sejalan dengan kategori terbanyak.";
    $("#kdetail").innerHTML = "<h3>" + (i + 1) + ". " + k.n + '</h3><span class="tag ' + k.cat + '" style="display:inline-block">' + CATNAME[k.cat] + "</span>" +
      '<p style="margin-top:8px">' + k.d + "</p>" +
      '<div class="kcounts">' + cnt + '</div>' +
      '<div class="kmeta"><div><b>' + fmt(k.better, 3) + "</b><small>Better</small></div><div><b>" + fmt(-k.worse, 3) + "</b><small>Worse</small></div><div><b>" + fmt(k.p, 3) + "</b><small>B + |W|, peringkat " + k.rank + "</small></div></div>" +
      "<p>Kategori terbanyak " + CATNAME[sorted[0][1]] + " dengan " + sorted[0][0] + " responden, disusul " + CATNAME[sorted[1][1]] + " dengan " + sorted[1][0] + " responden (selisih " + margin + " dari " + k.total + " responden)." + diffTxt + "</p>";
  }
  drawScatter(); selectKano(3);

  /* =====================================================================
     HOQ
     ===================================================================== */
  $("#bars").innerHTML = HOQ.map(function (h, i) {
    return '<button class="bar" data-i="' + i + '"><span>' + h[1] + '</span><span class="t"><span class="f" data-w="' + h[2] / 14.3 * 100 + '"></span></span><b>' + fmt(h[2], 1) + "%</b></button>";
  }).join("");
  $("#bars").addEventListener("click", function (e) {
    var b = e.target.closest(".bar"); if (!b) return;
    $$(".bar", $("#bars")).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    var h = HOQ[b.dataset.i];
    $("#detail").innerHTML = "<h3>" + h[0] + ": " + h[1] + "</h3><p><b>" + fmt(h[2], 1) + "% &middot; Pj " + fmt(h[3], 2) + " &middot; peringkat ke-" + (+b.dataset.i + 1) + "</b></p><p>Satuan: " + h[4] + ". Arah pengembangan: " + h[5] + ".</p><p>" + h[6] + "</p>";
  });
  $("#bars").firstChild.click();
  function animateBars() {
    var fs = $$(".f", $("#bars"));
    fs.forEach(function (f) { f.style.width = "0"; });
    requestAnimationFrame(function () { requestAnimationFrame(function () { fs.forEach(function (f) { f.style.width = f.dataset.w + "%"; }); }); });
  }

  /* =====================================================================
     ARAH PENGEMBANGAN
     ===================================================================== */
  $("#dirs").innerHTML = DIRS.map(function (d, i) { return '<div class="sticker"><h3><span>' + (i + 1) + "</span>" + d[0] + "</h3><p>" + d[1] + "</p></div>"; }).join("");

  /* ---------- petunjuk prototype ---------- */
  $("#stage").addEventListener("pointerdown", function () { $("#hint").classList.add("gone"); }, { once: true });

  show(location.hash.slice(1) || ids[0]);
})();
