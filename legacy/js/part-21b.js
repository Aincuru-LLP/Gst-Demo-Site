import { state, saveState, setTab, checkLegibility, openWarn } from "./storage.js";

const DESIGNATED_CONSTITUTIONS = ["LLP", "FLLP", "Limited Liability Partnership", "Foreign Limited Liability Partnership"];
const DIN_MANDATORY_CONSTITUTIONS = [
  "Private Limited Company",
  "Public Limited Company",
  "Unlimited Company",
  "One Person Company"
];

const MAP_PRESETS = [
  {
    query: "11002",
    pinText: "11002, Ranveer Singh Chadda Gali, Block D, Doriwalan, Karol Bagh, New Delhi, Delhi (India)",
    country: "India",
    pin: "110005",
    state: "Delhi",
    district: "Central Delhi",
    city: "New Delhi",
    locality: "Karol Bagh",
    road: "Ranveer Singh Chadda Gali",
    premises: "",
    building: "11002",
    floor: "",
    landmark: "Guru Govind Singh Marg Bus Stop",
    outOfBounds: false
  },
  {
    query: "22.34,88.98",
    pinText: "Sahebkhali, Hingalganj, North Twenty Four Parganas, West Bengal (India)",
    country: "India",
    pin: "743439",
    state: "West Bengal",
    district: "North Twenty Four Parganas",
    city: "Sahebkhali",
    locality: "",
    road: "",
    premises: "",
    building: "",
    floor: "",
    landmark: "Sahebkhali Nityananda High School",
    outOfBounds: false
  },
  {
    query: "22.34S,88.98W",
    pinText: "The location you are trying to select is outside the territorial boundaries of India.",
    country: "India",
    pin: "",
    state: "",
    district: "",
    city: "",
    locality: "",
    road: "",
    premises: "",
    building: "",
    floor: "",
    landmark: "",
    outOfBounds: true
  }
];

function createEmptyStakeholder() {
  return {
    designatedPartner: false,
    firstName: "",
    middleName: "",
    lastName: "",
    fatherFirstName: "",
    fatherMiddleName: "",
    fatherLastName: "",
    dob: "",
    mobile: "",
    email: "",
    gender: "",
    stdCode: "",
    telephone: "",
    designation: "",
    din: "",
    citizenIndia: true,
    pan: "",
    passport: "",
    aadhaar: "",
    mapSearch: "",
    mapConfirmed: false,
    mapOutOfBounds: false,
    country: "India",
    pinCode: "",
    stateName: "",
    district: "",
    city: "",
    locality: "",
    road: "",
    premises: "",
    building: "",
    floor: "",
    landmark: "",
    photoName: "",
    photoBlank: false,
    alsoAuthorizedSignatory: false,
    completed: false
  };
}

function getVal(id) {
  return document.getElementById(id)?.value ?? "";
}

function setVal(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value ?? "";
}

function getChk(id) {
  return Boolean(document.getElementById(id)?.checked);
}

function setChk(id, value) {
  const el = document.getElementById(id);
  if (el) el.checked = Boolean(value);
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function toggleErrBorder(id, hasError) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle("field-error", Boolean(hasError));
  el.style.borderColor = hasError ? "#c62828" : "";
}

function getConstitution() {
  return String(state.bd?.cob || "").trim();
}

function isDesignatedEligible() {
  const cob = getConstitution().toLowerCase();
  return DESIGNATED_CONSTITUTIONS.some((c) => cob.includes(c.toLowerCase()));
}

function isDinMandatory(draft) {
  const cob = getConstitution();
  if (DIN_MANDATORY_CONSTITUTIONS.includes(cob)) return true;
  if (cob === "LLP" || cob === "Limited Liability Partnership") {
    return Boolean(draft.designatedPartner);
  }
  return false;
}

function splitName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", middleName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], middleName: "", lastName: "" };
  if (parts.length === 2) return { firstName: parts[0], middleName: "", lastName: parts[1] };
  return {
    firstName: parts[0],
    middleName: parts.slice(1, -1).join(" "),
    lastName: parts[parts.length - 1]
  };
}

function syncAutoPopulateFromBusinessDetails(draft) {
  if (!draft.firstName && !draft.lastName && state.bd?.legalName) {
    const parsed = splitName(state.bd.legalName);
    draft.firstName = parsed.firstName;
    draft.middleName = parsed.middleName;
    draft.lastName = parsed.lastName;
  }
  if (!draft.pan && state.bd?.pan) {
    draft.pan = state.bd.pan;
  }
}

function getActiveDraft() {
  if (!Array.isArray(state.pp)) state.pp = [];
  if (Number.isInteger(state.editPp) && state.pp[state.editPp]) {
    return { ...createEmptyStakeholder(), ...state.pp[state.editPp] };
  }
  const base = createEmptyStakeholder();
  syncAutoPopulateFromBusinessDetails(base);
  return base;
}

function collectDraftFromForm() {
  const genderEl = document.querySelector('input[name="ppGender"]:checked');
  const current = getActiveDraft();
  return {
    ...current,
    designatedPartner: isDesignatedEligible() ? getChk("ppDesignated") : false,
    firstName: getVal("ppFirstName").trim(),
    middleName: getVal("ppMiddleName").trim(),
    lastName: getVal("ppLastName").trim(),
    fatherFirstName: getVal("ppFatherFirstName").trim(),
    fatherMiddleName: getVal("ppFatherMiddleName").trim(),
    fatherLastName: getVal("ppFatherLastName").trim(),
    dob: getVal("ppDob").trim(),
    mobile: getVal("ppMobile").trim(),
    email: getVal("ppEmail").trim(),
    gender: genderEl ? genderEl.value : "",
    stdCode: getVal("ppStd").trim(),
    telephone: getVal("ppTelephone").trim(),
    designation: getVal("ppDesignation").trim(),
    din: getVal("ppDin").trim(),
    citizenIndia: getChk("ppCitizen"),
    pan: getVal("ppPan").trim().toUpperCase(),
    passport: getVal("ppPassport").trim().toUpperCase(),
    aadhaar: getVal("ppAadhaar").trim(),
    mapSearch: getVal("ppMapSearch").trim(),
    country: getVal("ppCountry") || "India",
    pinCode: getVal("ppPin").trim(),
    stateName: getVal("ppState").trim(),
    district: getVal("ppDistrict").trim(),
    city: getVal("ppCity").trim(),
    locality: getVal("ppLocality").trim(),
    road: getVal("ppRoad").trim(),
    premises: getVal("ppPremises").trim(),
    building: getVal("ppBuilding").trim(),
    floor: getVal("ppFloor").trim(),
    landmark: getVal("ppLandmark").trim(),
    alsoAuthorizedSignatory: getChk("ppAlsoSignatory")
  };
}

function applyDraftToForm(draft) {
  const sectionTitle = document.getElementById("ppSectionTitle");
  if (sectionTitle) {
    const constitution = getConstitution().toLowerCase();
    sectionTitle.textContent =
      constitution.includes("propriet") ? "Details of Proprietor" : "Details of Promoter";
  }
  const desigWrap = document.getElementById("ppDesignatedWrap");
  if (desigWrap) {
    desigWrap.style.display = isDesignatedEligible() ? "block" : "none";
  }
  setChk("ppDesignated", draft.designatedPartner);

  setVal("ppFirstName", draft.firstName);
  setVal("ppMiddleName", draft.middleName);
  setVal("ppLastName", draft.lastName);

  setVal("ppFatherFirstName", draft.fatherFirstName);
  setVal("ppFatherMiddleName", draft.fatherMiddleName);
  setVal("ppFatherLastName", draft.fatherLastName);

  setVal("ppDob", draft.dob);
  setVal("ppMobile", draft.mobile);
  setVal("ppEmail", draft.email);

  document.querySelectorAll('input[name="ppGender"]').forEach((radio) => {
    radio.checked = radio.value === draft.gender;
  });

  setVal("ppStd", draft.stdCode);
  setVal("ppTelephone", draft.telephone);

  setVal("ppDesignation", draft.designation);
  setVal("ppDin", draft.din);
  setChk("ppCitizen", draft.citizenIndia);
  setVal("ppPan", draft.pan);
  setVal("ppPassport", draft.passport);
  setVal("ppAadhaar", draft.aadhaar);

  const passportEl = document.getElementById("ppPassport");
  if (passportEl) passportEl.disabled = Boolean(draft.citizenIndia);

  const dinNote = document.getElementById("ppDinHint");
  if (dinNote) {
    dinNote.textContent = isDinMandatory(draft)
      ? "DIN is mandatory for selected constitution / designated partner."
      : "DIN is not mandatory for Proprietorship, PSU, FLLP, or Ordinary Partners.";
  }

  setVal("ppMapSearch", draft.mapSearch);
  setVal("ppCountry", draft.country || "India");
  setVal("ppPin", draft.pinCode);
  setVal("ppState", draft.stateName);
  setVal("ppDistrict", draft.district);
  setVal("ppCity", draft.city);
  setVal("ppLocality", draft.locality);
  setVal("ppRoad", draft.road);
  setVal("ppPremises", draft.premises);
  setVal("ppBuilding", draft.building);
  setVal("ppFloor", draft.floor);
  setVal("ppLandmark", draft.landmark);

  setChk("ppAlsoSignatory", draft.alsoAuthorizedSignatory);
  setText("ppAlsoSignatoryLabel", draft.alsoAuthorizedSignatory ? "Yes" : "No");
  setText("ppCitizenLabel", draft.citizenIndia ? "Yes" : "No");

  setText(
    "ppPhotoStatus",
    draft.photoName ? `Uploaded: ${draft.photoName}` : "No file chosen"
  );
  setText(
    "ppMapPinLabel",
    draft.mapOutOfBounds
      ? "The location you are trying to select is outside the territorial boundaries of India."
      : draft.mapSearch || "drag the marker to your location"
  );
}

function clearValidationHighlights() {
  [
    "ppFirstName",
    "ppFatherFirstName",
    "ppDob",
    "ppMobile",
    "ppEmail",
    "ppDesignation",
    "ppDin",
    "ppPan",
    "ppPassport",
    "ppCountry",
    "ppPin",
    "ppState",
    "ppDistrict",
    "ppCity",
    "ppLocality",
    "ppRoad",
    "ppBuilding"
  ].forEach((id) => toggleErrBorder(id, false));
  setText("ppErr", "");
}

function validateDraft(draft) {
  clearValidationHighlights();
  const missing = [];

  if (!draft.firstName) {
    missing.push("First Name");
    toggleErrBorder("ppFirstName", true);
  }
  if (!draft.fatherFirstName) {
    missing.push("Father First Name");
    toggleErrBorder("ppFatherFirstName", true);
  }
  if (!draft.dob) {
    missing.push("Date of Birth");
    toggleErrBorder("ppDob", true);
  }
  if (!draft.mobile) {
    missing.push("Mobile Number");
    toggleErrBorder("ppMobile", true);
  }
  if (!draft.email) {
    missing.push("Email Address");
    toggleErrBorder("ppEmail", true);
  }
  if (!draft.gender) {
    missing.push("Gender");
  }
  if (!draft.designation) {
    missing.push("Designation / Status");
    toggleErrBorder("ppDesignation", true);
  }
  if (isDinMandatory(draft) && !draft.din) {
    missing.push("DIN");
    toggleErrBorder("ppDin", true);
  }
  if (!draft.pan) {
    missing.push("PAN");
    toggleErrBorder("ppPan", true);
  }
  if (!draft.citizenIndia && !draft.passport) {
    missing.push("Passport Number");
    toggleErrBorder("ppPassport", true);
  }
  if (!draft.pinCode) {
    missing.push("PIN Code");
    toggleErrBorder("ppPin", true);
  }
  if (!draft.stateName) {
    missing.push("State");
    toggleErrBorder("ppState", true);
  }
  if (!draft.district) {
    missing.push("District");
    toggleErrBorder("ppDistrict", true);
  }
  if (!draft.city) {
    missing.push("City / Town / Village");
    toggleErrBorder("ppCity", true);
  }
  if (!draft.road) {
    missing.push("Road / Street");
    toggleErrBorder("ppRoad", true);
  }
  if (!draft.building) {
    missing.push("Building No. / Flat No.");
    toggleErrBorder("ppBuilding", true);
  }
  if (!draft.photoName || draft.photoBlank) {
    missing.push("Upload Photograph");
  }

  return missing;
}

function syncAuthorizedSignatoryIfEnabled(draft) {
  if (!draft.alsoAuthorizedSignatory) return;
  if (!Array.isArray(state.as)) state.as = [];
  const existingIdx = state.as.findIndex((item) => item.pan && item.pan === draft.pan);
  const entry = {
    firstName: draft.firstName,
    middleName: draft.middleName,
    lastName: draft.lastName,
    mobile: draft.mobile,
    email: draft.email,
    designation: draft.designation || "Authorized Signatory",
    pan: draft.pan,
    pinCode: draft.pinCode,
    stateName: draft.stateName,
    district: draft.district,
    city: draft.city,
    locality: draft.locality,
    photoName: draft.photoName,
    source: "21b-auto-populated"
  };
  if (existingIdx >= 0) {
    state.as[existingIdx] = entry;
  } else if (state.as.length < 10) {
    state.as.push(entry);
  }
}

function renderStakeholderList() {
  const container = document.getElementById("ppList");
  if (!container) return;

  const list = Array.isArray(state.pp) ? state.pp : [];
  if (list.length === 0) {
    container.innerHTML = "<p>No Promoter / Partner added yet.</p>";
    return;
  }

  container.innerHTML = "";
  list.forEach((person, idx) => {
    const row = document.createElement("div");
    row.className = "stakeholder-row";
    const fullName = [person.firstName, person.middleName, person.lastName].filter(Boolean).join(" ");
    row.innerHTML = `
      <span><strong>#${idx + 1}</strong> ${fullName || "Unnamed"} (${person.pan || "No PAN"}) — ${person.completed ? "Complete" : "Incomplete"}</span>
      <button type="button" data-edit="${idx}">Edit</button>
      <button type="button" data-del="${idx}">Remove</button>
    `;
    row.querySelector("[data-edit]")?.addEventListener("click", () => {
      state.editPp = idx;
      saveState();
      applyDraftToForm(getActiveDraft());
    });
    row.querySelector("[data-del]")?.addEventListener("click", () => {
      openWarn("Remove this Promoter / Partner entry?", () => {
        state.pp.splice(idx, 1);
        if (state.editPp === idx) state.editPp = null;
        saveState();
        renderStakeholderList();
        applyDraftToForm(getActiveDraft());
      });
    });
    container.appendChild(row);
  });
}

function handleMapConfirm() {
  const query = getVal("ppMapSearch").trim();
  if (query.length < 2) {
    setText("ppErr", "Enter at least 2 characters, PIN code, or latitude,longitude.");
    return;
  }

  const preset = MAP_PRESETS.find((p) => query.toLowerCase().startsWith(p.query.toLowerCase()));
  if (preset?.outOfBounds) {
    setText("ppMapPinLabel", preset.pinText);
    setText("ppErr", preset.pinText);
    toggleErrBorder("ppMapSearch", true);
    return;
  }

  toggleErrBorder("ppMapSearch", false);
  setText("ppErr", "");

  if (preset) {
    setVal("ppCountry", preset.country);
    setVal("ppPin", preset.pin);
    setVal("ppState", preset.state);
    setVal("ppDistrict", preset.district);
    setVal("ppCity", preset.city);
    setVal("ppLocality", preset.locality);
    setVal("ppRoad", preset.road);
    setVal("ppPremises", preset.premises);
    setVal("ppBuilding", preset.building);
    setVal("ppFloor", preset.floor);
    setVal("ppLandmark", preset.landmark);
    setText("ppMapPinLabel", preset.pinText);
  } else {
    setText("ppMapPinLabel", `Pinned location: ${query}`);
  }
}

function saveCurrentStakeholder(markComplete) {
  const draft = collectDraftFromForm();
  const missing = validateDraft(draft);

  if (missing.length > 0) {
    setText(
      "ppErr",
      "Some mandatory details are missing for one or more Promoters/Partners. Please complete all required fields and click \"Save\" to proceed."
    );
    return false;
  }

  const finalizeSave = () => {
    draft.completed = Boolean(markComplete);
    syncAuthorizedSignatoryIfEnabled(draft);

    if (!Array.isArray(state.pp)) state.pp = [];
    if (Number.isInteger(state.editPp) && state.pp[state.editPp]) {
      state.pp[state.editPp] = draft;
    } else {
      if (state.pp.length >= 10) {
        setText("ppErr", "Maximum 10 Promoters / Partners allowed.");
        return;
      }
      state.pp.push(draft);
      state.editPp = state.pp.length - 1;
    }

    saveState();
    renderStakeholderList();
    if (markComplete) {
      setTab(2);
    }
  };

  if (draft.pinCode && !draft.locality) {
    openWarn(
      "You have not filled Locality/Sub-Locality. Do you want to save details and proceed further?",
      finalizeSave,
      () => toggleErrBorder("ppLocality", true)
    );
    return false;
  }

  if (draft.pinCode && draft.locality && draft.pinCode === "743439" && !/sahebkhali/i.test(draft.locality)) {
    openWarn(
      "Locality/Sub-Locality is not matching with the Pin-Code. Do you want to save the details?",
      finalizeSave,
      () => toggleErrBorder("ppLocality", true)
    );
    return false;
  }

  finalizeSave();
  return true;
}

export function init21b() {
  applyDraftToForm(getActiveDraft());
  renderStakeholderList();

  document.getElementById("ppCitizen")?.addEventListener("change", (e) => {
    const isCitizen = Boolean(e.target.checked);
    setText("ppCitizenLabel", isCitizen ? "Yes" : "No");
    const passportEl = document.getElementById("ppPassport");
    if (passportEl) passportEl.disabled = isCitizen;
  });

  document.getElementById("ppAlsoSignatory")?.addEventListener("change", (e) => {
    setText("ppAlsoSignatoryLabel", e.target.checked ? "Yes" : "No");
  });

  document.getElementById("ppDesignated")?.addEventListener("change", () => {
    applyDraftToForm(collectDraftFromForm());
  });

  document.getElementById("ppMapConfirm")?.addEventListener("click", handleMapConfirm);

  document.getElementById("ppResetAddress")?.addEventListener("click", () => {
    setVal("ppMapSearch", "");
    setVal("ppCountry", "India");
    ["ppPin", "ppState", "ppDistrict", "ppCity", "ppLocality", "ppRoad", "ppPremises", "ppBuilding", "ppFloor", "ppLandmark"].forEach(
      (id) => setVal(id, "")
    );
    setText("ppMapPinLabel", "drag the marker to your location");
    clearValidationHighlights();
  });

  const photoInput = document.getElementById("ppPhoto");
  if (photoInput) {
    photoInput.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const isJpeg = /^image\/jpe?g$/i.test(file.type) || /\.jpe?g$/i.test(file.name);
      if (!isJpeg) {
        setText("ppErr", "Only JPEG file format is allowed.");
        e.target.value = "";
        return;
      }

      if (file.size === 0) {
        setText("ppErr", "The document uploaded is blank. Kindly upload the document again.");
        e.target.value = "";
        return;
      }

      checkLegibility(
        file,
        (fileName) => {
          const draft = collectDraftFromForm();
          draft.photoName = fileName;
          draft.photoBlank = false;
          if (Number.isInteger(state.editPp) && state.pp[state.editPp]) {
            state.pp[state.editPp].photoName = fileName;
            state.pp[state.editPp].photoBlank = false;
            saveState();
          }
          setText("ppPhotoStatus", `Uploaded: ${fileName}`);
          setText("ppErr", "");
        },
        (msg) => {
          e.target.value = "";
          setText("ppErr", msg);
        }
      );
    };
  }

  document.getElementById("ppBack")?.addEventListener("click", () => {
    setTab(0);
  });

  document.getElementById("ppShowList")?.addEventListener("click", () => {
    const listEl = document.getElementById("ppList");
    if (!listEl) return;
    listEl.style.display = listEl.style.display === "none" ? "block" : "none";
    renderStakeholderList();
  });

  document.getElementById("ppAddNew")?.addEventListener("click", () => {
    if ((state.pp?.length || 0) >= 10) {
      setText("ppErr", "Maximum 10 Promoters / Partners allowed.");
      return;
    }
    state.editPp = null;
    saveState();
    clearValidationHighlights();
    const fresh = createEmptyStakeholder();
    syncAutoPopulateFromBusinessDetails(fresh);
    applyDraftToForm(fresh);
  });

  document.getElementById("ppSaveContinue")?.addEventListener("click", () => {
    saveCurrentStakeholder(true);
  });
}