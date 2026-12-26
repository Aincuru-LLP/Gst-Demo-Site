document.querySelectorAll('input[name="arEnabled"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    document.getElementById("arDetails").style.display = radio.value === "Yes" && radio.checked ? "block" : "none";
  });
});

document.querySelectorAll('input[name="arType"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    document.getElementById("arPractitioner").style.display = radio.value === "GST Practitioner" && radio.checked ? "block" : "none";
    document.getElementById("arOther").style.display = radio.value === "Other" && radio.checked ? "block" : "none";
  });
});

document.getElementById("arSave").addEventListener("click", () => {
  const enabled = document.querySelector('input[name="arEnabled"]:checked')?.value;
  if (enabled === "Yes" && !document.querySelector('input[name="arType"]:checked')) {
    document.getElementById("arErr").textContent = "Select a type of Authorized Representative.";
  } else {
    document.getElementById("arErr").textContent = "";
  }
});
