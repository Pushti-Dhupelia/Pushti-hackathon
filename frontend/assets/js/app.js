(function () {
  function $(sel) {
    return document.querySelector(sel);
  }

  function fmtDate(iso) {
    return iso || "";
  }

  function setStatus(el, type, msg) {
    if (!el) return;
    el.className = `status ${type}`;
    el.textContent = msg;
    el.style.display = "block";
  }

  function clearStatus(el) {
    if (!el) return;
    el.style.display = "none";
    el.textContent = "";
    el.className = "status";
  }

  function isPreviewMode() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      if (!params.has("preview")) return false;
      const v = (params.get("preview") || "").toLowerCase();
      if (v === "") return true; // allow `?preview` or `?preview=`
      return v === "1" || v === "true" || v === "yes";
    } catch {
      return false;
    }
  }

  function ensurePreviewLinks() {
    if (!isPreviewMode()) return;
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!href) return;
      if (/^(https?:|mailto:|tel:|#)/i.test(href)) return;
      if (!/\.html(\?|#|$)/i.test(href)) return;
      try {
        const url = new URL(href, window.location.href);
        url.searchParams.set("preview", "1");
        const next = url.pathname.split("/").pop() + (url.search || "") + (url.hash || "");
        a.setAttribute("href", next);
      } catch {
        // ignore malformed hrefs
      }
    });
  }

  function requireAuth() {
    const session = Store.getSession();
    if (!session) {
      if (isPreviewMode()) {
        return { userId: "preview", email: "preview@ims.local", name: "Preview Mode", preview: true };
      }
      window.location.href = "index.html";
      return null;
    }
    return session;
  }

  function bindLogout() {
    const btn = $("#logoutBtn");
    if (!btn) return;
    if (isPreviewMode() && !Store.getSession()) {
      btn.style.display = "none";
      return;
    }
    btn.addEventListener("click", () => {
      Store.clearSession();
      window.location.href = "index.html";
    });
  }

  function setSidebarActive() {
    const path = window.location.pathname.split("/").pop() || "";
    document.querySelectorAll(".nav a").forEach((a) => {
      const href = a.getAttribute("href") || "";
      a.classList.toggle("active", href === path);
    });
  }

  function setTopbarUser(session) {
    const who = $("#topbarWho");
    if (who) who.textContent = session?.name ? session.name : session?.email || "User";

    const email = $("#sidebarEmail");
    if (email) email.textContent = session?.email || "";
  }

  function productLabel(p) {
    return `${p.sku} - ${p.name} (${p.location})`;
  }

  function fillProductSelect(selectEl) {
    if (!selectEl) return;
    const products = Store.getProducts();
    selectEl.innerHTML = "";
    for (const p of products) {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = productLabel(p);
      selectEl.appendChild(opt);
    }
  }

  function renderProductsTable() {
    const tbody = $("#productsTbody");
    if (!tbody) return;
    const products = Store.getProducts();
    tbody.innerHTML = "";

    for (const p of products) {
      const tr = document.createElement("tr");
      const low = Number(p.qty) <= Number(p.reorderLevel);
      tr.innerHTML = `
        <td>${p.sku}</td>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${p.location}</td>
        <td><span class="tag ${low ? "danger" : "ok"}">${p.qty}</span></td>
        <td>${p.reorderLevel}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  function initProductsPage() {
    const form = $("#addProductForm");
    if (!form) return;

    const status = $("#productStatus");
    clearStatus(status);

    renderProductsTable();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const data = {
        sku: $("#pSku").value || "",
        name: $("#pName").value || "",
        category: $("#pCategory").value || "",
        location: $("#pLocation").value || "",
        qty: $("#pQty").value || "0",
        reorderLevel: $("#pReorder").value || "0",
      };

      if (!String(data.sku).trim() || !String(data.name).trim()) {
        setStatus(status, "err", "SKU and Product Name are required.");
        return;
      }

      Store.addProduct(data);
      form.reset();
      renderProductsTable();
      setStatus(status, "ok", "Product added.");
    });
  }

  function renderReceiptsTable() {
    const tbody = $("#receiptsTbody");
    if (!tbody) return;
    const items = Store.getReceipts();
    tbody.innerHTML = "";

    for (const r of items) {
      const p = Store.findProduct(r.productId);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${fmtDate(r.date)}</td>
        <td>${r.supplier}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td><span class="tag ok">+${r.qty}</span></td>
        <td>${r.note || ""}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  function initReceiptsPage() {
    const form = $("#receiptForm");
    if (!form) return;

    const status = $("#receiptStatus");
    clearStatus(status);

    fillProductSelect($("#receiptProduct"));
    $("#receiptDate").value = Store.todayISO();
    renderReceiptsTable();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const data = {
        date: $("#receiptDate").value,
        supplier: $("#receiptSupplier").value || "",
        productId: $("#receiptProduct").value,
        qty: $("#receiptQty").value,
        note: $("#receiptNote").value || "",
      };

      if (!String(data.supplier).trim() || !data.productId) {
        setStatus(status, "err", "Supplier and Product are required.");
        return;
      }
      const qty = Number(data.qty);
      if (!Number.isFinite(qty) || qty <= 0) {
        setStatus(status, "err", "Quantity must be a positive number.");
        return;
      }

      Store.addReceipt(data);
      Store.updateProductQty(data.productId, qty);
      form.reset();
      fillProductSelect($("#receiptProduct"));
      $("#receiptDate").value = Store.todayISO();
      renderReceiptsTable();
      setStatus(status, "ok", "Receipt saved and stock updated.");
    });
  }

  function renderDeliveriesTable() {
    const tbody = $("#deliveriesTbody");
    if (!tbody) return;
    const items = Store.getDeliveries();
    tbody.innerHTML = "";

    for (const d of items) {
      const p = Store.findProduct(d.productId);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${fmtDate(d.date)}</td>
        <td>${d.customer}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td><span class="tag danger">-${d.qty}</span></td>
        <td>${d.address || ""}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  function initDeliveriesPage() {
    const form = $("#deliveryForm");
    if (!form) return;

    const status = $("#deliveryStatus");
    clearStatus(status);

    fillProductSelect($("#deliveryProduct"));
    $("#deliveryDate").value = Store.todayISO();
    renderDeliveriesTable();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const data = {
        date: $("#deliveryDate").value,
        customer: $("#deliveryCustomer").value || "",
        productId: $("#deliveryProduct").value,
        qty: $("#deliveryQty").value,
        address: $("#deliveryAddress").value || "",
      };

      if (!String(data.customer).trim() || !data.productId) {
        setStatus(status, "err", "Customer and Product are required.");
        return;
      }
      const qty = Number(data.qty);
      if (!Number.isFinite(qty) || qty <= 0) {
        setStatus(status, "err", "Quantity must be a positive number.");
        return;
      }

      const upd = Store.updateProductQty(data.productId, -qty);
      if (!upd.ok) {
        setStatus(status, "err", upd.message);
        return;
      }

      Store.addDelivery(data);
      form.reset();
      fillProductSelect($("#deliveryProduct"));
      $("#deliveryDate").value = Store.todayISO();
      renderDeliveriesTable();
      setStatus(status, "ok", "Delivery saved and stock updated.");
    });
  }

  function renderTransfersTable() {
    const tbody = $("#transfersTbody");
    if (!tbody) return;
    const items = Store.getTransfers();
    tbody.innerHTML = "";

    for (const t of items) {
      const p = Store.findProduct(t.productId);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${fmtDate(t.date)}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td>${t.qty}</td>
        <td>${t.fromLocation}</td>
        <td>${t.toLocation}</td>
        <td>${t.note || ""}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  function initTransfersPage() {
    const form = $("#transferForm");
    if (!form) return;

    const status = $("#transferStatus");
    clearStatus(status);

    fillProductSelect($("#transferProduct"));
    $("#transferDate").value = Store.todayISO();
    renderTransfersTable();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const data = {
        date: $("#transferDate").value,
        productId: $("#transferProduct").value,
        qty: $("#transferQty").value,
        fromLocation: $("#transferFrom").value || "",
        toLocation: $("#transferTo").value || "",
        note: $("#transferNote").value || "",
      };

      if (!data.productId || !String(data.fromLocation).trim() || !String(data.toLocation).trim()) {
        setStatus(status, "err", "Product, From, and To are required.");
        return;
      }
      const qty = Number(data.qty);
      if (!Number.isFinite(qty) || qty <= 0) {
        setStatus(status, "err", "Quantity must be a positive number.");
        return;
      }

      Store.addTransfer(data);
      form.reset();
      fillProductSelect($("#transferProduct"));
      $("#transferDate").value = Store.todayISO();
      renderTransfersTable();
      setStatus(status, "ok", "Transfer saved.");
    });
  }

  function renderAdjustmentsTable() {
    const tbody = $("#adjustmentsTbody");
    if (!tbody) return;
    const items = Store.getAdjustments();
    tbody.innerHTML = "";

    for (const a of items) {
      const p = Store.findProduct(a.productId);
      const tr = document.createElement("tr");
      const cls = Number(a.delta) < 0 ? "danger" : "ok";
      const sign = Number(a.delta) < 0 ? "" : "+";
      tr.innerHTML = `
        <td>${fmtDate(a.date)}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td><span class="tag ${cls}">${sign}${a.delta}</span></td>
        <td>${a.reason}</td>
        <td>${a.note || ""}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  function initAdjustmentsPage() {
    const form = $("#adjustForm");
    if (!form) return;

    const status = $("#adjustStatus");
    clearStatus(status);

    fillProductSelect($("#adjustProduct"));
    $("#adjustDate").value = Store.todayISO();
    renderAdjustmentsTable();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const data = {
        date: $("#adjustDate").value,
        productId: $("#adjustProduct").value,
        delta: $("#adjustDelta").value,
        reason: $("#adjustReason").value || "",
        note: $("#adjustNote").value || "",
      };

      if (!data.productId || !String(data.reason).trim()) {
        setStatus(status, "err", "Product and Reason are required.");
        return;
      }
      const delta = Number(data.delta);
      if (!Number.isFinite(delta) || delta === 0) {
        setStatus(status, "err", "Delta must be a non-zero number (e.g. -2 or 5)." );
        return;
      }

      const upd = Store.updateProductQty(data.productId, delta);
      if (!upd.ok) {
        setStatus(status, "err", upd.message);
        return;
      }

      Store.addAdjustment(data);
      form.reset();
      fillProductSelect($("#adjustProduct"));
      $("#adjustDate").value = Store.todayISO();
      renderAdjustmentsTable();
      setStatus(status, "ok", "Adjustment saved and stock updated.");
    });
  }

  function renderDashboard() {
    const page = document.body?.dataset?.page;
    if (page !== "dashboard") return;

    const products = Store.getProducts();
    const lowStock = products.filter((p) => Number(p.qty) <= Number(p.reorderLevel)).length;
    const receipts = Store.getReceipts();
    const deliveries = Store.getDeliveries();

    const totalQty = products.reduce((sum, p) => sum + Number(p.qty || 0), 0);

    const elProducts = $("#kpiProducts");
    const elTotalQty = $("#kpiTotalQty");
    const elLow = $("#kpiLow");
    const elActivity = $("#kpiActivity");

    if (elProducts) elProducts.textContent = String(products.length);
    if (elTotalQty) elTotalQty.textContent = String(totalQty);
    if (elLow) elLow.textContent = String(lowStock);
    if (elActivity) elActivity.textContent = String(receipts.length + deliveries.length);

    const tbody = $("#activityTbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    const activity = [];
    for (const r of receipts.slice(0, 6)) activity.push({ type: "Receipt", date: r.date, qty: `+${r.qty}`, productId: r.productId, who: r.supplier });
    for (const d of deliveries.slice(0, 6)) activity.push({ type: "Delivery", date: d.date, qty: `-${d.qty}`, productId: d.productId, who: d.customer });

    activity.sort((a, b) => String(b.date).localeCompare(String(a.date)));

    for (const a of activity.slice(0, 8)) {
      const p = Store.findProduct(a.productId);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${a.type}</td>
        <td>${fmtDate(a.date)}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td>${a.qty}</td>
        <td>${a.who}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  function init() {
    // Auth pages are handled by auth.js
    const session = requireAuth();
    if (!session) return;

    ensurePreviewLinks();
    setSidebarActive();
    setTopbarUser(session);
    bindLogout();

    renderDashboard();
    initProductsPage();
    initReceiptsPage();
    initDeliveriesPage();
    initTransfersPage();
    initAdjustmentsPage();
  }

  window.App = { init };
})();
