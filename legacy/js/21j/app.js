const modal = document.getElementById("aadhaarModal");
document.querySelectorAll('input[name="aadhaarOpt"]').forEach((radio) => radio.onchange = () => {
  document.getElementById("aadhaarPersons").style.display = radio.value === "Yes" && radio.checked ? "block" : "none";
});
document.getElementById("aadhaarSave").onclick = () => {
  const opt = document.querySelector('input[name="aadhaarOpt"]:checked').value;
  if (opt === "Yes" && !document.querySelector('input[name="aadhaarPerson"]:checked')) {
    document.getElementById("aadhaarWarning").style.display = "block";
    document.getElementById("aadhaarWarning").textContent = "Kindly select one Promoter/Partner.";
    return;
  }
  document.getElementById("aadhaarWarning").style.display = "none";
  document.getElementById("aadhaarModalText").textContent = opt === "Yes"
    ? "Aadhaar authentication link will be shared on registered mobile/email. Complete authentication within the applicable period."
    : "You have opted No. You must visit the designated GSK for photo capture and document verification; ARN may not be generated if not completed within 15 days.";
  modal.classList.add("open");
};
document.getElementById("aadhaarOk").onclick = () => modal.classList.remove("open");
