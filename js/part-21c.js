import { state, saveState, setTab, openWarn } from "./storage.js";

const $ = (id) => document.getElementById(id);

const ADDRESS_PRESETS = [
  {
    query: "25.07,88.00",
    pin: "735102",
    state: "West Bengal",
    district: "Dakshin Dinajpur",
    city: "Balurghat",
    locality: "Balurghat",
    road: "Linemani Road",
    building: "90",
    premise: "Bhola Cinema",
    landmark: "Primary School",
    pinText: "Linemani Road, Balurghat, Bansihari, West Bengal"
  }
];

function val(id) {
  return $(id)?.value?.trim() || "";
}

function setVal(id, value) {
  if ($(id)) $(id).value = value || "";
}

function setText(id, value) {
  if ($(id)) $(id).textContent = value;
}

function resetAddress() {
  ["asPin", "asState", "asDistrict", "asCity", "asLocality", "asRoad", "asPremises", "asBuilding", "asFloor", "asLandmark"].forEach((id) => setVal(id, ""));
  setVal("asMapSearch", "");
  setVal("asCountry", "India");
  setText("asMapPinLabel", "drag the marker to your location");
}

function confirmMap() {
  const query = val("asMapSearch");
  const preset = ADDRESS_PRESETS.find((item) => query.includes(item.query));
  if (!query) {
    setText("asErr", "Enter address or Latitude, Longitude.");
    return;
  }
  if (preset) {
    setVal("asPin", preset.pin);
    setVal("asState", preset.state);
    setVal("asDistrict", preset.district);
    setVal("asCity", preset.city);
    setVal("asLocality", preset.locality);
    setVal("asRoad", preset.road);
    setVal("asPremises", preset.premise);
    setVal("asBuilding", preset.building);
    setVal("asLandmark", preset.landmark);
    setText("asMapPinLabel", preset.pinText);
    setText("asErr", "");
    return;
  }
  if (/^-?\d{1,2}\.\d+,-?\d{1,3}\.\d+$/.test(query)) {
    const [lat, lng] = query.split(",").map((v) => Number(v));
    if (lat < 6 || lat > 38 || lng < 68 || lng > 98) {
      $("asMapPinLabel").textContent = "The location you are trying to select is outside the territorial boundaries of India.";
      setText("asErr", "The location you are trying to select is outside the territorial boundaries of India.");
      return;
    }
  }
  setText("asMapPinLabel", `Pinned location: ${query}`);
  setText("asErr", "");
}

function clearErrors() {
  document.querySelectorAll("#sec21c .field-error").forEach((el) => el.classList.remove("field-error"));
  setText("asErr", "");
}

function validate() {
  clearErrors();
  const required = [
    ["asFirstName", "First Name"],
    ["asFatherFirstName", "Father First Name"],
    ["asDob", "Date of Birth"],
    ["asMobile", "Mobile Number"],
    ["asEmail", "Email Address"],
    ["asDesignation", "Designation / Status"],
    ["asPan", "PAN"],
    ["asPin", "PIN Code"],
    ["asState", "State"],
    ["asDistrict", "District"],
    ["asCity", "City / Town / Village"],
    ["asLocality", "Locality / Sub Locality"],
    ["asRoad", "Road / Street"],
    ["asBuilding", "Building No. / Flat No."]
  ];
  const missing = [];
  required.forEach(([id, label]) => {
    if (!val(id)) {
      missing.push(label);
      $(id)?.classList.add("field-error");
    }
  });
  if (!$('input[name="asGender"]:checked')) missing.push("Gender");

  if (missing.length) {
    setText("asErr", "Some mandatory details are missing for the Authorized Signatory. Please complete all required fields.");
    return false;
  }
  return true;
}

export function init21c() {
  $("asCitizen")?.addEventListener("change", (event) => {
    const citizen = event.target.checked;
    setText("asCitizenLabel", citizen ? "Yes" : "No");
    $("asPassport").disabled = citizen;
  });

  $("asResetAddress")?.addEventListener("click", resetAddress);
  $("asMapConfirm")?.addEventListener("click", confirmMap);

  $("asBack")?.addEventListener("click", () => setTab(1));

  $("asAddNew")?.addEventListener("click", () => {
    document.querySelectorAll("#sec21c input[type=text], #sec21c input[type=email], #sec21c input[type=date]").forEach((el) => {
      el.value = "";
    });
    resetAddress();
    clearErrors();
  });

  $("asProof")?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    setText("asProofStatus", file ? `Uploaded: ${file.name}` : "Choose File  No file chosen");
  });
  $("asPhoto")?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    setText("asPhotoStatus", file ? `Uploaded: ${file.name}` : "Choose File  No file chosen");
  });

  $("asSaveContinue")?.addEventListener("click", () => {
    if (!validate()) return;
    openWarn(
      "Do you want to save the details?",
      () => {
        state.as = Array.isArray(state.as) ? state.as : [];
        state.as.push({
          firstName: val("asFirstName"),
          lastName: val("asLastName"),
          mobile: val("asMobile"),
          email: val("asEmail"),
          pan: val("asPan"),
          completed: true
        });
        saveState();
        setTab(3);
      }
    );
  });
}
