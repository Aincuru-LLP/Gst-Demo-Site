const count = document.getElementById("bankCount");
const form = document.getElementById("bankForm");
const empty = document.getElementById("bankEmpty");
const save = document.getElementById("bankSave");
const list = document.getElementById("bankList");
const err = document.getElementById("bankErr");
let accounts = [];

document.getElementById("bankAdd").onclick = () => {
  const n = Number(count.value);
  if (!Number.isInteger(n) || n < 1 || n > 10) { err.textContent = "Enter a valid number of bank accounts (1 to 10)."; return; }
  err.textContent = ""; empty.style.display = "none"; form.style.display = "block"; save.style.display = "inline-block";
};

const branchModal = document.getElementById("branchModal");
document.getElementById("getAddress").onclick = () => branchModal.classList.add("open");
document.getElementById("findIfsc").onclick = (e) => { e.preventDefault(); branchModal.classList.add("open"); };
document.getElementById("branchCancel").onclick = () => branchModal.classList.remove("open");
document.getElementById("branchSave").onclick = () => {
  document.getElementById("bankAddress").style.display = "block";
  document.getElementById("bankAddress").textContent = "Ahmedabad Mercantile Cooperative Bank — SARDAR SHOPPING CENTRE, DEHGAM-382305";
  branchModal.classList.remove("open");
};

save.onclick = () => {
  const account = document.getElementById("accountNumber").value.trim();
  const type = document.getElementById("accountType").value;
  const ifsc = document.getElementById("ifsc").value.trim();
  if (!account || !type || (!ifsc && !document.getElementById("bankAddress").textContent)) { err.textContent = "Enter Account Number, Account Type and IFSC or select bank address."; return; }
  if (accounts.length >= Number(count.value)) { err.textContent = "Maximum bank accounts reached."; return; }
  accounts.push({ account, type, ifsc, address: document.getElementById("bankAddress").textContent });
  err.textContent = ""; list.style.display = "block";
  list.innerHTML = `<div class="stakeholder-row"><strong>S.No. 1</strong><span>${type} / ${account}<br>${accounts[0].address}</span><button type="button" class="btn btn-primary btn-small">EDIT</button><button type="button" id="deleteBank" class="btn btn-outline btn-small">DELETE</button></div>`;
  document.getElementById("deleteBank").onclick = () => { accounts = []; list.style.display = "none"; };
};
