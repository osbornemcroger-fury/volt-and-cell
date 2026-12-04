// Shared cart logic: stored in localStorage so it persists across pages.
const CART_KEY = "volt-cell-cart-ghs";
const ORDER_KEY = "volt-cell-last-order-ghs";
const WHATSAPP_NUMBER = "233545906575"; // Replace with your WhatsApp number (233 + 9 digits, no + or spaces)

function buildWhatsAppOrderMessage(order) {
  const itemLines = order.items.map(
    (item) => `- ${item.name} x${item.qty} (${formatPrice(item.price * item.qty)})`
  );

  const setupLabel = order.buyer.system || "Not specified";
  const coreLabel = order.buyer.coreTradeIn || "Not specified";

  const lines = [
    "*New Volt & Cell Order*",
    `*Buyer:* ${order.buyer.name || "Not provided"}`,
    `*Phone:* ${order.buyer.phone || "Not provided"}`,
    `*Email:* ${order.buyer.email || "Not provided"}`,
    `*Location:* ${order.buyer.location || "Not provided"}`,
    `*Setup:* ${order.buyer.system || "Not specified"}`,
    `*Core Trade-In:* ${order.buyer.coreTradeIn || "Not specified"}`,
    "",
    "*Items:*",
    ...itemLines,
    "",
    `*Total:* ${formatPrice(order.total)}`
  ];

  return lines.join("\n");
}

function sendOrderToWhatsApp(order) {
  const text = encodeURIComponent(buildWhatsAppOrderMessage(order));
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

const Cart = {
  items() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
    catch { return {}; }
  },
  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCart();
  },
  add(id) {
    const items = this.items();
    const key = String(id);
    items[key] = (Number(items[key]) || 0) + 1;
    this.save(items);
  },
  setQty(id, qty) {
    const items = this.items();
    const key = String(id);
    const nextQty = Number(qty);
    if (!Number.isFinite(nextQty) || nextQty <= 0) {
      delete items[key];
    } else {
      items[key] = nextQty;
    }
    this.save(items);
  },
  count() {
    return Object.values(this.items()).reduce((a, b) => a + (Number(b) || 0), 0);
  },
};

function setCheckoutStep(step) {
  const startBtn = document.querySelector("[data-checkout-start]");
  const form = document.getElementById("checkout-form");
  const summary = document.getElementById("order-summary");

  if (startBtn) startBtn.hidden = step === "form";
  if (form) form.hidden = step !== "form";
  if (summary) summary.hidden = step !== "summary";
}

function renderCart() {
  const items = Cart.items();
  document.querySelectorAll("[data-cart-count]").forEach(el => {
    el.textContent = Cart.count();
  });

  const list = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!list) return;

  const entries = Object.entries(items)
    .map(([id, qty]) => ({
      product: PRODUCTS.find(p => p.id === Number(id)),
      qty: Number(qty) || 0,
    }))
    .filter(e => e.product && e.qty > 0);

  if (entries.length === 0) {
    list.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    totalEl.textContent = formatPrice(0);
    const startBtn = document.querySelector("[data-checkout-start]");
    const form = document.getElementById("checkout-form");
    if (startBtn) startBtn.hidden = true;
    if (form) form.hidden = true;
    return;
  }

  list.innerHTML = entries.map(({ product: p, qty }) => `
    <li class="cart-item">
      <div class="cart-thumb">${productMedia(p)}</div>
      <div class="cart-info">
        <strong>${p.name}</strong>
        <span>${formatPrice(p.price)}</span>
      </div>
      <div class="qty">
        <button type="button" aria-label="Decrease" data-qty="${p.id}" data-delta="-1">&minus;</button>
        <span>${qty}</span>
        <button type="button" aria-label="Increase" data-qty="${p.id}" data-delta="1">+</button>
      </div>
    </li>`).join("");

  const total = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
  totalEl.textContent = formatPrice(total);

  const form = document.getElementById("checkout-form");
  const startBtn = document.querySelector("[data-checkout-start]");
  const isFormOpen = form && !form.hidden;
  if (startBtn) startBtn.hidden = isFormOpen;
}

function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 1800);
}

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const p = PRODUCTS.find(prod => prod.id === Number(add.dataset.add));
    if (!p) return;
    setCheckoutStep("idle");
    Cart.add(p.id);
    toast(`${p.name} added to cart`);
    return;
  }

  const qtyBtn = e.target.closest("[data-qty]");
  if (qtyBtn) {
    const id = String(Number(qtyBtn.dataset.qty));
    const current = Number(Cart.items()[id]) || 0;
    const delta = Number(qtyBtn.dataset.delta) || 0;
    Cart.setQty(id, current + delta);
    return;
  }

  if (e.target.closest("[data-checkout-start]")) {
    if (Cart.count() === 0) return toast("Your cart is empty");
    setCheckoutStep("form");
    document.getElementById("buyer-name")?.focus();
    return;
  }

  if (e.target.closest("[data-checkout-cancel]")) {
    setCheckoutStep("idle");
    return;
  }

  if (e.target.closest("[data-cart-open]")) openCart(true);
  if (e.target.closest("[data-cart-close]")) openCart(false);

  if (e.target.closest(".nav-toggle")) {
    document.querySelector(".nav-links").classList.toggle("open");
  }
});

document.addEventListener("submit", e => {
  const form = e.target.closest("#checkout-form");
  if (!form) return;
  e.preventDefault();

  const items = Cart.items();
  const entries = Object.entries(items)
    .map(([id, qty]) => ({
      product: PRODUCTS.find(p => p.id === Number(id)),
      qty: Number(qty) || 0,
    }))
    .filter(entry => entry.product && entry.qty > 0);

  if (entries.length === 0) return toast("Your cart is empty");

  const data = new FormData(form);
  const total = entries.reduce((sum, entry) => sum + entry.product.price * entry.qty, 0);
  const order = {
    currency: "GHS",
    buyer: {
      name: String(data.get("name") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      email: String(data.get("email") || "").trim(),
      location: String(data.get("location") || "").trim(),
      system: String(data.get("system") || ""),
      coreTradeIn: String(data.get("coreTradeIn") || ""),
    },
    items: entries.map(entry => ({
      id: entry.product.id,
      name: entry.product.name,
      qty: entry.qty,
      price: entry.product.price,
    })),
    total,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  localStorage.removeItem(CART_KEY);
  form.reset();
  renderCart();

  const setupLabel = order.buyer.system || "Not specified";
  const coreLabel = order.buyer.coreTradeIn || "Not specified";

  const summary = document.getElementById("order-summary");
  if (summary) {
    summary.innerHTML = `
      <strong>Order details recorded</strong>
      <p><strong>Buyer:</strong> ${order.buyer.name}</p>
      <p><strong>Phone:</strong> ${order.buyer.phone}</p>
      <p><strong>Email:</strong> ${order.buyer.email}</p>
      <p><strong>Location:</strong> ${order.buyer.location}</p>
      <p><strong>Setup:</strong> ${setupLabel} (${coreLabel})</p>
      <p><strong>Total:</strong> ${formatPrice(order.total)}</p>
    `;
  }
  setCheckoutStep("summary");
  toast("Order recorded — opening WhatsApp");
  sendOrderToWhatsApp(order);
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") openCart(false);
});

function openCart(open) {
  document.body.classList.toggle("cart-open", open);
  document.getElementById("cart").setAttribute("aria-hidden", String(!open));
}

// Keep the count in sync if the cart changes in another tab.
window.addEventListener("storage", e => {
  if (e.key === CART_KEY) renderCart();
});

document.addEventListener("DOMContentLoaded", () => {
  renderCart();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});