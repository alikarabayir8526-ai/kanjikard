/* ============================================================
   KanjiKard — ana uygulama
   Tek kod tabanı: masaüstü tarayıcı + Android tablet (PWA).
   Veri kaynağı: Google Sheets (CSV) → localStorage önbelleği.
   ============================================================ */

(() => {
  "use strict";

  const VERSION = "1.0.0";

  /* ---------- yardımcılar ---------- */
  const $ = (id) => document.getElementById(id);
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem("kk_" + key);
        return v === null ? fallback : JSON.parse(v);
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("kk_" + key, JSON.stringify(value)); } catch {}
    },
  };

  const wordId = (w) => w.kanji + "" + w.reading;

  /* ---------- durum ---------- */
  let allWords = [];        // senkronize edilen tüm kelimeler
  let deck = [];            // aktif çalışma destesi (filtre/karıştırma uygulanmış)
  let index = 0;
  let flipped = false;
  let starred = new Set(store.get("starred", []));

  const settings = {
    theme: store.get("theme", "system"),            // light | dark | system
    direction: store.get("direction", "kanji"),     // kanji | meaning
    starredOnly: store.get("starredOnly", false),
    sheet: store.get("sheet", KK_DEFAULT_SHEET_ID), // ID veya tam URL
  };

  /* ---------- tema ---------- */
  const mediaDark = window.matchMedia("(prefers-color-scheme: dark)");

  function effectiveTheme() {
    if (settings.theme === "system") return mediaDark.matches ? "dark" : "light";
    return settings.theme;
  }

  function applyTheme() {
    const t = effectiveTheme();
    document.documentElement.setAttribute("data-theme", t);
    $("metaTheme").setAttribute("content", t === "dark" ? "#0E1015" : "#F6F7FB");
    if (ink) ink.setColor(getComputedStyle(document.documentElement).getPropertyValue("--ink-stroke").trim());
  }

  mediaDark.addEventListener("change", () => { if (settings.theme === "system") applyTheme(); });

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(msg, actionLabel, actionFn, duration = 3200) {
    const el = $("toast"), txt = $("toastText"), act = $("toastAction");
    txt.textContent = msg;
    if (actionLabel) {
      act.textContent = actionLabel;
      act.hidden = false;
      act.onclick = () => { hideToast(); actionFn && actionFn(); };
    } else {
      act.hidden = true;
      act.onclick = null;
    }
    el.hidden = false;
    void el.offsetWidth; // reflow
    el.classList.add("show");
    clearTimeout(toastTimer);
    if (duration > 0) toastTimer = setTimeout(hideToast, duration);
  }
  function hideToast() {
    const el = $("toast");
    el.classList.remove("show");
    setTimeout(() => { el.hidden = true; }, 350);
  }

  /* ---------- Google Sheets senkronizasyonu ---------- */

  function sheetIdFrom(input) {
    if (!input) return null;
    input = input.trim();
    // Yayınlanmış CSV linki ise olduğu gibi kullan
    if (/^https?:\/\/.+output=csv/.test(input)) return { url: input };
    const m = input.match(/\/d\/(?:e\/)?([a-zA-Z0-9_-]{20,})/);
    if (m) return { id: m[1] };
    if (/^[a-zA-Z0-9_-]{20,}$/.test(input)) return { id: input };
    return null;
  }

  function csvUrls(src) {
    if (src.url) return [src.url];
    return [
      `https://docs.google.com/spreadsheets/d/${src.id}/gviz/tq?tqx=out:csv`,
      `https://docs.google.com/spreadsheets/d/${src.id}/export?format=csv`,
    ];
  }

  // Tırnaklı alanları da doğru işleyen küçük CSV ayrıştırıcı
  function parseCSV(text) {
    const rows = [];
    let row = [], field = "", inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += c;
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field); field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); field = "";
        rows.push(row); row = [];
      } else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  function rowsToWords(rows) {
    const words = [];
    for (const r of rows) {
      if (!r || r.length < 3) continue;
      const kanji = (r[0] || "").trim();
      const reading = (r[1] || "").trim();
      const meaning = (r[2] || "").trim();
      if (!kanji) continue;
      if (/^kanji$/i.test(kanji)) continue; // başlık satırı
      words.push({ kanji, reading, meaning });
    }
    return words;
  }

  let syncing = false;
  async function syncFromSheet({ silent = false } = {}) {
    if (syncing) return;
    const src = sheetIdFrom(settings.sheet);
    if (!src) {
      if (!silent) toast("Geçerli bir Google Sheet bağlantısı girilmedi.");
      return;
    }
    syncing = true;
    document.body.classList.add("syncing");
    try {
      let words = null, lastErr = null;
      for (const url of csvUrls(src)) {
        try {
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) { lastErr = new Error("HTTP " + res.status); continue; }
          const text = await res.text();
          if (text.trim().startsWith("<")) { lastErr = new Error("HTML döndü (paylaşım kapalı olabilir)"); continue; }
          words = rowsToWords(parseCSV(text));
          if (words.length) break;
        } catch (e) { lastErr = e; }
      }
      if (!words || !words.length) throw lastErr || new Error("Veri alınamadı");

      const oldCount = allWords.length;
      const changed = JSON.stringify(words) !== JSON.stringify(allWords);
      allWords = words;
      store.set("words", words);
      store.set("lastSync", Date.now());
      updateSyncInfo();

      if (changed) {
        rebuildDeck({ keepPosition: true });
        const diff = words.length - oldCount;
        if (!silent || diff !== 0) {
          toast(diff > 0
            ? `Senkronize edildi: ${diff} yeni kelime (toplam ${words.length})`
            : `Senkronize edildi: ${words.length} kelime`);
        }
      } else if (!silent) {
        toast(`Zaten güncel (${words.length} kelime)`);
      }
      return true;
    } catch (e) {
      if (!silent) {
        toast("Senkronizasyon başarısız: " + (e && e.message ? e.message : "bağlantı hatası") +
              " — Sheet paylaşımının açık olduğundan emin olun.", null, null, 5000);
      }
      return false;
    } finally {
      syncing = false;
      document.body.classList.remove("syncing");
    }
  }

  function updateSyncInfo() {
    const t = store.get("lastSync", null);
    $("syncInfo").textContent = t
      ? "Son senkronizasyon: " + new Date(t).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })
      : "Henüz senkronize edilmedi";
  }

  /* ---------- deste yönetimi ---------- */

  function rebuildDeck({ keepPosition = false, shuffle = false } = {}) {
    const currentId = deck[index] ? wordId(deck[index]) : null;
    deck = settings.starredOnly ? allWords.filter((w) => starred.has(wordId(w))) : allWords.slice();
    if (shuffle) {
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      index = 0;
    } else if (keepPosition && currentId) {
      const i = deck.findIndex((w) => wordId(w) === currentId);
      index = i >= 0 ? i : Math.min(index, Math.max(0, deck.length - 1));
    } else {
      index = Math.min(store.get("index", 0), Math.max(0, deck.length - 1));
    }
    flipped = false;
    renderCard();
  }

  /* ---------- kart görünümü ---------- */

  const card = $("card");
  const cardStage = $("cardStage");

  function faceTexts(w) {
    // Kart yönü ayarına göre ön/arka içerik
    if (settings.direction === "kanji") {
      return { front: w.kanji, backTop: w.reading, backBottom: w.meaning, frontIsKanji: true };
    }
    return { front: w.meaning, backTop: w.reading, backBottom: w.kanji, frontIsKanji: false };
  }

  function renderCard({ instant = true } = {}) {
    const frontEl = $("frontText");
    const hintEl = $("tapHint");

    if (instant) {
      card.classList.add("no-anim");
      card.classList.toggle("flipped", flipped);
      // reflow ile animasyonsuz durumu uygula
      void card.offsetWidth;
      card.classList.remove("no-anim");
    }

    if (!deck.length) {
      frontEl.className = "empty-msg";
      frontEl.textContent = settings.starredOnly
        ? "Yıldızlı kelime yok. Kartların sağ üstündeki yıldıza dokunarak zor kelimeleri işaretleyin."
        : "Kelime bulunamadı. Ayarlar'dan Google Sheet bağlantınızı kontrol edin ve senkronize edin.";
      $("readingText").textContent = "";
      $("meaningText").textContent = "";
      $("counter").textContent = "0 / 0";
      $("progressFill").style.width = "0%";
      hintEl.style.display = "none";
      updateStarButtons();
      return;
    }

    hintEl.style.display = "";
    const w = deck[index];
    const t = faceTexts(w);

    frontEl.className = "kanji-text" + (t.front.length > 6 ? " long" : "");
    if (!t.frontIsKanji) frontEl.classList.add("long");
    frontEl.textContent = t.front;
    $("readingText").textContent = t.backTop;
    $("meaningText").textContent = t.backBottom;

    $("counter").textContent = `${index + 1} / ${deck.length}`;
    $("progressFill").style.width = ((index + 1) / deck.length) * 100 + "%";
    updateStarButtons();
    store.set("index", index);
  }

  function updateStarButtons() {
    const active = deck.length && starred.has(wordId(deck[index]));
    for (const id of ["btnStarFront", "btnStarBack"]) {
      $(id).classList.toggle("active", !!active);
      $(id).style.visibility = deck.length ? "visible" : "hidden";
    }
  }

  /* ---------- etkileşimler ---------- */

  function flip() {
    if (!deck.length) return;
    flipped = !flipped;
    card.classList.toggle("flipped", flipped);
  }

  // Gezinme: durum anında değişir, animasyon yalnızca görseldir.
  // Böylece hızlı ardışık tıklamalarda hiçbir geçiş kaybolmaz.
  function navigate(dir) { // dir: +1 sonraki, -1 önceki
    if (!deck.length) return;
    index = (index + dir + deck.length) % deck.length;
    flipped = false;
    renderCard();
    for (const a of cardStage.getAnimations()) a.cancel();
    cardStage.animate(
      [
        { transform: `translateX(${dir * 80}px) scale(0.985)`, opacity: 0 },
        { transform: "translateX(0) scale(1)", opacity: 1 },
      ],
      { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }

  function shuffle() {
    if (!allWords.length) return;
    rebuildDeck({ shuffle: true });
    cardStage.animate(
      [
        { transform: "scale(0.94) rotate(-1.5deg)", opacity: 0.4 },
        { transform: "scale(1) rotate(0deg)", opacity: 1 },
      ],
      { duration: 380, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)" }
    );
    toast("Kartlar karıştırıldı");
  }

  function toggleStar() {
    if (!deck.length) return;
    const id = wordId(deck[index]);
    if (starred.has(id)) starred.delete(id);
    else starred.add(id);
    store.set("starred", [...starred]);
    updateStarButtons();
    const btn = flipped ? $("btnStarBack") : $("btnStarFront");
    btn.classList.remove("pop");
    void btn.offsetWidth;
    btn.classList.add("pop");
    if (settings.starredOnly && !starred.has(id)) rebuildDeck({ keepPosition: false });
  }

  /* --- kart sürükleme (swipe) — dokunma + fare, kart parmağı takip eder --- */
  (() => {
    let startX = 0, startY = 0, dx = 0, dragging = false, pointerId = null, suppressClick = false;

    card.addEventListener("pointerdown", (e) => {
      if (!deck.length) return;
      if (e.target.closest(".star-btn")) return;
      pointerId = e.pointerId;
      startX = e.clientX; startY = e.clientY;
      dx = 0; dragging = false;
    });

    card.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointerId) return;
      dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
        dragging = true;
        try { card.setPointerCapture(pointerId); } catch {}
      }
      if (dragging) {
        cardStage.style.transform = `translateX(${dx * 0.85}px) rotate(${dx * 0.02}deg)`;
        cardStage.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 500));
      }
    });

    const end = (e) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      if (!dragging) return;
      dragging = false;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 60);
      cardStage.style.transform = "";
      cardStage.style.opacity = "";
      if (Math.abs(dx) > 70) navigate(dx < 0 ? 1 : -1);
      else {
        cardStage.animate(
          [{ transform: `translateX(${dx * 0.85}px)` }, { transform: "translateX(0)" }],
          { duration: 280, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)" }
        );
      }
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);

    card.addEventListener("click", (e) => {
      if (suppressClick) return;
      if (e.target.closest(".star-btn")) return;
      flip();
    });
  })();

  /* --- klavye kısayolları (masaüstü) --- */
  document.addEventListener("keydown", (e) => {
    if (e.target instanceof Element && e.target.matches("input, textarea")) return;
    if (!$("settingsBackdrop").hidden || !$("inkOverlay").hidden) {
      if (e.key === "Escape") { closeSettings(); closeInk(); }
      return;
    }
    switch (e.key) {
      case " ": case "Enter": e.preventDefault(); flip(); break;
      case "ArrowRight": navigate(1); break;
      case "ArrowLeft": navigate(-1); break;
      case "s": case "S": shuffle(); break;
      case "f": case "F": toggleStar(); break;
      case "w": case "W": openInk(); break;
    }
  });

  /* ---------- ayarlar ---------- */

  function segInit(segId, value, onChange) {
    const seg = $(segId);
    for (const btn of seg.querySelectorAll("button")) {
      btn.classList.toggle("active", btn.dataset.value === value);
      btn.addEventListener("click", () => {
        for (const b of seg.querySelectorAll("button")) b.classList.remove("active");
        btn.classList.add("active");
        onChange(btn.dataset.value);
      });
    }
  }

  function openSettings() {
    const bd = $("settingsBackdrop");
    bd.hidden = false;
    void bd.offsetWidth; // reflow: geçiş animasyonu başlangıç durumunu uygula
    bd.classList.add("show");
    updateSyncInfo();
  }
  function closeSettings() {
    const bd = $("settingsBackdrop");
    if (bd.hidden) return;
    bd.classList.remove("show");
    setTimeout(() => { bd.hidden = true; }, 300);
  }

  $("btnSettings").addEventListener("click", openSettings);
  $("btnCloseSettings").addEventListener("click", closeSettings);
  $("settingsBackdrop").addEventListener("click", (e) => {
    if (e.target === $("settingsBackdrop")) closeSettings();
  });

  segInit("themeSeg", settings.theme, (v) => {
    settings.theme = v;
    store.set("theme", v);
    applyTheme();
  });

  segInit("directionSeg", settings.direction, (v) => {
    settings.direction = v;
    store.set("direction", v);
    flipped = false;
    renderCard();
  });

  $("starredOnly").checked = settings.starredOnly;
  $("starredOnly").addEventListener("change", (e) => {
    settings.starredOnly = e.target.checked;
    store.set("starredOnly", settings.starredOnly);
    rebuildDeck();
  });

  $("sheetInput").value = settings.sheet;
  $("sheetInput").addEventListener("change", (e) => {
    settings.sheet = e.target.value.trim();
    store.set("sheet", settings.sheet);
  });

  $("btnTestSheet").addEventListener("click", async () => {
    settings.sheet = $("sheetInput").value.trim();
    store.set("sheet", settings.sheet);
    const ok = await syncFromSheet({ silent: false });
    if (ok) closeSettings();
  });

  $("appVersion").textContent = "v" + VERSION;

  /* ---------- yazma (S Pen) ekranı ---------- */

  let ink = null;

  function openInk() {
    if (!deck.length) return;
    const w = deck[index];
    $("inkKanji").textContent = w.kanji;
    $("inkReading").textContent = w.reading;
    const overlay = $("inkOverlay");
    overlay.hidden = false;
    void overlay.offsetWidth; // reflow: geçiş animasyonu başlangıç durumunu uygula
    overlay.classList.add("show");

    if (!ink) {
      ink = new InkCanvas($("inkCanvas"), { baseWidth: 7 });
    }
    ink.setColor(getComputedStyle(document.documentElement).getPropertyValue("--ink-stroke").trim());
    ink.clear();
    ink.fit(); // overlay artık görünür, canvas boyutunu oturt
    setGuide(true);
    sizeGuide(w.kanji);
  }

  function sizeGuide(text) {
    const guide = $("inkGuide");
    guide.textContent = text;
    // Kılavuz kanjisini alana sığdır
    const len = Math.max(1, [...text].length);
    guide.style.fontSize = `min(${Math.floor(76 / Math.min(len, 8))}vmin, ${Math.floor(500 / Math.min(len, 8))}px)`;
  }

  let guideOn = true;
  function setGuide(on) {
    guideOn = on;
    $("inkGuide").classList.toggle("off", !on);
    $("btnGuide").textContent = "Kılavuz: " + (on ? "Açık" : "Kapalı");
  }

  function closeInk() {
    const overlay = $("inkOverlay");
    if (overlay.hidden) return;
    overlay.classList.remove("show");
    setTimeout(() => { overlay.hidden = true; }, 260);
  }

  $("btnWrite").addEventListener("click", openInk);
  $("btnCloseInk").addEventListener("click", closeInk);
  $("btnGuide").addEventListener("click", () => setGuide(!guideOn));
  $("btnUndo").addEventListener("click", () => ink && ink.undo());
  $("btnClearInk").addEventListener("click", () => ink && ink.clear());

  /* ---------- kontrol düğmeleri ---------- */

  $("btnFlip").addEventListener("click", flip);
  $("btnNext").addEventListener("click", () => navigate(1));
  $("btnPrev").addEventListener("click", () => navigate(-1));
  $("btnShuffle").addEventListener("click", shuffle);
  $("btnSync").addEventListener("click", () => syncFromSheet({ silent: false }));
  $("btnStarFront").addEventListener("click", (e) => { e.stopPropagation(); toggleStar(); });
  $("btnStarBack").addEventListener("click", (e) => { e.stopPropagation(); toggleStar(); });

  /* ---------- service worker (otomatik güncelleme) ---------- */

  const isLocalDev = ["localhost", "127.0.0.1"].includes(location.hostname);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isLocalDev) {
    navigator.serviceWorker.register("sw.js").then((reg) => {
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener("statechange", () => {
          if (nw.state === "installed" && navigator.serviceWorker.controller) {
            toast("Uygulamanın yeni sürümü hazır", "Yenile", () => location.reload(), 8000);
          }
        });
      });
      // Uygulama öne geldiğinde güncelleme kontrolü
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    }).catch(() => {});
  }

  /* ---------- başlangıç ---------- */

  applyTheme();

  const cached = store.get("words", null);
  allWords = Array.isArray(cached) && cached.length ? cached : KK_BUNDLED_WORDS;
  rebuildDeck({ keepPosition: false });
  updateSyncInfo();

  cardStage.classList.add("enter");
  setTimeout(() => cardStage.classList.remove("enter"), 700);

  // Açılışta arka planda sessiz senkronizasyon
  if (navigator.onLine) syncFromSheet({ silent: true });
  window.addEventListener("online", () => syncFromSheet({ silent: true }));
})();
