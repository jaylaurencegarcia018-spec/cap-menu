// ─── State ───────────────────────────────────────────────
let currentOrder = [];
let activeCategory = "ALL";
let searchQuery = "";

// ─── DOM Ready ───────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderProducts();
  renderOrderPanel();
  setupSearch();
  setupPayment();
  setupButtons();
});

// ─── Categories ──────────────────────────────────────────
function renderCategories() {
  const container = document.getElementById("category-list");
  if (!container) return;
  container.innerHTML = "";
  CATEGORIES.forEach(cat => {
    const btn = document.createElement("button");
    btn.className = "cat-btn" + (cat === activeCategory ? " active" : "");
    btn.innerHTML = `<span class="cat-icon">${CATEGORY_ICONS[cat] || "☕"}</span><span class="cat-label">${cat}</span>`;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProducts();
    });
    container.appendChild(btn);
  });
}

// ─── Products ────────────────────────────────────────────
function renderProducts() {
  const container = document.getElementById("product-grid");
  if (!container) return;

  let filtered = PRODUCTS;
  if (activeCategory !== "ALL") {
    filtered = filtered.filter(p => p.category === activeCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }

  container.innerHTML = "";
  if (filtered.length === 0) {
    container.innerHTML = `<div class="no-results"><span>🔍</span><p>No products found</p></div>`;
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img">
        <img src="${product.image}" alt="${product.name}" onerror="this.parentElement.innerHTML='<div class=\\'img-placeholder\\'>${getCategoryEmoji(product.category)}</div>'">
      </div>
      <div class="product-info">
        <p class="product-name">${product.name}</p>
        <p class="product-price">₱${product.price.toFixed(2)}</p>
      </div>
      <button class="add-btn" onclick="addToOrder(${product.id})">+ Add</button>
    `;
    container.appendChild(card);
  });
}

function getCategoryEmoji(cat) {
  return CATEGORY_ICONS[cat] || "☕";
}

// ─── Search ──────────────────────────────────────────────
function setupSearch() {
  const input = document.getElementById("search-input");
  if (!input) return;
  input.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });
}

// ─── Order Management ────────────────────────────────────
function addToOrder(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const existing = currentOrder.find(item => item.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    currentOrder.push({ ...product, qty: 1 });
  }
  renderOrderPanel();
  showAddFeedback(productId);
}

function showAddFeedback(productId) {
  const cards = document.querySelectorAll(".product-card");
  cards.forEach(card => {
    const btn = card.querySelector(".add-btn");
    if (btn && card.innerHTML.includes(`addToOrder(${productId})`)) {
      btn.textContent = "✓ Added";
      btn.classList.add("added");
      setTimeout(() => {
        btn.textContent = "+ Add";
        btn.classList.remove("added");
      }, 800);
    }
  });
}

function changeQty(index, delta) {
  currentOrder[index].qty += delta;
  if (currentOrder[index].qty <= 0) {
    currentOrder.splice(index, 1);
  }
  renderOrderPanel();
}

function removeItem(index) {
  currentOrder.splice(index, 1);
  renderOrderPanel();
}

// ─── Order Panel ─────────────────────────────────────────
function renderOrderPanel() {
  const list = document.getElementById("order-list");
  const emptyMsg = document.getElementById("order-empty");
  if (!list) return;

  if (currentOrder.length === 0) {
    list.innerHTML = "";
    if (emptyMsg) emptyMsg.style.display = "flex";
  } else {
    if (emptyMsg) emptyMsg.style.display = "none";
    list.innerHTML = currentOrder.map((item, i) => `
      <div class="order-item">
        <div class="order-item-info">
          <p class="order-item-name">${item.name}</p>
          <p class="order-item-price">₱${item.price.toFixed(2)} each</p>
        </div>
        <div class="order-item-controls">
          <button class="qty-btn" onclick="changeQty(${i}, -1)">−</button>
          <span class="qty-display">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${i}, 1)">+</button>
        </div>
        <div class="order-item-subtotal">
          <p>₱${(item.price * item.qty).toFixed(2)}</p>
          <button class="remove-btn" onclick="removeItem(${i})">🗑</button>
        </div>
      </div>
    `).join("");
  }

  updateTotals();
  updatePayment();
}

function updateTotals() {
  const subtotal = currentOrder.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal;
  const el = id => document.getElementById(id);
  if (el("subtotal")) el("subtotal").textContent = `₱${subtotal.toFixed(2)}`;
  if (el("total")) el("total").textContent = `₱${total.toFixed(2)}`;
  if (el("grand-total")) el("grand-total").textContent = `₱${total.toFixed(2)}`;
}

// ─── Payment ─────────────────────────────────────────────
function setupPayment() {
  const input = document.getElementById("amount-received");
  if (!input) return;
  input.addEventListener("input", updatePayment);
}

function updatePayment() {
  const total = currentOrder.reduce((sum, item) => sum + item.price * item.qty, 0);
  const amountInput = document.getElementById("amount-received");
  const changeEl = document.getElementById("change-display");
  if (!amountInput || !changeEl) return;
  const received = parseFloat(amountInput.value) || 0;
  const change = received - total;
  changeEl.textContent = change >= 0 ? `₱${change.toFixed(2)}` : "—";
  changeEl.classList.toggle("negative", change < 0 && received > 0);
}

// ─── Buttons ─────────────────────────────────────────────
function setupButtons() {
  const cancelBtn = document.getElementById("cancel-btn");
  const proceedBtn = document.getElementById("proceed-btn");
  const closeModal = document.getElementById("close-modal");
  const confirmBtn = document.getElementById("confirm-order-btn");
  const printBtn = document.getElementById("print-receipt-btn");

  if (cancelBtn) cancelBtn.addEventListener("click", cancelOrder);
  if (proceedBtn) proceedBtn.addEventListener("click", openCheckoutModal);
  if (closeModal) closeModal.addEventListener("click", closeCheckoutModal);
  if (confirmBtn) confirmBtn.addEventListener("click", confirmOrder);
  if (printBtn) printBtn.addEventListener("click", printReceipt);

  // Close modal on backdrop click
  const modal = document.getElementById("checkout-modal");
  if (modal) modal.addEventListener("click", (e) => {
    if (e.target === modal) closeCheckoutModal();
  });
}

function cancelOrder() {
  if (currentOrder.length === 0) return;
  if (confirm("Clear current order?")) {
    currentOrder = [];
    document.getElementById("amount-received").value = "";
    renderOrderPanel();
  }
}

function openCheckoutModal() {
  if (currentOrder.length === 0) {
    alert("Please add items to the order first.");
    return;
  }
  const total = currentOrder.reduce((sum, item) => sum + item.price * item.qty, 0);
  const amountInput = document.getElementById("amount-received");
  const received = parseFloat(amountInput?.value) || 0;

  // Populate modal
  const modalItems = document.getElementById("modal-order-items");
  if (modalItems) {
    modalItems.innerHTML = currentOrder.map(item => `
      <tr>
        <td>${item.name}</td>
        <td class="text-center">${item.qty}</td>
        <td class="text-right">₱${item.price.toFixed(2)}</td>
        <td class="text-right">₱${(item.price * item.qty).toFixed(2)}</td>
      </tr>
    `).join("");
  }

  const modalTotal = document.getElementById("modal-total");
  const modalReceived = document.getElementById("modal-received");
  const modalChange = document.getElementById("modal-change");
  if (modalTotal) modalTotal.textContent = `₱${total.toFixed(2)}`;
  if (modalReceived) modalReceived.textContent = received > 0 ? `₱${received.toFixed(2)}` : "—";
  if (modalChange) {
    const change = received - total;
    modalChange.textContent = (received > 0 && change >= 0) ? `₱${change.toFixed(2)}` : "—";
  }

  document.getElementById("checkout-modal").classList.add("open");
}

function closeCheckoutModal() {
  document.getElementById("checkout-modal").classList.remove("open");
}

function confirmOrder() {
  if (currentOrder.length === 0) return;

  const now = new Date();
  const orderId = "ORD-" + Date.now();

  // Save each item as a sales record
  const sales = JSON.parse(localStorage.getItem("ced_sales") || "[]");
  currentOrder.forEach(item => {
    sales.push({
      orderId,
      time: now.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" }),
      date: now.toLocaleDateString("en-PH"),
      dateISO: now.toISOString().split("T")[0],
      product: item.name,
      category: item.category,
      qty: item.qty,
      cost: item.cost,
      price: item.price,
      sales: item.price * item.qty,
      value: item.cost * item.qty,
      profit: (item.price - item.cost) * item.qty,
      id: Date.now() + Math.random()
    });
  });
  localStorage.setItem("ced_sales", JSON.stringify(sales));

  // Save receipt
  const receipts = JSON.parse(localStorage.getItem("ced_receipts") || "[]");
  const total = currentOrder.reduce((sum, item) => sum + item.price * item.qty, 0);
  const received = parseFloat(document.getElementById("amount-received")?.value) || 0;
  receipts.push({
    orderId,
    time: now.toLocaleTimeString("en-PH"),
    date: now.toLocaleDateString("en-PH"),
    dateISO: now.toISOString().split("T")[0],
    items: [...currentOrder],
    total,
    received,
    change: received - total
  });
  localStorage.setItem("ced_receipts", JSON.stringify(receipts));
  localStorage.setItem("ced_last_receipt", JSON.stringify(receipts[receipts.length - 1]));

  closeCheckoutModal();
  currentOrder = [];
  document.getElementById("amount-received").value = "";
  renderOrderPanel();

  showSuccessToast("Order confirmed! ✓");
}

function printReceipt() {
  // Save current order snapshot for receipt page
  const now = new Date();
  const total = currentOrder.reduce((sum, item) => sum + item.price * item.qty, 0);
  const received = parseFloat(document.getElementById("amount-received")?.value) || 0;
  const receipt = {
    orderId: "ORD-" + Date.now(),
    time: now.toLocaleTimeString("en-PH"),
    date: now.toLocaleDateString("en-PH"),
    items: [...currentOrder],
    total,
    received,
    change: received - total
  };
  localStorage.setItem("ced_print_receipt", JSON.stringify(receipt));
  window.open("receipt.html", "_blank");
}

function showSuccessToast(msg) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
