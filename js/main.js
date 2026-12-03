(function () {
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); };

  /* ---------- warna mug: sinkron antara hero, koleksi, dan prototype 3D ---------- */
  var COLORS = [
    { name: "Charcoal & Olive", img: "mug-charcoal-olive", a: "#303234", b: "#44603f", tint: "#dfe5d0" },
    { name: "Warm Ivory & Forest", img: "mug-ivory-forest", a: "#e8e0cf", b: "#3a5a3e", tint: "#efe6d0" },
    { name: "Forest Green & Ivory", img: "mug-forest-ivory", a: "#4b6650", b: "#e8e0cf", tint: "#d6e2cd" },
    { name: "Dusty Rose & Charcoal", img: "mug-dusty-rose", a: "#c4888a", b: "#2e3032", tint: "#f1dcd5" }
  ];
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

  /* koleksi */
  $("#shelf").innerHTML = COLORS.map(function (c, i) {
    return '<div class="sticker item tilt-' + "abc"[i % 3] + '"><img src="assets/img/' + c.img + '.webp" alt="' + c.name + '"><h3>' + c.name + '</h3><button class="btn alt" data-i="' + i + '">Lihat di 3D</button></div>';
  }).join("");
  $("#shelf").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    pick(+b.dataset.i); $("#prototype").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- komponen produk ---------- */
  var USERS = [
    ["Badan cangkir", "Keramik dengan lapisan akhir matte."],
    ["Pegangan ergonomis", "Satu pegangan terintegrasi. Diameternya disesuaikan dengan ukuran tangan pengguna."],
    ["Infuser bawaan", "Penyaring teh dari material yang aman untuk kontak makanan. Memisahkan daun teh dari minuman."],
    ["Tutup keramik", "Membantu mempertahankan suhu teh selama penyeduhan."],
    ["Cincin silikon antiselip", "Di bagian bawah, supaya mug tidak mudah bergeser di meja."]
  ];
  $("#users").innerHTML = USERS.map(function (u, i) { return '<button class="chip" data-i="' + i + '">' + u[0] + "</button>"; }).join("");
  $("#users").addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    [].forEach.call($("#users").children, function (c) { c.setAttribute("aria-pressed", String(c === b)); });
    $("#bubble").textContent = USERS[b.dataset.i][1];
  });
  $("#users").firstChild.click();

  var fmt = function (n, d) { return n.toFixed(d).replace(".", ","); };

  /* ---------- proses ---------- */
  var STEPS = [
    ["Kumpulkan suara pengguna", "Kuesioner Google Forms ke 100 calon pengguna, berisi 11 atribut kebutuhan."],
    ["Klasifikasi Kano", "Tiap atribut digolongkan Indifferent, One-dimensional, atau Attractive, lengkap dengan nilai prioritas B+W."],
    ["Susun planning matrix", "Tingkat kepentingan dan kepuasan, dibandingkan dengan produk pembanding, jadi bobot tiap kebutuhan."],
    ["Tentukan karakteristik teknis", "13 karakteristik (H1 sampai H13) yang bisa diukur dan dirancang."],
    ["Hubungkan kebutuhan dan teknis", "Relationship matrix dengan skala 9, 3, 1. Roof dipakai untuk melihat mana yang saling mendukung dan mana yang berpotensi bertentangan."],
    ["Hitung prioritas", "Nilai Pj tiap karakteristik dinormalisasi jadi persen, lalu diurutkan."]
  ];
  var cur = 0, stepsEl = $("#steps");
  stepsEl.innerHTML = STEPS.map(function (s, i) { return (i ? "<i></i>" : "") + '<button class="step" data-i="' + i + '" aria-label="' + s[0] + '">' + (i + 1) + "</button>"; }).join("");
  function go(i) {
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    [].forEach.call(stepsEl.querySelectorAll(".step"), function (b, j) {
      b.setAttribute("aria-pressed", String(j === cur)); b.classList.toggle("done", j < cur);
    });
    $("#stepT").textContent = STEPS[cur][0]; $("#stepP").textContent = STEPS[cur][1];
    $("#prev").disabled = cur === 0; $("#next").disabled = cur === STEPS.length - 1;
  }
  stepsEl.addEventListener("click", function (e) { var b = e.target.closest(".step"); if (b) go(+b.dataset.i); });
  $("#prev").onclick = function () { go(cur - 1); }; $("#next").onclick = function () { go(cur + 1); };
  go(0);

  /* ---------- Kano (Tabel 1 dan 2 laporan) ---------- */
  var KANO = [
    ["Kenyamanan genggaman", "I", 0.956, 7, "Pegangan nyaman dipakai saat memegang dan menikmati teh sehari-hari."],
    ["Aksesibilitas bagi keterbatasan motorik", "O", 1.010, 10, "Mudah dipegang dan dipakai oleh pengguna dengan kemampuan motorik yang beragam."],
    ["Tampilan menarik", "I", 0.680, 8, "Bentuk, warna, dan hasil akhir permukaan mug menarik."],
    ["Mudah dibersihkan", "O", 1.212, 14, "Badan mug dan infuser mudah dijangkau, jadi gampang dibersihkan."],
    ["Minim risiko tumpah", "O", 1.063, 10, "Bentuk mug dan tutup membantu mengurangi tumpahan."],
    ["Stabil saat diletakkan", "O", 1.082, 10, "Bagian dasar menopang mug dengan baik di permukaan datar."],
    ["Pilihan warna", "I", 0.573, 8, "Tersedia pilihan warna sesuai preferensi pengguna."],
    ["Keramik food grade aman microwave", "A", 1.000, 11, "Material aman kontak dengan minuman dan sesuai untuk microwave menurut spesifikasinya."],
    ["Lapisan anti-slip di dasar", "I", 0.794, 9, "Bagian bawah membantu mengurangi pergeseran mug."],
    ["Dimensi produk", "I", 0.760, 7, "Ukuran dan kapasitas sesuai untuk menyeduh dan menikmati teh."],
    ["Sekat infuser built-in", "I", 0.633, 6, "Penyaring teh terintegrasi, tanpa alat penyaring terpisah."]
  ];
  var LABEL = { I: "Indifferent", O: "One-dimensional", A: "Attractive" }, off = {};
  function drawKano() {
    var q = $("#find").value.toLowerCase();
    var list = KANO.filter(function (k) { return !off[k[1]] && k[0].toLowerCase().indexOf(q) > -1; });
    $("#rows").innerHTML = list.length ? list.map(function (k) {
      return '<li><button class="kr" aria-expanded="false"><span>' + k[0] + '</span><span class="tag ' + k[1] + '">' + LABEL[k[1]] + '</span></button><div class="kd" hidden>' + k[4] + "<br><b>Prioritas B+W " + fmt(k[2], 3) + " &middot; bobot " + k[3] + "%</b></div></li>";
    }).join("") : '<li class="empty">Nggak ada yang cocok. Coba kata lain.</li>';
  }
  $("#rows").addEventListener("click", function (e) {
    var b = e.target.closest(".kr"); if (!b) return;
    var d = b.nextElementSibling, open = d.hidden; d.hidden = !open; b.setAttribute("aria-expanded", String(open));
  });
  $("#find").oninput = drawKano;
  $("#seg").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    off[b.dataset.k] = !off[b.dataset.k]; b.classList.toggle("off", off[b.dataset.k]); drawKano();
  });
  drawKano();

  /* ---------- HoQ (Tabel 3 dan 5 laporan), urut dari prioritas tertinggi ---------- */
  var HOQ = [
    ["H12", "Diameter bukaan mug", 14.3, 3.16, "mm", "Lebih besar, dengan batas desain", "Bukaan lebar memudahkan menuang, menjangkau, dan membersihkan bagian dalam, tetap menimbang kapasitas dan infuser."],
    ["H13", "Luas lubang saringan infuser", 10.4, 2.31, "mm²", "Dioptimalkan sesuai fungsi penyaringan", "Memengaruhi aliran air dan kemampuan menahan partikel teh, jadi perlu disesuaikan dengan jenis teh."],
    ["H7", "Koefisien gesek alas", 9.2, 2.05, "-", "Lebih besar", "Gesekan yang lebih tinggi membantu mug tidak mudah bergeser di meja."],
    ["H1", "Diameter pegangan", 9.2, 2.04, "mm", "Disesuaikan dengan antropometri tangan", "Ukuran yang pas dengan tangan bikin mug nyaman digenggam."],
    ["H9", "Kesesuaian material dengan standar kontak pangan", 9.0, 2.01, "status uji", "Memenuhi standar", "Material yang bersentuhan dengan minuman perlu aman untuk kontak pangan."],
    ["H6", "Diameter alas mug", 8.8, 1.95, "mm", "Dioptimalkan untuk stabilitas", "Alas yang lebih lebar bisa lebih stabil, tapi tetap harus pas dengan dimensi produk."],
    ["H5", "Laju kebocoran", 7.7, 1.71, "mL/menit", "Lebih kecil (menuju nol)", "Mengukur kemampuan tutup dan sambungan menahan cairan keluar."],
    ["H2", "Gaya untuk menggenggam atau mengoperasikan mug", 7.5, 1.66, "N", "Lebih kecil", "Gaya yang lebih rendah memudahkan pengguna dengan kekuatan atau motorik tangan terbatas."],
    ["H4", "Waktu pembersihan", 7.4, 1.65, "detik", "Lebih kecil", "Mengukur seberapa mudah mug dan infuser dibersihkan."],
    ["H8", "Jumlah pilihan warna", 6.8, 1.50, "varian", "Lebih banyak", "Memberi pilihan visual, dengan tetap menimbang biaya produksi dan permintaan pasar."],
    ["H3", "Massa kosong produk", 6.5, 1.45, "g", "Lebih kecil", "Makin ringan, makin enak diangkat dan dibawa."],
    ["H11", "Perubahan suhu minuman setelah durasi tertentu", 2.3, 0.51, "°C", "Selisih lebih kecil dari target", "Mengukur kemampuan mug menjaga suhu minuman. Bobotnya kecil, tapi bukan berarti boleh diabaikan."],
    ["H10", "Galat indikator suhu", 0.9, 0.19, "°C", "Lebih kecil", "Seberapa dekat suhu di indikator dengan suhu minuman sebenarnya. Bobotnya paling kecil, tapi bukan berarti tidak perlu."]
  ];
  $("#bars").innerHTML = HOQ.map(function (h, i) {
    return '<button class="bar' + (i > 5 ? " x" : "") + '" data-i="' + i + '"><span>' + h[1] + '</span><span class="t"><span class="f" style="display:block" data-w="' + h[2] / 14.3 * 100 + '"></span></span><b>' + fmt(h[2], 1) + "%</b></button>";
  }).join("");
  $("#bars").addEventListener("click", function (e) {
    var b = e.target.closest(".bar"); if (!b) return;
    [].forEach.call($("#bars").children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    var h = HOQ[b.dataset.i];
    $("#detail").innerHTML = "<h3>" + h[0] + ": " + h[1] + "</h3><p><b>" + fmt(h[2], 1) + "% &middot; Pj " + fmt(h[3], 2) + " &middot; peringkat " + (+b.dataset.i + 1) + "</b><br>Satuan: " + h[4] + ". Arah: " + h[5] + ".</p><p style='margin-top:8px'>" + h[6] + "</p>";
  });
  $("#bars").firstChild.click();
  $("#more").onclick = function () {
    var t = $("#bars"); t.classList.toggle("all"); this.textContent = t.classList.contains("all") ? "Tutup" : "Lihat semua 13";
  };

  /* ---------- saran (Bab IV laporan) ---------- */
  var DIRS = [
    ["Fokus ke bukaan dan saringan", "Rancang diameter bukaan mug dan luas lubang saringan lebih dulu, sambil menimbang kemudahan pakai, efektivitas saring, kapasitas, dan kemudahan bersih."],
    ["Uji prototipe", "Buat prototipe lalu uji nyaman pegangan, kestabilan, risiko bocor, kemudahan bersih, dan keamanan material."],
    ["Data pengguna lebih beragam", "Libatkan responden yang lebih bervariasi, terutama pengguna dengan keterbatasan motorik."],
    ["Target spesifikasi terukur", "Tetapkan nilai target untuk diameter bukaan, diameter pegangan, massa produk, dan luas lubang saringan."]
  ];
  $("#dirs").innerHTML = DIRS.map(function (d, i) { return '<details class="sticker tilt-' + "abc"[i % 3] + '"><summary>' + d[0] + "</summary><p>" + d[1] + "</p></details>"; }).join("");

  /* ---------- hint prototype ---------- */
  $("#stage").addEventListener("pointerdown", function () { $("#hint").classList.add("gone"); }, { once: true });

  /* ---------- menu aktif, angka naik, muncul pelan ---------- */
  var links = [].slice.call(document.querySelectorAll("#nav a"));
  var secs = links.map(function (a) { return $(a.getAttribute("href")); });
  var so = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a, i) { a.classList.toggle("on", secs[i] === e.target); }); });
  }, { rootMargin: "-40% 0px -55% 0px" });
  secs.forEach(function (s) { so.observe(s); });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .15 });
  [].forEach.call(document.querySelectorAll(".reveal"), function (el) { io.observe(el); });

  document.querySelectorAll("[data-n]").forEach(function (el) {
    var n = +el.dataset.n, t0 = performance.now();
    (function tick(t) { var k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  });
  var bo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { [].forEach.call(document.querySelectorAll(".f"), function (f) { f.style.width = f.dataset.w + "%"; }); bo.disconnect(); } });
  }, { threshold: .3 });
  bo.observe($("#bars"));
})();
