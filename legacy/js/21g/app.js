const goods = [];
const services = [];

const hsnData = [
  { code: "2105", description: "ICE CREAM AND OTHER EDIBLE ICE" },
  { code: "2106", description: "FOOD PREPARATIONS NOT ELSEWHERE SPECIFIED" },
  { code: "2202", description: "WATER AND OTHER NON-ALCOHOLIC BEVERAGES" },
  { code: "5208", description: "WOVEN FABRICS OF COTTON" },
  { code: "6815", description: "ARTICLES OF STONE OR OTHER MINERAL SUBSTANCES" }
];

const sacData = [
  { code: "995478", description: "OTHER BUILDING COMPLETION AND FINISHING SERVICES" }
];

function renderGoods() {
  const list = document.getElementById("goodsList");
  list.innerHTML = goods.length
    ? goods.map((item, index) => `<div class="stakeholder-row"><span><strong>${item.code}</strong> ${item.description}</span><button type="button" data-remove="${index}" class="btn btn-primary btn-small">DELETE</button></div>`).join("")
    : "No commodities added.";
  list.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      goods.splice(Number(button.dataset.remove), 1);
      renderGoods();
    });
  });
}

function renderServices() {
  const list = document.getElementById("servicesList");
  list.innerHTML = services.length
    ? services.map((item, index) => `<div class="stakeholder-row"><span><strong>${item.code}</strong> ${item.description}</span><button type="button" data-remove="${index}" class="btn btn-primary btn-small">DELETE</button></div>`).join("")
    : "No services added.";
  list.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      services.splice(Number(button.dataset.remove), 1);
      renderServices();
    });
  });
}

function showError(message) {
  document.getElementById("g21ErrorText").textContent = message;
  document.getElementById("g21ErrorModal").classList.add("open");
}

document.getElementById("g21ErrorOk").addEventListener("click", () => {
  document.getElementById("g21ErrorModal").classList.remove("open");
});

document.getElementById("goodsTab").addEventListener("click", () => {
  document.getElementById("goodsPanel").style.display = "block";
  document.getElementById("servicesPanel").style.display = "none";
  document.getElementById("goodsTab").classList.add("active");
  document.getElementById("servicesTab").classList.remove("active");
});

document.getElementById("servicesTab").addEventListener("click", () => {
  document.getElementById("goodsPanel").style.display = "none";
  document.getElementById("servicesPanel").style.display = "block";
  document.getElementById("servicesTab").classList.add("active");
  document.getElementById("goodsTab").classList.remove("active");
});

document.getElementById("hsnSearch").addEventListener("input", (event) => {
  const term = event.target.value.trim().toLowerCase();
  const results = document.getElementById("hsnResults");
  if (!term) {
    results.style.display = "none";
    results.innerHTML = "";
    return;
  }
  const matches = hsnData.filter((item) => item.code.includes(term) || item.description.toLowerCase().includes(term));
  results.style.display = "block";
  results.innerHTML = matches.length
    ? matches.map((item) => `<div class="stakeholder-row"><span><strong>${item.code}</strong> ${item.description}</span><button type="button" data-code="${item.code}" class="btn btn-primary btn-small">ADD</button></div>`).join("")
    : "No Results Found";
  results.querySelectorAll("[data-code]").forEach((button) => {
    button.addEventListener("click", () => {
      if (goods.length >= 5) {
        showError("You can add maximum 5 goods or services.");
        return;
      }
      const item = hsnData.find((row) => row.code === button.dataset.code);
      if (["2105", "2106", "2202", "6815"].includes(item.code)) {
        showError('Restricted goods are not allowed for the selected manufacturer/category under composition levy.');
        return;
      }
      if (!goods.some((row) => row.code === item.code)) goods.push(item);
      renderGoods();
    });
  });
});

document.getElementById("sacSearch").addEventListener("input", (event) => {
  const term = event.target.value.trim();
  const list = document.getElementById("servicesList");
  if (!term) {
    renderServices();
    return;
  }
  const matches = sacData.filter((item) => item.code.includes(term) || item.description.toLowerCase().includes(term.toLowerCase()));
  list.innerHTML = matches.length
    ? matches.map((item) => `<div class="stakeholder-row"><span><strong>${item.code}</strong> ${item.description}</span><button type="button" data-code="${item.code}" class="btn btn-primary btn-small">ADD</button></div>`).join("")
    : "No Results Found";
  list.querySelectorAll("[data-code]").forEach((button) => {
    button.addEventListener("click", () => {
      if (services.length >= 5) {
        showError("You can add maximum 5 goods or services.");
        return;
      }
      const item = sacData.find((row) => row.code === button.dataset.code);
      if (!services.some((row) => row.code === item.code)) services.push(item);
      renderServices();
    });
  });
});

document.getElementById("g21Save").addEventListener("click", () => {
  if (goods.length + services.length === 0) {
    document.getElementById("g21Err").textContent = "Please specify at least one commodity or service.";
  } else {
    document.getElementById("g21Err").textContent = "";
  }
});

renderGoods();
renderServices();
