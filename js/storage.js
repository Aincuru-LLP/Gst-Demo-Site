const STORAGE_KEY = "gst_21abc_split_v1";

export const TABS = [
  "Business Details",
  "Promoter / Partners",
  "Authorized Signatory",
  "Authorized Representative",
  "Principal Place of Business",
  "Additional Place of Business",
  "Goods & Services",
  "Bank Accounts",
  "State Specific Information",
  "Aadhaar Auth",
  "Verification"
];

const TAB_ICONS = [
  '<rect x="3" y="7" width="18" height="12" rx="1"/><path d="M8 7V5h8v2M3 11h18M10 11v2h4v-2"/>',
  '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 21v-2.5A7 7 0 0 1 19 18.5V21"/><path d="M9 15l3 3 3-3"/>',
  '<circle cx="12" cy="7" r="3.2"/><path d="M5.5 21v-2.5a6.5 6.5 0 0 1 13 0V21"/><circle cx="18.5" cy="16" r="3"/><path d="M17.2 16l1 1 1.8-2"/>',
  '<circle cx="11" cy="7" r="3.2"/><path d="M4.5 21v-2.5a6.5 6.5 0 0 1 13 0V21"/><path d="M16 15l5-4M18 10l3 3"/>',
  '<path d="M12 22s7-6.2 7-12.5a7 7 0 1 0-14 0C5 15.8 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.5"/><path d="M8 21h8"/>',
  '<path d="M12 22s7-6.2 7-12.5a7 7 0 1 0-14 0C5 15.8 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.5"/><path d="M12 7.5v4M10 9.5h4"/>',
  '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-7h6v7M8 10h8"/>',
  '<rect x="3" y="6" width="18" height="13" rx="1"/><path d="M3 10h18M7 15h4"/><path d="M8 6V4h8v2"/>',
  '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M6 9h5v5H6zM14 8h4M14 12h4M14 16h4"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-7"/>'
];

const createDefaultState = () => ({
  activeTab: 0,
  lastModified: "22/10/2026",
  bd: {
    legalName: "JASBIR SINGH",
    pan: "EAFPC0077B",
    tradeName: "",
    cob: "Proprietorship",
    district: "",
    trades: [],
    comp: false,
    sezUnit: false,
    sezDev: false,
    rule14B: "No",
    rule14A: "No",
    state: "Delhi",
    casual: "No",
    composition: "No",
    additionalTrades: [],
    existingRegistrations: [],
    reason: "",
    docName: "",
    done: false
  },
  pp: [],
  as: [],
  editPp: null,
  editAs: null
});

export const state = createDefaultState();

function cloneState() {
  return {
    activeTab: state.activeTab,
    lastModified: state.lastModified,
    bd: {
      ...state.bd,
      trades: Array.isArray(state.bd.trades) ? [...state.bd.trades] : [],
      additionalTrades: Array.isArray(state.bd.additionalTrades) ? [...state.bd.additionalTrades] : [],
      existingRegistrations: Array.isArray(state.bd.existingRegistrations)
        ? state.bd.existingRegistrations.map((item) => ({ ...item }))
        : []
    },
    pp: Array.isArray(state.pp) ? state.pp.map((item) => ({ ...item })) : [],
    as: Array.isArray(state.as) ? state.as.map((item) => ({ ...item })) : [],
    editPp: state.editPp ?? null,
    editAs: state.editAs ?? null
  };
}

export function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return;

    const tab = Number.isInteger(raw.activeTab) ? raw.activeTab : 0;
    state.activeTab = [0, 1, 2].includes(tab) ? tab : 0;
    state.lastModified =
      typeof raw.lastModified === "string" && raw.lastModified
        ? raw.lastModified
        : createDefaultState().lastModified;

    if (raw.bd && typeof raw.bd === "object") {
      state.bd = {
        ...createDefaultState().bd,
        ...raw.bd,
        trades: Array.isArray(raw.bd.trades) ? raw.bd.trades.filter(Boolean) : [],
        additionalTrades: Array.isArray(raw.bd.additionalTrades) ? raw.bd.additionalTrades.filter(Boolean) : [],
        existingRegistrations: Array.isArray(raw.bd.existingRegistrations)
          ? raw.bd.existingRegistrations.filter((item) => item && typeof item === "object")
          : []
      };
    }

    state.pp = Array.isArray(raw.pp) ? raw.pp.filter((x) => x && typeof x === "object") : [];
    state.as = Array.isArray(raw.as) ? raw.as.filter((x) => x && typeof x === "object") : [];
    state.editPp = Number.isInteger(raw.editPp) ? raw.editPp : null;
    state.editAs = Number.isInteger(raw.editAs) ? raw.editAs : null;
  } catch (_) {}
}

export function saveState() {
  const snapshot = cloneState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (_) {}
  window.dispatchEvent(new CustomEvent("gst:state-changed", { detail: snapshot }));
}

export function resetState() {
  const fresh = createDefaultState();
  state.activeTab = fresh.activeTab;
  state.lastModified = fresh.lastModified;
  state.bd = fresh.bd;
  state.pp = fresh.pp;
  state.as = fresh.as;
  state.editPp = fresh.editPp;
  state.editAs = fresh.editAs;
  saveState();
  setTab(0);
}

export function setTab(idx) {
  const safeIdx = Number.isInteger(idx) && idx >= 0 && idx < TABS.length ? idx : 0;
  state.activeTab = safeIdx;
  saveState();

  const secA = document.getElementById("sec21a");
  const secB = document.getElementById("sec21b");
  const secC = document.getElementById("sec21c");
  const sections = ["sec21d", "sec21e", "sec21f", "sec21g", "sec21h", "sec21i", "sec21j", "sec21k"];
  if (secA) secA.style.display = safeIdx === 0 ? "block" : "none";
  if (secB) secB.style.display = safeIdx === 1 ? "block" : "none";
  if (secC) secC.style.display = safeIdx === 2 ? "block" : "none";
  sections.forEach((id, index) => {
    const section = document.getElementById(id);
    if (section) section.style.display = safeIdx === index + 3 ? "block" : "none";
  });

  const crumb = document.getElementById("crumbLabel");
  if (crumb) crumb.textContent = TABS[safeIdx] || "Business Details";

  renderStepper();
}

export function renderStepper() {
  const nav = document.getElementById("stepper");
  if (!nav) return;
  nav.innerHTML = "";

  TABS.forEach((label, i) => {
    const hidden = i === 9 && state.bd.rule14B === "Yes";
    const done =
      i === 0 ||
      Boolean(i === 0 && state.bd.done) ||
      (i === 1 && state.pp.length > 0) ||
      (i === 2 && state.as.length > 0);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tab-btn${i === state.activeTab ? " active" : ""}${done ? " done" : ""}`;
    btn.style.opacity = hidden ? "0.35" : "1";
    btn.disabled = hidden;
    btn.innerHTML = `<svg class="tab-icon" viewBox="0 0 24 24" aria-hidden="true">${TAB_ICONS[i]}</svg><span>${label}</span>`;
    btn.addEventListener("click", () => setTab(i));
    nav.appendChild(btn);
  });

  const countPill = document.getElementById("countPill");
  const profilePct = document.getElementById("profilePct");
  const lastMod = document.getElementById("lastMod");

  if (countPill) {
    countPill.textContent = `PP: ${state.pp.length}/10 | AS: ${state.as.length}/10`;
  }
  if (profilePct) {
    profilePct.textContent = state.as.length
      ? "38%"
      : state.pp.length
        ? "28%"
        : state.bd.done
          ? "17%"
          : "0%";
  }
  if (lastMod) {
    lastMod.textContent = state.lastModified || "22/10/2026";
  }
}

export function checkLegibility(file, onAccept, onRetry = () => {}) {
  if (!file) return;

  if (file.size === 0 || file.size > 102400) {
    onRetry("File must be between 1 byte and 100 KB.");
    return;
  }

  const modal = document.getElementById("legModal");
  const retryBtn = document.getElementById("legRetry");
  const contBtn = document.getElementById("legContinue");
  const textEl = document.getElementById("legText");

  const needsWarning = file.size < 1024 || /blur|unclear/i.test(file.name);
  if (!needsWarning) {
    onAccept(file.name);
    return;
  }

  if (!modal || !retryBtn || !contBtn) {
    onAccept(file.name);
    return;
  }

  if (textEl) {
    textEl.textContent =
      'The uploaded document may not be clearly legible. Please click "Retry" to upload again, or click "Continue" to proceed with the current document.';
  }

  const cleanup = () => {
    modal.classList.remove("open");
    retryBtn.onclick = null;
    contBtn.onclick = null;
  };

  modal.classList.add("open");
  retryBtn.onclick = () => {
    cleanup();
    onRetry("Upload rejected by user. Click Retry to upload again.");
  };
  contBtn.onclick = () => {
    cleanup();
    onAccept(file.name);
  };
}

// Backward-compatible export for older 21(a) copies that use checkEligibility.
export const checkEligibility = checkLegibility;

export function openWarn(msg, onYes = () => {}, onNo = () => {}) {
  const modal = document.getElementById("warnModal");
  const textEl = document.getElementById("warnText");
  const yesBtn = document.getElementById("warnYes");
  const noBtn = document.getElementById("warnNo");

  if (!modal || !yesBtn || !noBtn) {
    onYes();
    return;
  }

  if (textEl) textEl.textContent = msg;

  const cleanup = () => {
    modal.classList.remove("open");
    yesBtn.onclick = null;
    noBtn.onclick = null;
  };

  modal.classList.add("open");
  yesBtn.onclick = () => {
    cleanup();
    onYes();
  };
  noBtn.onclick = () => {
    cleanup();
    onNo();
  };
}

export function openMapError() {
  document.getElementById("mapErrModal")?.classList.add("open");
}

export function closeMapError() {
  document.getElementById("mapErrModal")?.classList.remove("open");
}

const closeMapErrBtn = document.getElementById("closeMapErr");
if (closeMapErrBtn) {
  closeMapErrBtn.addEventListener("click", closeMapError);
}

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    loadState();
    renderStepper();
  }
});