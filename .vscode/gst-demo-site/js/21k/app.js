const warning = document.getElementById("warningModal");
const otp = document.getElementById("otpModal");
let action = "";

function validate() {
  if (!document.getElementById("verifyCheck").checked) { document.getElementById("verifyErr").textContent = "Select the Verification checkbox."; return false; }
  if (!document.getElementById("authorizedName").value || !document.getElementById("place").value.trim() || !document.getElementById("designation").value.trim()) {
    document.getElementById("verifyErr").textContent = "Enter Authorized Signatory, Place and Designation / Status."; return false;
  }
  document.getElementById("verifyErr").textContent = ""; return true;
}

document.getElementById("submitDsc").onclick = () => { action = "DSC"; if (validate()) warning.classList.add("open"); };
document.getElementById("submitEvc").onclick = () => { action = "EVC"; if (validate()) warning.classList.add("open"); };
document.getElementById("warningCancel").onclick = () => warning.classList.remove("open");
document.getElementById("warningProceed").onclick = () => {
  warning.classList.remove("open");
  if (action === "EVC") otp.classList.add("open");
  else document.getElementById("successModal").classList.add("open");
};
document.getElementById("otpClose").onclick = () => otp.classList.remove("open");
document.getElementById("otpValidate").onclick = () => {
  if (!document.getElementById("otp").value.trim()) return;
  otp.classList.remove("open"); document.getElementById("successModal").classList.add("open");
};
document.getElementById("successOk").onclick = () => document.getElementById("successModal").classList.remove("open");
