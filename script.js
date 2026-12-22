function updateClock() {
  const now = new Date();
  document.getElementById("mini-clock").textContent = now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  document.getElementById("current-date").textContent = now.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  document.getElementById("current-day").textContent = now.toLocaleDateString("tr-TR", { weekday: "long" });
}
updateClock();
setInterval(updateClock, 1000);

function openChromeUrl(url) {
  if (chrome && chrome.tabs && chrome.tabs.create) {
    chrome.tabs.create({ url });
  } else {
    window.open(url, "_blank");
  }
}

const searchInput = document.getElementById("search-input");
document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = searchInput.value.trim();
  if (!val) return;
  if (val.includes(".") && !val.includes(" ")) {
    window.location.href = val.startsWith("http") ? val : `https://${val}`;
  } else {
    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(val)}`;
  }
});

// Mikrofon (Sesli Arama)
const voiceBtn = document.getElementById("voice-search-btn");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "tr-TR";
  recognition.interimResults = false;

  recognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    searchInput.value = transcript;
    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(transcript)}`;
  };
  recognition.onend = () => voiceBtn.classList.remove("listening");
  recognition.onerror = () => {
    voiceBtn.classList.remove("listening");
    window.open("https://www.google.com", "_blank");
  };
}

voiceBtn.addEventListener("click", () => {
  if (!recognition) {
    window.open("https://www.google.com", "_blank");
    return;
  }
  voiceBtn.classList.add("listening");
  try { recognition.start(); } catch { voiceBtn.classList.remove("listening"); }
});

// Google Lens (Dosya panoya kopyalama + Lens açma / URL ile arama)
const lensPopover = document.getElementById("lens-popover");
const lensFileInput = document.getElementById("lens-file-input");
const lensStatus = document.getElementById("lens-status");

document.getElementById("lens-search-btn").addEventListener("click", () => {
  lensStatus.textContent = "";
  lensPopover.classList.toggle("hidden");
});
document.getElementById("close-lens").addEventListener("click", () => {
  lensPopover.classList.add("hidden");
});
document.getElementById("lens-upload-btn").addEventListener("click", () => lensFileInput.click());

lensFileInput.addEventListener("change", async () => {
  const file = lensFileInput.files && lensFileInput.files[0];
  if (!file) return;
  try {
    if (navigator.clipboard && window.ClipboardItem && file.type.startsWith("image/")) {
      await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
      lensStatus.textContent = "Görsel panoya kopyalandı; Lens'te Ctrl+V yap.";
    } else {
      lensStatus.textContent = "Lens açıldı; görseli sürükle veya yükle.";
    }
  } catch {
    lensStatus.textContent = "Lens açıldı; görseli sürükle veya yükle.";
  }
  window.open("https://lens.google.com/", "_blank");
});

document.getElementById("lens-url-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const imgUrl = document.getElementById("lens-url-input").value.trim();
  if (!imgUrl) return;
  window.open(`https://lens.google.com/uploadbyurl?url=${encodeURIComponent(imgUrl)}`, "_blank");
});

document.getElementById("more-apps-btn").addEventListener("click", () => {
  document.getElementById("apps-extra").classList.toggle("hidden");
});

document.querySelectorAll(".tool-row").forEach((btn) => {
  btn.addEventListener("click", () => openChromeUrl(btn.dataset.url));
});

const quickNote = document.getElementById("quick-note");
quickNote.value = localStorage.getItem("quickNote") || "";
quickNote.addEventListener("input", () => localStorage.setItem("quickNote", quickNote.value));
document.getElementById("copy-quick-btn").addEventListener("click", () => {
  navigator.clipboard?.writeText(quickNote.value).catch(() => {});
});

// Ayarlar Menüsü
const settingsModal = document.getElementById("settings-modal");
const appsPanel = document.getElementById("apps-panel");
const sidePanel = document.getElementById("side-panel");
const hueSlider = document.getElementById("hue-slider");
const blurSlider = document.getElementById("blur-slider");
const blurVal = document.getElementById("blur-val");
const toggleApps = document.getElementById("toggle-apps");
const toggleSide = document.getElementById("toggle-side");

document.getElementById("settings-btn").addEventListener("click", () => settingsModal.classList.toggle("open"));
document.getElementById("close-settings").addEventListener("click", () => settingsModal.classList.remove("open"));

document.getElementById("chrome-theme-btn").addEventListener("click", () => {
  openChromeUrl("chrome://settings/manageProfile");
});

function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `${Math.round(255 * f(0))}, ${Math.round(255 * f(8))}, ${Math.round(255 * f(4))}`;
}
function applyHue(hue) {
  document.documentElement.style.setProperty("--accent", hslToRgb(Number(hue), 95, 58));
  localStorage.setItem("accentHue", hue);
}
const savedHue = localStorage.getItem("accentHue") || "355";
hueSlider.value = savedHue;
applyHue(savedHue);
hueSlider.addEventListener("input", (e) => applyHue(e.target.value));

function applyBlur(px) {
  document.documentElement.style.setProperty("--blur-px", `${px}px`);
  blurVal.textContent = `${px}px`;
  localStorage.setItem("blurPx", px);
}
const savedBlur = localStorage.getItem("blurPx") || "16";
blurSlider.value = savedBlur;
applyBlur(savedBlur);
blurSlider.addEventListener("input", (e) => applyBlur(e.target.value));

function applyPanelVisibility() {
  appsPanel.classList.toggle("panel-hidden", !toggleApps.checked);
  sidePanel.classList.toggle("panel-hidden", !toggleSide.checked);
  localStorage.setItem("showApps", toggleApps.checked ? "1" : "0");
  localStorage.setItem("showSide", toggleSide.checked ? "1" : "0");
}
toggleApps.checked = localStorage.getItem("showApps") !== "0";
toggleSide.checked = localStorage.getItem("showSide") !== "0";
applyPanelVisibility();
toggleApps.addEventListener("change", applyPanelVisibility);
toggleSide.addEventListener("change", applyPanelVisibility);
document.getElementById("toggle-apps-top").addEventListener("click", () => {
  toggleApps.checked = !toggleApps.checked;
  applyPanelVisibility();
});

// IndexedDB: Kalıcı Resim & Video Wallpaper
const DB_NAME = "YeniSekmeDB";
const STORE_NAME = "backgrounds";
let db = null;
let bgItems = [];
let activeBgId = Number(localStorage.getItem("activeBgId")) || null;
let pinnedBgId = Number(localStorage.getItem("pinnedBgId")) || null;
let defaultIdx = 0;
const defaults = ["bg.jpg", "bg1.jpg"];
const bgVideo = document.getElementById("bg-video");

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(STORE_NAME)) {
        d.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function getAllBg() {
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

function addBgBlob(name, blob) {
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const req = tx.objectStore(STORE_NAME).add({ name, blob, type: blob.type || "" });
    req.onsuccess = () => resolve(req.result);
  });
}

function deleteBgById(id) {
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id).onsuccess = () => resolve();
  });
}

function applyBackgroundMedia(item) {
  if (!item || !item.blob) {
    bgVideo.classList.remove("active");
    bgVideo.removeAttribute("src");
    document.body.style.backgroundImage = `url("${defaults[defaultIdx % defaults.length]}")`;
    return;
  }
  const url = URL.createObjectURL(item.blob);
  const isVideo = (item.type || item.blob.type || "").startsWith("video/") || /\.(mp4|webm)$/i.test(item.name || "");
  if (isVideo) {
    document.body.style.backgroundImage = "none";
    bgVideo.src = url;
    bgVideo.classList.add("active");
    bgVideo.play().catch(() => {});
  } else {
    bgVideo.classList.remove("active");
    bgVideo.removeAttribute("src");
    document.body.style.backgroundImage = `url("${url}")`;
  }
}

function renderBackgroundState() {
  const listEl = document.getElementById("saved-bg-list");
  listEl.innerHTML = "";
  const chosen = bgItems.find((x) => x.id === pinnedBgId) || bgItems.find((x) => x.id === activeBgId);
  applyBackgroundMedia(chosen);

  bgItems.forEach((item) => {
    const isPinned = item.id === pinnedBgId;
    const isVideo = (item.type || item.blob.type || "").startsWith("video/") || /\.(mp4|webm)$/i.test(item.name || "");
    const card = document.createElement("div");
    card.className = "bg-card" + (isPinned ? " pinned" : "");

    const thumbUrl = URL.createObjectURL(item.blob);
    const previewBtn = document.createElement("button");
    previewBtn.type = "button";
    previewBtn.className = "bg-preview-btn";
    previewBtn.innerHTML = isVideo
      ? `<video src="${thumbUrl}" muted loop playsinline></video><span class="bg-name">🎬 ${item.name}</span>`
      : `<img src="${thumbUrl}" alt="" /><span class="bg-name">${item.name}</span>`;
    previewBtn.addEventListener("click", () => {
      activeBgId = item.id;
      localStorage.setItem("activeBgId", item.id);
      renderBackgroundState();
    });

    const actions = document.createElement("div");
    actions.className = "bg-card-actions";

    const pinBtn = document.createElement("button");
    pinBtn.type = "button";
    pinBtn.className = "bg-chip-btn" + (isPinned ? " active-pin" : "");
    pinBtn.textContent = isPinned ? "İğneli" : "İğnele";
    pinBtn.addEventListener("click", () => {
      pinnedBgId = isPinned ? null : item.id;
      if (pinnedBgId) localStorage.setItem("pinnedBgId", pinnedBgId);
      else localStorage.removeItem("pinnedBgId");
      renderBackgroundState();
    });

    const rmBtn = document.createElement("button");
    rmBtn.type = "button";
    rmBtn.className = "bg-chip-btn remove-chip";
    rmBtn.textContent = "Kaldır";
    rmBtn.addEventListener("click", async () => {
      await deleteBgById(item.id);
      if (pinnedBgId === item.id) { pinnedBgId = null; localStorage.removeItem("pinnedBgId"); }
      if (activeBgId === item.id) { activeBgId = null; localStorage.removeItem("activeBgId"); }
      bgItems = await getAllBg();
      renderBackgroundState();
    });

    actions.appendChild(pinBtn);
    actions.appendChild(rmBtn);
    card.appendChild(previewBtn);
    card.appendChild(actions);
    listEl.appendChild(card);
  });
}

const bgFileInput = document.getElementById("bg-file-input");
document.getElementById("add-bg-btn").addEventListener("click", () => bgFileInput.click());
bgFileInput.addEventListener("change", async (e) => {
  for (const file of Array.from(e.target.files)) {
    const newId = await addBgBlob(file.name, file);
    activeBgId = newId;
    localStorage.setItem("activeBgId", newId);
  }
  bgItems = await getAllBg();
  renderBackgroundState();
});

document.getElementById("next-bg-btn").addEventListener("click", () => {
  if (bgItems.length > 0 && !pinnedBgId) {
    const idx = bgItems.findIndex((x) => x.id === activeBgId);
    const next = bgItems[(idx + 1) % bgItems.length];
    activeBgId = next.id;
    localStorage.setItem("activeBgId", next.id);
    renderBackgroundState();
  } else {
    defaultIdx = (defaultIdx + 1) % defaults.length;
    applyBackgroundMedia(null);
  }
});

(async () => {
  db = await openDB();
  bgItems = await getAllBg();
  if (!pinnedBgId && !activeBgId && bgItems.length > 0) {
    activeBgId = bgItems[0].id;
  }
  renderBackgroundState();
})();