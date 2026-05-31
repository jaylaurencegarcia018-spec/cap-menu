document.addEventListener("DOMContentLoaded", () => {
  renderSummaryCards();
  renderSalesTable();
  setupResetButton();
  setupSavePDF();
});

function getTodaySales() {
  const sales = JSON.parse(localStorage.getItem("ced_sales") || "[]");
  const today = new Date().toISOString().split("T")[0];
  return sales.filter(s => s.dateISO === today);
}

function getAllSales() {
  return JSON.parse(localStorage.getItem("ced_sales") || "[]");
}

function renderSummaryCards() {
  const today = getTodaySales();
  const totalSales   = today.reduce((s, r) => s + r.sales,  0);
  const totalProfit  = today.reduce((s, r) => s + r.profit, 0);
  const uniqueOrders = new Set(today.map(r => r.orderId)).size;
  const productsSold = today.reduce((s, r) => s + r.qty,    0);

  setEl("card-sales",    `₱${totalSales.toFixed(2)}`);
  setEl("card-profit",   `₱${totalProfit.toFixed(2)}`);
  setEl("card-orders",   uniqueOrders);
  setEl("card-products", productsSold);
}

function renderSalesTable() {
  const tbody = document.getElementById("sales-tbody");
  if (!tbody) return;
  const sales = getAllSales();

  if (sales.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-table">No sales records yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = sales.map((record, i) => `
    <tr>
      <td><span class="time-badge">${record.time}</span><br><small>${record.date}</small></td>
      <td><strong>${record.product}</strong><br><small class="cat-tag">${record.category}</small></td>
      <td class="text-center">${record.qty}</td>
      <td class="text-right">&#8369;${record.value.toFixed(2)}</td>
      <td class="text-right text-green">&#8369;${record.sales.toFixed(2)}</td>
      <td class="text-right">&#8369;${record.price.toFixed(2)}</td>
      <td class="text-right text-gold">&#8369;${record.profit.toFixed(2)}</td>
      <td class="text-center"><button class="del-btn" onclick="deleteRecord(${i})">Remove</button></td>
    </tr>
  `).join("");
}

function deleteRecord(index) {
  const sales = getAllSales();
  sales.splice(index, 1);
  localStorage.setItem("ced_sales", JSON.stringify(sales));
  renderSummaryCards();
  renderSalesTable();
}

// ── Reset ──────────────────────────────────────────────────
function setupResetButton() {
  const btn       = document.getElementById("reset-btn");
  const modal     = document.getElementById("reset-modal");
  const cancelBtn = document.getElementById("reset-cancel");
  const confirmBtn = document.getElementById("reset-confirm");

  if (btn)       btn.addEventListener("click",    () => modal.classList.add("open"));
  if (cancelBtn) cancelBtn.addEventListener("click", () => modal.classList.remove("open"));
  if (modal)     modal.addEventListener("click",  e => { if (e.target === modal) modal.classList.remove("open"); });
  if (confirmBtn) confirmBtn.addEventListener("click", () => {
    const today = new Date().toISOString().split("T")[0];
    const sales = getAllSales().filter(s => s.dateISO !== today);
    localStorage.setItem("ced_sales", JSON.stringify(sales));
    modal.classList.remove("open");
    renderSummaryCards();
    renderSalesTable();
    showToast("Today's sales reset successfully.");
  });
}

// ── PDF Export ─────────────────────────────────────────────
function setupSavePDF() {
  const btn = document.getElementById("print-receipt-btn");
  if (btn) btn.addEventListener("click", generateSalesPDF);
}

async function generateSalesPDF() {
  const btn = document.getElementById("print-receipt-btn");
  const origText = btn.textContent;

  btn.disabled = true;
  btn.textContent = "⏳ Generating…";

  try {
    const { jsPDF } = window.jspdf;
    const sales = getAllSales();
    const today = getTodaySales();

    // Summary values
    const totalSales   = today.reduce((s, r) => s + r.sales,  0);
    const totalProfit  = today.reduce((s, r) => s + r.profit, 0);
    const totalCost    = today.reduce((s, r) => s + r.value,  0);
    const uniqueOrders = new Set(today.map(r => r.orderId)).size;
    const productsSold = today.reduce((s, r) => s + r.qty,    0);

    const dateLabel = new Date().toLocaleDateString("en-PH", {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    });

    // A4 landscape for wide table
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const pw = doc.internal.pageSize.getWidth();   // 297
    const ph = doc.internal.pageSize.getHeight();  // 210
    const margin = 14;
    let y = margin;

    // ── Background ──
    doc.setFillColor(26, 18, 8);
    doc.rect(0, 0, pw, ph, "F");

    // ── Header bar ──
    doc.setFillColor(42, 31, 16);
    doc.rect(0, 0, pw, 28, "F");

    // Logo (base64 from img element if available)
    try {
      const logoImg = document.querySelector(".sidebar-logo");
      if (logoImg && logoImg.complete) {
        const cvs = document.createElement("canvas");
        cvs.width = logoImg.naturalWidth;
        cvs.height = logoImg.naturalHeight;
        cvs.getContext("2d").drawImage(logoImg, 0, 0);
        const logoData = cvs.toDataURL("image/png");
        doc.addImage(logoData, "PNG", margin, 4, 18, 18);
      }
    } catch(e) { /* skip logo if CORS issue */ }

    // Shop name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(212, 168, 83);
    doc.text("Coffee & Pastry", margin + 22, 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(180, 150, 100);
    doc.text("POS Sales Report", margin + 22, 17);

    // Date top-right
    doc.setFontSize(8);
    doc.setTextColor(150, 130, 100);
    doc.text(dateLabel, pw - margin, 12, { align: "right" });
    doc.text(`Generated: ${new Date().toLocaleTimeString("en-PH")}`, pw - margin, 17, { align: "right" });

    y = 34;

    // ── Summary cards row ──
    const cardW = (pw - margin * 2 - 9) / 4;
    const cardH = 18;
    const cardLabels = ["Today's Sales", "Today's Profit", "No. of Orders", "Products Sold"];
    const cardValues = [
      `P${totalSales.toFixed(2)}`,
      `P${totalProfit.toFixed(2)}`,
      `${uniqueOrders}`,
      `${productsSold}`
    ];
    const cardIcons  = ["Sales", "Profit", "Orders", "Items"];

    cardLabels.forEach((label, i) => {
      const cx = margin + i * (cardW + 3);
      doc.setFillColor(42, 31, 16);
      doc.setDrawColor(80, 60, 30);
      doc.roundedRect(cx, y, cardW, cardH, 3, 3, "FD");

      doc.setFontSize(7);
      doc.setTextColor(150, 130, 100);
      doc.setFont("helvetica", "normal");
      doc.text(label.toUpperCase(), cx + 5, y + 6);

      doc.setFontSize(13);
      doc.setTextColor(212, 168, 83);
      doc.setFont("helvetica", "bold");
      doc.text(cardValues[i], cx + 5, y + 14);
    });

    y += cardH + 8;

    // ── Section title ──
    doc.setFontSize(9);
    doc.setTextColor(212, 168, 83);
    doc.setFont("helvetica", "bold");
    doc.text("SALES RECORDS", margin, y);

    // Total count badge
    doc.setFillColor(139, 94, 60);
    doc.roundedRect(margin + 38, y - 5, 22, 6, 2, 2, "F");
    doc.setFontSize(7);
    doc.setTextColor(255, 245, 230);
    doc.text(`${sales.length} records`, margin + 49, y - 1, { align: "center" });

    y += 5;

    // ── Table header ──
    const cols = [
      { label: "TIME",         w: 32, align: "left"   },
      { label: "PRODUCT",      w: 68, align: "left"   },
      { label: "QTY",          w: 14, align: "center" },
      { label: "VALUE (COST)", w: 28, align: "right"  },
      { label: "SALES",        w: 28, align: "right"  },
      { label: "PRICE",        w: 28, align: "right"  },
      { label: "PROFIT",       w: 28, align: "right"  },
    ];

    const tableW = cols.reduce((s, c) => s + c.w, 0);

    // Header background
    doc.setFillColor(60, 44, 20);
    doc.rect(margin, y, tableW, 8, "F");

    // Header text
    doc.setFontSize(7);
    doc.setTextColor(180, 150, 100);
    doc.setFont("helvetica", "bold");
    let cx = margin;
    cols.forEach(col => {
      if (col.align === "right")  doc.text(col.label, cx + col.w - 2, y + 5.5, { align: "right" });
      else if (col.align === "center") doc.text(col.label, cx + col.w / 2, y + 5.5, { align: "center" });
      else doc.text(col.label, cx + 3, y + 5.5);
      cx += col.w;
    });

    y += 8;

    // ── Rows ──
    const rowH = 9;
    doc.setFont("helvetica", "normal");

    if (sales.length === 0) {
      doc.setFontSize(8);
      doc.setTextColor(120, 100, 70);
      doc.text("No sales records found.", margin + tableW / 2, y + 6, { align: "center" });
      y += 12;
    } else {
      sales.forEach((record, idx) => {
        // Page break check
        if (y + rowH > ph - 20) {
          doc.addPage();
          // Dark background on new page
          doc.setFillColor(26, 18, 8);
          doc.rect(0, 0, pw, ph, "F");
          y = margin;

          // Repeat table header
          doc.setFillColor(60, 44, 20);
          doc.rect(margin, y, tableW, 8, "F");
          doc.setFontSize(7);
          doc.setTextColor(180, 150, 100);
          doc.setFont("helvetica", "bold");
          let hx = margin;
          cols.forEach(col => {
            if (col.align === "right")  doc.text(col.label, hx + col.w - 2, y + 5.5, { align: "right" });
            else if (col.align === "center") doc.text(col.label, hx + col.w / 2, y + 5.5, { align: "center" });
            else doc.text(col.label, hx + 3, y + 5.5);
            hx += col.w;
          });
          y += 8;
          doc.setFont("helvetica", "normal");
        }

        // Alternating row bg
        if (idx % 2 === 0) {
          doc.setFillColor(36, 26, 12);
          doc.rect(margin, y, tableW, rowH, "F");
        }

        // Row separator
        doc.setDrawColor(50, 38, 18);
        doc.setLineWidth(0.1);
        doc.line(margin, y + rowH, margin + tableW, y + rowH);

        // Cell values
        const cells = [
          { val: `${record.time}\n${record.date}`, col: cols[0] },
          { val: `${record.product}\n${record.category}`, col: cols[1] },
          { val: `${record.qty}`, col: cols[2] },
          { val: `P${record.value.toFixed(2)}`, col: cols[3] },
          { val: `P${record.sales.toFixed(2)}`, col: cols[4] },
          { val: `P${record.price.toFixed(2)}`, col: cols[5] },
          { val: `P${record.profit.toFixed(2)}`, col: cols[6] },
        ];

        let rx = margin;
        cells.forEach((cell, ci) => {
          const lines = cell.val.split("\n");

          // Color coding
          if (ci === 4) doc.setTextColor(39, 174, 96);       // sales = green
          else if (ci === 6) doc.setTextColor(212, 168, 83); // profit = gold
          else if (ci === 1 && lines[1]) doc.setTextColor(245, 236, 215); // product name
          else doc.setTextColor(200, 180, 140);

          doc.setFontSize(7.5);
          doc.setFont("helvetica", ci === 1 ? "bold" : "normal");

          // First line
          if (cell.col.align === "right") {
            doc.text(lines[0], rx + cell.col.w - 2, y + 5, { align: "right" });
          } else if (cell.col.align === "center") {
            doc.text(lines[0], rx + cell.col.w / 2, y + 5.5, { align: "center" });
          } else {
            doc.text(lines[0], rx + 3, y + 4);
          }

          // Second line (date / category)
          if (lines[1]) {
            doc.setFontSize(6);
            doc.setTextColor(120, 100, 70);
            doc.setFont("helvetica", "normal");
            if (cell.col.align === "right") {
              doc.text(lines[1], rx + cell.col.w - 2, y + 7.5, { align: "right" });
            } else {
              doc.text(lines[1], rx + 3, y + 7.5);
            }
          }

          rx += cell.col.w;
        });

        y += rowH;
      });
    }

    y += 4;

    // ── Totals footer bar ──
    doc.setFillColor(60, 44, 20);
    doc.rect(margin, y, tableW, 10, "F");
    doc.setDrawColor(212, 168, 83);
    doc.setLineWidth(0.3);
    doc.line(margin, y, margin + tableW, y);

    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(245, 236, 215);
    doc.text("TOTALS", margin + 3, y + 6.5);

    // Cost total
    const costX = margin + cols[0].w + cols[1].w + cols[2].w;
    doc.setTextColor(200, 180, 140);
    doc.text(`P${totalCost.toFixed(2)}`, costX + cols[3].w - 2, y + 6.5, { align: "right" });

    // Sales total
    doc.setTextColor(39, 174, 96);
    doc.text(`P${totalSales.toFixed(2)}`, costX + cols[3].w + cols[4].w - 2, y + 6.5, { align: "right" });

    // Profit total
    doc.setTextColor(212, 168, 83);
    doc.text(`P${totalProfit.toFixed(2)}`, costX + cols[3].w + cols[4].w + cols[5].w + cols[6].w - 2, y + 6.5, { align: "right" });

    y += 14;

    // ── Page footer ──
    const pageCount = doc.internal.getNumberOfPages();
    for (let p = 1; p <= pageCount; p++) {
      doc.setPage(p);
      doc.setFontSize(7);
      doc.setTextColor(80, 65, 40);
      doc.setFont("helvetica", "normal");
      doc.text("Coffee & Pastry POS — Confidential", margin, ph - 6);
      doc.text(`Page ${p} of ${pageCount}`, pw - margin, ph - 6, { align: "right" });
    }

    // ── Save ──
    const today2 = new Date().toISOString().split("T")[0];
    doc.save(`CoffeeAndPastry-Sales-${today2}.pdf`);
    showToast("✓ PDF saved to your downloads!");

  } catch (err) {
    console.error("PDF error:", err);
    alert("Could not generate PDF. Please try again.\n" + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = origText;
  }
}

// ── Helpers ────────────────────────────────────────────────
function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function showToast(msg) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => { toast.classList.remove("show"); setTimeout(() => toast.remove(), 300); }, 3000);
}
