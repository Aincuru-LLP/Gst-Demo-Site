const board = document.getElementById("board");
const consumer = document.getElementById("consumer");
const modal = document.getElementById("infoModal");
board.onchange = () => {
  if (board.value.includes("Brihanmumbai")) modal.classList.add("open");
};
document.getElementById("infoOk").onclick = () => modal.classList.remove("open");
document.getElementById("stateSave").onclick = () => {
  if (!board.value) { document.getElementById("stateErr").textContent = "Select Name of the Electricity Board or Unit."; return; }
  if (!consumer.value.trim() || /^[0@]+$/.test(consumer.value.trim()) || !/[A-Za-z0]/.test(consumer.value.trim())) {
    document.getElementById("stateErr").textContent = "Enter valid CA Number / Electricity Consumer Number.";
    return;
  }
  document.getElementById("stateErr").textContent = "";
};
