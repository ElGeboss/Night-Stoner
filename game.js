// Night Stoner: Dream Dungeon - prototipe v5 (dungeon mimpi)
// Mode uji: tambahkan ?uji di alamat. Dalam mode ini 1 menit dianggap 1 jam.

const UJI = new URLSearchParams(location.search).has("uji");
const JAM_MS = UJI ? 60 * 1000 : 60 * 60 * 1000;
const MIN_BANGUN_JAM = 4;
const TIDUR_PENUH_JAM = 6;
const MAKS_MALAM_JAM = 12;
const MAKS_KEJADIAN = 10;
const MENIT_KEJADIAN = 45;
const MENIT_KEJADIAN_TEH = 40;
const JEDA_BATAL_MS = 2 * 60 * 1000;
const PELUANG_DREAM_MEADOW = 0.3;
const PELUANG_DREAM_LILIN = 0.4;
const KUNCI_SIMPAN = "nightstoner-proto-v1";
const GAMBAR_GULTOM = {
  rebahan: "assets/gultom-rebahan.png",
  tidur: "assets/gultom-tidur.png",
};

// Bobot total 102. "visual" menentukan bentuk di dungeon. Nanti pindah ke server.
const kejadian = [
  { teks: "Lorong sepi. Tidak ada yang terjadi, tapi langkahmu terdengar aneh.", bobot: 20, koin: 1, relik: 0, visual: "kosong" },
  { teks: "Koin tersembunyi di retakan dinding.", bobot: 15, koin: 3, relik: 0, visual: "koin" },
  { teks: "Jebakan paku di lantai. Untung tidak kena.", bobot: 10, koin: 0, relik: 0, visual: "jebakan" },
  { teks: "Kawanan tikus gua mengintai, lalu kabur sendiri.", bobot: 10, koin: 2, relik: 0, visual: "tikus", warna: "#9a9aab" },
  { teks: "Kamp yang ditinggalkan. Ada sisa perbekalan.", bobot: 10, koin: 2, relik: 0, visual: "kosong" },
  { teks: "Peti terkunci berdiri di sudut ruangan.", bobot: 8, koin: 3, relik: 0, visual: "peti" },
  { teks: "Pedagang misterius menawarkan relik acak.", bobot: 5, koin: 0, relik: 1, visual: "peti" },
  { teks: "Dari balik peti terdengar napas pelan.", bobot: 5, koin: 4, relik: 0, visual: "bayangan", warna: "#4b3d5c" },
  { teks: "Jembatan rapuh berderit, tapi kalian lewat dengan selamat.", bobot: 5, koin: 2, relik: 0, visual: "jebakan" },
  { teks: "Catatan tua menceritakan dungeon ini dulunya sebuah kebun.", bobot: 4, koin: 1, relik: 0, visual: "kosong" },
  { teks: "Golem tidur bangkit sebentar, lalu tidur lagi.", bobot: 3, koin: 5, relik: 0, visual: "golem", warna: "#8a7f6a", besar: true },
  { teks: "Altar cahaya memulihkan semua tenaga timmu.", bobot: 2, koin: 0, relik: 0, visual: "altar" },
  { teks: "Teman mimpi lain menyapa dan meninggalkan pesan kecil.", bobot: 2, koin: 2, relik: 0, visual: "kabut" },
  { teks: "Ruang harta tersembunyi di balik tirai kabut.", bobot: 2, koin: 6, relik: 1, visual: "peti" },
  { teks: "Pahlawanmu melihat dirinya sendiri menari di bawah bulan.", bobot: 1, koin: 3, relik: 0, visual: "kabut" },
];

// Boost hanya mengubah hasil malam. Tidak mengubah lama tidur, jadi tidak bisa dipakai untuk curang.
const BOOST = {
  teh: { nama: "Teh kamomil", efek: "Kejadian datang lebih sering: tiap 40 menit, bukan 45." },
  lilin: { nama: "Lilin lavender", efek: "Peluang Dream Meadow naik menjadi 40%." },
  bantal: { nama: "Bantal awan", efek: "Satu relik tambahan saat bangun." },
};
const STOK_AWAL = { teh: 2, lilin: 1, bantal: 1 };
const OUTFIT = ["Piyama", "Jaket santai", "Kaos malam"];

const TIPS_GULTOM = [
  "Matikan layar HP sekitar 30 menit sebelum tidur. Cahaya biru membuat otak merasa masih siang.",
  "Redupkan lampu kamar dan turunkan kecerahan layar. Suasana gelap membantu tubuh bersiap.",
  "Coba napas 4-7-8: tarik napas 4 hitungan, tahan 7, lalu buang perlahan 8. Ulangi 3 kali.",
  "Kurangi kopi dan teh berkafein setelah sore. Efeknya bisa bertahan berjam-jam.",
  "Tulis satu hal yang masih mengganjal di kepala, lalu tutup buku catatanmu. Pikiran jadi lebih tenang.",
  "Ruangan yang sejuk dan tenang sering membantu. Buka sedikit jendela atau pakai kipas dengan putaran pelan.",
];
const CATATAN_DOKTER =
  "Kalau sulit tidur hampir setiap malam selama berminggu-minggu, sebaiknya bicarakan dengan dokter.";

const PEMBUKA_PENUH = [
  "Kamu tidur sampai tuntas. Tim menjelajah dungeon tanpa henti.",
  "Malam yang nyenyak. Dungeon terasa lebih ramah dari biasanya.",
];
const PEMBUKA_SEBAGIAN = [
  "Kamu bangun setelah tidur yang cukup. Tim baru separuh jalan.",
  "Kamu terbangun lebih awal. Sebagian malam sudah dijalani tim.",
];
const PEMBUKA_OTOMATIS =
  "Kamu tertidur sampai batas malam. Tim pulang sendiri dan membawa ceritanya.";
const TEKS_DREAM_MEADOW =
  "Dream Meadow terbuka. Padang bunga berkilau, dan kupu-kupu biru menyambutmu.";
const TEKS_AWAL_DUNGEON = "Tim memasuki dungeon. Sesuatu akan muncul di tengah jalan.";

const el = {
  layarAtas: document.getElementById("layar-atas"),
  kamar: document.getElementById("kamar"),
  gultom: document.getElementById("gultom"),
  gambarGultom: document.getElementById("gambar-gultom"),
  panggung: document.getElementById("panggung"),
  caption: document.getElementById("caption"),
  gelembung: document.getElementById("gelembung"),
  hud: document.getElementById("hud"),
  koin: document.getElementById("koin"),
  panel: document.getElementById("isi-panel"),
  tab: document.querySelectorAll(".tab button"),
  lembar: document.getElementById("lembar"),
  lembarJudul: document.getElementById("lembar-judul"),
  lembarIsi: document.getElementById("lembar-isi"),
  tutupLembar: document.getElementById("tutup-lembar"),
};

// ---------- keadaan tampilan (tidak disimpan) ----------

let tabAktif = "inventori";
let boostDipilih = null;
let tipIndex = 0;
let timerGelembung = null;
let dungeonTampil = 0;

// ---------- penyimpanan ----------

function kondisiAwal() {
  return {
    koin: 0,
    relik: 0,
    dreamMeadow: 0,
    streak: 0,
    malam: null,
    tanggalMalam: null,
    jurnal: null,
    tanggalJurnal: null,
    inventori: { ...STOK_AWAL },
    boostAktif: null,
    outfit: OUTFIT[0],
  };
}

function muat() {
  try {
    return { ...kondisiAwal(), ...JSON.parse(localStorage.getItem(KUNCI_SIMPAN)) };
  } catch (e) {
    return kondisiAwal();
  }
}

let s = muat();

function simpan() {
  localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(s));
}

function formatTanggal(d) {
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const tgl = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${bulan}-${tgl}`;
}

function hariIni() {
  return formatTanggal(new Date());
}

function hariKemarin() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatTanggal(d);
}

// ---------- waktu ----------

function durasiMalamMs() {
  return s.malam ? Date.now() - s.malam.mulai : 0;
}

function jamTidur(ms) {
  return ms / JAM_MS;
}

// ---------- tahap tidur ----------

function tahapTidur(jam) {
  if (jam >= TIDUR_PENUH_JAM) return "Tidur penuh";
  if (jam >= MIN_BANGUN_JAM) return "Tidur nyenyak";
  if (jam >= 1) return "Tidur ringan";
  return "Baru terlelap";
}

// ---------- jadwal kejadian ----------

// Kejadian tidak berulang dalam satu malam, sampai semuanya sudah pernah muncul.
function pilihKejadian(n) {
  const hasil = [];
  for (let i = 0; i < n; i++) {
    const semua = kejadian.map((_, id) => id);
    const belum = semua.filter((id) => !hasil.includes(id));
    const kandidat = belum.length ? belum : semua;
    const total = kandidat.reduce((a, id) => a + kejadian[id].bobot, 0);
    let r = Math.random() * total;
    let pilihan = kandidat[0];
    for (const id of kandidat) {
      r -= kejadian[id].bobot;
      if (r < 0) {
        pilihan = id;
        break;
      }
    }
    hasil.push(pilihan);
  }
  return hasil;
}

// Jadwal dibuat saat tidur dimulai. Kejadian muncul sesuai waktu tidur.
function buatJadwal(boost) {
  const menit = boost === "teh" ? MENIT_KEJADIAN_TEH : MENIT_KEJADIAN;
  const jeda = (menit / 60) * JAM_MS;
  return pilihKejadian(MAKS_KEJADIAN).map((id, i) => ({ at: Math.round((i + 1) * jeda), id }));
}

function kejadianTerlihat(ms) {
  if (!s.malam || !Array.isArray(s.malam.jadwal)) return [];
  return s.malam.jadwal.filter((e) => e.at <= ms);
}

function pastikanJadwal() {
  if (s.malam && !Array.isArray(s.malam.jadwal)) {
    s.malam.jadwal = buatJadwal(s.boostAktif);
    simpan();
  }
}

// ---------- aksi tidur ----------

function mulaiTidur(boost = null) {
  if (s.malam || s.tanggalMalam === hariIni()) return;
  const pakai = boost && (s.inventori[boost] || 0) > 0 ? boost : null;
  if (pakai) s.inventori[pakai] -= 1;
  s.boostAktif = pakai;
  s.malam = { mulai: Date.now(), jadwal: buatJadwal(pakai) };
  s.tanggalMalam = hariIni();
  dungeonTampil = 0;
  simpan();
  render();
}

function batalkan() {
  // Belum siap tidur: malam dibatalkan, tidak dihitung, dan boost dikembalikan.
  if (!s.malam || durasiMalamMs() >= JEDA_BATAL_MS) return;
  if (s.boostAktif) {
    s.inventori[s.boostAktif] = (s.inventori[s.boostAktif] || 0) + 1;
    s.boostAktif = null;
  }
  s.malam = null;
  s.tanggalMalam = null;
  simpan();
  render();
}

function sudahBangun() {
  if (!s.malam) return;
  if (jamTidur(durasiMalamMs()) < MIN_BANGUN_JAM) return;
  selesaikanMalam(false);
}

function selesaikanMalam(otomatis) {
  const ms = Math.min(durasiMalamMs(), MAKS_MALAM_JAM * JAM_MS);
  const jam = jamTidur(ms);
  // Hanya kejadian yang sudah sempat terjadi sebelum bangun yang masuk jurnal.
  const terlihat = kejadianTerlihat(ms).map((e) => kejadian[e.id]);
  const hasil = buatJurnal(jam, otomatis, s.boostAktif, terlihat);

  // Streak naik jika jurnal kemarin ada, kalau tidak mulai lagi dari 1.
  s.streak = s.tanggalJurnal === hariKemarin() ? s.streak + 1 : 1;

  s.koin += hasil.koin;
  s.relik += hasil.relik;
  if (hasil.dreamMeadow) s.dreamMeadow += 1;

  s.jurnal = hasil.jurnal;
  s.tanggalJurnal = hariIni();
  s.malam = null;
  s.boostAktif = null;

  simpan();
  render();
}

function cekMalamOtomatis() {
  if (s.malam && durasiMalamMs() >= MAKS_MALAM_JAM * JAM_MS) {
    selesaikanMalam(true);
  }
}

// ---------- jurnal ----------

function pilih(daftar) {
  return daftar[Math.floor(Math.random() * daftar.length)];
}

function buatJurnal(jam, otomatis, boost, events) {
  const penuh = jam >= TIDUR_PENUH_JAM;
  let koin = events.reduce((a, k) => a + k.koin, 0);
  let relik = events.reduce((a, k) => a + k.relik, 0);
  const catatan = events.map((k) => k.teks);

  // Dream Meadow hanya peluang, dan hanya untuk tidur penuh.
  const peluang = boost === "lilin" ? PELUANG_DREAM_LILIN : PELUANG_DREAM_MEADOW;
  const dreamMeadow = penuh && Math.random() < peluang;
  if (dreamMeadow) relik += 1;
  if (boost === "bantal") relik += 1;

  const pembuka = otomatis ? PEMBUKA_OTOMATIS : penuh ? pilih(PEMBUKA_PENUH) : pilih(PEMBUKA_SEBAGIAN);
  const catatanBoost = boost ? ` Boost: ${BOOST[boost].nama}.` : "";
  const penutup = `Malam ini: ${koin} koin${relik ? `, ${relik} relik` : ""}.${catatanBoost}`;

  return {
    koin,
    relik,
    dreamMeadow,
    jurnal: { pembuka, catatan, dream: dreamMeadow, penutup },
  };
}

function jurnalNodes(j) {
  const sumber = s.tanggalJurnal || hariIni();
  const tgl = new Date(`${sumber}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const nodes = [paragraf(tgl, "tanggal"), paragraf(`Hari ke-${s.streak} berturut-turut`, "hari")];

  // Data lama (versi sebelumnya) berbentuk daftar teks biasa.
  if (Array.isArray(j)) {
    j.forEach((t) => nodes.push(paragraf(t)));
    return nodes;
  }

  nodes.push(paragraf(j.pembuka, "pembuka"));
  j.catatan.forEach((t) => nodes.push(paragraf(t, "catatan")));
  if (j.dream) nodes.push(paragraf(TEKS_DREAM_MEADOW, "dream"));
  nodes.push(paragraf(j.penutup, "penutup"));
  return nodes;
}

// ---------- dungeon ----------

// Monster dibuat dari bentuk CSS: lucu, dengan mata bercahaya dan senyum yang sedikit menyeramkan.
function buatSprite(k) {
  const sp = document.createElement("div");
  sp.className = `sprite ${k.visual}${k.besar ? " besar" : ""}`;
  if (k.warna) sp.style.setProperty("--warna", k.warna);
  if (["tikus", "bayangan", "golem", "kabut"].includes(k.visual)) {
    const kiri = document.createElement("span");
    kiri.className = "mata kiri";
    const kanan = document.createElement("span");
    kanan.className = "mata kanan";
    const mulut = document.createElement("span");
    mulut.className = "mulut";
    sp.append(kiri, kanan, mulut);
  }
  return sp;
}

function tampilkanKejadian(k) {
  el.panggung.replaceChildren(buatSprite(k));
  el.caption.textContent = k.teks;
  el.caption.classList.remove("masuk");
  void el.caption.offsetWidth;
  el.caption.classList.add("masuk");
}

// Hanya kejadian terakhir yang tampil, supaya tidak menumpuk saat halaman baru dibuka.
function updateDungeon() {
  if (!s.malam) return;
  const ms = Math.min(durasiMalamMs(), MAKS_MALAM_JAM * JAM_MS);
  const terlihat = kejadianTerlihat(ms);
  if (terlihat.length < dungeonTampil) dungeonTampil = terlihat.length;
  if (terlihat.length > dungeonTampil) {
    tampilkanKejadian(kejadian[terlihat[terlihat.length - 1].id]);
    dungeonTampil = terlihat.length;
  }
}

// Kunang-kunang kecil yang melayang di dungeon. Dibuat sekali saat halaman dibuka.
function buatKunang() {
  const wadah = document.getElementById("kunang");
  if (!wadah || wadah.childElementCount) return;
  for (let i = 0; i < 9; i++) {
    const k = document.createElement("span");
    k.className = "kunang";
    k.style.left = `${8 + Math.random() * 84}%`;
    k.style.top = `${10 + Math.random() * 60}%`;
    k.style.animationDelay = `${(Math.random() * 6).toFixed(2)}s`;
    k.style.animationDuration = `${(6 + Math.random() * 4).toFixed(2)}s`;
    wadah.append(k);
  }
}

// ---------- elemen dasar ----------

function buatTombol(teks, aksi, kelas, nonaktif) {
  const b = document.createElement("button");
  b.textContent = teks;
  if (kelas) b.className = kelas;
  b.disabled = Boolean(nonaktif);
  b.addEventListener("click", aksi);
  return b;
}

function paragraf(teks, kelas) {
  const p = document.createElement("p");
  p.textContent = teks;
  if (kelas) p.className = kelas;
  return p;
}

function bilahKemajuan(persen) {
  const wadah = document.createElement("div");
  wadah.className = "bilah";
  wadah.setAttribute("role", "progressbar");
  wadah.setAttribute("aria-valuemin", "0");
  wadah.setAttribute("aria-valuemax", "100");
  wadah.setAttribute("aria-valuenow", String(Math.round(persen)));
  const isi = document.createElement("div");
  isi.className = "isi";
  isi.style.width = `${persen}%`;
  wadah.append(isi);
  return wadah;
}

// ---------- lembar (menu di layar bawah) ----------

function bukaLembar(judul, nodes) {
  el.lembarJudul.textContent = judul;
  el.lembarIsi.replaceChildren(...nodes);
  el.lembar.hidden = false;
}

function tutupLembar() {
  el.lembar.hidden = true;
  el.lembarIsi.replaceChildren();
}

function buatOpsi(id, judul, efek, nonaktif, terpilih) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "opsi" + (terpilih ? " terpilih" : "");
  b.disabled = Boolean(nonaktif);
  b.append(judul);
  const kecil = document.createElement("small");
  kecil.textContent = efek;
  b.append(kecil);
  b.addEventListener("click", () => {
    boostDipilih = id;
    b.parentElement.querySelectorAll(".opsi").forEach((x) => x.classList.toggle("terpilih", x === b));
  });
  return b;
}

function bukaKasur() {
  if (s.malam) return;
  if (s.tanggalMalam === hariIni()) {
    bukaLembar("Kasur", [paragraf("Malam hari ini sudah dipakai. Sampai besok.")]);
    return;
  }

  boostDipilih = null;
  const daftar = document.createElement("div");
  daftar.className = "pilihan";
  daftar.append(buatOpsi(null, "Tanpa boost", "Malam biasa, tanpa tambahan.", false, true));
  for (const id of Object.keys(BOOST)) {
    const jml = s.inventori[id] || 0;
    daftar.append(buatOpsi(id, `${BOOST[id].nama} (${jml})`, BOOST[id].efek, jml === 0, false));
  }

  const aksi = document.createElement("div");
  aksi.className = "aksi-lembar";
  aksi.append(
    buatTombol("Belum bisa tidur?", () => {
      tutupLembar();
      datangiGultom();
    }, "sekunder", false),
    buatTombol("Mulai tidur", () => {
      const pilihan = boostDipilih;
      tutupLembar();
      mulaiTidur(pilihan);
    }, "utama", false)
  );

  bukaLembar("Bersiap tidur", [
    paragraf("Pilih satu boost untuk malam ini, atau tidur tanpa boost. Boost tidak mengubah lama tidur.", "kecil"),
    daftar,
    paragraf(`Tidur penuh ${TIDUR_PENUH_JAM} jam membuka peluang Dream Meadow.`, "kecil"),
    aksi,
  ]);
}

function bukaKomputer() {
  bukaLembar("Komputer", [
    paragraf("Mini game sedang disiapkan. Untuk sekarang, komputer ini tempat santai sebelum tidur."),
  ]);
}

function bukaLemari() {
  const daftar = document.createElement("div");
  daftar.className = "pilihan";
  for (const o of OUTFIT) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opsi" + (o === s.outfit ? " terpilih" : "");
    b.textContent = o;
    b.addEventListener("click", () => {
      s.outfit = o;
      simpan();
      renderPanel();
      bukaLemari();
    });
    daftar.append(b);
  }
  bukaLembar("Lemari", [paragraf(`Pakaian sekarang: ${s.outfit}`, "kecil"), daftar]);
}

// ---------- Gultom ----------

function datangiGultom() {
  el.gultom.classList.remove("datang");
  void el.gultom.offsetWidth;
  el.gultom.classList.add("datang");

  const tip = TIPS_GULTOM[tipIndex % TIPS_GULTOM.length];
  tipIndex += 1;

  el.gelembung.replaceChildren(paragraf("Gultom", "nama"), paragraf(tip), paragraf(CATATAN_DOKTER, "kecil"));
  el.gelembung.hidden = false;
  clearTimeout(timerGelembung);
  timerGelembung = setTimeout(() => {
    el.gelembung.hidden = true;
  }, 16000);
}

// ---------- render ----------

function aksiTitik(aksi) {
  if (aksi === "kasur") bukaKasur();
  else if (aksi === "komputer") bukaKomputer();
  else if (aksi === "lemari") bukaLemari();
  else if (aksi === "gultom") datangiGultom();
}

function renderKamar() {
  let keadaan = "menunggu";
  if (s.malam) keadaan = "tidur";
  else if (s.tanggalJurnal === hariIni() && s.jurnal) keadaan = "pagi";
  el.kamar.dataset.keadaan = keadaan;
  el.layarAtas.dataset.mode = s.malam ? "dungeon" : "kamar";

  if (s.malam) {
    if (!el.caption.textContent) el.caption.textContent = TEKS_AWAL_DUNGEON;
  } else {
    dungeonTampil = 0;
    el.panggung.replaceChildren();
    el.caption.textContent = "";
  }

  const sumber = keadaan === "tidur" ? GAMBAR_GULTOM.tidur : GAMBAR_GULTOM.rebahan;
  if (el.gambarGultom.getAttribute("src") !== sumber) {
    el.gambarGultom.hidden = false;
    el.gambarGultom.src = sumber;
  }
}

function renderHud() {
  el.hud.replaceChildren();

  if (s.malam) {
    const ms = durasiMalamMs();
    const jam = jamTidur(ms);
    const ditemui = kejadianTerlihat(Math.min(ms, MAKS_MALAM_JAM * JAM_MS)).length;

    const chips = document.createElement("div");
    chips.className = "chips";
    const tahap = document.createElement("span");
    tahap.className = "chip tahap";
    tahap.textContent = tahapTidur(jam);
    const jamChip = document.createElement("span");
    jamChip.className = "chip";
    jamChip.textContent = `${jam.toFixed(1)} jam · ${ditemui}/${MAKS_KEJADIAN} kejadian`;
    chips.append(tahap, jamChip);

    el.hud.append(chips, bilahKemajuan(Math.min(100, (jam / TIDUR_PENUH_JAM) * 100)));

    const aksi = document.createElement("div");
    aksi.className = "aksi-dungeon";
    if (ms < JEDA_BATAL_MS) aksi.append(buatTombol("Batalkan", batalkan, "sekunder", false));
    aksi.append(buatTombol("Sudah Bangun", sudahBangun, "utama", jam < MIN_BANGUN_JAM));
    el.hud.append(aksi);

    if (ms < JEDA_BATAL_MS) {
      const sisa = Math.ceil((JEDA_BATAL_MS - ms) / 1000);
      el.hud.append(paragraf(`Belum siap tidur? Batalkan selama ${sisa} detik.`, "kecil"));
    } else if (jam < MIN_BANGUN_JAM) {
      el.hud.append(paragraf(`Bangun aktif setelah ${MIN_BANGUN_JAM} jam tidur.`, "kecil"));
    }
    return;
  }

  if (s.tanggalJurnal === hariIni() && s.jurnal) {
    el.hud.append(paragraf("Pagi. Jurnal semalam sudah siap di tab Jurnal."));
    return;
  }

  if (s.tanggalMalam === hariIni()) {
    el.hud.append(paragraf("Malam hari ini sudah selesai. Sampai besok."));
    return;
  }

  el.hud.append(
    paragraf("Selamat malam", "judul"),
    paragraf("Gultom sudah menunggu di kasur. Pahlawanmu menunggu di gerbang mimpi.", "kecil")
  );
  const baris = document.createElement("div");
  baris.className = "baris-tombol";
  baris.append(
    buatTombol("Belum bisa tidur?", datangiGultom, "sekunder", false),
    buatTombol("Ke kasur", bukaKasur, "utama", false)
  );
  el.hud.append(baris);
}

function panelInventori() {
  const kisi = document.createElement("div");
  kisi.className = "kisi";
  for (const id of Object.keys(BOOST)) {
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.append(
      paragraf(BOOST[id].nama, "nama"),
      paragraf(`Jumlah: ${s.inventori[id] || 0}`, "jumlah"),
      paragraf(BOOST[id].efek, "efek")
    );
    kisi.append(slot);
  }
  return [paragraf("Boost untuk tidur", "judul"), kisi, paragraf("Boost dipakai dari menu kasur.", "kecil")];
}

function panelAvatar() {
  const avatar = document.createElement("div");
  avatar.className = "avatar-kotak";
  avatar.textContent = "Avatar mimpi akan tampil di sini";

  const kisi = document.createElement("div");
  kisi.className = "perlengkapan";
  for (const nama of ["Kepala", "Badan", "Tangan", "Aksesori"]) {
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.append(paragraf(nama, "nama"), paragraf("Kosong", "efek"));
    kisi.append(slot);
  }

  return [
    avatar,
    paragraf("Perlengkapan", "judul"),
    kisi,
    paragraf(`Pakaian: ${s.outfit}. Ganti di lemari.`, "kecil"),
  ];
}

function panelJurnal() {
  if (!s.jurnal) {
    return [paragraf("Belum ada jurnal. Bangun pagi untuk membacanya.", "kecil")];
  }
  const kertas = document.createElement("div");
  kertas.className = "jurnal";
  jurnalNodes(s.jurnal).forEach((n) => kertas.append(n));
  return [kertas];
}

function renderPanel() {
  el.tab.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tabAktif)));
  el.panel.replaceChildren();
  let isi;
  if (tabAktif === "avatar") isi = panelAvatar();
  else if (tabAktif === "jurnal") isi = panelJurnal();
  else isi = panelInventori();
  el.panel.append(...isi);
}

function renderKoin() {
  el.koin.textContent =
    `Koin ${s.koin} · Relik ${s.relik} · Dream Meadow ${s.dreamMeadow} · Hari ke-${s.streak}` +
    (UJI ? " · mode uji" : "");
}

function render() {
  renderKamar();
  renderHud();
  renderPanel();
  renderKoin();
}

// ---------- wiring ----------

el.gambarGultom.addEventListener("error", () => {
  el.gambarGultom.hidden = true;
});
el.tutupLembar.addEventListener("click", tutupLembar);
el.gelembung.addEventListener("click", () => {
  el.gelembung.hidden = true;
});
el.tab.forEach((b) =>
  b.addEventListener("click", () => {
    tabAktif = b.dataset.tab;
    renderPanel();
  })
);
document.querySelectorAll("[data-aksi]").forEach((b) =>
  b.addEventListener("click", () => aksiTitik(b.dataset.aksi))
);

// ---------- mulai ----------

buatKunang();
pastikanJadwal();
cekMalamOtomatis();
render();

// Setiap detik: cek malam otomatis, tampilkan kejadian yang sudah waktunya.
let detak = 0;
setInterval(() => {
  if (!s.malam) return;
  cekMalamOtomatis();
  if (!s.malam) return;
  updateDungeon();
  detak += 1;
  if (detak % 5 === 0) renderHud();
}, 1000);
