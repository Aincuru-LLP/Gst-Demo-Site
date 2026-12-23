const countEl = document.getElementById("apbCount");
const formEl = document.getElementById("apbForm");
const emptyEl = document.getElementById("apbEmpty");
const listEl = document.getElementById("apbList");
const continueEl = document.getElementById("apbContinue");
const errEl = document.getElementById("apbErr");

function count() {
  const value = Number(countEl.value);
  return Number.isInteger(value) && value >= 1 && value <= 9999 ? value : 0;
}

document.getElementById("apbAdd").addEventListener("click", () => {
  if (!count()) {
    errEl.textContent = "Enter a valid number of additional places (1 to 9999).";
    return;
  }
  errEl.textContent = "";
  formEl.style.display = "block";
  emptyEl.style.display = "none";
  continueEl.disabled = false;
});

document.getElementById("apbPossession").addEventListener("change", (event) => {
  document.getElementById("apbProof").style.display = event.target.value ? "block" : "none";
});

document.getElementById("apbMapConfirm").addEventListener("click", () => {
  const query = document.getElementById("apbMapSearch").value.trim();
  document.getElementById("apbMapPin").textContent = query ? `Pinned location: ${query}` : "drag the marker to your location";
});

continueEl.addEventListener("click", () => {
  if (!document.getElementById("apbPin").value || !document.getElementById("apbState").value) {
    errEl.textContent = "Enter the required address details.";
    return;
  }
  errEl.textContent = "";
  listEl.style.display = "block";
  listEl.innerHTML = "<div class=\"stakeholder-row\"><span>Additional Place of Business</span><button type=\"button\" class=\"btn btn-outline btn-small\">REMOVE</button></div>";
  listEl.querySelector("button").addEventListener("click", () => {
    listEl.innerHTML = "";
    listEl.style.display = "none";
  });
});
