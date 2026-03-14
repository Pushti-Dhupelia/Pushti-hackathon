(function () {
  function $(sel) {
    return document.querySelector(sel);
  }

  function fmtDate(iso) {
    return iso || "";
  }

  function fmtDateTime(v) {
    const s = String(v || "");
    if (!s) return "";
    // Works for both `YYYY-MM-DDTHH:MM` and ISO strings.
    return s.replace("T", " ").slice(0, 16);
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

  function statusesFor(kind) {
    const base = ["draft", "waiting", "ready", "done", "canceled"];
    const delivery = ["draft", "waiting", "packed", "shipped", "out_for_delivery", "ready", "done", "canceled"];

    const k = String(kind || "").toLowerCase();
    if (k === "delivery" || k === "deliveries") return delivery.slice();
    if (k === "dashboard") return delivery.slice(); // union list
    // receipts, transfers, etc.
    return base.slice();
  }

  function titleCase(s) {
    const v = String(s || "");
    return v ? v[0].toUpperCase() + v.slice(1) : v;
  }

  function statusLabel(status) {
    const raw = String(status || "").trim();
    if (!raw) return "";
    return raw
      .split("_")
      .join(" ")
      .split(" ")
      .filter(Boolean)
      .map((w) => titleCase(w.toLowerCase()))
      .join(" ");
  }

  function statusTagClass(status) {
    const s = String(status || "").toLowerCase();
    if (s === "done") return "ok";
    if (s === "canceled" || s === "cancelled") return "danger";
    if (s === "ready" || s === "shipped" || s === "out_for_delivery") return "warn";
    return "neutral";
  }

  function setSelectOptions(selectEl, values, opts = {}) {
    if (!selectEl) return;
    const current = String(selectEl.value || "");
    const list = Array.isArray(values) ? values : [];
    selectEl.innerHTML = "";
    if (opts.includeAll) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = opts.allLabel || "All";
      selectEl.appendChild(opt);
    }
    for (const v of list) {
      const opt = document.createElement("option");
      opt.value = String(v);
      opt.textContent = opts.format ? opts.format(v) : String(v);
      selectEl.appendChild(opt);
    }
    // Restore selection if still present.
    if (current && Array.from(selectEl.options).some((o) => o.value === current)) selectEl.value = current;
  }

  function fillStatusSelect(selectEl, includeAll = false, kind = "") {
    setSelectOptions(selectEl, statusesFor(kind), { includeAll, allLabel: "All Statuses", format: (v) => statusLabel(v) });
  }

  function uniqNonEmpty(values) {
    const set = new Set();
    for (const v of values) {
      const s = String(v || "").trim();
      if (s) set.add(s);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  function allLocations() {
    const products = Store.getProducts();
    const receipts = Store.getReceipts();
    const deliveries = Store.getDeliveries();
    const transfers = Store.getTransfers();

    return uniqNonEmpty(
      []
        .concat(products.map((p) => p.location))
        .concat(receipts.map((r) => r.warehouse))
        .concat(deliveries.map((d) => d.warehouse))
        .concat(transfers.flatMap((t) => [t.fromLocation, t.toLocation]))
    );
  }

  function fillLocationsDatalist() {
    const list = document.getElementById("imsLocations");
    if (!list) return;
    list.innerHTML = "";
    for (const loc of allLocations()) {
      const opt = document.createElement("option");
      opt.value = loc;
      list.appendChild(opt);
    }
  }

  function getProductMetaMap() {
    const map = new Map();
    for (const p of Store.getProducts()) map.set(p.id, p);
    return map;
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

  function initTabs() {
    const rootHash = (() => {
      try {
        return String(window.location.hash || "").replace(/^#/, "");
      } catch {
        return "";
      }
    })();

    document.querySelectorAll("[data-tabs]").forEach((root) => {
      const buttons = Array.from(root.querySelectorAll(".tab-btn"));
      const panels = Array.from(root.querySelectorAll("[data-tab-panel]"));
      if (buttons.length === 0 || panels.length === 0) return;

      function activate(tabId, opts = {}) {
        buttons.forEach((b) => b.classList.toggle("active", String(b.dataset.tab || "") === tabId));
        panels.forEach((p) => (p.hidden = String(p.dataset.tabPanel || "") !== tabId));
        if (opts.updateHash) {
          try {
            const url = new URL(window.location.href);
            url.hash = `#${tabId}`;
            window.history.replaceState({}, "", url.toString());
          } catch {
            // ignore
          }
        }
        // Highlight sidebar subnav for this tab (if present)
        document.querySelectorAll(".subnav a[data-tab-link]").forEach((a) => {
          const target = String(a.getAttribute("href") || "").replace(/^#/, "");
          a.classList.toggle("active", target === tabId);
        });
      }

      buttons.forEach((b) => {
        if (b.dataset.bound) return;
        b.addEventListener("click", () => activate(String(b.dataset.tab || ""), { updateHash: true }));
        b.dataset.bound = "1";
      });

      const initial =
        (rootHash && buttons.some((b) => String(b.dataset.tab || "") === rootHash) ? rootHash : "") ||
        buttons.find((b) => b.classList.contains("active"))?.dataset?.tab ||
        buttons[0].dataset.tab ||
        "";

      activate(String(initial || ""), { updateHash: false });
    });

    if (!window.__imsHashBound) {
      window.addEventListener("hashchange", () => initTabs());
      window.__imsHashBound = true;
    }
  }

  function initSidebarSubnav() {
    const path = window.location.pathname.split("/").pop() || "";
    const navLinks = Array.from(document.querySelectorAll(".nav a[href]"));
    navLinks.forEach((a) => {
      const href = a.getAttribute("href") || "";
      const next = a.nextElementSibling;
      if (!(next instanceof HTMLElement) || !next.classList.contains("subnav")) return;
      next.style.display = href === path ? "block" : "none";
    });

    document.querySelectorAll(".subnav a[data-tab-link]").forEach((a) => {
      if (a.dataset.bound) return;
      a.addEventListener("click", (e) => {
        const href = String(a.getAttribute("href") || "");
        if (href.startsWith("#")) {
          e.preventDefault();
          try {
            const url = new URL(window.location.href);
            url.hash = href;
            window.history.replaceState({}, "", url.toString());
          } catch {
            // ignore
          }
          initTabs();
        }
      });
      a.dataset.bound = "1";
    });
  }

  function initThemeToggle() {
    const btn = document.getElementById("themeToggle");
    if (!btn) return;
    const key = "ims_theme";
    const current = (() => {
      try {
        return String(localStorage.getItem(key) || "");
      } catch {
        return "";
      }
    })();
    const theme = current === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    btn.textContent = theme === "light" ? "Dark Mode" : "Light Mode";

    if (btn.dataset.bound) return;
    btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      btn.textContent = next === "light" ? "Dark Mode" : "Light Mode";
      try {
        localStorage.setItem(key, next);
      } catch {
        // ignore
      }
    });
    btn.dataset.bound = "1";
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

    const filterCategory = String($("#productsFilterCategory")?.value || "").trim();
    const filterLocation = String($("#productsFilterLocation")?.value || "").trim();

    for (const p of products) {
      if (filterCategory && String(p.category || "") !== filterCategory) continue;
      if (filterLocation && String(p.location || "") !== filterLocation) continue;

      const tr = document.createElement("tr");
      const low = Number(p.qty) <= Number(p.reorderLevel);
      const out = Number(p.qty) === 0;
      tr.innerHTML = `
        <td>${p.sku}</td>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${p.location}</td>
        <td><span class="tag ${out ? "out" : low ? "warn" : "ok"}">${p.qty}</span></td>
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

    const productsFilterForm = $("#productsFilterForm");
    if (productsFilterForm) {
      const products = Store.getProducts();
      setSelectOptions(
        $("#productsFilterCategory"),
        uniqNonEmpty(products.map((p) => p.category)),
        { includeAll: true, allLabel: "All Categories" }
      );
      setSelectOptions(
        $("#productsFilterLocation"),
        uniqNonEmpty(products.map((p) => p.location)),
        { includeAll: true, allLabel: "All Locations" }
      );
      productsFilterForm.addEventListener("change", () => renderProductsTable());
    }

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
      // Refresh filters
      const products = Store.getProducts();
      setSelectOptions($("#productsFilterCategory"), uniqNonEmpty(products.map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });
      setSelectOptions($("#productsFilterLocation"), uniqNonEmpty(products.map((p) => p.location)), { includeAll: true, allLabel: "All Locations" });
      renderProductsTable();
      setStatus(status, "ok", "Product added.");
    });
  }

  function renderReceiptsTable() {
    const tbody = $("#receiptsTbody");
    if (!tbody) return;
    const items = Store.getReceipts();
    const productsById = getProductMetaMap();
    tbody.innerHTML = "";

    for (const r of items) {
      const p = productsById.get(r.productId) || null;
      const filterStatus = String($("#receiptsFilterStatus")?.value || "").trim();
      const filterWh = String($("#receiptsFilterWarehouse")?.value || "").trim();
      const filterCat = String($("#receiptsFilterCategory")?.value || "").trim();
      if (filterStatus && String(r.status || "") !== filterStatus) continue;
      if (filterWh && String(r.warehouse || "") !== filterWh) continue;
      if (filterCat && String(p?.category || "") !== filterCat) continue;

      const tr = document.createElement("tr");
      const tagCls = statusTagClass(r.status);
      tr.innerHTML = `
        <td>${fmtDate(r.date)}</td>
        <td>
          <select class="row-status" data-kind="receipt" data-id="${r.id}">
            ${statusesFor("receipt")
              .map((s) => `<option value="${s}" ${String(r.status) === s ? "selected" : ""}>${statusLabel(s)}</option>`)
              .join("")}
          </select>
        </td>
        <td>${r.supplier}</td>
        <td>${r.warehouse || "-"}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td><span class="tag ${r.posted ? "ok" : tagCls}">+${r.qty}</span></td>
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
    fillStatusSelect($("#receiptStatusSelect"), false, "receipt");
    $("#receiptDate").value = Store.todayISO();
    renderReceiptsTable();

    const filterForm = $("#receiptsFilterForm");
    if (filterForm) {
      fillStatusSelect($("#receiptsFilterStatus"), true, "receipt");
      setSelectOptions($("#receiptsFilterWarehouse"), uniqNonEmpty(Store.getReceipts().map((r) => r.warehouse)), { includeAll: true, allLabel: "All Warehouses" });
      setSelectOptions($("#receiptsFilterCategory"), uniqNonEmpty(Store.getProducts().map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });
      filterForm.addEventListener("change", () => renderReceiptsTable());
    }

    const tbody = $("#receiptsTbody");
    if (tbody) {
      tbody.addEventListener("change", (e) => {
        const sel = e.target;
        if (!(sel instanceof HTMLSelectElement)) return;
        if (!sel.classList.contains("row-status")) return;
        if (sel.dataset.kind !== "receipt") return;

        const id = sel.dataset.id;
        const nextStatus = sel.value;
        const all = Store.getReceipts();
        const row = all.find((x) => x.id === id);
        if (!row) return;
        const prevStatus = row.status;

        // Posting logic: when moving to done first time, apply stock update.
        if (String(nextStatus) === "done" && !row.posted) {
          Store.updateProductQty(row.productId, Number(row.qty || 0));
          Store.updateReceipt(id, { status: nextStatus, posted: true });
          setStatus(status, "ok", "Receipt posted (stock updated).");
        } else {
          Store.updateReceipt(id, { status: nextStatus });
          setStatus(status, "ok", `Receipt status: ${statusLabel(prevStatus)} → ${statusLabel(nextStatus)}`);
        }
        renderReceiptsTable();
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const session = Store.getSession() || {};
      const data = {
        date: $("#receiptDate").value,
        supplier: $("#receiptSupplier").value || "",
        productId: $("#receiptProduct").value,
        qty: $("#receiptQty").value,
        note: $("#receiptNote").value || "",
        status: $("#receiptStatusSelect").value,
        warehouse: $("#receiptWarehouse").value || "",
        createdBy: session.userId || "",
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

      const rec = Store.addReceipt(data);
      if (rec.status === "done") {
        Store.updateProductQty(data.productId, qty);
        Store.updateReceipt(rec.id, { posted: true });
      }
      form.reset();
      fillProductSelect($("#receiptProduct"));
      fillStatusSelect($("#receiptStatusSelect"), false, "receipt");
      $("#receiptDate").value = Store.todayISO();
      setSelectOptions($("#receiptsFilterWarehouse"), uniqNonEmpty(Store.getReceipts().map((r) => r.warehouse)), { includeAll: true, allLabel: "All Warehouses" });
      renderReceiptsTable();
      setStatus(status, "ok", rec.status === "done" ? "Receipt saved and posted." : "Receipt saved (pending).");
    });
  }

  function renderDeliveriesTable() {
    const tbody = $("#deliveriesTbody");
    if (!tbody) return;
    const items = Store.getDeliveries();
    const productsById = getProductMetaMap();
    tbody.innerHTML = "";

    for (const d of items) {
      const p = productsById.get(d.productId) || null;
      const filterStatus = String($("#deliveriesFilterStatus")?.value || "").trim();
      const filterWh = String($("#deliveriesFilterWarehouse")?.value || "").trim();
      const filterCat = String($("#deliveriesFilterCategory")?.value || "").trim();
      if (filterStatus && String(d.status || "") !== filterStatus) continue;
      if (filterWh && String(d.warehouse || "") !== filterWh) continue;
      if (filterCat && String(p?.category || "") !== filterCat) continue;

      const tr = document.createElement("tr");
      const tagCls = statusTagClass(d.status);
      tr.innerHTML = `
        <td>${fmtDate(d.date)}</td>
        <td>${fmtDateTime(d.scheduledAt) || "-"}</td>
        <td>${Number(d.etaMinutes || 0) ? `${Number(d.etaMinutes)}m` : "-"}</td>
        <td>
          <select class="row-status" data-kind="delivery" data-id="${d.id}">
            ${statusesFor("delivery")
              .map((s) => `<option value="${s}" ${String(d.status) === s ? "selected" : ""}>${statusLabel(s)}</option>`)
              .join("")}
          </select>
        </td>
        <td>${d.customer}</td>
        <td>${d.warehouse || "-"}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td><span class="tag ${d.posted ? "danger" : tagCls}">-${d.qty}</span></td>
        <td>${d.address || ""}</td>
        <td class="actions">
          <button class="btn ghost row-details" type="button" data-id="${d.id}">Details</button>
          <button class="btn ghost row-invoice" type="button" data-id="${d.id}">Invoice</button>
        </td>
      `;
      tbody.appendChild(tr);
    }
  }

  function downloadDeliveryInvoice(delivery) {
    const d = delivery || {};
    const p = Store.findProduct(d.productId) || {};
    const invoiceNo = `INV-${String(d.id || "").replace(/[^a-zA-Z0-9]+/g, "").slice(-10) || Date.now()}`;
    const date = fmtDate(d.date);
    const safeCustomer = String(d.customer || "").replace(/[<>]/g, "");
    const safeAddress = String(d.address || "").replace(/[<>]/g, "");
    const safeWarehouse = String(d.warehouse || "").replace(/[<>]/g, "");
    const safeScheduled = String(fmtDateTime(d.scheduledAt) || "").replace(/[<>]/g, "");
    const eta = Number(d.etaMinutes || 0);
    const safeSku = String(p.sku || "").replace(/[<>]/g, "");
    const safeName = String(p.name || "").replace(/[<>]/g, "");
    const qty = Number(d.qty || 0);

    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${invoiceNo}</title>
    <style>
      :root{ --ink:#0b1020; --muted:#4b5563; --line:#e5e7eb; }
      body{ font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "Noto Sans", sans-serif; margin: 28px; color: var(--ink); }
      .row{ display:flex; justify-content:space-between; gap:16px; }
      h1{ margin:0 0 6px; font-size: 22px; }
      .muted{ color: var(--muted); font-size: 12px; }
      .card{ border:1px solid var(--line); border-radius: 14px; padding: 16px; margin-top: 14px; }
      table{ width:100%; border-collapse: collapse; margin-top: 10px; }
      th,td{ border-bottom:1px solid var(--line); padding:10px; text-align:left; font-size: 13px; }
      th{ background:#f9fafb; }
      .right{ text-align:right; }
    </style>
  </head>
  <body>
    <div class="row">
      <div>
        <h1>Invoice</h1>
        <div class="muted">${invoiceNo} • ${date}</div>
      </div>
      <div class="muted" style="text-align:right;">
        Inventory Management System<br/>
        Warehouse: ${safeWarehouse || "-"}
      </div>
    </div>

    <div class="card">
      <div class="row">
        <div>
          <div class="muted">Bill / Ship To</div>
          <div><strong>${safeCustomer || "-"}</strong></div>
          <div class="muted">${safeAddress || "-"}</div>
        </div>
        <div style="text-align:right;">
          <div class="muted">Order Status</div>
          <div><strong>${statusLabel(d.status || "") || "-"}</strong></div>
          <div class="muted">${safeScheduled ? `Scheduled: ${safeScheduled}` : ""}${eta ? `${safeScheduled ? " • " : ""}ETA: ${eta}m` : ""}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>SKU</th>
            <th>Product</th>
            <th class="right">Qty</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${safeSku || "-"}</td>
            <td>${safeName || "-"}</td>
            <td class="right">${Number.isFinite(qty) ? qty : "-"}</td>
          </tr>
        </tbody>
      </table>
      <div class="muted" style="margin-top:10px;">This is a demo invoice generated in the browser.</div>
    </div>
  </body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNo}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadReceiptForPurchase(receipt) {
    const r = receipt || {};
    const p = Store.findProduct(r.productId) || {};
    const receiptNo = `RCV-${String(r.id || "").replace(/[^a-zA-Z0-9]+/g, "").slice(-10) || Date.now()}`;
    const date = fmtDate(r.date);
    const safeSupplier = String(r.supplier || "").replace(/[<>]/g, "");
    const safeWarehouse = String(r.warehouse || "").replace(/[<>]/g, "");
    const safeSku = String(p.sku || "").replace(/[<>]/g, "");
    const safeName = String(p.name || "").replace(/[<>]/g, "");
    const safeNote = String(r.note || "").replace(/[<>]/g, "");
    const qty = Number(r.qty || 0);

    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${receiptNo}</title>
    <style>
      :root{ --ink:#0b1020; --muted:#4b5563; --line:#e5e7eb; }
      body{ font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "Noto Sans", sans-serif; margin: 28px; color: var(--ink); }
      .row{ display:flex; justify-content:space-between; gap:16px; }
      h1{ margin:0 0 6px; font-size: 22px; }
      .muted{ color: var(--muted); font-size: 12px; }
      .card{ border:1px solid var(--line); border-radius: 14px; padding: 16px; margin-top: 14px; }
      table{ width:100%; border-collapse: collapse; margin-top: 10px; }
      th,td{ border-bottom:1px solid var(--line); padding:10px; text-align:left; font-size: 13px; }
      th{ background:#f9fafb; }
      .right{ text-align:right; }
    </style>
  </head>
  <body>
    <div class="row">
      <div>
        <h1>Purchase Receipt</h1>
        <div class="muted">${receiptNo} • ${date}</div>
      </div>
      <div class="muted" style="text-align:right;">
        Inventory Management System<br/>
        Warehouse: ${safeWarehouse || "-"}
      </div>
    </div>

    <div class="card">
      <div class="row">
        <div>
          <div class="muted">Supplier</div>
          <div><strong>${safeSupplier || "-"}</strong></div>
          <div class="muted">${safeNote || ""}</div>
        </div>
        <div style="text-align:right;">
          <div class="muted">Status</div>
          <div><strong>${statusLabel(r.status || "") || "-"}</strong></div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>SKU</th>
            <th>Product</th>
            <th class="right">Qty</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${safeSku || "-"}</td>
            <td>${safeName || "-"}</td>
            <td class="right">${Number.isFinite(qty) ? qty : "-"}</td>
          </tr>
        </tbody>
      </table>
      <div class="muted" style="margin-top:10px;">This is a demo receipt generated in the browser.</div>
    </div>
  </body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${receiptNo}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openOrderDialog(deliveryId) {
    const dlg = $("#orderDialog");
    if (!dlg || typeof dlg.showModal !== "function") return;
    const body = $("#orderDialogBody");
    const closeBtn = $("#orderDialogClose");
    const invoiceBtn = $("#orderDialogInvoice");

    const d = Store.getDeliveries().find((x) => x.id === deliveryId) || null;
    if (!d) return;
    const p = Store.findProduct(d.productId) || null;

    if (body) {
      body.innerHTML = `
        <div><strong>Order ID:</strong> ${d.id}</div>
        <div><strong>Date:</strong> ${fmtDate(d.date)}</div>
        <div><strong>Scheduled:</strong> ${fmtDateTime(d.scheduledAt) || "-"}</div>
        <div><strong>Time Required:</strong> ${Number(d.etaMinutes || 0) ? `${Number(d.etaMinutes)} minutes` : "-"}</div>
        <div><strong>Status:</strong> ${statusLabel(d.status)}</div>
        <div><strong>Customer:</strong> ${d.customer}</div>
        <div><strong>Warehouse:</strong> ${d.warehouse || "-"}</div>
        <div><strong>Product:</strong> ${p ? `${p.sku} - ${p.name}` : "Unknown product"}</div>
        <div><strong>Qty:</strong> ${d.qty}</div>
        <div><strong>Address:</strong> ${d.address || "-"}</div>
      `;
    }

    if (closeBtn && !closeBtn.dataset.bound) {
      closeBtn.addEventListener("click", () => dlg.close());
      closeBtn.dataset.bound = "1";
    }

    if (invoiceBtn)
      invoiceBtn.onclick = () => {
        const statusEl = $("#deliveryStatus");
        if (String(d.status || "") !== "done") {
          setStatus(statusEl, "err", "Invoice is available when the order Status is Done.");
          return;
        }
        downloadDeliveryInvoice(d);
      };

    dlg.showModal();
  }

  function initDeliveriesPage() {
    const form = $("#deliveryForm");
    if (!form) return;

    const status = $("#deliveryStatus");
    clearStatus(status);

    fillProductSelect($("#deliveryProduct"));
    fillStatusSelect($("#deliveryStatusSelect"), false, "delivery");
    $("#deliveryDate").value = Store.todayISO();
    renderDeliveriesTable();

    const filterForm = $("#deliveriesFilterForm");
    if (filterForm) {
      fillStatusSelect($("#deliveriesFilterStatus"), true, "delivery");
      setSelectOptions($("#deliveriesFilterWarehouse"), uniqNonEmpty(Store.getDeliveries().map((d) => d.warehouse)), { includeAll: true, allLabel: "All Warehouses" });
      setSelectOptions($("#deliveriesFilterCategory"), uniqNonEmpty(Store.getProducts().map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });
      filterForm.addEventListener("change", () => renderDeliveriesTable());
    }

    const tbody = $("#deliveriesTbody");
    if (tbody) {
      tbody.addEventListener("change", (e) => {
        const sel = e.target;
        if (!(sel instanceof HTMLSelectElement)) return;
        if (!sel.classList.contains("row-status")) return;
        if (sel.dataset.kind !== "delivery") return;

        const id = sel.dataset.id;
        const nextStatus = sel.value;
        const all = Store.getDeliveries();
        const row = all.find((x) => x.id === id);
        if (!row) return;
        const prevStatus = row.status;

        if (String(nextStatus) === "done" && !row.posted) {
          const qty = Number(row.qty || 0);
          const upd = Store.updateProductQty(row.productId, -qty);
          if (!upd.ok) {
            sel.value = String(prevStatus || "draft");
            setStatus(status, "err", upd.message);
            return;
          }
          Store.updateDelivery(id, { status: nextStatus, posted: true });
          setStatus(status, "ok", "Delivery posted (stock updated).");
        } else {
          Store.updateDelivery(id, { status: nextStatus });
          setStatus(status, "ok", `Delivery status: ${statusLabel(prevStatus)} → ${statusLabel(nextStatus)}`);
        }
        renderDeliveriesTable();
      });

      tbody.addEventListener("click", (e) => {
        const btn = e.target;
        if (!(btn instanceof HTMLElement)) return;
        const id = btn.dataset.id;
        if (!id) return;
        if (btn.classList.contains("row-invoice")) {
          const d = Store.getDeliveries().find((x) => x.id === id);
          if (!d) return;
          if (String(d.status || "") !== "done") {
            setStatus(status, "err", "Invoice is available when the order Status is Done.");
            return;
          }
          downloadDeliveryInvoice(d);
          return;
        }
        if (btn.classList.contains("row-details")) {
          openOrderDialog(id);
        }
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const session = Store.getSession() || {};
      const data = {
        date: $("#deliveryDate").value,
        scheduledAt: $("#deliveryScheduledAt").value,
        etaMinutes: $("#deliveryEtaMinutes").value,
        customer: $("#deliveryCustomer").value || "",
        productId: $("#deliveryProduct").value,
        qty: $("#deliveryQty").value,
        address: $("#deliveryAddress").value || "",
        status: $("#deliveryStatusSelect").value,
        warehouse: $("#deliveryWarehouse").value || "",
        createdBy: session.userId || "",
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

      if (String(data.status) === "done") {
        const upd = Store.updateProductQty(data.productId, -qty);
        if (!upd.ok) {
          setStatus(status, "err", upd.message);
          return;
        }
      }

      const dly = Store.addDelivery(data);
      if (String(dly.status) === "done") Store.updateDelivery(dly.id, { posted: true });
      form.reset();
      fillProductSelect($("#deliveryProduct"));
      fillStatusSelect($("#deliveryStatusSelect"), false, "delivery");
      $("#deliveryDate").value = Store.todayISO();
      setSelectOptions($("#deliveriesFilterWarehouse"), uniqNonEmpty(Store.getDeliveries().map((d) => d.warehouse)), { includeAll: true, allLabel: "All Warehouses" });
      renderDeliveriesTable();
      setStatus(status, "ok", dly.status === "done" ? "Delivery saved and posted." : "Delivery saved (pending).");
    });
  }

  function renderTransfersTable() {
    const tbody = $("#transfersTbody");
    if (!tbody) return;
    const items = Store.getTransfers();
    const productsById = getProductMetaMap();
    tbody.innerHTML = "";

    for (const t of items) {
      const p = productsById.get(t.productId) || null;
      const filterStatus = String($("#transfersFilterStatus")?.value || "").trim();
      const filterLoc = String($("#transfersFilterLocation")?.value || "").trim();
      const filterCat = String($("#transfersFilterCategory")?.value || "").trim();
      if (filterStatus && String(t.status || "") !== filterStatus) continue;
      if (filterLoc && String(t.fromLocation || "") !== filterLoc && String(t.toLocation || "") !== filterLoc) continue;
      if (filterCat && String(p?.category || "") !== filterCat) continue;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${fmtDate(t.date)}</td>
        <td>
          <select class="row-status" data-kind="transfer" data-id="${t.id}">
            ${statusesFor("transfer")
              .map((s) => `<option value="${s}" ${String(t.status) === s ? "selected" : ""}>${statusLabel(s)}</option>`)
              .join("")}
          </select>
        </td>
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
    fillStatusSelect($("#transferStatusSelect"), false, "transfer");
    $("#transferDate").value = Store.todayISO();
    renderTransfersTable();

    const filterForm = $("#transfersFilterForm");
    if (filterForm) {
      fillStatusSelect($("#transfersFilterStatus"), true, "transfer");
      setSelectOptions($("#transfersFilterLocation"), uniqNonEmpty(Store.getProducts().map((p) => p.location).concat(Store.getTransfers().flatMap((t) => [t.fromLocation, t.toLocation]))), {
        includeAll: true,
        allLabel: "All Locations",
      });
      setSelectOptions($("#transfersFilterCategory"), uniqNonEmpty(Store.getProducts().map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });
      filterForm.addEventListener("change", () => renderTransfersTable());
    }

    const tbody = $("#transfersTbody");
    if (tbody) {
      tbody.addEventListener("change", (e) => {
        const sel = e.target;
        if (!(sel instanceof HTMLSelectElement)) return;
        if (!sel.classList.contains("row-status")) return;
        if (sel.dataset.kind !== "transfer") return;
        const id = sel.dataset.id;
        Store.updateTransfer(id, { status: sel.value });
        setStatus(status, "ok", "Transfer status updated.");
        renderTransfersTable();
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const session = Store.getSession() || {};
      const data = {
        date: $("#transferDate").value,
        productId: $("#transferProduct").value,
        qty: $("#transferQty").value,
        fromLocation: $("#transferFrom").value || "",
        toLocation: $("#transferTo").value || "",
        note: $("#transferNote").value || "",
        status: $("#transferStatusSelect").value,
        createdBy: session.userId || "",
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
      fillStatusSelect($("#transferStatusSelect"), false, "transfer");
      $("#transferDate").value = Store.todayISO();
      setSelectOptions($("#transfersFilterLocation"), uniqNonEmpty(Store.getProducts().map((p) => p.location).concat(Store.getTransfers().flatMap((t) => [t.fromLocation, t.toLocation]))), {
        includeAll: true,
        allLabel: "All Locations",
      });
      renderTransfersTable();
      setStatus(status, "ok", "Transfer saved.");
    });
  }

  function renderAdjustmentsTable() {
    const tbody = $("#adjustmentsTbody");
    if (!tbody) return;
    const items = Store.getAdjustments();
    const productsById = getProductMetaMap();
    tbody.innerHTML = "";

    for (const a of items) {
      const p = productsById.get(a.productId) || null;
      const filterCat = String($("#adjustmentsFilterCategory")?.value || "").trim();
      const filterLoc = String($("#adjustmentsFilterLocation")?.value || "").trim();
      if (filterCat && String(p?.category || "") !== filterCat) continue;
      if (filterLoc && String(p?.location || "") !== filterLoc) continue;

      const tr = document.createElement("tr");
      const cls = Number(a.delta) < 0 ? "danger" : "ok";
      const sign = Number(a.delta) < 0 ? "" : "+";
      tr.innerHTML = `
        <td>${fmtDate(a.date)}</td>
        <td>${p ? p.sku : "-"}</td>
        <td>${p ? p.name : "Unknown product"}</td>
        <td>${p ? p.category : "-"}</td>
        <td>${p ? p.location : "-"}</td>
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
    const filterForm = $("#adjustmentsFilterForm");
    if (filterForm) {
      setSelectOptions($("#adjustmentsFilterCategory"), uniqNonEmpty(Store.getProducts().map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });
      setSelectOptions($("#adjustmentsFilterLocation"), uniqNonEmpty(Store.getProducts().map((p) => p.location)), { includeAll: true, allLabel: "All Locations" });
      filterForm.addEventListener("change", () => renderAdjustmentsTable());
    }
    renderAdjustmentsTable();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus(status);

      const session = Store.getSession() || {};
      const data = {
        date: $("#adjustDate").value,
        productId: $("#adjustProduct").value,
        delta: $("#adjustDelta").value,
        reason: $("#adjustReason").value || "",
        note: $("#adjustNote").value || "",
        createdBy: session.userId || "",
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
      if (filterForm) {
        setSelectOptions($("#adjustmentsFilterCategory"), uniqNonEmpty(Store.getProducts().map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });
        setSelectOptions($("#adjustmentsFilterLocation"), uniqNonEmpty(Store.getProducts().map((p) => p.location)), { includeAll: true, allLabel: "All Locations" });
      }
      renderAdjustmentsTable();
      setStatus(status, "ok", "Adjustment saved and stock updated.");
    });
  }

  function initProfilePage() {
    const page = document.body?.dataset?.page;
    if (page !== "profile") return;

    const profileForm = $("#profileForm");
    const securityForm = $("#securityForm");
    if (!profileForm && !securityForm) return;

    const profileStatus = $("#profileStatus");
    const securityStatus = $("#securityStatus");
    clearStatus(profileStatus);
    clearStatus(securityStatus);

    const session = Store.getSession() || {};
    const isGuest = Boolean(session.guest || session.preview || session.userId === "preview");
    const role = isGuest ? "Guest" : "User";

    const roleEl = $("#profileRole");
    if (roleEl) roleEl.textContent = role;

    const nameEl = $("#profileName");
    const emailEl = $("#profileEmail");
    if (nameEl) nameEl.value = session.name || "";
    if (emailEl) emailEl.value = session.email || "";

    if (profileForm) {
      profileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        clearStatus(profileStatus);

        const nextName = String(nameEl?.value || "").trim();
        if (!nextName) {
          setStatus(profileStatus, "err", "Name is required.");
          return;
        }

        const nextSession = { ...session, name: nextName };
        Store.setSession(nextSession);

        if (!isGuest) {
          const email = String(session.email || "").trim().toLowerCase();
          const users = Store.getUsers();
          const idx = users.findIndex((u) => String(u.email || "").trim().toLowerCase() === email);
          if (idx !== -1) {
            users[idx] = { ...users[idx], name: nextName };
            Store.setUsers(users);
          }
        }

        setTopbarUser(nextSession);
        setStatus(profileStatus, "ok", "Profile updated.");
      });
    }

    if (securityForm) {
      securityForm.addEventListener("submit", (e) => {
        e.preventDefault();
        clearStatus(securityStatus);

        if (isGuest) {
          setStatus(securityStatus, "err", "Guest accounts cannot change passwords.");
          return;
        }

        const pw = String($("#profileNewPassword")?.value || "");
        const confirm = String($("#profileConfirmPassword")?.value || "");
        if (!pw || pw.length < 4) {
          setStatus(securityStatus, "err", "Password must be at least 4 characters.");
          return;
        }
        if (pw !== confirm) {
          setStatus(securityStatus, "err", "Passwords do not match.");
          return;
        }

        const email = String(session.email || "").trim().toLowerCase();
        const res = Store.setUserPassword(email, pw);
        if (!res.ok) {
          setStatus(securityStatus, "err", res.message || "Failed to update password.");
          return;
        }

        securityForm.reset();
        setStatus(securityStatus, "ok", "Password updated.");
      });
    }

    const purchasesTbody = $("#purchasesTbody");
    if (purchasesTbody) {
      const purchasesStatus = $("#purchasesStatus");
      clearStatus(purchasesStatus);

      const productsById = getProductMetaMap();
      const allReceipts = Store.getReceipts();
      const hasCreatedBy = allReceipts.some((r) => String(r.createdBy || ""));
      const receipts = hasCreatedBy && session.userId ? allReceipts.filter((r) => String(r.createdBy || "") === String(session.userId)) : allReceipts;

      const filterForm = $("#purchasesFilterForm");
      if (filterForm) {
        fillStatusSelect($("#purchasesFilterStatus"), true, "receipt");
        setSelectOptions(
          $("#purchasesFilterLocation"),
          uniqNonEmpty(receipts.map((r) => r.warehouse).concat(Store.getProducts().map((p) => p.location))),
          { includeAll: true, allLabel: "All Locations" }
        );
        setSelectOptions($("#purchasesFilterCategory"), uniqNonEmpty(Store.getProducts().map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });

        if (!filterForm.dataset.bound) {
          filterForm.addEventListener("change", () => renderPurchaseHistory());
          filterForm.dataset.bound = "1";
        }
      }

      function renderPurchaseHistory() {
        const fStatus = String($("#purchasesFilterStatus")?.value || "").trim();
        const fLoc = String($("#purchasesFilterLocation")?.value || "").trim();
        const fCat = String($("#purchasesFilterCategory")?.value || "").trim();

        purchasesTbody.innerHTML = "";
        for (const r of receipts) {
          const p = productsById.get(r.productId) || null;
          if (fStatus && String(r.status || "") !== fStatus) continue;
          if (fLoc && String(r.warehouse || "") !== fLoc && String(p?.location || "") !== fLoc) continue;
          if (fCat && String(p?.category || "") !== fCat) continue;

          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${fmtDate(r.date)}</td>
            <td><span class="tag ${statusTagClass(r.status)}">${statusLabel(r.status)}</span></td>
            <td>${r.supplier || "-"}</td>
            <td>${r.warehouse || "-"}</td>
            <td>${p ? p.sku : "-"}</td>
            <td>${p ? p.name : "Unknown product"}</td>
            <td><span class="tag ok">+${r.qty}</span></td>
            <td class="actions">
              <button class="btn ghost purchase-receipt" type="button" data-id="${r.id}">Receipt</button>
            </td>
          `;
          purchasesTbody.appendChild(tr);
        }
      }

      purchasesTbody.addEventListener("click", (e) => {
        const btn = e.target;
        if (!(btn instanceof HTMLElement)) return;
        if (!btn.classList.contains("purchase-receipt")) return;
        const id = btn.dataset.id;
        if (!id) return;
        const r = Store.getReceipts().find((x) => x.id === id);
        if (!r) return;
        downloadReceiptForPurchase(r);
        setStatus(purchasesStatus, "ok", "Receipt downloaded.");
      });

      renderPurchaseHistory();
    }

    const notificationsTbody = $("#notificationsTbody");
    if (notificationsTbody) {
      const notificationsStatus = $("#notificationsStatus");
      const btnMarkAll = $("#notificationsMarkAll");
      const btnClearRead = $("#notificationsClearRead");
      clearStatus(notificationsStatus);

      const key = `ims_notifications_read_${String(session.userId || "anon")}`;
      const getReadSet = () => {
        try {
          const raw = localStorage.getItem(key);
          const arr = raw ? JSON.parse(raw) : [];
          return new Set(Array.isArray(arr) ? arr : []);
        } catch {
          return new Set();
        }
      };
      const setReadSet = (set) => {
        try {
          localStorage.setItem(key, JSON.stringify(Array.from(set)));
        } catch {
          // ignore
        }
      };

      function buildNotifications() {
        const list = [];
        const products = Store.getProducts();
        const receipts = Store.getReceipts();
        const deliveries = Store.getDeliveries();
        const transfers = Store.getTransfers();

        const out = products.filter((p) => Number(p.qty) === 0);
        for (const p of out.slice(0, 10)) {
          list.push({
            id: `out_${p.id}`,
            type: "Out of stock",
            message: `${p.sku} - ${p.name} is out of stock at ${p.location}.`,
            when: Store.todayISO(),
            level: "warn",
          });
        }

        const low = products.filter((p) => Number(p.qty) > 0 && Number(p.qty) <= Number(p.reorderLevel));
        for (const p of low.slice(0, 10)) {
          list.push({
            id: `low_${p.id}`,
            type: "Low stock",
            message: `${p.sku} - ${p.name} is low (${p.qty} ≤ ${p.reorderLevel}) at ${p.location}.`,
            when: Store.todayISO(),
            level: "neutral",
          });
        }

        const isOpen = (s) => {
          const v = String(s || "").toLowerCase();
          return v !== "done" && v !== "canceled";
        };

        const pendingReceipts = receipts.filter((r) => isOpen(r.status)).length;
        const pendingDeliveries = deliveries.filter((d) => isOpen(d.status)).length;
        const pendingTransfers = transfers.filter((t) => isOpen(t.status)).length;
        if (pendingReceipts)
          list.push({ id: "pending_receipts", type: "Pending", message: `${pendingReceipts} receipt(s) pending posting.`, when: Store.todayISO(), level: "neutral" });
        if (pendingDeliveries)
          list.push({ id: "pending_deliveries", type: "Pending", message: `${pendingDeliveries} delivery order(s) pending posting.`, when: Store.todayISO(), level: "neutral" });
        if (pendingTransfers)
          list.push({ id: "pending_transfers", type: "Pending", message: `${pendingTransfers} transfer(s) pending.`, when: Store.todayISO(), level: "neutral" });

        const upcoming = deliveries
          .filter((d) => d.scheduledAt && isOpen(d.status))
          .slice()
          .sort((a, b) => String(a.scheduledAt).localeCompare(String(b.scheduledAt)))
          .slice(0, 8);
        for (const d of upcoming) {
          list.push({
            id: `sched_${d.id}`,
            type: "Scheduled delivery",
            message: `${d.customer} • ${fmtDateTime(d.scheduledAt)}${Number(d.etaMinutes || 0) ? ` • ${Number(d.etaMinutes)}m` : ""}`,
            when: fmtDateTime(d.scheduledAt),
            level: "warn",
          });
        }

        return list;
      }

      function renderNotifications() {
        const read = getReadSet();
        const list = buildNotifications();
        notificationsTbody.innerHTML = "";

        if (list.length === 0) {
          const tr = document.createElement("tr");
          tr.innerHTML = `<td colspan="4" class="hint">No notifications.</td>`;
          notificationsTbody.appendChild(tr);
          return;
        }

        for (const n of list) {
          const isRead = read.has(n.id);
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${n.type}</td>
            <td>${n.message}</td>
            <td>${n.when || "-"}</td>
            <td><span class="tag ${isRead ? "ok" : n.level === "warn" ? "warn" : "neutral"}">${isRead ? "Read" : "New"}</span></td>
          `;
          notificationsTbody.appendChild(tr);
        }
      }

      if (btnMarkAll && !btnMarkAll.dataset.bound) {
        btnMarkAll.addEventListener("click", () => {
          const read = getReadSet();
          for (const n of buildNotifications()) read.add(n.id);
          setReadSet(read);
          renderNotifications();
          setStatus(notificationsStatus, "ok", "Marked all as read.");
        });
        btnMarkAll.dataset.bound = "1";
      }

      if (btnClearRead && !btnClearRead.dataset.bound) {
        btnClearRead.addEventListener("click", () => {
          const read = getReadSet();
          const list = buildNotifications();
          const keep = new Set();
          for (const n of list) if (!read.has(n.id)) keep.add(n.id);
          // Clearing read means only unread remain tracked (effectively empties read set for current list)
          setReadSet(new Set());
          renderNotifications();
          setStatus(notificationsStatus, "ok", "Cleared read notifications.");
        });
        btnClearRead.dataset.bound = "1";
      }

      renderNotifications();
    }
  }

  function renderDashboard() {
    const page = document.body?.dataset?.page;
    if (page !== "dashboard") return;

    const products = Store.getProducts();
    const lowStock = products.filter((p) => Number(p.qty) <= Number(p.reorderLevel)).length;
    const outOfStock = products.filter((p) => Number(p.qty) === 0).length;
    const receipts = Store.getReceipts();
    const deliveries = Store.getDeliveries();
    const transfers = Store.getTransfers();

    const totalQty = products.reduce((sum, p) => sum + Number(p.qty || 0), 0);

    const elProducts = $("#kpiProducts");
    const elTotalQty = $("#kpiTotalQty");
    const elLow = $("#kpiLow");
    const elActivity = $("#kpiActivity");
    const elOut = $("#kpiOut");
    const elPendingReceipts = $("#kpiPendingReceipts");
    const elPendingDeliveries = $("#kpiPendingDeliveries");
    const elPendingTransfers = $("#kpiPendingTransfers");

    if (elProducts) elProducts.textContent = String(products.length);
    if (elTotalQty) elTotalQty.textContent = String(totalQty);
    if (elLow) elLow.textContent = String(lowStock);
    if (elActivity) elActivity.textContent = String(receipts.length + deliveries.length);
    if (elOut) elOut.textContent = String(outOfStock);

    const isOpen = (s) => {
      const v = String(s || "").toLowerCase();
      return v !== "done" && v !== "canceled";
    };
    const openReceipts = receipts.filter((r) => isOpen(r.status));
    const openDeliveries = deliveries.filter((d) => isOpen(d.status));
    const openTransfers = transfers.filter((t) => isOpen(t.status));

    if (elPendingReceipts) elPendingReceipts.textContent = String(openReceipts.length);
    if (elPendingDeliveries) elPendingDeliveries.textContent = String(openDeliveries.length);
    if (elPendingTransfers) elPendingTransfers.textContent = String(openTransfers.length);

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

    // Stock alerts
    const alertsTbody = $("#alertsTbody");
    if (alertsTbody) {
      const alertsFilterForm = $("#dashAlertsFilterForm");
      if (alertsFilterForm) {
        setSelectOptions($("#dashFilterCategory"), uniqNonEmpty(products.map((p) => p.category)), { includeAll: true, allLabel: "All Categories" });
        setSelectOptions($("#dashFilterLocation"), uniqNonEmpty(products.map((p) => p.location)), { includeAll: true, allLabel: "All Locations" });
        if (!alertsFilterForm.dataset.bound) {
          alertsFilterForm.addEventListener("change", () => renderDashboard());
          alertsFilterForm.dataset.bound = "1";
        }
      }

      const fCat = String($("#dashFilterCategory")?.value || "").trim();
      const fLoc = String($("#dashFilterLocation")?.value || "").trim();

      const alertProducts = products.slice();
      alertProducts.sort((a, b) => {
        const aOut = Number(a.qty) === 0 ? 1 : 0;
        const bOut = Number(b.qty) === 0 ? 1 : 0;
        if (bOut !== aOut) return bOut - aOut;
        const aLow = Number(a.qty) <= Number(a.reorderLevel) ? 1 : 0;
        const bLow = Number(b.qty) <= Number(b.reorderLevel) ? 1 : 0;
        if (bLow !== aLow) return bLow - aLow;
        return String(a.name || "").localeCompare(String(b.name || ""));
      });
      alertsTbody.innerHTML = "";
      for (const p of alertProducts) {
        if (fCat && String(p.category || "") !== fCat) continue;
        if (fLoc && String(p.location || "") !== fLoc) continue;
        const out = Number(p.qty) === 0;
        const low = Number(p.qty) <= Number(p.reorderLevel);
        const cls = out ? "out" : low ? "warn" : "neutral";
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${p.sku}</td>
          <td>${p.name}</td>
          <td>${p.category}</td>
          <td>${p.location}</td>
          <td><span class="tag ${cls}">${p.qty}</span></td>
          <td>${p.reorderLevel}</td>
        `;
        alertsTbody.appendChild(tr);
      }
    }

    // Pending operations queue
    const pendingTbody = $("#pendingTbody");
    if (pendingTbody) {
      const productsById = getProductMetaMap();
      const pendingFilterForm = $("#dashPendingFilterForm");
      if (pendingFilterForm) {
        fillStatusSelect($("#dashFilterStatus"), true, "dashboard");
        const locs = uniqNonEmpty(
          []
            .concat(openReceipts.map((r) => r.warehouse))
            .concat(openDeliveries.map((d) => d.warehouse))
            .concat(openTransfers.flatMap((t) => [t.fromLocation, t.toLocation]))
        );
        setSelectOptions($("#dashFilterOpLocation"), locs, { includeAll: true, allLabel: "All Locations" });
        if (!pendingFilterForm.dataset.bound) {
          pendingFilterForm.addEventListener("change", () => renderDashboard());
          pendingFilterForm.dataset.bound = "1";
        }
      }

      const fStatus = String($("#dashFilterStatus")?.value || "").trim();
      const fLoc = String($("#dashFilterOpLocation")?.value || "").trim();

      const ops = [];
      for (const r of openReceipts) {
        const p = productsById.get(r.productId) || null;
        ops.push({
          type: "Receipt",
          date: r.date,
          status: r.status,
          sku: p?.sku || "-",
          name: p?.name || "Unknown product",
          qty: `+${r.qty}`,
          location: r.warehouse || p?.location || "",
        });
      }
      for (const d of openDeliveries) {
        const p = productsById.get(d.productId) || null;
        const eta = Number(d.etaMinutes || 0);
        const scheduled = d.scheduledAt ? fmtDateTime(d.scheduledAt) : "";
        const dateDisplay = scheduled ? `${scheduled}${eta ? ` (${eta}m)` : ""}` : `${fmtDate(d.date)}${eta ? ` (${eta}m)` : ""}`;
        ops.push({
          type: "Delivery",
          date: d.scheduledAt || d.date,
          dateDisplay,
          status: d.status,
          sku: p?.sku || "-",
          name: p?.name || "Unknown product",
          qty: `-${d.qty}`,
          location: d.warehouse || p?.location || "",
        });
      }
      for (const t of openTransfers) {
        const p = productsById.get(t.productId) || null;
        ops.push({
          type: "Transfer",
          date: t.date,
          status: t.status,
          sku: p?.sku || "-",
          name: p?.name || "Unknown product",
          qty: `${t.qty}`,
          location: `${t.fromLocation} → ${t.toLocation}`,
          locA: t.fromLocation,
          locB: t.toLocation,
        });
      }

      ops.sort((a, b) => String(a.date).localeCompare(String(b.date)));

      pendingTbody.innerHTML = "";
      for (const o of ops) {
        if (fStatus && String(o.status || "") !== fStatus) continue;
        if (fLoc) {
          const hit = String(o.location || "") === fLoc || String(o.locA || "") === fLoc || String(o.locB || "") === fLoc;
          if (!hit) continue;
        }
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${o.type}</td>
          <td>${o.dateDisplay ? o.dateDisplay : fmtDate(o.date)}</td>
          <td><span class="tag ${statusTagClass(o.status)}">${statusLabel(o.status)}</span></td>
          <td>${o.sku}</td>
          <td>${o.name}</td>
          <td>${o.qty}</td>
          <td>${o.location || "-"}</td>
        `;
        pendingTbody.appendChild(tr);
      }
    }
  }

  function init() {
    // Auth pages are handled by auth.js
    const session = requireAuth();
    if (!session) return;

    ensurePreviewLinks();
    setSidebarActive();
    initTabs();
    initSidebarSubnav();
    initThemeToggle();
    fillLocationsDatalist();
    setTopbarUser(session);
    bindLogout();

    renderDashboard();
    initProductsPage();
    initReceiptsPage();
    initDeliveriesPage();
    initTransfersPage();
    initAdjustmentsPage();
    initProfilePage();
  }

  window.App = { init };
})();
