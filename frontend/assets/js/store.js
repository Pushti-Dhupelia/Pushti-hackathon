// Tiny localStorage "database" with seed data.
// This keeps the UI interactive without needing a backend yet.

(function () {
  const KEYS = {
    users: "ims_users",
    session: "ims_session",
    products: "ims_products",
    receipts: "ims_receipts",
    deliveries: "ims_deliveries",
    transfers: "ims_transfers",
    adjustments: "ims_adjustments",
    passwordResets: "ims_password_resets",
  };

  // Keep original statuses, plus delivery-style statuses.
  const STATUSES = Object.freeze(["draft", "waiting", "packed", "shipped", "out_for_delivery", "ready", "done", "canceled"]);

  function read(key, fallback) {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function uid(prefix) {
    return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function normalizeStatus(s, fallback = "draft") {
    const v = String(s || "").toLowerCase().trim();
    if (v === "cancelled" || v === "cancled") return "canceled";
    if (STATUSES.includes(v)) return v;
    return fallback;
  }

  function migrateOpList(list, kind) {
    if (!Array.isArray(list)) return [];
    // Previous versions posted inventory changes immediately; treat those rows as "done" and posted.
    const defaultStatus = "done";
    return list.map((item) => {
      const next = { ...item };
      if (!next.id) next.id = uid(kind);
      if (!next.date) next.date = todayISO();
      if (next.status == null) next.status = defaultStatus;
      next.status = normalizeStatus(next.status, defaultStatus);
      if (next.posted == null) next.posted = next.status === "done";
      return next;
    });
  }

  function ensureSeed() {
    const users = read(KEYS.users, []);
    if (users.length === 0) {
      // Default demo user so you can login immediately.
      users.push({ id: uid("user"), name: "Demo User", email: "demo@ims.local", password: "demo123" });
      write(KEYS.users, users);
    }

    const products = read(KEYS.products, []);
    const seedProducts = [
        { id: uid("prd"), sku: "SKU-001", name: "Basmati Rice (5kg)", category: "Grocery", location: "WH-A", qty: 24, reorderLevel: 8 },
        { id: uid("prd"), sku: "SKU-002", name: "Olive Oil (1L)", category: "Grocery", location: "WH-A", qty: 6, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-003", name: "Dish Soap (500ml)", category: "Household", location: "WH-B", qty: 15, reorderLevel: 6 },
        { id: uid("prd"), sku: "SKU-004", name: "Wheat Flour (10kg)", category: "Grocery", location: "WH-C", qty: 0, reorderLevel: 12 },
        { id: uid("prd"), sku: "SKU-005", name: "LED Bulb (9W)", category: "Electronics", location: "WH-B", qty: 3, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-006", name: "Hand Sanitizer (200ml)", category: "Pharmacy", location: "WH-A2", qty: 9, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-007", name: "Notebook A5 (Pack of 5)", category: "Stationery", location: "WH-C", qty: 40, reorderLevel: 15 },
        { id: uid("prd"), sku: "SKU-008", name: "Coffee Beans (1kg)", category: "Grocery", location: "WH-A1", qty: 2, reorderLevel: 6 },
        { id: uid("prd"), sku: "SKU-009", name: "Milk Powder (1kg)", category: "Grocery", location: "WH-D", qty: 12, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-010", name: "Toothpaste (150g)", category: "Personal Care", location: "WH-D", qty: 0, reorderLevel: 18 },
        { id: uid("prd"), sku: "SKU-011", name: "Shampoo (400ml)", category: "Personal Care", location: "WH-E", qty: 7, reorderLevel: 8 },
        { id: uid("prd"), sku: "SKU-012", name: "AA Batteries (Pack of 8)", category: "Electronics", location: "WH-E", qty: 28, reorderLevel: 12 },
        { id: uid("prd"), sku: "SKU-013", name: "USB-C Cable (1m)", category: "Electronics", location: "WH-F", qty: 4, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-014", name: "Cooking Gas Lighter", category: "Household", location: "WH-F", qty: 1, reorderLevel: 6 },
        { id: uid("prd"), sku: "SKU-015", name: "Paper Towels (2 rolls)", category: "Household", location: "WH-B2", qty: 14, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-016", name: "Black Tea (500g)", category: "Grocery", location: "WH-A3", qty: 5, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-017", name: "Instant Noodles (Box)", category: "Grocery", location: "WH-C2", qty: 60, reorderLevel: 20 },
        { id: uid("prd"), sku: "SKU-018", name: "First Aid Kit", category: "Pharmacy", location: "WH-A2", qty: 2, reorderLevel: 5 },
        { id: uid("prd"), sku: "SKU-019", name: "Stapler + Pins Set", category: "Stationery", location: "WH-C3", qty: 0, reorderLevel: 4 },
        { id: uid("prd"), sku: "SKU-020", name: "Detergent Powder (2kg)", category: "Household", location: "WH-B3", qty: 8, reorderLevel: 12 },
      ];

    if (products.length === 0) {
      write(KEYS.products, seedProducts);
    } else {
      // If you already had data, append missing demo products (by SKU) so you still "see more products".
      const bySku = new Set(products.map((p) => String(p.sku || "").trim().toUpperCase()));
      const next = products.slice();
      for (const p of seedProducts) {
        const sku = String(p.sku || "").trim().toUpperCase();
        if (!sku || bySku.has(sku)) continue;
        next.push(p);
        bySku.add(sku);
      }
      if (next.length !== products.length) write(KEYS.products, next);
    }

    const lists = [KEYS.receipts, KEYS.deliveries, KEYS.transfers, KEYS.adjustments];
    for (const key of lists) {
      const list = read(key, null);
      if (!Array.isArray(list)) write(key, []);
    }

    // Migrate operational records (status/posted fields).
    write(KEYS.receipts, migrateOpList(read(KEYS.receipts, []), "rcv"));
    write(KEYS.deliveries, migrateOpList(read(KEYS.deliveries, []), "dly"));
    write(KEYS.transfers, migrateOpList(read(KEYS.transfers, []), "trf"));

    // Password reset store
    const resets = read(KEYS.passwordResets, null);
    if (!resets || typeof resets !== "object") write(KEYS.passwordResets, {});
  }

  function getSession() {
    return read(KEYS.session, null);
  }

  function setSession(session) {
    write(KEYS.session, session);
  }

  function clearSession() {
    localStorage.removeItem(KEYS.session);
  }

  function getUsers() {
    return read(KEYS.users, []);
  }

  function setUsers(users) {
    write(KEYS.users, users);
  }

  function getProducts() {
    return read(KEYS.products, []);
  }

  function setProducts(products) {
    write(KEYS.products, products);
  }

  function getReceipts() {
    return read(KEYS.receipts, []);
  }

  function setReceipts(items) {
    write(KEYS.receipts, items);
  }

  function getDeliveries() {
    return read(KEYS.deliveries, []);
  }

  function setDeliveries(items) {
    write(KEYS.deliveries, items);
  }

  function getTransfers() {
    return read(KEYS.transfers, []);
  }

  function setTransfers(items) {
    write(KEYS.transfers, items);
  }

  function getAdjustments() {
    return read(KEYS.adjustments, []);
  }

  function setAdjustments(items) {
    write(KEYS.adjustments, items);
  }

  function findProduct(productId) {
    return getProducts().find((p) => p.id === productId) || null;
  }

  function updateProductQty(productId, delta) {
    const products = getProducts();
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) return { ok: false, message: "Product not found." };
    const nextQty = Number(products[idx].qty) + Number(delta);
    if (Number.isNaN(nextQty)) return { ok: false, message: "Invalid quantity." };
    if (nextQty < 0) return { ok: false, message: "Not enough stock." };
    products[idx].qty = nextQty;
    setProducts(products);
    return { ok: true, product: products[idx] };
  }

  function addProduct(data) {
    const products = getProducts();
    const product = {
      id: uid("prd"),
      sku: data.sku.trim(),
      name: data.name.trim(),
      category: data.category.trim(),
      location: data.location.trim(),
      qty: Number(data.qty || 0),
      reorderLevel: Number(data.reorderLevel || 0),
    };
    products.unshift(product);
    setProducts(products);
    return product;
  }

  function addReceipt(data) {
    const items = getReceipts();
    const receipt = {
      id: uid("rcv"),
      date: data.date || todayISO(),
      supplier: data.supplier.trim(),
      productId: data.productId,
      qty: Number(data.qty),
      note: (data.note || "").trim(),
      status: normalizeStatus(data.status || "draft", "draft"),
      warehouse: String(data.warehouse || "").trim(),
      posted: false,
      createdBy: String(data.createdBy || ""),
    };
    receipt.posted = receipt.status === "done";
    items.unshift(receipt);
    setReceipts(items);
    return receipt;
  }

  function addDelivery(data) {
    const items = getDeliveries();
    const delivery = {
      id: uid("dly"),
      date: data.date || todayISO(),
      scheduledAt: String(data.scheduledAt || "").trim(),
      etaMinutes: Number(data.etaMinutes || 0),
      customer: data.customer.trim(),
      productId: data.productId,
      qty: Number(data.qty),
      address: (data.address || "").trim(),
      status: normalizeStatus(data.status || "draft", "draft"),
      warehouse: String(data.warehouse || "").trim(),
      posted: false,
      createdBy: String(data.createdBy || ""),
    };
    delivery.posted = delivery.status === "done";
    items.unshift(delivery);
    setDeliveries(items);
    return delivery;
  }

  function addTransfer(data) {
    const items = getTransfers();
    const transfer = {
      id: uid("trf"),
      date: data.date || todayISO(),
      productId: data.productId,
      qty: Number(data.qty),
      fromLocation: data.fromLocation.trim(),
      toLocation: data.toLocation.trim(),
      note: (data.note || "").trim(),
      status: normalizeStatus(data.status || "draft", "draft"),
      createdBy: String(data.createdBy || ""),
    };
    items.unshift(transfer);
    setTransfers(items);
    return transfer;
  }

  function addAdjustment(data) {
    const items = getAdjustments();
    const adjustment = {
      id: uid("adj"),
      date: data.date || todayISO(),
      productId: data.productId,
      delta: Number(data.delta),
      reason: data.reason.trim(),
      note: (data.note || "").trim(),
      createdBy: String(data.createdBy || ""),
    };
    items.unshift(adjustment);
    setAdjustments(items);
    return adjustment;
  }

  function updateById(items, id, patch) {
    const idx = items.findIndex((x) => x && x.id === id);
    if (idx === -1) return { ok: false, message: "Not found." };
    items[idx] = { ...items[idx], ...patch };
    return { ok: true, item: items[idx] };
  }

  function updateReceipt(id, patch) {
    const items = getReceipts();
    const nextPatch = { ...patch };
    if (nextPatch.status != null) nextPatch.status = normalizeStatus(nextPatch.status, "draft");
    const res = updateById(items, id, nextPatch);
    if (!res.ok) return res;
    setReceipts(items);
    return res;
  }

  function updateDelivery(id, patch) {
    const items = getDeliveries();
    const nextPatch = { ...patch };
    if (nextPatch.status != null) nextPatch.status = normalizeStatus(nextPatch.status, "draft");
    const res = updateById(items, id, nextPatch);
    if (!res.ok) return res;
    setDeliveries(items);
    return res;
  }

  function updateTransfer(id, patch) {
    const items = getTransfers();
    const nextPatch = { ...patch };
    if (nextPatch.status != null) nextPatch.status = normalizeStatus(nextPatch.status, "draft");
    const res = updateById(items, id, nextPatch);
    if (!res.ok) return res;
    setTransfers(items);
    return res;
  }

  function findUserByEmail(email) {
    const users = getUsers();
    const e = String(email || "").trim().toLowerCase();
    return users.find((u) => String(u.email || "").trim().toLowerCase() === e) || null;
  }

  function setUserPassword(email, newPassword) {
    const e = String(email || "").trim().toLowerCase();
    const pw = String(newPassword || "");
    if (!e) return { ok: false, message: "Email is required." };
    if (pw.length < 4) return { ok: false, message: "Password must be at least 4 characters." };

    const users = getUsers();
    const idx = users.findIndex((u) => String(u.email || "").trim().toLowerCase() === e);
    if (idx === -1) return { ok: false, message: "User not found." };
    users[idx] = { ...users[idx], password: pw };
    setUsers(users);

    // Keep legacy per-email record in sync if present.
    try {
      const raw = localStorage.getItem(e);
      if (raw) {
        const parsed = JSON.parse(raw);
        localStorage.setItem(e, JSON.stringify({ ...(parsed || {}), email: e, password: pw }));
      }
    } catch {
      // ignore
    }

    return { ok: true };
  }

  function requestPasswordReset(email) {
    const e = String(email || "").trim().toLowerCase();
    if (!e) return { ok: false, message: "Email is required." };
    const user = findUserByEmail(e);
    if (!user) return { ok: false, message: "No account found for that email." };

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 5 * 60 * 1000;

    const resets = read(KEYS.passwordResets, {});
    resets[e] = { code, expiresAt };
    write(KEYS.passwordResets, resets);

    return { ok: true, code, expiresAt };
  }

  function resetPasswordWithOtp(email, code, newPassword) {
    const e = String(email || "").trim().toLowerCase();
    const c = String(code || "").trim();
    const resets = read(KEYS.passwordResets, {});
    const rec = resets && typeof resets === "object" ? resets[e] : null;
    if (!rec) return { ok: false, message: "OTP not requested (or expired)." };
    if (Date.now() > Number(rec.expiresAt || 0)) {
      delete resets[e];
      write(KEYS.passwordResets, resets);
      return { ok: false, message: "OTP expired. Request a new OTP." };
    }
    if (String(rec.code) !== c) return { ok: false, message: "Invalid OTP." };

    const upd = setUserPassword(e, newPassword);
    if (!upd.ok) return upd;

    delete resets[e];
    write(KEYS.passwordResets, resets);
    return { ok: true };
  }

  ensureSeed();

  window.Store = {
    KEYS,
    STATUSES,
    uid,
    todayISO,
    getSession,
    setSession,
    clearSession,
    getUsers,
    setUsers,
    getProducts,
    setProducts,
    getReceipts,
    setReceipts,
    getDeliveries,
    setDeliveries,
    getTransfers,
    setTransfers,
    getAdjustments,
    setAdjustments,
    findProduct,
    updateProductQty,
    addProduct,
    addReceipt,
    addDelivery,
    addTransfer,
    addAdjustment,
    updateReceipt,
    updateDelivery,
    updateTransfer,
    findUserByEmail,
    setUserPassword,
    requestPasswordReset,
    resetPasswordWithOtp,
  };
})();
