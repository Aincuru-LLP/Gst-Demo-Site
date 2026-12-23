import { state, saveState, setTab, checkLegibility } from "./storage.js";

const TRADES = [
  "Retail Trade",
  "Wholesale Trade",
  "Manufacturing",
  "IT / Software Services",
  "Consulting",
  "E-Commerce",
  "Logistics & Transport",
  "Construction"
];

const checkedValue = (name) =>
  document.querySelector(`input[name="${name}"]:checked`)?.value || "No";

const setRadio = (name, value) => {
  const radio = document.querySelector(`input[name="${name}"][value="${value || "No"}"]`);
  if (radio) radio.checked = true;
};

export function init21a() {
  const tradeBox = document.getElementById("bdTrades");
  if (tradeBox) {
    tradeBox.innerHTML = "";
    TRADES.forEach((trade) => {
      const id = "tr_" + trade.replace(/\W+/g, "_");
      const lbl = document.createElement("label");
      lbl.className = "chip";
      lbl.innerHTML = `<input type="checkbox" id="${id}" value="${trade}"> ${trade}`;
      const checkbox = lbl.querySelector("input");
      checkbox.checked = Array.isArray(state.bd.trades) && state.bd.trades.includes(trade);
      checkbox.onchange = () => {
        if (!Array.isArray(state.bd.trades)) state.bd.trades = [];
        if (checkbox.checked) {
          if (!state.bd.trades.includes(trade)) state.bd.trades.push(trade);
        } else {
          state.bd.trades = state.bd.trades.filter((item) => item !== trade);
        }
        saveState();
      };
      tradeBox.appendChild(lbl);
    });
  }

  const setVal = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.value = value ?? "";
  };

  setVal("bdLegalName", state.bd.legalName);
  setVal("bdPan", state.bd.pan);
  setVal("bdTradeName", state.bd.tradeName);
  setVal("bdCob", state.bd.cob);
  setVal("bdDist", state.bd.district);
  setVal("bdState", state.bd.state);
  setVal("bdReason", state.bd.reason);
  setRadio("bdCasual", state.bd.casual);
  setRadio("bdComposition", state.bd.composition);
  setRadio("bdRule14A", state.bd.rule14A);
  setRadio("bdRule14B", state.bd.rule14B);

  const updateConditionalSections = () => {
    const rule14a = document.querySelector('input[name="bdRule14A"]:checked')?.value;
    const rule14b = document.querySelector('input[name="bdRule14B"]:checked')?.value;
    const casual = document.querySelector('input[name="bdCasual"]:checked')?.value;
    const composition = document.querySelector('input[name="bdComposition"]:checked')?.value;
    const sezUnit = document.querySelector('input[name="bdSezUnit"]:checked')?.value;
    const sezDev = document.querySelector('input[name="bdSezDev"]:checked')?.value;
    const ecommerce = document.querySelector('input[name="bdEcommerce"]:checked')?.value;
    const physicalPresence = document.querySelector('input[name="bdPhysicalPresence"]:checked')?.value;

    document.getElementById("bdCasualWrap").style.display = casual === "Yes" ? "block" : "none";
    document.getElementById("bdCompositionWrap").style.display = composition === "Yes" ? "block" : "none";
    document.getElementById("bdSezWrap").style.display = sezUnit === "Yes" || sezDev === "Yes" ? "block" : "none";
    document.getElementById("bdSezTitle").textContent = sezUnit === "Yes" ? "SEZ Unit Details" : "SEZ Developer Details";
    document.getElementById("bdEcommerceWrap").style.display = ecommerce === "Yes" ? "block" : "none";
    document.getElementById("bdPhysicalYes").style.display = physicalPresence === "Yes" ? "block" : "none";
    document.getElementById("bdPhysicalNo").style.display = physicalPresence === "No" ? "block" : "none";
    document.getElementById("bdRule14aWrap").style.display = rule14a === "Yes" ? "block" : "none";
    document.getElementById("bdRule14bWrap").style.display = rule14b === "Yes" ? "block" : "none";

    const sezUnitRadios = document.querySelectorAll('input[name="bdSezUnit"]');
    const sezDevRadios = document.querySelectorAll('input[name="bdSezDev"]');
    sezUnitRadios.forEach((radio) => { radio.disabled = sezDev === "Yes"; });
    sezDevRadios.forEach((radio) => { radio.disabled = sezUnit === "Yes"; });

    if (sezUnit === "Yes") {
      sezDevRadios.forEach((radio) => { radio.checked = radio.value === "No"; });
    }
    if (sezDev === "Yes") {
      sezUnitRadios.forEach((radio) => { radio.checked = radio.value === "No"; });
    }

    const rule14aRadios = document.querySelectorAll('input[name="bdRule14A"]');
    const rule14bRadios = document.querySelectorAll('input[name="bdRule14B"]');
    rule14aRadios.forEach((radio) => { radio.disabled = rule14b === "Yes"; });
    rule14bRadios.forEach((radio) => { radio.disabled = rule14a === "Yes"; });
  };
  document.querySelectorAll(
    'input[name="bdRule14A"], input[name="bdRule14B"], input[name="bdCasual"], input[name="bdComposition"], input[name="bdSezUnit"], input[name="bdSezDev"], input[name="bdEcommerce"], input[name="bdPhysicalPresence"]'
  ).forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.name === "bdSezUnit" && radio.value === "Yes" && radio.checked) {
        document.querySelectorAll('input[name="bdSezDev"]').forEach((item) => {
          item.checked = item.value === "No";
        });
      }
      if (radio.name === "bdSezDev" && radio.value === "Yes" && radio.checked) {
        document.querySelectorAll('input[name="bdSezUnit"]').forEach((item) => {
          item.checked = item.value === "No";
        });
      }
      if (radio.name === "bdRule14A" && radio.value === "Yes" && radio.checked) {
        document.querySelectorAll('input[name="bdRule14B"]').forEach((item) => {
          item.checked = item.value === "No";
        });
      }
      if (radio.name === "bdRule14B" && radio.value === "Yes" && radio.checked) {
        document.querySelectorAll('input[name="bdRule14A"]').forEach((item) => {
          item.checked = item.value === "No";
        });
      }
      updateConditionalSections();
    });
  });
  updateConditionalSections();

  const compositionModal = document.getElementById("compositionModal");
  const compositionConfirmCheck = document.getElementById("compositionConfirmCheck");
  const compositionConfirmBtn = document.getElementById("compositionConfirmBtn");
  document.querySelectorAll('input[name="bdCompositionCategory"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.value === "A" && radio.checked) {
        compositionConfirmCheck.checked = false;
        compositionConfirmBtn.disabled = true;
        compositionModal.classList.add("open");
      }
    });
  });
  compositionConfirmCheck?.addEventListener("change", () => {
    compositionConfirmBtn.disabled = !compositionConfirmCheck.checked;
  });
  compositionConfirmBtn?.addEventListener("click", () => {
    compositionModal.classList.remove("open");
  });
  document.getElementById("compositionCancelBtn")?.addEventListener("click", () => {
    compositionModal.classList.remove("open");
    document.querySelectorAll('input[name="bdCompositionCategory"]').forEach((radio) => {
      radio.checked = false;
    });
  });

  const renderAdditionalTrades = () => {
    const list = document.getElementById("bdAdditionalList");
    if (!list) return;
    list.innerHTML = "";
    (state.bd.additionalTrades || []).forEach((name, index) => {
      const row = document.createElement("div");
      row.className = "simple-list-row";
      row.innerHTML = `<span>${name}</span><button type="button" class="btn btn-outline btn-small">REMOVE</button>`;
      row.querySelector("button").onclick = () => {
        state.bd.additionalTrades.splice(index, 1);
        renderAdditionalTrades();
        saveState();
      };
      list.appendChild(row);
    });
  };
  renderAdditionalTrades();

  document.getElementById("bdAddTrade")?.addEventListener("click", () => {
    const input = document.getElementById("bdAdditionalTrade");
    const name = input.value.trim();
    if (!name) return;
    if (!Array.isArray(state.bd.additionalTrades)) state.bd.additionalTrades = [];
    state.bd.additionalTrades.push(name);
    input.value = "";
    renderAdditionalTrades();
    saveState();
  });
  document.getElementById("bdClearTrade")?.addEventListener("click", () => {
    document.getElementById("bdAdditionalTrade").value = "";
  });

  const renderExisting = () => {
    const list = document.getElementById("bdExistingList");
    if (!list) return;
    list.innerHTML = "";
    (state.bd.existingRegistrations || []).forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "simple-list-row";
      row.innerHTML = `<span><strong>${item.type}</strong> — ${item.number} — ${item.date}</span><button type="button" class="btn btn-outline btn-small">REMOVE</button>`;
      row.querySelector("button").onclick = () => {
        state.bd.existingRegistrations.splice(index, 1);
        renderExisting();
        saveState();
      };
      list.appendChild(row);
    });
  };
  renderExisting();

  document.getElementById("bdExistingAdd")?.addEventListener("click", () => {
    const type = document.getElementById("bdExistingType").value;
    const number = document.getElementById("bdExistingNumber").value.trim();
    const date = document.getElementById("bdExistingDate").value;
    if (!type || !number || !date) {
      document.getElementById("bdErr").textContent = "Complete Type, Registration Number and Date of Registration.";
      return;
    }
    if (!Array.isArray(state.bd.existingRegistrations)) state.bd.existingRegistrations = [];
    state.bd.existingRegistrations.push({ type, number, date });
    document.getElementById("bdExistingType").value = "";
    document.getElementById("bdExistingNumber").value = "";
    document.getElementById("bdExistingDate").value = "";
    document.getElementById("bdErr").textContent = "";
    renderExisting();
    saveState();
  });
  document.getElementById("bdExistingClear")?.addEventListener("click", () => {
    document.getElementById("bdExistingType").value = "";
    document.getElementById("bdExistingNumber").value = "";
    document.getElementById("bdExistingDate").value = "";
  });

  const docStatus = document.getElementById("bdDocName");
  if (docStatus) docStatus.textContent = state.bd.docName ? `Uploaded: ${state.bd.docName}` : "No file uploaded";

  document.getElementById("bdDoc")?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    checkLegibility(
      file,
      (fileName) => {
        state.bd.docName = fileName;
        saveState();
        docStatus.textContent = `Uploaded: ${fileName}`;
        document.getElementById("bdDocErr").textContent = "";
      },
      (message) => {
        event.target.value = "";
        document.getElementById("bdDocErr").textContent = message;
      }
    );
  });

  document.getElementById("bdSave")?.addEventListener("click", () => {
    state.bd.tradeName = document.getElementById("bdTradeName")?.value.trim() || "";
    state.bd.cob = document.getElementById("bdCob")?.value || "";
    state.bd.district = document.getElementById("bdDist")?.value.trim() || "";
    state.bd.state = document.getElementById("bdState")?.value || "Delhi";
    state.bd.reason = document.getElementById("bdReason")?.value || "";
    state.bd.casual = checkedValue("bdCasual");
    state.bd.composition = checkedValue("bdComposition");
    state.bd.rule14A = checkedValue("bdRule14A");
    state.bd.rule14B = checkedValue("bdRule14B");

    const error = document.getElementById("bdErr");
    if (!state.bd.tradeName || !state.bd.cob || !state.bd.district || !state.bd.reason) {
      error.textContent = "Trade Name, Constitution, District and Reason for Registration are required.";
      return;
    }

    error.textContent = "";
    state.bd.done = true;
    saveState();
    setTab(1);
  });
}
