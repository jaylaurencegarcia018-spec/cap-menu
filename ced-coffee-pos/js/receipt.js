document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const type = params.get("type") || "last";
  if (type === "daily") {
    renderDailyReceipt();
  } else {
    renderLastReceipt();
  }
});

function renderLastReceipt() {
  const receipt = JSON.parse(
    localStorage.getItem("ced_print_receipt") ||
    localStorage.getItem("ced_last_receipt") ||
    "null"
  );
  const container = document.getElementById("receipt-content");
  if (!receipt || !container) {
    container.innerHTML = `<p style="text-align:center;color:#999;padding:20px">No receipt data found.</p>`;
    return;
  }

  const now = new Date();
  setEl("receipt-date", receipt.date || now.toLocaleDateString("en-PH"));
  setEl("receipt-time", receipt.time || now.toLocaleTimeString("en-PH"));
  setEl("receipt-order-id", receipt.orderId || "—");

  const tbody = document.getElementById("receipt-items");
  if (tbody) {
    tbody.innerHTML = receipt.items.map(item => `
      <tr>
        <td>${item.name}</td>
        <td class="text-center">${item.qty}</td>
        <td class="text-right">₱${item.price.toFixed(2)}</td>
        <td class="text-right">₱${(item.price * item.qty).toFixed(2)}</td>
      </tr>
    `).join("");
  }

  setEl("receipt-subtotal", `₱${receipt.total.toFixed(2)}`);
  setEl("receipt-total",    `₱${receipt.total.toFixed(2)}`);
  setEl("receipt-received", receipt.received > 0 ? `₱${receipt.received.toFixed(2)}` : "—");
  setEl("receipt-change",   (receipt.received > 0 && receipt.change >= 0) ? `₱${receipt.change.toFixed(2)}` : "—");
}

function renderDailyReceipt() {
  const today = new Date().toISOString().split("T")[0];
  const sales = JSON.parse(localStorage.getItem("ced_sales") || "[]").filter(s => s.dateISO === today);

  setEl("receipt-date", new Date().toLocaleDateString("en-PH"));
  setEl("receipt-time", new Date().toLocaleTimeString("en-PH"));
  setEl("receipt-order-id", "DAILY SALES REPORT");

  const totalSales  = sales.reduce((s, r) => s + r.sales,  0);
  const totalCost   = sales.reduce((s, r) => s + r.value,  0);
  const totalProfit = sales.reduce((s, r) => s + r.profit, 0);

  const tbody = document.getElementById("receipt-items");
  if (tbody) {
    tbody.innerHTML = sales.map(r => `
      <tr>
        <td>${r.product}</td>
        <td class="text-center">${r.qty}</td>
        <td class="text-right">₱${r.value.toFixed(2)}</td>
        <td class="text-right">₱${r.sales.toFixed(2)}</td>
      </tr>
    `).join("");
  }

  setEl("receipt-subtotal", `₱${totalSales.toFixed(2)}`);
  setEl("receipt-total",    `₱${totalSales.toFixed(2)}`);
  setEl("receipt-received", `₱${totalCost.toFixed(2)} (cost)`);
  setEl("receipt-change",   `₱${totalProfit.toFixed(2)}`);

  const changeLabel = document.querySelector(".receipt-change-label");
  if (changeLabel) changeLabel.textContent = "Total Profit:";
}

// ── PDF Export ──────────────────────────────────────────────
async function downloadPDF() {
  const btn    = document.getElementById("download-pdf-btn");
  const label  = document.getElementById("pdf-btn-label");
  const spinner = document.getElementById("pdf-spinner");
  const actionBtns = document.getElementById("action-btns");

  // Show loading state
  btn.disabled = true;
  label.textContent = "Generating PDF…";
  spinner.style.display = "block";

  // Temporarily hide buttons so they don't appear in the PDF
  actionBtns.style.display = "none";

  try {
    const { jsPDF } = window.jspdf;
    const wrapper = document.getElementById("receipt-wrapper");

    // Render to canvas at 2× for crisp output
    const canvas = await html2canvas(wrapper, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      allowTaint: false,
    });

    const imgData = canvas.toDataURL("image/png");

    // Receipt-width PDF (80mm thermal roll equivalent → A5 portrait works well)
    const pdfWidth  = 80;   // mm
    const pdfHeight = (canvas.height / canvas.width) * pdfWidth;

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [pdfWidth, pdfHeight],
    });

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    // Build filename from order id / date
    const orderId = document.getElementById("receipt-order-id").textContent || "receipt";
    const date    = document.getElementById("receipt-date").textContent || new Date().toLocaleDateString("en-PH");
    const safeName = `receipt-${orderId}-${date}`.replace(/[^a-z0-9\-]/gi, "_");

    pdf.save(`${safeName}.pdf`);
    showPdfToast();

  } catch (err) {
    console.error("PDF generation error:", err);
    alert("Could not generate PDF. Please try again.");
  } finally {
    // Restore UI
    actionBtns.style.display = "flex";
    btn.disabled = false;
    label.textContent = "⬇ Download PDF";
    spinner.style.display = "none";
  }
}

function showPdfToast() {
  const toast = document.getElementById("pdf-toast");
  if (!toast) return;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
