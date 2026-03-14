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
  };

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

  function ensureSeed() {
    const users = read(KEYS.users, []);
    if (users.length === 0) {
      // Default demo user so you can login immediately.
      users.push({ id: uid("user"), name: "Demo User", email: "demo@ims.local", password: "demo123" });
      write(KEYS.users, users);
    }

    const products = read(KEYS.products, []);
    if (products.length === 0) {
      const seedProducts = [
        { id: uid("prd"), sku: "SKU-001", name: "Basmati Rice (5kg)", category: "Grocery", location: "WH-A", qty: 24, reorderLevel: 8 },
        { id: uid("prd"), sku: "SKU-002", name: "Olive Oil (1L)", category: "Grocery", location: "WH-A", qty: 6, reorderLevel: 10 },
        { id: uid("prd"), sku: "SKU-003", name: "Dish Soap (500ml)", category: "Household", location: "WH-B", qty: 15, reorderLevel: 6 },
      ];
      write(KEYS.products, seedProducts);
    }

    const lists = [KEYS.receipts, KEYS.deliveries, KEYS.transfers, KEYS.adjustments];
    for (const key of lists) {
      const list = read(key, null);
      if (!Array.isArray(list)) write(key, []);
    }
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
    };
    items.unshift(receipt);
    setReceipts(items);
    return receipt;
  }

  function addDelivery(data) {
    const items = getDeliveries();
    const delivery = {
      id: uid("dly"),
      date: data.date || todayISO(),
      customer: data.customer.trim(),
      productId: data.productId,
      qty: Number(data.qty),
      address: (data.address || "").trim(),
    };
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
    };
    items.unshift(adjustment);
    setAdjustments(items);
    return adjustment;
  }

  ensureSeed();

  window.Store = {
    KEYS,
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
  };
})();
