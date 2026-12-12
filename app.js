/* =========================================================
   MedDeck DZ — application logic
   No dependencies · works from file:// · data-driven
   ========================================================= */
(function () {
  "use strict";

  var DATA = window.COURS_DATA || {};
  var COURS = DATA.cours || [];
  var EXAMS = DATA.exams || [];
  var MODULES = DATA.modules || [];
  var MOD = MODULES[0] || {
    id: "medecine-legale",
    titre: "Médecine légale & droit médical",
    sousTitre: "6e année médecine",
    description: "Cours, cartes, QCM et examens corrigés.",
    couleur: "#14b8a6",
    icone: "scale"
  };

  var NS = "http://www.w3.org/2000/svg";
  var app = document.getElementById("view");
  var crumbsEl = document.getElementById("crumbs");
  var toastEl = document.getElementById("toast");
  var footNote = document.getElementById("foot-note");

  var TABS = [
    ["apercu", "Aperçu", "chart"],
    ["cartes", "Cartes", "layers"],
    ["mindmap", "Carte mentale", "map"],
    ["resumes", "Résumés", "book"],
    ["qcm", "QCM · QCS · QROC", "help"],
    ["examens", "Examens", "clipboard"],
    ["stats", "Statistiques", "activity"],
    ["anki", "Deck Anki", "download"]
  ];

  /* ============================ HELPERS ============================ */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ").trim();
  }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hexA(hex, a) {
    var h = String(hex || "#14b8a6").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function shade(hex, amt) {
    var h = String(hex || "#14b8a6").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    var r = clamp(((n >> 16) & 255) + amt, 0, 255);
    var g = clamp(((n >> 8) & 255) + amt, 0, 255);
    var b = clamp((n & 255) + amt, 0, 255);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function dayKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function timeAgo(ts) {
    var d = Math.round((Date.now() - ts) / 1000);
    if (d < 60) return "à l'instant";
    if (d < 3600) return "il y a " + Math.floor(d / 60) + " min";
    if (d < 86400) return "il y a " + Math.floor(d / 3600) + " h";
    if (d < 172800) return "hier";
    return new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ============================ ICONS ============================ */
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    sun: '<circle cx="12" cy="12" r="4.5"/><line x1="12" y1="1.5" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22.5"/><line x1="1.5" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22.5" y2="12"/><line x1="4.2" y1="4.2" x2="6" y2="6"/><line x1="18" y1="18" x2="19.8" y2="19.8"/><line x1="19.8" y1="4.2" x2="18" y2="6"/><line x1="6" y1="18" x2="4.2" y2="19.8"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    arrow: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    award: '<circle cx="12" cy="8" r="6"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    scale: '<path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7 2 14h6z"/><path d="M19 7l-3 7h6z"/><path d="M8 21h8"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    chevron: '<polyline points="9 18 15 12 9 6"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.book) + '</svg>';
  }

  /* ============================ STORAGE ============================ */
  function readJSON(k, fb) {
    try { var v = localStorage.getItem(k); return v == null ? fb : JSON.parse(v); }
    catch (e) { return fb; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* file:// may block */ }
  }
  function loadStats() {
    var s = readJSON("meddeck.stats", null);
    if (!s || typeof s !== "object") s = {};
    if (!s.sessions) s.sessions = [];
    if (!s.cardsSeen) s.cardsSeen = {};
    if (!s.exams) s.exams = {};
    return s;
  }
  var STATS = loadStats();
  function saveStats() { writeJSON("meddeck.stats", STATS); }

  var savedCours = Number(readJSON("meddeck.cours", 0));
  var state = {
    cours: (isFinite(savedCours) && COURS[savedCours]) ? savedCours : 0,
    card: 0,
    revealed: false,
    order: null,
    search: "",
    quiz: null,
    quizTimer: null,
    exam: null,
    mind: null
  };

  function currentCours() { return COURS[state.cours] || COURS[0]; }
  function totalCards() { return COURS.reduce(function (n, c) { return n + (c.cartes || []).length; }, 0); }
  function totalQuestions() { return COURS.reduce(function (n, c) { return n + (c.qcm || []).length; }, 0); }
  function seenCount(c) { return Object.keys(STATS.cardsSeen[c.id] || {}).length; }
  function totalSeen() {
    return COURS.reduce(function (n, c) { return n + Math.min(seenCount(c), (c.cartes || []).length); }, 0);
  }
  function globalPct() { return pct(totalSeen(), totalCards()); }
  function markSeen(cid, idx) {
    var m = STATS.cardsSeen[cid] || (STATS.cardsSeen[cid] = {});
    if (!m[idx]) { m[idx] = 1; saveStats(); }
  }
  function streakDays() {
    var set = {};
    STATS.sessions.forEach(function (s) { set[dayKey(s.at)] = 1; });
    var d = new Date();
    if (!set[dayKey(d.getTime())]) {
      d.setDate(d.getDate() - 1);
      if (!set[dayKey(d.getTime())]) return 0;
    }
    var n = 0;
    while (set[dayKey(d.getTime())]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function todayQuestions() {
    var k = dayKey(Date.now());
    return STATS.sessions.reduce(function (n, s) {
      return n + (dayKey(s.at) === k ? (s.questions || 0) : 0);
    }, 0);
  }
  function weekly() {
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var k = dayKey(d.getTime()), n = 0;
      STATS.sessions.forEach(function (s) { if (dayKey(s.at) === k) n += (s.questions || 0); });
      out.push({
        label: d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", ""),
        n: n
      });
    }
    return out;
  }
  function globalAccuracy() {
    var t = 0, c = 0;
    STATS.sessions.forEach(function (s) { t += s.total || 0; c += s.correct || 0; });
    return t ? Math.round(c / t * 100) : null;
  }
  function coursStats(c) {
    var q = 0, ok = 0;
    STATS.sessions.forEach(function (s) {
      var b = s.byCours && s.byCours[c.id];
      if (b) { q += b.total || 0; ok += b.correct || 0; }
    });
    return {
      seen: seenCount(c),
      total: (c.cartes || []).length,
      questions: q,
      ok: ok,
      accuracy: q ? Math.round(ok / q * 100) : null
    };
  }
  function recordSession(s) {
    s.at = Date.now();
    s.id = "s" + s.at + "-" + Math.random().toString(36).slice(2, 7);
    s.questions = s.questions == null ? (s.total || 0) : s.questions;
    s.percent = s.total ? Math.round(s.correct / s.total * 100) : 0;
    STATS.sessions.unshift(s);
    if (STATS.sessions.length > 400) STATS.sessions.length = 400;
    if (s.type === "exam" && s.examId) {
      var e = STATS.exams[s.examId] || (STATS.exams[s.examId] = { best: 0, attempts: 0 });
      e.attempts = (e.attempts || 0) + 1;
      e.last = s.percent;
      e.best = Math.max(e.best || 0, s.percent);
    }
    saveStats();
  }
  function moduleSummary() {
    return {
      cours: COURS.length,
      cartes: totalCards(),
      questions: totalQuestions(),
      exams: EXAMS.length,
      seen: totalSeen(),
      pct: globalPct()
    };
  }

  /* ============================ ILLUSTRATIONS ============================ */
  var CAPTIONS = {
    wounds: "Schéma — plaie tranchante (linéaire, bords nets) et plaie contuse (bords irréguliers).",
    certificates: "Schéma — un certificat médical : examen réel, description, signature et cachet.",
    death: "Schéma — certificat de décès et mention d'un obstacle médico-légal.",
    law: "Schéma — la balance de la justice : texte, preuve, décision.",
    abortion: "Schéma — ITG : conditions légales, avis préalable et établissement public.",
    asphyxia: "Schéma — asphyxie mécanique : lien, lésions du cou, pétéchies.",
    sexual: "Schéma — prélèvements médico-légaux et consentement de la victime.",
    responsibility: "Schéma — faute, dommage et lien de causalité.",
    default: "Schéma — repères essentiels du cours."
  };
  var ART = {
    wounds:
      '<rect class="panel" x="10" y="12" width="216" height="112" rx="12"/>' +
      '<rect class="panel" x="254" y="12" width="216" height="112" rx="12"/>' +
      '<path class="soft" d="M30 44h176v52H30z"/>' +
      '<path class="soft" d="M274 44h176v52H274z"/>' +
      '<path class="accent" d="M104 40l9 60"/>' +
      '<path class="soft" d="M150 28l26-8v6l-24 10z"/>' +
      '<path class="accent" d="M338 40l-5 14 8 8-9 10 7 12-3 16"/>' +
      '<circle class="bruise" cx="358" cy="74" r="7"/><circle class="bruise" cx="370" cy="88" r="5"/>' +
      '<circle class="bruise" cx="348" cy="92" r="4"/>' +
      '<text class="label" x="118" y="118" text-anchor="middle">TRANCHANTE · BORDS NETS</text>' +
      '<text class="label" x="362" y="118" text-anchor="middle">CONTUSE · IRRÉGULIÈRE</text>',
    certificates:
      '<rect class="panel" x="118" y="8" width="222" height="122" rx="10"/>' +
      '<path class="soft" d="M118 34h222"/>' +
      '<rect class="soft-fill" x="138" y="46" width="112" height="7" rx="3"/>' +
      '<rect class="soft-fill" x="138" y="62" width="150" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="138" y="74" width="132" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="138" y="86" width="142" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="138" y="98" width="88" height="5" rx="2.5"/>' +
      '<text class="label-strong" x="150" y="26">CERTIFICAT MÉDICAL</text>' +
      '<circle class="accent" cx="306" cy="98" r="17"/>' +
      '<path class="accent" d="M298 98l5 6 10-12"/>' +
      '<path class="accent" d="M340 20l28 28-8 8-28-28z"/>' +
      '<path class="soft" d="M362 56l8-8"/>' +
      '<text class="label" x="228" y="126" text-anchor="middle">EXAMEN RÉEL · SIGNATURE · CACHET</text>',
    death:
      '<rect class="panel" x="72" y="10" width="216" height="118" rx="10"/>' +
      '<path class="soft" d="M72 38h216"/>' +
      '<text class="label-strong" x="88" y="29">CERTIFICAT DE DÉCÈS</text>' +
      '<rect class="soft-fill" x="92" y="50" width="130" height="6" rx="3"/>' +
      '<rect class="soft-fill" x="92" y="64" width="160" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="92" y="76" width="120" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="92" y="88" width="150" height="5" rx="2.5"/>' +
      '<roundrect class="danger-fill" x="250" y="70" width="118" height="30" rx="6"/>' +
      '<text class="danger-label" x="309" y="89" text-anchor="middle">OBSTACLE MÉDICO-LÉGAL</text>' +
      '<path class="soft" d="M340 22h70v86h-70z"/>' +
      '<rect class="soft-fill" x="352" y="36" width="46" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="352" y="48" width="38" height="5" rx="2.5"/>' +
      '<text class="label" x="375" y="120" text-anchor="middle">PERMIS D’INHUMER</text>',
    law:
      '<path class="ln" d="M240 34v82"/><path class="ln" d="M170 42h140"/>' +
      '<path class="ln" d="M240 116h-42"/><path class="ln" d="M240 116h42"/>' +
      '<circle class="accent" cx="240" cy="30" r="5"/>' +
      '<path class="soft" d="M158 44v32"/><path class="soft" d="M182 44v32"/>' +
      '<path class="soft" d="M298 44v32"/><path class="soft" d="M322 44v32"/>' +
      '<path class="accent" d="M146 78q24 26 48 0z"/>' +
      '<path class="accent" d="M286 78q24 26 48 0z"/>' +
      '<text class="label" x="170" y="128" text-anchor="middle">TEXTE</text>' +
      '<text class="label" x="240" y="128" text-anchor="middle">PREUVE</text>' +
      '<text class="label" x="310" y="128" text-anchor="middle">DÉCISION</text>',
    abortion:
      '<rect class="panel" x="104" y="8" width="188" height="122" rx="10"/>' +
      '<rect class="soft-fill" x="146" y="14" width="104" height="12" rx="6"/>' +
      '<text class="label-strong" x="198" y="48" text-anchor="middle">ITG · CONDITIONS</text>' +
      '<circle class="accent" cx="130" cy="66" r="5"/><path class="accent" d="M127 66l2 3 5-6"/>' +
      '<rect class="soft-fill" x="146" y="62" width="118" height="5" rx="2.5"/>' +
      '<circle class="accent" cx="130" cy="86" r="5"/><path class="accent" d="M127 86l2 3 5-6"/>' +
      '<rect class="soft-fill" x="146" y="82" width="98" height="5" rx="2.5"/>' +
      '<circle class="accent" cx="130" cy="106" r="5"/><path class="accent" d="M127 106l2 3 5-6"/>' +
      '<rect class="soft-fill" x="146" y="102" width="110" height="5" rx="2.5"/>' +
      '<rect class="accent-fill" x="330" y="40" width="64" height="26" rx="13" opacity=".16"/>' +
      '<rect class="accent" x="330" y="40" width="64" height="26" rx="13"/>' +
      '<path class="accent" d="M346 53h16M354 45v16"/>' +
      '<text class="label" x="362" y="84" text-anchor="middle">DANGER VITAL</text>' +
      '<text class="label" x="362" y="98" text-anchor="middle">AVIS PRÉALABLE</text>' +
      '<text class="label" x="362" y="112" text-anchor="middle">AUTRE MÉDECIN</text>',
    asphyxia:
      '<path class="soft" d="M200 18c-12 26-10 40 0 58v42"/>' +
      '<path class="soft" d="M280 18c12 26 10 40 0 58v42"/>' +
      '<path class="ln" d="M198 64h84"/>' +
      '<circle class="accent" cx="292" cy="64" r="7"/>' +
      '<path class="accent" d="M299 58l14-8"/>' +
      '<circle class="bruise" cx="218" cy="72" r="3"/><circle class="bruise" cx="232" cy="80" r="2.5"/>' +
      '<circle class="bruise" cx="248" cy="72" r="3"/><circle class="bruise" cx="262" cy="82" r="2.5"/>' +
      '<circle class="bruise" cx="224" cy="90" r="2.2"/><circle class="bruise" cx="256" cy="92" r="2.2"/>' +
      '<text class="label" x="240" y="126" text-anchor="middle">LIGATURE · LÉSIONS · PÉTÉCHIES</text>',
    sexual:
      '<path class="panel" d="M78 24l50-14 50 14v50c0 32-26 48-50 56-24-8-50-24-50-56z"/>' +
      '<path class="accent" d="M128 46v38M109 65h38"/>' +
      '<rect class="panel" x="242" y="26" width="24" height="64" rx="8"/>' +
      '<rect class="soft-fill" x="242" y="20" width="24" height="14" rx="6"/>' +
      '<rect class="panel" x="282" y="26" width="24" height="64" rx="8"/>' +
      '<rect class="soft-fill" x="282" y="20" width="24" height="14" rx="6"/>' +
      '<rect class="panel" x="322" y="26" width="24" height="64" rx="8"/>' +
      '<rect class="soft-fill" x="322" y="20" width="24" height="14" rx="6"/>' +
      '<path class="accent" d="M254 100v8M294 100v8M334 100v8"/>' +
      '<text class="label" x="128" y="128" text-anchor="middle">CONSENTEMENT</text>' +
      '<text class="label" x="294" y="128" text-anchor="middle">PRÉLÈVEMENTS</text>',
    responsibility:
      '<circle class="panel" cx="84" cy="66" r="30"/>' +
      '<circle class="panel" cx="240" cy="66" r="30"/>' +
      '<circle class="panel" cx="396" cy="66" r="30"/>' +
      '<path class="soft" d="M116 66h92M272 66h92"/>' +
      '<path class="accent" d="M204 60l8 6-8 6M360 60l8 6-8 6"/>' +
      '<text class="label-strong" x="84" y="69" text-anchor="middle">FAUTE</text>' +
      '<text class="label-strong" x="240" y="69" text-anchor="middle">DOMMAGE</text>' +
      '<text class="label-strong" x="396" y="69" text-anchor="middle">LIEN</text>' +
      '<text class="label" x="240" y="124" text-anchor="middle">RESPONSABILITÉ CIVILE · RÉPARATION</text>',
    default:
      '<path class="soft" d="M240 34c-26-16-62-16-88 0v76c26-16 62-16 88 0 26-16 62-16 88 0V34c-26-16-62-16-88 0z"/>' +
      '<path class="ln" d="M240 34v76"/>' +
      '<rect class="soft-fill" x="170" y="50" width="46" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="170" y="66" width="54" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="170" y="82" width="38" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="266" y="50" width="54" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="266" y="66" width="44" height="5" rx="2.5"/>' +
      '<rect class="soft-fill" x="266" y="82" width="50" height="5" rx="2.5"/>' +
      '<text class="label" x="240" y="128" text-anchor="middle">COURS · RÉSUMÉ · À RETENIR</text>'
  };
  function guessArt(q, c) {
    if (q && q.illustration) return q.illustration;
    var code = c ? c.code : "";
    var t = norm((q && q.enonce || "") + " " + (q && q.explication || ""));
    if (code === "C04" || code === "C10") return "wounds";
    if (code === "C05" || code === "C12") return "certificates";
    if (code === "C06") return "asphyxia";
    if (code === "C07") return "sexual";
    if (code === "C11") return "abortion";
    if (code === "C13") return "responsibility";
    if (code === "C17" || code === "A01" || code === "C08") return "law";
    if (/noyade|strangul|asphyx|pendaison|hyoide/.test(t)) return "asphyxia";
    if (/avortement|itg|grossesse/.test(t)) return "abortion";
    if (/sexuel|viol|sperme|adn|prelevement/.test(t)) return "sexual";
    if (/deces|cadaver|mort|inhum|thanat|autopsie|obstacle/.test(t)) return "death";
    if (/plaie|contusion|blessure|arme|projectile|ecchymose|fracture/.test(t)) return "wounds";
    if (/responsabil|faute|dommage|prejudice/.test(t)) return "responsibility";
    if (/certificat|dossier|secret|information|consentement|ordonnance/.test(t)) return "certificates";
    if (/tribunal|cour|juridiction|loi|article|code|requisition|expertise|magistrat/.test(t)) return "law";
    return "default";
  }
  function art(kind) {
    var k = ART[kind] ? kind : "default";
    return '<figure class="art"><svg viewBox="0 0 480 140" role="img" aria-label="' +
      esc(CAPTIONS[k]) + '">' + ART[k] + '</svg><figcaption>' + esc(CAPTIONS[k]) + '</figcaption></figure>';
  }

  /* ============================ ROUTER ============================ */
  function moduleById(id) { return id === MOD.id ? MOD : MOD; }
  function tabLabel(tab) {
    for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === tab) return TABS[i][1];
    return "Aperçu";
  }
  function routeInfo() {
    var raw = (location.hash || "").replace(/^#\/?/, "");
    var parts = raw ? raw.split("/").filter(Boolean) : [];
    if (parts[0] === "m" && parts[1]) {
      var tab = "apercu";
      for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === parts[2]) tab = parts[2];
      return { name: "module", module: moduleById(parts[1]), tab: tab, examId: parts[3] || null };
    }
    return { name: "home" };
  }
  function setCrumbs(items) {
    if (!crumbsEl) return;
    crumbsEl.innerHTML = items.map(function (it, i) {
      var last = i === items.length - 1;
      if (last) return '<span class="here">' + esc(it.label) + '</span>';
      return '<a href="' + it.href + '">' + esc(it.label) + '</a><span class="sep">/</span>';
    }).join("");
  }
  function render(scroll) {
    if (state.quizTimer) { clearInterval(state.quizTimer); state.quizTimer = null; }
    state.quiz = null;
    state.exam = null;
    var r = routeInfo();
    if (r.name === "home") {
      setCrumbs([{ label: "Accueil" }]);
      renderHome();
    } else {
      var cr = [{ label: "Accueil", href: "#/" }, { label: r.module.titre, href: "#/m/" + r.module.id }];
      if (r.tab === "examens" && r.examId) {
        var ex = findExam(r.examId);
        if (ex) {
          setCrumbs(cr.concat([{ label: "Examens", href: "#/m/" + r.module.id + "/examens" }, { label: ex.titre }]));
          renderExamRun(ex);
          if (scroll !== false) window.scrollTo(0, 0);
          return;
        }
      }
      setCrumbs(cr.concat([{ label: tabLabel(r.tab) }]));
      renderModuleShell(r);
    }
    if (scroll !== false) window.scrollTo(0, 0);
  }
  function go(hash) {
    if (location.hash === hash) render(false);
    else location.hash = hash;
  }
  function findExam(id) {
    for (var i = 0; i < EXAMS.length; i++) if (EXAMS[i].id === id) return EXAMS[i];
    return null;
  }

  /* ============================ HOME ============================ */
  function ringHTML(p, size) {
    var r = size === "sm" ? 34 : 80;
    var c = 2 * Math.PI * r;
    var dim = size === "sm" ? 86 : 190;
    var off = c * (1 - p / 100);
    return '<div class="ring-wrap" style="width:' + dim + 'px;height:' + dim + 'px">' +
      '<svg class="ring" viewBox="0 0 190 190">' +
      '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#2dd4bf"/>' +
      '</linearGradient></defs>' +
      '<circle class="ring-bg" cx="95" cy="95" r="' + r + '"/>' +
      '<circle class="ring-fg" cx="95" cy="95" r="' + r + '" stroke-dasharray="' + c +
      '" stroke-dashoffset="' + off + '"/>' +
      '</svg><div class="ring-center"' + (size === "sm" ? ' style="gap:0"' : "") + '>' +
      '<strong' + (size === "sm" ? ' style="font-size:18px"' : "") + '>' + p + '%</strong>' +
      (size === "sm" ? "" : '<span>du programme vu</span>') +
      '</div></div>';
  }

  function kpiHTML(ico, label, val, sub) {
    return '<div class="kpi"><span class="kpi-ico">' + icon(ico) + '</span><div>' +
      '<div class="kpi-val">' + val + '</div><div class="kpi-label">' + label + '</div>' +
      (sub ? '<div class="tiny muted" style="margin-top:2px">' + sub + '</div>' : "") +
      '</div></div>';
  }

  function renderHome() {
    var m = moduleSummary();
    var qs = totalQuestions();
    app.innerHTML = '<div class="page">' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<span class="eyebrow">Révision hors ligne · sans compte</span>' +
          '<h1 class="display">Médecine légale<br>&amp; droit médical.</h1>' +
          '<p class="lead">Tout le programme en un seul endroit : cartes actives, carte mentale, résumés, QCM/QCS/QROC et examens corrigés. Tes progrès restent sur ton appareil.</p>' +
          '<div class="hero-actions">' +
            '<a class="btn primary lg" href="#/m/' + MOD.id + '">Ouvrir le module ' + icon("arrow") + '</a>' +
            '<a class="btn lg" href="#/m/' + MOD.id + '/stats">' + icon("chart") + ' Mes statistiques</a>' +
          '</div>' +
          '<div class="hero-note"><span class="dot"></span>' + sOr(m.cours) + ' cours · ' + sOr(m.cartes) + ' cartes · ' + qs + ' questions · ' + EXAMS.length + ' examens</div>' +
        '</div>' +
        '<div class="hero-side">' + ringHTML(m.pct) +
          '<div class="pill accent">' + m.seen + ' cartes déjà vues</div>' +
        '</div>' +
      '</section>' +

      '<section style="margin-top:30px">' +
        '<div class="section-head"><div><h2 class="section-title">Choisir un module</h2>' +
        '<p class="section-sub">Un seul module pour l’instant — la bibliothèque est prête à en accueillir d’autres.</p></div></div>' +
        '<div class="module-grid">' +
          '<a class="module-card" href="#/m/' + MOD.id + '" style="--mc:' + MOD.couleur + '">' +
            '<span class="module-icon">' + icon(MOD.icone || "scale") + '</span>' +
            '<div><h3>' + esc(MOD.titre) + '</h3><p>' + esc(MOD.description) + '</p></div>' +
            '<div class="module-meta">' +
              '<span class="pill">' + m.cours + ' cours</span>' +
              '<span class="pill">' + m.cartes + ' cartes</span>' +
              '<span class="pill">' + qs + ' questions</span>' +
              '<span class="pill accent">' + m.pct + '% vu</span>' +
            '</div>' +
          '</a>' +
          '<div class="module-card soon">' +
            '<span class="module-icon">' + icon("book") + '</span>' +
            '<div><h3>D’autres modules</h3><p>La structure accepte plusieurs matières. Ajoute un fichier de données et le module apparaît ici.</p></div>' +
            '<div class="module-meta"><span class="pill">bientôt</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section style="margin-top:30px">' +
        '<div class="section-head"><div><h2 class="section-title">Trois façons de réviser</h2>' +
        '<p class="section-sub">Courtes sessions, feedback immédiat, statistiques automatiques.</p></div></div>' +
        '<div class="tri-grid">' +
          '<div class="card pad"><span class="module-icon" style="--mc:#2dd4bf">' + icon("layers") + '</span>' +
            '<h3 style="margin-top:14px;font-size:17px">Cartes actives</h3>' +
            '<p class="muted small" style="margin-top:6px">Retourne la carte, marque-la comme vue et suis ta progression cours par cours.</p>' +
            '<a class="link" style="display:inline-block;margin-top:12px" href="#/m/' + MOD.id + '/cartes">Réviser →</a></div>' +
          '<div class="card pad"><span class="module-icon" style="--mc:#60a5fa">' + icon("help") + '</span>' +
            '<h3 style="margin-top:14px;font-size:17px">QCM &amp; QROC</h3>' +
            '<p class="muted small" style="margin-top:6px">167 questions du programme, correction expliquée et schémas sous chaque question.</p>' +
            '<a class="link" style="display:inline-block;margin-top:12px" href="#/m/' + MOD.id + '/qcm">S’entraîner →</a></div>' +
          '<div class="card pad"><span class="module-icon" style="--mc:#fbbf24">' + icon("clipboard") + '</span>' +
            '<h3 style="margin-top:14px;font-size:17px">Examens</h3>' +
            '<p class="muted small" style="margin-top:6px">Cas clinique et QCM type EMD, avec corrigés rédigés et auto-évaluation.</p>' +
            '<a class="link" style="display:inline-block;margin-top:12px" href="#/m/' + MOD.id + '/examens">Simuler →</a></div>' +
        '</div>' +
      '</section>' +
    '</div>';
  }
  function sOr(n) { return String(n); }

  /* ============================ MODULE SHELL ============================ */
  function moduleBanner() {
    var m = moduleSummary();
    return '<section class="module-banner" style="--mc:' + MOD.couleur + '">' +
      '<span class="module-icon">' + icon(MOD.icone || "scale") + '</span>' +
      '<div><h1>' + esc(MOD.titre) + '</h1><p>' + esc(MOD.sousTitre || "") + ' · ' + m.cours + ' cours · ' + m.cartes + ' cartes</p>' +
        '<div class="module-meta" style="margin-top:10px">' +
          '<span class="pill">' + m.questions + ' questions</span>' +
          '<span class="pill">' + EXAMS.length + ' examens corrigés</span>' +
          '<span class="pill accent">' + m.pct + '% du programme vu</span>' +
        '</div>' +
      '</div>' +
      '<div class="banner-side">' +
        '<span class="eyebrow">Progression</span>' +
        '<strong style="font-size:28px;letter-spacing:-.04em">' + m.pct + '%</strong>' +
        '<div class="progress" style="width:150px"><span style="width:' + m.pct + '%"></span></div>' +
      '</div>' +
    '</section>';
  }
  function tabsHTML(active) {
    return '<nav class="module-tabs" aria-label="Sections du module">' + TABS.map(function (t) {
      return '<a class="mtab' + (t[0] === active ? " active" : "") + '" href="#/m/' + MOD.id + '/' + t[0] + '">' +
        icon(t[2]) + esc(t[1]) + '</a>';
    }).join("") + '</nav>';
  }
  function renderModuleShell(r) {
    app.innerHTML = '<div class="page">' + moduleBanner() + tabsHTML(r.tab) + '<div id="tab-body"></div></div>';
    var body = $("#tab-body");
    if (r.tab === "cartes") { body.innerHTML = cardsHTML(); bindCards(); }
    else if (r.tab === "mindmap") { body.innerHTML = mindHTML(); bindMind(); }
    else if (r.tab === "resumes") { body.innerHTML = resumesHTML(); bindResumes(); }
    else if (r.tab === "qcm") { body.innerHTML = quizSetupHTML(); bindQuizSetup(); }
    else if (r.tab === "examens") { body.innerHTML = examsHTML(); bindExamList(); }
    else if (r.tab === "stats") { body.innerHTML = statsHTML(); bindStats(); }
    else if (r.tab === "anki") { body.innerHTML = ankiHTML(); }
    else { body.innerHTML = overviewHTML(); bindOverview(); }
  }

  /* ============================ OVERVIEW ============================ */
  function courseRowsHTML() {
    return '<div class="course-list">' + COURS.map(function (c, i) {
      var st = coursStats(c), p = pct(st.seen, st.total);
      return '<a class="course-row" href="#/m/' + MOD.id + '/cartes" data-pick="' + i + '"' +
        ' style="grid-template-columns:24px minmax(0,1fr) 110px 46px">' +
        '<span class="course-dot" style="background:' + c.couleur + ';margin-left:6px"></span>' +
        '<span style="min-width:0">' +
          '<span class="course-name" style="display:block">' + esc(c.titre) + '</span>' +
          '<span class="course-sub">' + esc(c.code) + ' · ' + st.total + ' cartes · ' + (c.qcm || []).length + ' questions' +
            (st.accuracy !== null ? ' · ' + st.accuracy + '% précision' : '') + '</span>' +
        '</span>' +
        '<span class="course-bar"><span style="width:' + p + '%;background:' + c.couleur + '"></span></span>' +
        '<span class="course-pct">' + p + '%</span>' +
      '</a>';
    }).join("") + '</div>';
  }
  function barsHTML(data) {
    var max = 1;
    data.forEach(function (d) { if (d.n > max) max = d.n; });
    return '<div class="bars">' + data.map(function (d) {
      var h = Math.max(3, Math.round(d.n / max * 100));
      return '<div class="bar-col" title="' + d.n + ' question(s)">' +
        '<div class="bar-track"><div class="bar-fill" style="height:' + h + '%"></div></div>' +
        '<span class="bar-label">' + esc(d.label) + '</span></div>';
    }).join("") + '</div>';
  }
  function activityHTML(limit) {
    var arr = STATS.sessions.slice(0, limit || 4);
    if (!arr.length) return '<div class="empty" style="padding:22px">Aucune session pour le moment.<br><span class="small">Lance un QCM pour démarrer.</span></div>';
    return '<div class="activity">' + arr.map(function (s) {
      var ico = s.type === "exam" ? "clipboard" : "help";
      var color = s.percent >= 60 ? "var(--ok)" : "var(--bad)";
      return '<div class="activity-row">' +
        '<span class="activity-ico">' + icon(ico) + '</span>' +
        '<div class="activity-txt"><strong>' + esc(s.label || s.coursTitre || "Session") + '</strong>' +
        '<span>' + timeAgo(s.at) + ' · ' + (s.questions || s.total) + ' question(s) · ' + fmtTime(s.seconds || 0) + '</span></div>' +
        '<span class="activity-score" style="color:' + color + '">' + s.percent + '%</span>' +
      '</div>';
    }).join("") + '</div>';
  }
  function examBestsHTML() {
    if (!EXAMS.length) return '<div class="empty">Aucun examen.</div>';
    return '<div class="activity">' + EXAMS.map(function (ex) {
      var b = STATS.exams[ex.id];
      return '<div class="activity-row">' +
        '<span class="activity-ico">' + icon(ex.type === "qcm" ? "help" : "clipboard") + '</span>' +
        '<div class="activity-txt"><strong>' + esc(ex.titre) + '</strong><span>' +
        (b ? b.attempts + ' tentative(s)' : 'pas encore tenté') + '</span></div>' +
        '<span class="activity-score" style="color:' + (b && b.best >= 50 ? "var(--ok)" : "var(--muted)") + '">' +
        (b ? b.best + '%' : '—') + '</span>' +
      '</div>';
    }).join("") + '</div>';
  }
  function overviewHTML() {
    var acc = globalAccuracy();
    var today = todayQuestions();
    return '<div class="kpi-grid">' +
      kpiHTML("layers", "Cartes vues", totalSeen() + ' / ' + totalCards(), globalPct() + "% du programme") +
      kpiHTML("help", "Questions répondues", String(STATS.sessions.reduce(function (n, s) { return n + (s.questions || 0); }, 0)), "toutes sessions") +
      kpiHTML("target", "Précision", acc === null ? "—" : acc + "%", "moyenne pondérée") +
      kpiHTML("flame", "Série", streakDays() + " j", "jours consécutifs") +
    '</div>' +
    '<div class="overview-grid" style="margin-top:16px">' +
      '<div class="stack">' +
        '<section class="card pad">' +
          '<div class="section-head"><div><h2 class="section-title">Progression par cours</h2>' +
          '<p class="section-sub">Clique sur un cours pour ouvrir ses cartes.</p></div>' +
          '<a class="link" href="#/m/' + MOD.id + '/cartes">Tout réviser</a></div>' +
          courseRowsHTML() +
        '</section>' +
        '<section class="card pad">' +
          '<div class="section-head"><div><h2 class="section-title">Activité des 7 derniers jours</h2>' +
          '<p class="section-sub">Nombre de questions traitées par jour.</p></div></div>' +
          barsHTML(weekly()) +
        '</section>' +
      '</div>' +
      '<div class="stack">' +
        '<section class="card pad">' +
          '<div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Objectif du jour</h2>' +
          '<span class="pill">' + today + ' / 20</span></div>' +
          '<div class="progress" style="height:8px"><span style="width:' + Math.min(100, today / 20 * 100) + '%"></span></div>' +
          '<p class="tiny muted" style="margin-top:9px">' + (today >= 20 ? "Objectif atteint, continue comme ça." : "Encore " + (20 - today) + " question(s) pour valider la journée.") + '</p>' +
          '<div class="row" style="margin-top:14px">' +
            '<button class="btn primary" type="button" data-quick-quiz>' + icon("play") + ' Session rapide</button>' +
            '<a class="btn" href="#/m/' + MOD.id + '/examens">Examens</a>' +
          '</div>' +
        '</section>' +
        '<section class="card pad">' +
          '<div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Dernière activité</h2>' +
          '<a class="link" href="#/m/' + MOD.id + '/stats">Tout voir</a></div>' +
          activityHTML(4) +
        '</section>' +
        '<section class="card pad">' +
          '<div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Meilleurs scores</h2></div>' +
          examBestsHTML() +
        '</section>' +
      '</div>' +
    '</div>';
  }
  function bindOverview() {
    $$("[data-pick]").forEach(function (a) {
      a.addEventListener("click", function () {
        state.cours = Number(a.getAttribute("data-pick")) || 0;
        state.card = 0; state.revealed = false; state.order = null;
        writeJSON("meddeck.cours", state.cours);
      });
    });
    var q = $("[data-quick-quiz]");
    if (q) q.addEventListener("click", function () {
      startQuiz({ coursIdx: "all", type: "all", count: 10, shuffle: true, mode: "quiz" });
    });
  }

  /* ============================ CARDS ============================ */
  function deckCards() {
    var c = currentCours();
    if (!c) return [];
    if (!state.order || state.order.coursId !== c.id || state.order.cards.length !== c.cartes.length) {
      state.order = { coursId: c.id, cards: c.cartes.map(function (_, i) { return i; }) };
    }
    return state.order.cards.map(function (i) { return c.cartes[i]; });
  }
  function cardsHTML() {
    return '<div class="study-layout">' +
      '<aside class="study-side">' +
        '<label class="searchbox">' + icon("search") +
          '<input id="cours-search" type="search" placeholder="Rechercher un cours…" value="' + esc(state.search) + '" aria-label="Rechercher un cours">' +
        '</label>' +
        '<div class="cours-list" id="cours-list"></div>' +
        '<div class="sidebar-foot">' + COURS.length + ' cours · ' + totalCards() + ' cartes · ' + globalPct() + '% vues</div>' +
      '</aside>' +
      '<div class="study-main">' +
        '<div class="study-top">' +
          '<span class="title" id="deck-name"></span>' +
          '<span class="counter" id="card-position"></span>' +
          '<span class="spacer"></span>' +
          '<button class="btn sm" type="button" id="shuffle">' + icon("shuffle") + ' Mélanger</button>' +
        '</div>' +
        '<div class="progress"><span id="card-progress"></span></div>' +
        '<div class="flip" id="flip" role="button" tabindex="0" aria-label="Retourner la carte">' +
          '<div class="flip-inner">' +
            '<div class="face front"><span class="face-label">Question</span><div class="face-body" id="front-text"></div>' +
              '<span class="face-hint">Clique pour révéler la réponse</span></div>' +
            '<div class="face back"><span class="face-label alt">Réponse</span><div class="face-body" id="back-text"></div>' +
              '<span class="face-hint" id="back-source"></span></div>' +
          '</div>' +
        '</div>' +
        '<div class="tag-row" id="back-tags"></div>' +
        '<div class="card-actions">' +
          '<button class="btn" type="button" id="prev">← Précédent</button>' +
          '<button class="btn primary" type="button" id="reveal"></button>' +
          '<button class="btn" type="button" id="next">Suivant →</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function renderCoursSidebar() {
    var wrap = $("#cours-list");
    if (!wrap) return;
    var f = norm(state.search);
    wrap.innerHTML = "";
    COURS.forEach(function (c, i) {
      if (f && norm(c.titre + " " + c.module + " " + c.code).indexOf(f) === -1) return;
      var b = el("button", "cours-item" + (i === state.cours ? " active" : ""));
      b.type = "button";
      var dot = el("span", "cd");
      dot.style.background = c.couleur;
      var txt = el("span", "ct");
      txt.appendChild(el("strong", null, esc(c.titre)));
      var st = coursStats(c);
      txt.appendChild(el("small", null, esc(c.code) + " · " + st.total + " cartes · " + pct(st.seen, st.total) + "%"));
      b.appendChild(dot); b.appendChild(txt);
      b.addEventListener("click", function () { selectCours(i); });
      wrap.appendChild(b);
    });
    if (!wrap.children.length) wrap.appendChild(el("div", "empty", "Aucun cours ne correspond."));
  }
  function selectCours(i) {
    state.cours = i; state.card = 0; state.revealed = false; state.order = null;
    writeJSON("meddeck.cours", i);
    renderCoursSidebar();
    paintCard();
  }
  function paintCard() {
    var c = currentCours();
    var cards = deckCards();
    var card = cards[state.card];
    var name = $("#deck-name");
    if (name) {
      name.textContent = c ? c.titre : "";
      if (c) { name.style.color = c.couleur; }
    }
    if (!card) {
      $("#front-text").textContent = "Aucune carte.";
      $("#back-text").textContent = "";
      $("#reveal").textContent = "Afficher la réponse";
      return;
    }
    state.card = clamp(state.card, 0, cards.length - 1);
    card = cards[state.card];
    $("#flip").classList.toggle("flipped", state.revealed);
    $("#front-text").innerHTML = card.q;
    $("#back-text").innerHTML = card.a;
    var tags = $("#back-tags");
    tags.innerHTML = "";
    (card.tags || []).forEach(function (t) { tags.appendChild(el("span", "tag", esc(t))); });
    var src = $("#back-source");
    if (src) src.textContent = (c ? c.code + " · " + c.titre : "");
    $("#card-position").textContent = (state.card + 1) + " / " + cards.length;
    var pr = $("#card-progress");
    if (pr) pr.style.width = ((state.card + 1) / cards.length * 100) + "%";
    $("#reveal").innerHTML = state.revealed
      ? 'Cacher la réponse <kbd>Espace</kbd>'
      : 'Afficher la réponse <kbd>Espace</kbd>';
    $("#prev").disabled = state.card === 0;
    $("#next").disabled = state.card === cards.length - 1;
  }
  function flipCard() {
    state.revealed = !state.revealed;
    if (state.revealed) {
      var c = currentCours();
      var cards = deckCards();
      if (c && cards[state.card] && state.order) markSeen(c.id, state.order.cards[state.card]);
    }
    paintCard();
  }
  function stepCard(delta) {
    var cards = deckCards();
    var t = state.card + delta;
    if (t < 0 || t >= cards.length) return;
    state.card = t; state.revealed = false;
    paintCard();
  }
  function shuffleDeck() {
    var c = currentCours();
    if (!c) return;
    var idx = c.cartes.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    state.order = { coursId: c.id, cards: idx };
    state.card = 0; state.revealed = false;
    paintCard();
  }
  function bindCards() {
    renderCoursSidebar();
    paintCard();
    var search = $("#cours-search");
    if (search) search.addEventListener("input", function () { state.search = search.value; renderCoursSidebar(); });
    $("#flip").addEventListener("click", flipCard);
    $("#flip").addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); flipCard(); }
    });
    $("#reveal").addEventListener("click", flipCard);
    $("#prev").addEventListener("click", function () { stepCard(-1); });
    $("#next").addEventListener("click", function () { stepCard(1); });
    $("#shuffle").addEventListener("click", shuffleDeck);
  }

  /* ============================ MIND MAP ============================ */
  function mindHTML() {
    return '<div class="mind-head">' +
      '<div><h2 class="section-title">Carte mentale</h2><p class="section-sub" id="mind-title"></p></div>' +
      '<div class="mind-tools"><select id="mind-select" class="select" aria-label="Choisir un cours"></select>' +
      '<button class="btn sm" type="button" id="mind-reset">' + icon("refresh") + ' Réinitialiser</button></div>' +
    '</div>' +
    '<div class="mind-shell"><svg id="mind" role="img" aria-label="Carte mentale du cours"></svg>' +
      '<div class="mind-legend" id="mind-legend"></div></div>' +
    '<p class="tiny muted" style="margin-top:10px">Molette pour zoomer · glisser pour déplacer · cliquer sur une branche pour l’isoler.</p>';
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function shortLabel(s, n) {
    s = String(s || "");
    return s.length > n ? s.slice(0, n - 1) + "…" : s;
  }
  function drawMind() {
    var svg = $("#mind");
    if (!svg) return;
    var c = currentCours();
    var mm = c && c.mindmap;
    $("#mind-title").textContent = mm ? (mm.centre || c.titre) : "Aucune carte mentale pour ce cours.";
    svg.innerHTML = "";
    if (!mm) return;

    var W = 1200, H = 820;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var defs = svgEl("defs");
    svg.appendChild(defs);
    var vp = svgEl("g", { id: "mind-vp" });
    svg.appendChild(vp);

    var cx = W / 2, cy = H / 2;
    var branches = mm.branches || [];
    var n = branches.length || 1;
    var legend = $("#mind-legend");
    legend.innerHTML = "";

    branches.forEach(function (br, bi) {
      var color = br.couleur || c.couleur;
      var angle = -Math.PI / 2 + (bi * 2 * Math.PI) / n;
      var rBr = 205;
      var bx = cx + Math.cos(angle) * rBr;
      var by = cy + Math.sin(angle) * rBr;
      var g = svgEl("g", { "class": "mind-g branch-g" });
      g.dataset.branch = String(bi);

      g.appendChild(svgEl("path", {
        "class": "mind-link",
        d: "M" + cx + "," + cy + " Q" + ((cx + bx) / 2 + Math.cos(angle + Math.PI / 2) * 28) + "," +
          ((cy + by) / 2 + Math.sin(angle + Math.PI / 2) * 28) + " " + bx + "," + by,
        stroke: color, "stroke-width": 3.4, opacity: 0.55
      }));

      var bw = Math.max(152, Math.min(240, String(br.titre).length * 8.2 + 38));
      var bh = 46;
      var bNode = svgEl("g", { "class": "mind-node branch" });
      bNode.appendChild(svgEl("rect", {
        x: bx - bw / 2, y: by - bh / 2, width: bw, height: bh, rx: 14, ry: 14, fill: color
      }));
      var bt = svgEl("text", { x: bx, y: by + 5, "text-anchor": "middle", fill: "#ffffff" });
      bt.textContent = shortLabel(br.titre, 28);
      bNode.appendChild(bt);
      g.appendChild(bNode);

      var kids = br.enfants || [];
      var spread = Math.min(1.2, 0.52 + kids.length * 0.12);
      kids.forEach(function (kid, ki) {
        var a = kids.length === 1 ? angle : angle - spread / 2 + (spread * ki) / (kids.length - 1);
        var rChild = 400;
        var kx = cx + Math.cos(a) * rChild;
        var ky = cy + Math.sin(a) * rChild;
        g.appendChild(svgEl("path", {
          "class": "mind-link",
          d: "M" + bx + "," + by + " Q" + ((bx + kx) / 2 + Math.cos(a - Math.PI / 2) * 18) + "," +
            ((by + ky) / 2 + Math.sin(a - Math.PI / 2) * 18) + " " + kx + "," + ky,
          stroke: color, "stroke-width": 2, opacity: 0.38
        }));
        var label = shortLabel(kid.titre, 27);
        var kw = Math.max(132, Math.min(230, label.length * 6.9 + 36));
        var kh = 38;
        var kNode = svgEl("g", { "class": "mind-node leaf" });
        var tip = svgEl("title");
        tip.textContent = kid.titre + (kid.detail ? " — " + kid.detail : "");
        kNode.appendChild(tip);
        kNode.appendChild(svgEl("rect", {
          x: kx - kw / 2, y: ky - kh / 2, width: kw, height: kh, rx: 11, ry: 11,
          fill: "#ffffff", stroke: color, "stroke-width": 1.4
        }));
        kNode.appendChild(svgEl("rect", {
          x: kx - kw / 2 + 1, y: ky - kh / 2 + 1, width: 5, height: kh - 2, rx: 3, ry: 3, fill: color
        }));
        var kt = svgEl("text", { x: kx + 5, y: ky + 4.5, "text-anchor": "middle" });
        kt.textContent = label;
        kNode.appendChild(kt);
        g.appendChild(kNode);
      });

      g.addEventListener("mouseenter", function () { focusBranch(svg, bi); });
      g.addEventListener("mouseleave", function () { if (!state.mind || !state.mind.pinned) clearFocus(svg); });
      g.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (!state.mind) state.mind = { pinned: null };
        state.mind.pinned = state.mind.pinned === bi ? null : bi;
        if (state.mind.pinned === null) clearFocus(svg); else focusBranch(svg, bi);
      });
      vp.appendChild(g);

      var li = el("div", "legend-item");
      var sw = el("i");
      sw.style.background = color;
      li.appendChild(sw);
      li.appendChild(document.createTextNode(br.titre));
      legend.appendChild(li);
    });

    var centreG = svgEl("g", { "class": "mind-g" });
    var cLabel = shortLabel(mm.centre || c.titre, 32);
    var cw = Math.max(240, Math.min(420, cLabel.length * 10 + 60));
    var ch = 66;
    var gradId = "grad-centre";
    var grad = svgEl("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "1", y2: "1" });
    grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": c.couleur }));
    grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": shade(c.couleur, -28) }));
    defs.appendChild(grad);
    centreG.appendChild(svgEl("rect", {
      x: cx - cw / 2, y: cy - ch / 2, width: cw, height: ch, rx: 20, ry: 20, fill: "url(#" + gradId + ")"
    }));
    var ct = svgEl("text", {
      x: cx, y: cy + 7, "text-anchor": "middle", fill: "#ffffff",
      "font-size": "17", "font-weight": "800"
    });
    ct.textContent = cLabel;
    centreG.appendChild(ct);
    vp.appendChild(centreG);

    state.mind = { pinned: null, svg: svg, vp: vp, x: 0, y: 0, k: 1 };
    applyMindTransform();
  }
  function focusBranch(svg, bi) {
    svg.classList.add("focus");
    $$(".branch-g", svg).forEach(function (g) { g.classList.toggle("active", g.dataset.branch === String(bi)); });
  }
  function clearFocus(svg) {
    svg.classList.remove("focus");
    $$(".branch-g", svg).forEach(function (g) { g.classList.remove("active"); });
    if (state.mind) state.mind.pinned = null;
  }
  function applyMindTransform() {
    if (!state.mind) return;
    var m = state.mind;
    m.vp.setAttribute("transform", "translate(" + m.x + "," + m.y + ") scale(" + m.k + ")");
  }
  function bindMind() {
    var sel = $("#mind-select");
    COURS.forEach(function (c, i) {
      var o = document.createElement("option");
      o.value = String(i); o.textContent = c.titre;
      sel.appendChild(o);
    });
    sel.value = String(state.cours);
    sel.addEventListener("change", function () {
      state.cours = Number(sel.value) || 0;
      state.card = 0; state.revealed = false; state.order = null;
      writeJSON("meddeck.cours", state.cours);
      drawMind();
    });

    var svg = $("#mind");
    var dragging = false, lastX = 0, lastY = 0;
    svg.addEventListener("wheel", function (ev) {
      if (!state.mind) return;
      ev.preventDefault();
      var rect = svg.getBoundingClientRect();
      var vx = (ev.clientX - rect.left) / rect.width * 1200;
      var vy = (ev.clientY - rect.top) / rect.height * 820;
      var m = state.mind;
      var f = Math.exp(-ev.deltaY * 0.0015);
      var nk = clamp(m.k * f, 0.45, 2.6);
      m.x = vx - (vx - m.x) * (nk / m.k);
      m.y = vy - (vy - m.y) * (nk / m.k);
      m.k = nk;
      applyMindTransform();
    }, { passive: false });
    svg.addEventListener("pointerdown", function (ev) {
      dragging = true; lastX = ev.clientX; lastY = ev.clientY;
      try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    });
    svg.addEventListener("pointermove", function (ev) {
      if (!dragging || !state.mind) return;
      var rect = svg.getBoundingClientRect();
      state.mind.x += (ev.clientX - lastX) * (1200 / rect.width);
      state.mind.y += (ev.clientY - lastY) * (820 / rect.height);
      lastX = ev.clientX; lastY = ev.clientY;
      applyMindTransform();
    });
    svg.addEventListener("pointerup", function (ev) {
      dragging = false;
      try { svg.releasePointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    });
    svg.addEventListener("click", function () { clearFocus(svg); });
    $("#mind-reset").addEventListener("click", function () {
      if (!state.mind) return;
      state.mind.x = 0; state.mind.y = 0; state.mind.k = 1;
      applyMindTransform(); clearFocus(svg);
    });

    drawMind();
  }

  /* ============================ RÉSUMÉS ============================ */
  function resumesHTML() {
    var c = currentCours();
    var opts = COURS.map(function (x, i) {
      return '<option value="' + i + '"' + (i === state.cours ? " selected" : "") + '>' + esc(x.titre) + '</option>';
    }).join("");
    return '<div class="mind-head">' +
      '<div><h2 class="section-title">Résumés</h2><p class="section-sub">L’essentiel de chaque cours, prêt à relire.</p></div>' +
      '<div class="mind-tools"><select id="resume-select" class="select" aria-label="Choisir un cours">' + opts + '</select></div>' +
    '</div><div id="resume-body"></div>';
  }
  function bindResumes() {
    fillResumeBody();
    $("#resume-select").addEventListener("change", function (e) {
      state.cours = Number(e.target.value) || 0;
      state.card = 0; state.revealed = false; state.order = null;
      writeJSON("meddeck.cours", state.cours);
      fillResumeBody();
    });
  }
  function fillResumeBody() {
    var c = currentCours();
    var body = $("#resume-body");
    if (!body) return;
    if (!c || !c.resume) {
      body.innerHTML = '<div class="empty">Aucun résumé pour ce cours.</div>';
      return;
    }
    var html = '<div class="resume-grid">' + (c.resume.sections || []).map(function (sec) {
      return '<section class="resume-card"><h3><span class="bar" style="background:' + c.couleur + '"></span>' +
        esc(sec.titre) + '</h3><ul>' + (sec.points || []).map(function (p) {
          return '<li>' + esc(p) + '</li>';
        }).join("") + '</ul></section>';
    }).join("") + '</div>';
    if (c.resume.essentiel && c.resume.essentiel.length) {
      html += '<div class="essentiel"><h3>' + icon("award") + ' À retenir absolument</h3><div class="chip-row">' +
        c.resume.essentiel.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join("") +
      '</div></div>';
    }
    body.innerHTML = html;
  }

  /* ============================ QUIZ SETUP ============================ */
  function quizSetupHTML() {
    var total = totalQuestions();
    var opts = COURS.map(function (c, i) {
      return '<option value="' + i + '">' + esc(c.code + " — " + c.titre) + '</option>';
    }).join("");
    return '<div class="quiz-wrap">' +
      '<div class="card quiz-setup">' +
        '<div><span class="eyebrow">Entraînement</span>' +
        '<h2 style="margin-top:6px">Compose ta session</h2>' +
        '<p class="section-sub">' + total + ' questions du programme. Correction immédiate, explication et schéma après chaque réponse.</p></div>' +
        '<div class="setup-grid">' +
          '<div class="field"><label for="qs-cours">Cours</label><select id="qs-cours" class="select">' +
            '<option value="all">Tous les cours</option>' + opts + '</select></div>' +
          '<div class="field"><label for="qs-type">Type de question</label><select id="qs-type" class="select">' +
            '<option value="all">Tout mélanger</option>' +
            '<option value="qcm">QCM (plusieurs réponses)</option>' +
            '<option value="qcs">QCS (une réponse)</option>' +
            '<option value="qroc">QROC (réponse rédigée)</option>' +
            '<option value="qcmqcs">QCM + QCS</option></select></div>' +
          '<div class="field"><label for="qs-count">Nombre de questions</label><select id="qs-count" class="select">' +
            '<option value="10">10 questions</option><option value="20">20 questions</option>' +
            '<option value="30">30 questions</option><option value="50">50 questions</option>' +
            '<option value="all">Toutes</option></select></div>' +
          '<div class="field"><label>Options</label><label class="switch"><input type="checkbox" id="qs-shuffle" checked> Mélanger l’ordre</label></div>' +
        '</div>' +
        '<div class="row"><button class="btn primary lg" type="button" id="qs-start">' + icon("play") + ' Commencer</button>' +
        '<span class="tiny muted" id="qs-avail"></span></div>' +
      '</div>' +
      '<div class="tri-grid">' +
        '<div class="card pad"><span class="badge qcm">QCM</span><p class="small muted" style="margin-top:8px">Plusieurs propositions peuvent être justes. Coche toutes les bonnes réponses.</p></div>' +
        '<div class="card pad"><span class="badge qcs">QCS</span><p class="small muted" style="margin-top:8px">Une seule proposition est juste. La correction marque les distracteurs.</p></div>' +
        '<div class="card pad"><span class="badge qroc">QROC</span><p class="small muted" style="margin-top:8px">Réponse rédigée : les mots-clés sont vérifiés, la réponse modèle reste consultable.</p></div>' +
      '</div>' +
    '</div>';
  }
  function updateAvail() {
    var elAvail = $("#qs-avail");
    if (!elAvail) return;
    var pool = buildPool($("#qs-cours").value, $("#qs-type").value);
    var n = $("#qs-count").value;
    elAvail.textContent = pool.length + " question(s) disponible(s)" + (n === "all" ? "" : " · " + Math.min(Number(n), pool.length) + " tirée(s)");
  }
  function bindQuizSetup() {
    ["#qs-cours", "#qs-type", "#qs-count"].forEach(function (s) {
      var n = $(s);
      if (n) n.addEventListener("change", updateAvail);
    });
    updateAvail();
    $("#qs-start").addEventListener("click", function () {
      startQuiz({
        coursIdx: $("#qs-cours").value,
        type: $("#qs-type").value,
        count: $("#qs-count").value,
        shuffle: $("#qs-shuffle").checked,
        mode: "quiz"
      });
    });
  }
  function buildPool(coursIdx, type) {
    var out = [];
    var list = coursIdx === "all" ? COURS : [COURS[Number(coursIdx)]];
    list.forEach(function (c) {
      if (!c) return;
      (c.qcm || []).forEach(function (q, qi) {
        var ok = type === "all" || q.type === type || (type === "qcmqcs" && (q.type === "qcm" || q.type === "qcs"));
        if (ok) out.push({ q: q, c: c, qi: qi });
      });
    });
    return out;
  }

  /* ============================ QUIZ ENGINE ============================ */
  function shuffleArr(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function startQuiz(opts) {
    var items, coursId = null, label;
    if (opts.questions) {
      items = opts.questions.map(function (q) {
        if (!q.type) q.type = "qcm";
        return { q: q, c: null, qi: 0, selected: {}, text: "", checked: false, correct: false, revealedModel: false };
      });
      label = opts.label || "Examen";
    } else {
      var pool = buildPool(opts.coursIdx, opts.type);
      if (opts.shuffle !== false) shuffleArr(pool);
      var n = opts.count === "all" ? pool.length : Math.min(Number(opts.count) || 10, pool.length);
      items = pool.slice(0, n).map(function (it) {
        return { q: it.q, c: it.c, qi: it.qi, selected: {}, text: "", checked: false, correct: false, revealedModel: false };
      });
      if (opts.coursIdx !== "all") {
        var c = COURS[Number(opts.coursIdx)];
        if (c) coursId = c.id;
      }
      label = opts.coursIdx === "all" ? "Session mixte" : (COURS[Number(opts.coursIdx)] || {}).titre || "Session";
    }
    if (!items.length) { toast("Aucune question dans cette sélection."); return; }
    if (state.quizTimer) clearInterval(state.quizTimer);
    state.quiz = {
      items: items, i: 0, started: Date.now(), mode: opts.mode || "quiz",
      examId: opts.examId || null, coursId: coursId, label: label, setup: opts
    };
    state.quizTimer = setInterval(tickQuiz, 1000);
    renderQuiz();
  }
  function tickQuiz() {
    if (!state.quiz || !state.quiz.started) return;
    var t = $("#quiz-timer");
    if (t) t.textContent = fmtTime((Date.now() - state.quiz.started) / 1000);
  }
  function quizTypeBadge(t) {
    return '<span class="badge ' + t + '">' + t.toUpperCase() + '</span>';
  }
  function renderQuiz(keepScroll) {
    var qz = state.quiz;
    if (!qz) { render(); return; }
    var y = window.scrollY;
    var item = qz.items[qz.i];
    var q = item.q;
    var total = qz.items.length;
    var canValidate = !item.checked;
    var choices = (q.propositions || []).map(function (p, pi) {
      var sel = !!item.selected[pi];
      var cls = "choice";
      if (item.checked) {
        if (p.juste) cls += " correct";
        else if (sel) cls += " wrong";
      }
      var inputType = q.type === "qcs" ? "radio" : "checkbox";
      return '<label class="' + cls + '" data-choice="' + pi + '">' +
        '<input type="' + inputType + '" name="opt" value="' + pi + '"' + (sel ? " checked" : "") +
        (item.checked ? " disabled" : "") + '>' +
        '<span class="letter">' + String.fromCharCode(65 + pi) + '</span>' +
        '<span class="txt">' + esc(p.texte) +
        '<span class="exp">' + (item.checked && p.explication ? esc(p.explication) : "") + '</span></span></label>';
    }).join("");

    var qroc = q.type === "qroc" ? '<div class="qroc-area">' +
      '<textarea id="qroc-text" placeholder="Rédige ta réponse…"' + (item.checked ? " disabled" : "") + '>' + esc(item.text) + '</textarea>' +
      '<div class="hint-actions"><button class="btn sm ghost" type="button" id="quiz-model">' +
        icon("eye") + ' ' + (item.revealedModel ? "Masquer la réponse modèle" : "Voir la réponse modèle") + '</button>' +
        (item.q.motsCles && item.q.motsCles.length ? '<span class="tiny muted" style="align-self:center">Mots-clés attendus : ' + item.q.motsCles.length + '</span>' : '') +
      '</div>' +
      (item.revealedModel || item.checked ? '<div class="answer-reveal"><h4>Réponse modèle</h4><p>' + esc(q.explication || "—") + '</p>' +
        art(guessArt(q, item.c)) + '</div>' : '') +
      '</div>' : "";

    var feedback = "";
    if (item.checked) {
      if (q.type === "qroc") {
        var hits = item.hits || [], misses = item.misses || [];
        feedback = '<div class="quiz-feedback ' + (item.correct ? "ok" : "bad") + '">' +
          '<h4>' + (item.correct ? "Bonne réponse" : "À revoir") + '</h4>' +
          '<p>' + (item.correct ? "Les mots-clés essentiels sont présents." : "Il manque des mots-clés essentiels — compare avec la réponse modèle.") + '</p>' +
          (hits.length || misses.length ? '<div class="kw-row">' + hits.map(function (k) { return '<span class="kw hit">' + esc(k) + '</span>'; }).join("") +
            misses.map(function (k) { return '<span class="kw miss">' + esc(k) + '</span>'; }).join("") + '</div>' : '') +
          '<p class="src">' + esc(q.source || (item.c ? item.c.code + " · " + item.c.titre : "Examen")) + '</p>' +
          '</div>';
      } else {
        var good = (q.propositions || []).filter(function (p) { return p.juste; })
          .map(function (p) { return esc(p.texte); }).join(" · ");
        feedback = '<div class="quiz-feedback ' + (item.correct ? "ok" : "bad") + '">' +
          '<h4>' + (item.correct ? "Bonne réponse" : "Réponse incorrecte") + '</h4>' +
          '<p>' + (q.explication || good) + '</p>' +
          '<p class="src">Réponse(s) : ' + good + ' · ' + esc(q.source || (item.c ? item.c.code + " · " + item.c.titre : "Examen")) + '</p>' +
          art(guessArt(q, item.c)) +
          '</div>';
      }
    }

    app.innerHTML = '<div class="page" style="max-width:1000px"><div class="quiz-wrap">' +
      '<div class="quiz-top">' +
        '<button class="btn sm ghost" type="button" id="quiz-quit">' + icon("arrow") + ' Quitter</button>' +
        quizTypeBadge(q.type) +
        '<span class="mono small muted">Question ' + (qz.i + 1) + ' / ' + total + '</span>' +
        '<span class="spacer"></span>' +
        '<span class="timer">' + icon("clock") + ' <span id="quiz-timer">' + fmtTime((Date.now() - qz.started) / 1000) + '</span></span>' +
        '<span class="badge ok">' + qz.items.filter(function (x) { return x.correct; }).length + ' ✓</span>' +
      '</div>' +
      '<div class="progress"><span style="width:' + ((qz.i + 1) / total * 100) + '%"></span></div>' +
      '<article class="card quiz-card">' +
        '<div class="row" style="gap:8px">' + quizTypeBadge(q.type) +
          '<span class="tiny muted">' + esc(item.c ? item.c.code + " · " + item.c.titre : "Examen · " + (qz.label || "")) + '</span></div>' +
        '<h2 class="quiz-enonce">' + esc(q.enonce) + '</h2>' +
        (q.type === "qroc" ? qroc : '<div class="choices">' + choices + '</div>') +
        feedback +
        '<div class="quiz-actions">' +
          (canValidate
            ? '<button class="btn" type="button" id="quiz-skip">Passer</button>' +
              '<button class="btn primary" type="button" id="quiz-validate">Valider la réponse</button>'
            : '<button class="btn primary" type="button" id="quiz-next">' +
              (qz.i === total - 1 ? "Voir le résultat" : "Question suivante") + ' ' + icon("chevron") + '</button>') +
        '</div>' +
      '</article>' +
      '<p class="tiny muted" style="text-align:center">' + esc(qz.label || "") + '</p>' +
    '</div></div>';

    bindQuizEvents(qz, item);
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  function bindQuizEvents(qz, item) {
    $("#quiz-quit").addEventListener("click", function () {
      if (confirm("Quitter la session ? La progression ne sera pas enregistrée.")) render();
    });
    $$(".choice input").forEach(function (inp) {
      inp.addEventListener("change", function () {
        var v = Number(inp.value);
        if (item.q.type === "qcs") item.selected = {};
        item.selected[v] = inp.checked;
      });
    });
    var ta = $("#qroc-text");
    if (ta) ta.addEventListener("input", function () { item.text = ta.value; });
    var model = $("#quiz-model");
    if (model) model.addEventListener("click", function () {
      item.revealedModel = !item.revealedModel;
      renderQuiz(true);
    });
    var skip = $("#quiz-skip");
    if (skip) skip.addEventListener("click", function () {
      item.checked = true; item.correct = false;
      if (item.q.type === "qroc") { item.hits = []; item.misses = item.q.motsCles || []; }
      renderQuiz(true);
    });
    var val = $("#quiz-validate");
    if (val) val.addEventListener("click", function () { validateCurrent(); });
    var nx = $("#quiz-next");
    if (nx) nx.addEventListener("click", function () {
      if (qz.i < qz.items.length - 1) { qz.i++; renderQuiz(); }
      else finishQuiz();
    });
  }
  function validateCurrent() {
    var qz = state.quiz;
    if (!qz) return;
    var item = qz.items[qz.i], q = item.q;
    if (item.checked) return;
    if (q.type === "qroc") {
      var ans = norm(item.text || "");
      if (ans.length < 2) { toast("Écris ta réponse avant de vérifier."); return; }
      var keys = q.motsCles || [];
      var hits = [], misses = [];
      keys.forEach(function (k) {
        if (ans.indexOf(norm(k)) !== -1) hits.push(k); else misses.push(k);
      });
      item.hits = hits; item.misses = misses;
      item.correct = keys.length ? hits.length >= Math.max(1, Math.ceil(keys.length * 0.6)) : ans.length > 3;
    } else {
      var sel = [];
      Object.keys(item.selected).forEach(function (k) { if (item.selected[k]) sel.push(Number(k)); });
      if (!sel.length) { toast("Sélectionne au moins une proposition."); return; }
      var good = [];
      (q.propositions || []).forEach(function (p, i) { if (p.juste) good.push(i); });
      item.correct = sel.length === good.length && sel.every(function (i) { return good.indexOf(i) !== -1; });
    }
    item.checked = true;
    renderQuiz(true);
  }
  function finishQuiz() {
    var qz = state.quiz;
    if (!qz) return;
    if (state.quizTimer) { clearInterval(state.quizTimer); state.quizTimer = null; }
    var correct = qz.items.filter(function (x) { return x.correct; }).length;
    var total = qz.items.length;
    var secs = Math.round((Date.now() - qz.started) / 1000);
    var byCours = {};
    qz.items.forEach(function (it) {
      if (!it.c) return;
      var b = byCours[it.c.id] || (byCours[it.c.id] = { correct: 0, total: 0 });
      b.total++; if (it.correct) b.correct++;
    });
    recordSession({
      type: qz.mode === "exam" ? "exam" : "quiz",
      examId: qz.examId,
      coursId: qz.coursId,
      coursTitre: qz.label,
      label: qz.mode === "exam" ? qz.label : (qz.label + " · " + total + " questions"),
      correct: correct, total: total, questions: total, seconds: secs, byCours: byCours
    });
    qz.finished = true;
    qz.correctCount = correct;
    qz.seconds = secs;
    renderQuizResult();
  }
  function renderQuizResult() {
    var qz = state.quiz;
    if (!qz) { render(); return; }
    var total = qz.items.length;
    var correct = qz.correctCount || 0;
    var p = pct(correct, total);
    var wrong = total - correct;
    var byCours = {};
    qz.items.forEach(function (it) {
      if (!it.c) return;
      var b = byCours[it.c.id] || (byCours[it.c.id] = { correct: 0, total: 0, titre: it.c.titre, couleur: it.c.couleur });
      b.total++; if (it.correct) b.correct++;
    });
    var review = qz.items.filter(function (it) { return !it.correct; });
    app.innerHTML = '<div class="page" style="max-width:920px"><div class="quiz-wrap">' +
      '<div class="card result-hero">' +
        '<span class="eyebrow">' + (qz.mode === "exam" ? "Examen terminé" : "Session terminée") + '</span>' +
        '<div class="big" style="color:' + (p >= 60 ? "var(--ok)" : "var(--bad)") + '">' + p + '%</div>' +
        '<p class="sub">' + correct + ' / ' + total + ' bonnes réponses · ' + fmtTime(qz.seconds || 0) + ' · ' + rating(p) + '</p>' +
        '<div class="row" style="justify-content:center;margin-top:10px">' +
          '<button class="btn primary" type="button" id="res-retry">' + icon("refresh") + ' Rejouer</button>' +
          '<a class="btn" href="#/m/' + MOD.id + '/stats">' + icon("chart") + ' Mes statistiques</a>' +
          (qz.examId ? '<a class="btn ghost" href="#/m/' + MOD.id + '/examens">Retour aux examens</a>'
                     : '<a class="btn ghost" href="#/m/' + MOD.id + '/qcm">Nouvelle session</a>') +
        '</div>' +
      '</div>' +
      '<div class="kpi-grid">' +
        kpiHTML("check", "Correctes", String(correct), "réponses validées") +
        kpiHTML("x", "Incorrectes", String(wrong), "à retravailler") +
        kpiHTML("clock", "Temps", fmtTime(qz.seconds || 0), "durée de la session") +
        kpiHTML("target", "Précision", p + "%", rating(p)) +
      '</div>' +
      (Object.keys(byCours).length ? '<section class="card pad"><div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Détail par cours</h2></div>' +
        '<div class="course-list">' + Object.keys(byCours).map(function (id) {
          var b = byCours[id], bp = pct(b.correct, b.total);
          return '<div class="course-row" style="grid-template-columns:22px minmax(0,1fr) 110px 46px">' +
            '<span class="course-dot" style="background:' + b.couleur + ';margin-left:4px"></span>' +
            '<span><span class="course-name" style="display:block">' + esc(b.titre) + '</span>' +
            '<span class="course-sub">' + b.correct + ' / ' + b.total + ' bonnes réponses</span></span>' +
            '<span class="course-bar"><span style="width:' + bp + '%;background:' + b.couleur + '"></span></span>' +
            '<span class="course-pct">' + bp + '%</span></div>';
        }).join("") + '</div></section>' : "") +
      (review.length ? '<section class="card pad"><div class="section-head" style="margin-bottom:8px"><h2 class="section-title">À revoir (' + review.length + ')</h2>' +
        '<p class="section-sub">Ouvre chaque question pour revoir la correction.</p></div>' +
        review.map(function (it) {
          var good = it.q.type === "qroc"
            ? (it.q.explication || "")
            : (it.q.propositions || []).filter(function (x) { return x.juste; }).map(function (x) { return x.texte; }).join(" · ");
          return '<details class="review-item"><summary>' + esc(it.q.enonce) + '</summary>' +
            '<div class="review-answer"><strong>Réponse :</strong> ' + (it.q.type === "qroc" ? esc(good) : esc(good)) +
            (it.q.explication && it.q.type !== "qroc" ? '<br><span class="muted">' + it.q.explication + '</span>' : '') +
            '</div></details>';
        }).join("") + '</section>' : "") +
    '</div></div>';
    var retry = $("#res-retry");
    if (retry) retry.addEventListener("click", function () {
      if (qz.setup) startQuiz(qz.setup);
      else render();
    });
    window.scrollTo(0, 0);
  }
  function rating(p) {
    if (p >= 85) return "Excellent";
    if (p >= 70) return "Très bien";
    if (p >= 50) return "Correct";
    return "À retravailler";
  }

  /* ============================ EXAMENS ============================ */
  function examsHTML() {
    return '<div class="section-head"><div><h2 class="section-title">Examens corrigés</h2>' +
      '<p class="section-sub">Sujets fournis, corrigés rédigés à partir des cours. Auto-évaluation incluse.</p></div></div>' +
      '<div class="exam-grid">' + EXAMS.map(function (ex) {
        var b = STATS.exams[ex.id];
        var pts = ex.points || ex.questions.reduce(function (n, q) { return n + (q.points || 0); }, 0);
        return '<article class="exam-card">' +
          '<div class="row" style="gap:7px">' +
            '<span class="badge ' + (ex.type === "qcm" ? "qcm" : "qroc") + '">' + (ex.type === "qcm" ? "QCM" : "Cas clinique") + '</span>' +
            (ex.annee ? '<span class="pill ghost">' + esc(ex.annee) + '</span>' : '') +
            (b ? '<span class="pill accent">Meilleur : ' + b.best + '%</span>' : '<span class="pill">Nouveau</span>') +
          '</div>' +
          '<div><h3>' + esc(ex.titre) + '</h3><p style="margin-top:4px">' + esc(ex.sousTitre || "") + '</p></div>' +
          '<p>' + esc(ex.description || "") + '</p>' +
          '<div class="exam-meta">' +
            '<span class="pill">' + icon("help") + ' ' + ex.questions.length + ' questions</span>' +
            (pts ? '<span class="pill">' + icon("award") + ' ' + pts + ' points</span>' : '') +
            (ex.duree ? '<span class="pill">' + icon("clock") + ' ' + ex.duree + ' min</span>' : '') +
          '</div>' +
          '<a class="btn primary" href="#/m/' + MOD.id + '/examens/' + ex.id + '">' + icon("play") + ' Commencer</a>' +
        '</article>';
      }).join("") + '</div>' +
      '<div class="card pad" style="margin-top:18px"><div class="row" style="align-items:flex-start;gap:12px">' +
        '<span class="activity-ico">' + icon("alert") + '</span>' +
        '<div><strong style="font-size:14px">Comment ça marche ?</strong>' +
        '<p class="small muted" style="margin-top:4px">Les QCM sont corrigés automatiquement. Le cas clinique se travaille sur brouillon : rédige tes certificats, ouvre le corrigé, puis auto-évalue chaque question. Le score est enregistré dans tes statistiques.</p></div>' +
      '</div></div>';
  }
  function bindExamList() {}
  function renderExamRun(ex) {
    if (ex.type === "qcm") {
      startQuiz({
        mode: "exam", examId: ex.id, label: ex.titre,
        questions: ex.questions.map(function (q) { return q; }),
        shuffle: false
      });
      return;
    }
    state.exam = { exam: ex, answers: {} };
    var totalPts = ex.questions.reduce(function (n, q) { return n + (q.points || 0); }, 0);
    app.innerHTML = '<div class="page" style="max-width:1040px"><div class="exam-run">' +
      '<div class="exam-head">' +
        '<a class="btn sm ghost" href="#/m/' + MOD.id + '/examens">' + icon("arrow") + ' Examens</a>' +
        '<div style="min-width:0"><h1>' + esc(ex.titre) + '</h1>' +
        '<p class="small muted">' + esc(ex.sousTitre || "") + ' · ' + totalPts + ' points</p></div>' +
      '</div>' +
      '<div class="exam-case">' + (ex.contexte || "") + '</div>' +
      (ex.description ? '<p class="small muted">' + esc(ex.description) + '</p>' : "") +
      '<div class="exam-layout">' +
        '<div class="stack">' + ex.questions.map(function (q, i) {
          var id = q.id || ("q" + i);
          state.exam.answers[id] = { text: "", points: 0, revealed: false };
          return '<article class="card q-item" id="eq-' + id + '">' +
            '<div class="q-head"><span class="q-num">' + (i + 1) + '</span>' +
              '<div style="min-width:0"><div class="q-enonce">' + esc(q.enonce) + '</div>' +
              '<div class="tiny muted" style="margin-top:3px">' + (q.refs ? 'Réf. ' + q.refs.join(' · ') : '') + '</div></div>' +
              '<span class="q-points">' + (q.points || 0) + ' pts</span></div>' +
            art(guessArt(q, null)) +
            '<textarea data-a="' + id + '" placeholder="Rédige ta réponse…"></textarea>' +
            '<div class="q-actions">' +
              '<button class="btn sm" type="button" data-corr="' + id + '">' + icon("eye") + ' Voir le corrigé</button>' +
              '<span class="spacer"></span>' +
              '<div class="self-grade"><label>Auto-évaluation</label>' +
                '<input type="range" min="0" max="' + (q.points || 0) + '" step="0.5" value="0" data-grade="' + id + '">' +
                '<output data-out="' + id + '">0 / ' + (q.points || 0) + '</output></div>' +
            '</div>' +
            '<div class="model" data-model="' + id + '" hidden><h4>Corrigé indicatif</h4>' + (q.corrige || "") + '</div>' +
          '</article>';
        }).join("") + '</div>' +
        '<aside class="exam-nav">' +
          '<strong style="font-size:13px">Questions</strong>' +
          '<div class="nav-grid">' + ex.questions.map(function (q, i) {
            var id = q.id || ("q" + i);
            return '<button class="nav-dot" type="button" data-nav="' + id + '">' + (i + 1) + '</button>';
          }).join("") + '</div>' +
          '<div class="tiny muted">Auto-évalue chaque question, puis termine pour enregistrer le score.</div>' +
          '<button class="btn primary block" type="button" id="exam-finish">' + icon("check") + ' Terminer</button>' +
        '</aside>' +
      '</div>' +
    '</div></div>';

    bindExamRun(ex);
  }
  function bindExamRun(ex) {
    $$("[data-a]").forEach(function (ta) {
      ta.addEventListener("input", function () {
        var a = state.exam.answers[ta.getAttribute("data-a")];
        if (a) a.text = ta.value;
      });
    });
    $$("[data-corr]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-corr");
        var model = $('[data-model="' + id + '"]');
        if (!model) return;
        var open = model.hasAttribute("hidden");
        if (open) model.removeAttribute("hidden"); else model.setAttribute("hidden", "");
        btn.innerHTML = icon("eye") + (open ? " Masquer le corrigé" : " Voir le corrigé");
        var a = state.exam.answers[id];
        if (a) a.revealed = open;
      });
    });
    $$("[data-grade]").forEach(function (rng) {
      rng.addEventListener("input", function () {
        var id = rng.getAttribute("data-grade");
        var out = $('[data-out="' + id + '"]');
        var v = Number(rng.value) || 0;
        if (out) {
          var q = ex.questions.filter(function (x, i) { return (x.id || ("q" + i)) === id; })[0];
          out.textContent = v + " / " + (q ? q.points : "?");
        }
        var a = state.exam.answers[id];
        if (a) a.points = v;
        var dot = $('[data-nav="' + id + '"]');
        if (dot) dot.classList.toggle("done", v > 0);
      });
    });
    $$("[data-nav]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = $("#eq-" + b.getAttribute("data-nav"));
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    $("#exam-finish").addEventListener("click", function () { finishExam(); });
  }
  function finishExam() {
    if (!state.exam) { render(); return; }
    var ex = state.exam.exam, ans = state.exam.answers;
    var pts = 0, max = 0, rows = [];
    ex.questions.forEach(function (q, i) {
      var id = q.id || ("q" + i);
      var a = ans[id] || { points: 0 };
      var p = clamp(Number(a.points) || 0, 0, q.points || 0);
      pts += p; max += (q.points || 0);
      rows.push({ q: q, i: i, points: p });
    });
    var pv = max ? Math.round(pts / max * 100) : 0;
    recordSession({
      type: "exam", examId: ex.id, coursId: null, coursTitre: "Examen",
      label: ex.titre, correct: pts, total: max,
      questions: ex.questions.length, seconds: 0,
      byCours: {}, points: pts, maxPoints: max
    });
    renderExamResult(ex, rows, pts, max, pv);
  }
  function renderExamResult(ex, rows, pts, max, pv) {
    app.innerHTML = '<div class="page" style="max-width:920px"><div class="exam-result">' +
      '<div class="card result-hero">' +
        '<span class="eyebrow">Examen terminé</span>' +
        '<div class="big" style="color:' + (pv >= 60 ? "var(--ok)" : "var(--bad)") + '">' + pv + '%</div>' +
        '<p class="sub">' + pts + ' / ' + max + ' points · ' + esc(ex.titre) + '</p>' +
        '<div class="row" style="justify-content:center;margin-top:10px">' +
          '<button class="btn primary" type="button" id="ex-replay">' + icon("refresh") + ' Refaire</button>' +
          '<a class="btn" href="#/m/' + MOD.id + '/stats">' + icon("chart") + ' Mes statistiques</a>' +
          '<a class="btn ghost" href="#/m/' + MOD.id + '/examens">Retour aux examens</a>' +
        '</div>' +
      '</div>' +
      '<section class="card pad"><div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Détail de l’auto-évaluation</h2></div>' +
        '<div class="course-list">' + rows.map(function (r) {
          var rp = pct(r.points, r.q.points || 1);
          return '<div class="course-row" style="grid-template-columns:26px minmax(0,1fr) 100px 54px">' +
            '<span class="q-num" style="width:24px;height:24px;font-size:11px">' + (r.i + 1) + '</span>' +
            '<span><span class="course-name" style="display:block">' + esc(r.q.enonce) + '</span>' +
            '<span class="course-sub">' + r.q.points + ' points possibles</span></span>' +
            '<span class="course-bar"><span style="width:' + rp + '%"></span></span>' +
            '<span class="course-pct">' + r.points + ' / ' + r.q.points + '</span></div>';
        }).join("") + '</div></section>' +
      '<p class="tiny muted">Le score est basé sur ton auto-évaluation. Les corrigés restent disponibles dans l’examen.</p>' +
    '</div></div>';
    var r = $("#ex-replay");
    if (r) r.addEventListener("click", function () { render(); });
    window.scrollTo(0, 0);
  }

  /* ============================ STATS ============================ */
  function statsHTML() {
    var acc = globalAccuracy();
    var answered = STATS.sessions.reduce(function (n, s) { return n + (s.questions || 0); }, 0);
    return '<div class="kpi-grid">' +
      kpiHTML("layers", "Cartes vues", totalSeen() + ' / ' + totalCards(), globalPct() + "% du programme") +
      kpiHTML("help", "Questions répondues", String(answered), "cumul des sessions") +
      kpiHTML("target", "Précision globale", acc === null ? "—" : acc + "%", "corrigées + auto-évaluées") +
      kpiHTML("flame", "Série actuelle", streakDays() + " j", "jours consécutifs") +
    '</div>' +
    '<div class="overview-grid" style="margin-top:16px">' +
      '<div class="stack">' +
        '<section class="card pad"><div class="section-head"><div><h2 class="section-title">7 derniers jours</h2>' +
          '<p class="section-sub">Questions traitées · objectif 20 / jour.</p></div><span class="pill">' + todayQuestions() + ' aujourd’hui</span></div>' +
          barsHTML(weekly()) + '</section>' +
        '<section class="card pad"><div class="section-head"><div><h2 class="section-title">Progression par cours</h2>' +
          '<p class="section-sub">Cartes vues et précision aux questions.</p></div></div>' + courseRowsHTML() + '</section>' +
      '</div>' +
      '<div class="stack">' +
        '<section class="card pad"><div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Activité récente</h2></div>' +
          activityHTML(8) + '</section>' +
        '<section class="card pad"><div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Examens</h2></div>' +
          examBestsHTML() + '</section>' +
        '<section class="card pad"><div class="section-head" style="margin-bottom:8px"><h2 class="section-title">Données locales</h2></div>' +
          '<p class="small muted">Tes statistiques sont stockées dans ce navigateur, jamais envoyées. Tu peux les effacer à tout moment.</p>' +
          '<div class="row" style="margin-top:12px">' +
            '<button class="btn danger" type="button" id="stats-reset">' + icon("trash") + ' Réinitialiser</button>' +
            '<button class="btn sm" type="button" id="stats-refresh">' + icon("refresh") + ' Rafraîchir</button>' +
          '</div></section>' +
      '</div>' +
    '</div>';
  }
  function bindStats() {
    $$("[data-pick]").forEach(function (a) {
      a.addEventListener("click", function () {
        state.cours = Number(a.getAttribute("data-pick")) || 0;
        state.card = 0; state.revealed = false; state.order = null;
        writeJSON("meddeck.cours", state.cours);
      });
    });
    var reset = $("#stats-reset");
    if (reset) reset.addEventListener("click", function () {
      if (!confirm("Effacer toutes les statistiques et la progression des cartes ?")) return;
      STATS = { sessions: [], cardsSeen: {}, exams: {} };
      saveStats();
      toast("Statistiques réinitialisées");
      render(false);
    });
    var refresh = $("#stats-refresh");
    if (refresh) refresh.addEventListener("click", function () { render(false); toast("Statistiques à jour"); });
  }

  /* ============================ ANKI ============================ */
  function ankiHTML() {
    var rows = COURS.map(function (c) {
      return '<tr><td><strong>' + esc(c.code) + '</strong> · ' + esc(c.titre) + '</td>' +
        '<td>' + (c.cartes || []).length + '</td><td>' + (c.qcm || []).length + '</td></tr>';
    }).join("");
    return '<div class="card pad anki-hero">' +
      '<div><span class="eyebrow">Anki</span>' +
        '<h2 style="margin-top:6px">Révise sur ton téléphone</h2>' +
        '<p class="lead" style="margin-top:8px">Un deck prêt à importer, avec les ' + totalCards() + ' cartes du module. Aucune image externe, aucun add-on.</p>' +
        '<div class="row" style="margin-top:16px">' +
          '<a class="btn primary lg" href="../decks/medecine-legale-dz.apkg" download="medecine-legale-dz.apkg">' +
            icon("download") + ' Télécharger le deck</a>' +
          '<span class="pill">.apkg · 467 Ko</span>' +
        '</div>' +
      '</div>' +
      '<div class="steps">' +
        '<div class="step"><p><strong>1.</strong> Télécharge le fichier .apkg.</p></div>' +
        '<div class="step"><p><strong>2.</strong> Ouvre-le : Anki importe le deck automatiquement.</p></div>' +
        '<div class="step"><p><strong>3.</strong> Révise sur PC, Android, iPhone ou AnkiWeb.</p></div>' +
      '</div>' +
    '</div>' +
    '<section class="card pad" style="margin-top:16px">' +
      '<div class="section-head"><div><h2 class="section-title">Contenu du deck</h2>' +
      '<p class="section-sub">' + COURS.length + ' cours · ' + totalCards() + ' cartes · ' + totalQuestions() + ' questions dans le site.</p></div></div>' +
      '<div style="overflow:auto"><table class="deck-table"><thead><tr><th>Cours</th><th>Cartes</th><th>Questions</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '<tfoot><tr><th>Total</th><th>' + totalCards() + '</th><th>' + totalQuestions() + '</th></tr></tfoot></table></div>' +
    '</section>' +
    '<p class="tiny muted" style="margin-top:12px">Le deck Anki contient les cartes (recto/verso). Les QCM, résumés et examens restent dans le site.</p>';
  }

  /* ============================ THEME / INIT ============================ */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var ic = document.getElementById("theme-icon");
    if (ic) ic.innerHTML = icon(t === "dark" ? "sun" : "moon");
    writeJSON("meddeck.theme", t);
  }
  function initTheme() {
    var t = readJSON("meddeck.theme", "dark");
    if (t !== "light" && t !== "dark") t = "dark";
    applyTheme(t);
    var btn = document.getElementById("theme-toggle");
    if (btn) btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }
  function initKeyboard() {
    document.addEventListener("keydown", function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(tag)) return;
      if (state.quiz) return;
      var r = routeInfo();
      if (r.name !== "module" || r.tab !== "cartes") return;
      if (e.key === " " || e.code === "Space") { e.preventDefault(); flipCard(); }
      else if (e.key === "ArrowRight") stepCard(1);
      else if (e.key === "ArrowLeft") stepCard(-1);
    });
  }

  if (footNote) footNote.textContent = COURS.length + " cours · " + totalCards() + " cartes · " + EXAMS.length + " examens";
  initTheme();
  initKeyboard();
  window.addEventListener("hashchange", function () { render(); });
  render();
})();
