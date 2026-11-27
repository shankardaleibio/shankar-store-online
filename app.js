/* ==========================================================================
   Shankar Store Online — Stage 1 Storefront Logic
   Vanilla JS (no dependencies). Ready to connect to Firestore in Stage 2.
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_CART_KEY = "shankar_store_cart_v1";
  var FREE_DELIVERY_THRESHOLD = 499;
  var DELIVERY_FEE = 29;

  // Helper to generate guaranteed-working inline SVG product illustrations
  function makeProductArt(title, bgTop, bgBottom, accent, symbol) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
      "<defs>" +
      '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + bgTop + '"/>' +
      '<stop offset="100%" stop-color="' + bgBottom + '"/>' +
      "</linearGradient>" +
      "</defs>" +
      '<rect width="400" height="300" fill="url(#g)"/>' +
      '<circle cx="200" cy="132" r="68" fill="' + accent + '" opacity="0.22"/>' +
      '<circle cx="200" cy="132" r="48" fill="' + accent + '" opacity="0.35"/>' +
      '<text x="200" y="150" text-anchor="middle" font-size="56">' + symbol + "</text>" +
      '<text x="200" y="252" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="#1B4332">' +
      escapeXml(title) +
      "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Starter Catalogue (Stage 1). Replaced by live Firestore products in Stage 2.
  var PRODUCTS = [
    {
      id: "prod-basmati-rice",
      name: "Royal Aged Basmati Rice",
      description: "Long-grain aromatic basmati rice, aged 12 months for fluffy, non-sticky biryani and everyday pulao.",
      category: "Groceries",
      price: 165,
      stock: 24,
      unit: "1 kg",
      imageUrl: makeProductArt("Basmati Rice", "#f7f1e3", "#e6d8bc", "#c9973e", "&#127834;"),
      active: true
    },
    {
      id: "prod-chakki-atta",
      name: "Shankar Whole Wheat Chakki Atta",
      description: "Stone-ground 100% MP Sharbati wheat flour for soft, wholesome rotis that stay fresh longer.",
      category: "Groceries",
      price: 245,
      stock: 18,
      unit: "5 kg",
      imageUrl: makeProductArt("Chakki Atta", "#f5eedc", "#e4d2b0", "#b07d2b", "&#127806;"),
      active: true
    },
    {
      id: "prod-toor-dal",
      name: "Unpolished Toor Dal",
      description: "Farm-sourced, unpolished yellow pigeon peas rich in protein and quick to cook.",
      category: "Groceries",
      price: 158,
      stock: 4,
      unit: "1 kg",
      imageUrl: makeProductArt("Toor Dal", "#fbf3db", "#eed89b", "#c9973e", "&#129379;"),
      active: true
    },
    {
      id: "prod-mustard-oil",
      name: "Kachi Ghani Mustard Oil",
      description: "Cold-pressed pure mustard oil with authentic pungent aroma for traditional Indian cooking.",
      category: "Groceries",
      price: 175,
      stock: 14,
      unit: "1 L",
      imageUrl: makeProductArt("Mustard Oil", "#fcf4d9", "#f0dc9c", "#d4a373", "&#129746;"),
      active: true
    },
    {
      id: "prod-bhujia-sev",
      name: "Bikaneri Masala Bhujia",
      description: "Crispy moth-bean and gram-flour sev spiced with black pepper, clove, and dry ginger.",
      category: "Snacks",
      price: 65,
      stock: 30,
      unit: "200 g",
      imageUrl: makeProductArt("Bikaneri Bhujia", "#fdf0e0", "#f4d2ad", "#c97a2e", "&#129384;"),
      active: true
    },
    {
      id: "prod-roasted-makhana",
      name: "Peri-Peri Roasted Makhana",
      description: "Light, crunchy lotus seeds slow-roasted in olive oil with tangy peri-peri seasoning.",
      category: "Snacks",
      price: 95,
      stock: 12,
      unit: "75 g",
      imageUrl: makeProductArt("Roasted Makhana", "#f7efe9", "#ebd5c8", "#b5654b", "&#127871;"),
      active: true
    },
    {
      id: "prod-assam-tea",
      name: "Assam Gold CTC Tea",
      description: "Strong, malty second-flush Assam tea granules for rich, energizing morning masala chai.",
      category: "Beverages",
      price: 140,
      stock: 20,
      unit: "250 g",
      imageUrl: makeProductArt("Assam CTC Tea", "#edf3ee", "#d0e1d5", "#2d6a4f", "&#9749;"),
      active: true
    },
    {
      id: "prod-filter-coffee",
      name: "South Indian Filter Coffee",
      description: "80:20 roasted Arabica and chicory blend for frothy, aromatic degree coffee.",
      category: "Beverages",
      price: 185,
      stock: 0,
      unit: "200 g",
      imageUrl: makeProductArt("Filter Coffee", "#efe8e1", "#dccbbe", "#6f4e37", "&#9749;"),
      active: true
    },
    {
      id: "prod-dishwash-gel",
      name: "Lemon Fresh Dishwash Gel",
      description: "Concentrated grease-cutting liquid gel gentle on hands with a refreshing lemon scent.",
      category: "Household",
      price: 110,
      stock: 16,
      unit: "500 ml",
      imageUrl: makeProductArt("Dishwash Gel", "#eef6ee", "#cfe6d0", "#2d6a4f", "&#129532;"),
      active: true
    },
    {
      id: "prod-detergent-liquid",
      name: "Power Clean Laundry Liquid",
      description: "Low-foam formula suitable for both front-load and top-load washing machines.",
      category: "Household",
      price: 220,
      stock: 9,
      unit: "1 L",
      imageUrl: makeProductArt("Laundry Liquid", "#ebf2f5", "#cde0ea", "#1b4332", "&#129530;"),
      active: true
    },
    {
      id: "prod-neem-soap",
      name: "Neem & Tulsi Bathing Soap (Pack of 4)",
      description: "Herbal moisturizing soap enriched with neem leaf extract and pure tulsi oil.",
      category: "Personal Care",
      price: 135,
      stock: 22,
      unit: "4 x 100 g",
      imageUrl: makeProductArt("Neem & Tulsi Soap", "#eaf3ec", "#cbe2d0", "#2d6a4f", "&#129532;"),
      active: true
    },
    {
      id: "prod-puja-agarbatti",
      name: "Sandalwood Puja Agarbatti",
      description: "Low-smoke bamboo-free incense sticks crafted with natural sandalwood powder.",
      category: "Others",
      price: 55,
      stock: 25,
      unit: "100 sticks",
      imageUrl: makeProductArt("Sandalwood Agarbatti", "#f7f0e4", "#e8d6b9", "#b07d2b", "&#128367;"),
      active: true
    }
  ];

  // Sample order for Stage 1 tracking demo (replaced by Firestore in Stage 4)
  var DEMO_ORDERS = {
    "SSO-1001": {
      orderId: "SSO-1001",
      status: "Out for Delivery",
      customerName: "Ramesh Kumar",
      total: 428,
      updatedAt: "Today, 5:15 PM"
    }
  };

  // Application State
  var state = {
    category: "All",
    search: "",
    sort: "featured",
    cart: loadCart()
  };

  // DOM References
  var productGrid = document.getElementById("product-grid");
  var emptyState = document.getElementById("empty-state");
  var resultsCount = document.getElementById("results-count");
  var catalogueHeading = document.getElementById("catalogue-heading");
  var searchInput = document.getElementById("search-input");
  var clearSearchBtn = document.getElementById("clear-search-btn");
  var sortSelect = document.getElementById("sort-select");
  var categoryPills = document.getElementById("category-pills");
  var resetFiltersBtn = document.getElementById("reset-filters-btn");

  var cartCountBadge = document.getElementById("cart-count-badge");
  var openCartBtn = document.getElementById("open-cart-btn");
  var closeCartBtn = document.getElementById("close-cart-btn");
  var cartDrawer = document.getElementById("cart-drawer");
  var cartBackdrop = document.getElementById("cart-backdrop");
  var cartItemsContainer = document.getElementById("cart-items-container");
  var cartSubtotalEl = document.getElementById("cart-subtotal");
  var cartDeliveryEl = document.getElementById("cart-delivery");
  var cartTotalEl = document.getElementById("cart-total");
  var proceedCheckoutBtn = document.getElementById("proceed-checkout-btn");

  var productModal = document.getElementById("product-modal");
  var productModalBody = document.getElementById("product-modal-body");
  var closeProductModalBtn = document.getElementById("close-product-modal");

  var checkoutModal = document.getElementById("checkout-modal");
  var checkoutModalBody = document.getElementById("checkout-modal-body");
  var closeCheckoutModalBtn = document.getElementById("close-checkout-modal");

  var mobileMenuBtn = document.getElementById("mobile-menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  var trackForm = document.getElementById("track-order-form");
  var trackInput = document.getElementById("track-order-input");
  var trackResult = document.getElementById("track-result");
  var toastEl = document.getElementById("toast");

  var toastTimer = null;

  function loadCart() {
    try {
      var raw = localStorage.getItem(STORAGE_CART_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
    } catch (e) {
      // Ignore storage quota errors in restricted browsers
    }
  }

  function formatINR(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  function getProductById(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function getCartQty(productId) {
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].productId === productId) return state.cart[i].quantity;
    }
    return 0;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  // Cart Mutations
  function addToCart(productId) {
    var product = getProductById(productId);
    if (!product || product.stock <= 0) {
      showToast("This item is currently out of stock.");
      return;
    }

    var currentQty = getCartQty(productId);
    if (currentQty >= product.stock) {
      showToast("Maximum available stock (" + product.stock + ") reached.");
      return;
    }

    var found = false;
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].productId === productId) {
        state.cart[i].quantity += 1;
        found = true;
        break;
      }
    }
    if (!found) {
      state.cart.push({ productId: productId, quantity: 1 });
    }

    saveCart();
    renderAll();
    showToast(product.name + " added to basket");
  }

  function updateCartQty(productId, delta) {
    var product = getProductById(productId);
    if (!product) return;

    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].productId === productId) {
        var nextQty = state.cart[i].quantity + delta;
        if (nextQty <= 0) {
          state.cart.splice(i, 1);
        } else if (nextQty > product.stock) {
          showToast("Only " + product.stock + " in stock.");
          return;
        } else {
          state.cart[i].quantity = nextQty;
        }
        break;
      }
    }

    saveCart();
    renderAll();
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter(function (item) {
      return item.productId !== productId;
    });
    saveCart();
    renderAll();
  }

  function getCartTotals() {
    var count = 0;
    var subtotal = 0;
    for (var i = 0; i < state.cart.length; i++) {
      var product = getProductById(state.cart[i].productId);
      if (product) {
        count += state.cart[i].quantity;
        subtotal += product.price * state.cart[i].quantity;
      }
    }
    var delivery = subtotal === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    return {
      count: count,
      subtotal: subtotal,
      delivery: delivery,
      total: subtotal + delivery
    };
  }

  // Filtering & Sorting
  function getFilteredProducts() {
    var query = state.search.trim().toLowerCase();
    var list = PRODUCTS.filter(function (p) {
      if (!p.active) return false;
      var matchesCat = state.category === "All" || p.category === state.category;
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().indexOf(query) !== -1 ||
        p.description.toLowerCase().indexOf(query) !== -1 ||
        p.category.toLowerCase().indexOf(query) !== -1
      );
    });

    if (state.sort === "price-asc") {
      list.sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (state.sort === "price-desc") {
      list.sort(function (a, b) {
        return b.price - a.price;
      });
    } else if (state.sort === "name-asc") {
      list.sort(function (a, b) {
        return a.name.localeCompare(b.name);
      });
    }
    return list;
  }

  function renderProducts() {
    var items = getFilteredProducts();
    catalogueHeading.textContent = state.category === "All" ? "All Essentials" : state.category;
    resultsCount.textContent =
      "Showing " + items.length + (items.length === 1 ? " product" : " products");

    if (items.length === 0) {
      productGrid.innerHTML = "";
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    var html = items
      .map(function (p) {
        var inCart = getCartQty(p.id);
        var stockLabel = p.stock <= 0 ? "Out of Stock" : p.stock <= 5 ? "Only " + p.stock + " left" : "In Stock";
        var stockClass = p.stock <= 0 ? "out" : p.stock <= 5 ? "low" : "";

        var actionHtml =
          p.stock <= 0
            ? '<button type="button" class="btn-add-cart" disabled>Sold Out</button>'
            : inCart > 0
            ? '<div class="card-qty-control">' +
              '<button type="button" class="qty-btn" data-action="dec" data-id="' + escapeHtml(p.id) + '" aria-label="Decrease quantity">-</button>' +
              '<span class="qty-val">' + inCart + "</span>" +
              '<button type="button" class="qty-btn" data-action="inc" data-id="' + escapeHtml(p.id) + '" aria-label="Increase quantity"' + (inCart >= p.stock ? " disabled" : "") + ">+</button>" +
              "</div>"
            : '<button type="button" class="btn-add-cart" data-action="add" data-id="' + escapeHtml(p.id) + '">Add</button>';

        return (
          '<article class="product-card">' +
          '<div class="product-media" data-action="view" data-id="' + escapeHtml(p.id) + '">' +
          '<img src="' + p.imageUrl + '" alt="' + escapeHtml(p.name) + '" loading="lazy" />' +
          '<span class="stock-badge ' + stockClass + '">' + stockLabel + "</span>" +
          "</div>" +
          '<div class="product-body">' +
          '<span class="product-cat">' + escapeHtml(p.category) + "</span>" +
          '<h3 class="product-title" data-action="view" data-id="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + "</h3>" +
          '<span class="product-unit">' + escapeHtml(p.unit) + "</span>" +
          '<div class="product-footer">' +
          '<span class="product-price">' + formatINR(p.price) + "</span>" +
          actionHtml +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    productGrid.innerHTML = html;
  }

  function renderCart() {
    var totals = getCartTotals();
    cartCountBadge.textContent = String(totals.count);
    cartSubtotalEl.textContent = formatINR(totals.subtotal);
    cartDeliveryEl.textContent =
      totals.subtotal === 0
        ? "Free above " + formatINR(FREE_DELIVERY_THRESHOLD)
        : totals.delivery === 0
        ? "FREE"
        : formatINR(totals.delivery);
    cartTotalEl.textContent = formatINR(totals.total);
    proceedCheckoutBtn.disabled = state.cart.length === 0;

    if (state.cart.length === 0) {
      cartItemsContainer.innerHTML =
        '<div class="cart-empty">' +
        "<p><strong>Your basket is empty</strong></p>" +
        "<p>Add groceries, snacks, or household essentials to get started.</p>" +
        "</div>";
      return;
    }

    var html = state.cart
      .map(function (item) {
        var p = getProductById(item.productId);
        if (!p) return "";
        var lineTotal = p.price * item.quantity;
        return (
          '<div class="cart-item">' +
          '<img src="' + p.imageUrl + '" alt="' + escapeHtml(p.name) + '" />' +
          "<div>" +
          '<p class="cart-item-title">' + escapeHtml(p.name) + "</p>" +
          '<p class="cart-item-meta">' + escapeHtml(p.unit) + " &bull; " + formatINR(p.price) + "</p>" +
          '<div class="cart-item-actions">' +
          '<div class="card-qty-control">' +
          '<button type="button" class="qty-btn" data-cart-action="dec" data-id="' + escapeHtml(p.id) + '" aria-label="Decrease quantity">-</button>' +
          '<span class="qty-val">' + item.quantity + "</span>" +
          '<button type="button" class="qty-btn" data-cart-action="inc" data-id="' + escapeHtml(p.id) + '" aria-label="Increase quantity"' + (item.quantity >= p.stock ? " disabled" : "") + ">+</button>" +
          "</div>" +
          '<button type="button" class="remove-item-btn" data-cart-action="remove" data-id="' + escapeHtml(p.id) + '">Remove</button>' +
          "</div>" +
          "</div>" +
          '<span class="cart-item-line-total">' + formatINR(lineTotal) + "</span>" +
          "</div>"
        );
      })
      .join("");

    cartItemsContainer.innerHTML = html;
  }

  function renderAll() {
    renderProducts();
    renderCart();
  }

  // Modal & Drawer Controls
  function openCartDrawer() {
    cartBackdrop.hidden = false;
    cartDrawer.hidden = false;
    openCartBtn.setAttribute("aria-expanded", "true");
    closeCartBtn.focus();
  }

  function closeCartDrawer() {
    cartBackdrop.hidden = true;
    cartDrawer.hidden = true;
    openCartBtn.setAttribute("aria-expanded", "false");
  }

  function openProductModal(productId) {
    var p = getProductById(productId);
    if (!p) return;
    var inCart = getCartQty(p.id);
    var stockText = p.stock > 0 ? p.stock + " units available" : "Currently out of stock";

    productModalBody.innerHTML =
      '<div class="modal-product-grid">' +
      '<img class="modal-product-img" src="' + p.imageUrl + '" alt="' + escapeHtml(p.name) + '" />' +
      '<div class="modal-product-info">' +
      '<span class="product-cat">' + escapeHtml(p.category) + "</span>" +
      '<h2 id="modal-product-title">' + escapeHtml(p.name) + "</h2>" +
      "<p><strong>" + formatINR(p.price) + "</strong> &bull; " + escapeHtml(p.unit) + "</p>" +
      '<p class="modal-product-desc">' + escapeHtml(p.description) + "</p>" +
      '<p class="product-unit">Availability: <strong>' + stockText + "</strong></p>" +
      '<div style="margin-top: 1rem;">' +
      (p.stock > 0
        ? '<button type="button" class="btn btn-primary btn-full" id="modal-add-btn" data-id="' + escapeHtml(p.id) + '">' +
          (inCart > 0 ? "Add Another (" + inCart + " in basket)" : "Add to Basket") +
          "</button>"
        : '<button type="button" class="btn btn-primary btn-full" disabled>Out of Stock</button>') +
      "</div>" +
      "</div>" +
      "</div>";

    productModal.hidden = false;
    closeProductModalBtn.focus();
  }

  function closeProductModal() {
    productModal.hidden = true;
  }

  function openCheckoutSummaryModal() {
    var totals = getCartTotals();
    var listItems = state.cart
      .map(function (item) {
        var p = getProductById(item.productId);
        if (!p) return 
