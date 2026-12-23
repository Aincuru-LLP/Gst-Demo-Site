const setText = (id, text) => {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
};

document.getElementById("pobPossession").addEventListener("change", (event) => {
  document.getElementById("pobPossessionDocs").style.display =
    event.target.value && event.target.value !== "Owned" ? "block" : "none";
});

document.getElementById("pobReset").addEventListener("click", () => {
  ["pobPin","pobState","pobDistrict","pobCity","pobLocality","pobRoad","pobPremises","pobBuilding","pobFloor","pobLandmark","pobLatitude","pobLongitude","pobStateJur","pobCenterJur"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  setText("pobMapPin", "drag the marker to your location");
});

document.getElementById("pobStateJurisdiction").addEventListener("click", () => {
  const pin = document.getElementById("pobPin").value.trim();
  const state = document.getElementById("pobState").value.trim();
  if (!pin || !state) {
    setText("pobErr", "Enter the required address details to fetch State Jurisdiction.");
    return;
  }
  document.getElementById("pobStateJur").value = state;
  setText("pobErr", "");
});

document.getElementById("pobMapConfirm").addEventListener("click", () => {
  const query = document.getElementById("pobMapSearch").value.trim();
  if (/^-?\d{1,2}\.\d+,-?\d{1,3}\.\d+$/.test(query)) {
    const [lat, lng] = query.split(",").map(Number);
    if (lat < 6 || lat > 38 || lng < 68 || lng > 98) {
      setText("pobMapPin", "The location you are trying to select is outside the territorial boundaries of India.");
      return;
    }
    document.getElementById("pobLatitude").value = lat;
    document.getElementById("pobLongitude").value = lng;
  }
  setText("pobMapPin", query ? `Pinned location: ${query}` : "drag the marker to your location");
});

document.getElementById("pobEcomRequest").addEventListener("click", () => {
  const gstin = document.getElementById("pobEcomGstin").value.trim();
  setText("pobEcomStatus", gstin ? "Address access request submitted. Status: pending approval." : "Enter a GSTIN.");
});

document.getElementById("pobEcomReset").addEventListener("click", () => {
  document.getElementById("pobEcomGstin").value = "";
  document.getElementById("pobEcomName").value = "";
  setText("pobEcomStatus", "");
});
