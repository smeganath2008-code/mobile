// ======================================
// MG MOBILES - PRODUCT DATABASE
// ======================================

const products = [
  {
    id: 1,
    name: "iPhone 16 Pro Max",
    brand: "Apple",
    price: 129900,
    category: "Flagship",
    ram: 8,
    storage: 256,
    camera: 48,
    battery: 4685,
    performance: 95,
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500"
  },
  {
    id: 2,
    name: "Samsung Galaxy S25 Ultra",
    brand: "Samsung",
    price: 129999,
    category: "Flagship",
    ram: 12,
    storage: 256,
    camera: 200,
    battery: 5000,
    performance: 98,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500"
  },
  {
    id: 3,
    name: "OnePlus 13",
    brand: "OnePlus",
    price: 69999,
    category: "Flagship",
    ram: 12,
    storage: 256,
    camera: 50,
    battery: 6000,
    performance: 96,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"
  },
  {
    id: 4,
    name: "Vivo V50",
    brand: "Vivo",
    price: 34999,
    category: "Mid-range",
    ram: 8,
    storage: 256,
    camera: 50,
    battery: 6000,
    performance: 82,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    id: 5,
    name: "Oppo Reno 13",
    brand: "Oppo",
    price: 37999,
    category: "Mid-range",
    ram: 8,
    storage: 256,
    camera: 50,
    battery: 5600,
    performance: 84,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"
  },
  {
    id: 6,
    name: "Redmi Note 14 Pro",
    brand: "Redmi",
    price: 24999,
    category: "Budget",
    ram: 8,
    storage: 128,
    camera: 200,
    battery: 5500,
    performance: 78,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    id: 7,
    name: "Realme 14 Pro",
    brand: "Realme",
    price: 22999,
    category: "Budget",
    ram: 8,
    storage: 128,
    camera: 50,
    battery: 6000,
    performance: 76,
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500"
  },
  {
    id: 8,
    name: "Samsung Galaxy A56",
    brand: "Samsung",
    price: 39999,
    category: "Mid-range",
    ram: 8,
    storage: 256,
    camera: 50,
    battery: 5000,
    performance: 83,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500"
  }
];


// ======================================
// LOCAL STORAGE
// ======================================

function loadData(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

let cart = loadData("mgCart", []);
let wishlist = loadData("mgWishlist", []);
let orders = loadData("mgOrders", []);
let reviews = loadData("mgReviews", []);
let compareList = [];
let discount = 0;
let appliedCoupon = "";

function saveData() {
  localStorage.setItem("mgCart", JSON.stringify(cart));
  localStorage.setItem("mgWishlist", JSON.stringify(wishlist));
  localStorage.setItem("mgOrders", JSON.stringify(orders));
  localStorage.setItem("mgReviews", JSON.stringify(reviews));
}


// ======================================
// HELPER FUNCTIONS
// ======================================

function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function getProduct(id) {
  return products.find(product => product.id === Number(id));
}


// ======================================
// PRODUCT DISPLAY
// ======================================

function productCard(product) {
  const isSaved = wishlist.includes(product.id);
  const isCompared = compareList.includes(product.id);

  return `
    <article class="product-card reveal">
      <div class="product-image">
        <img src="${product.image}"
             alt="${escapeHTML(product.name)}"
             loading="lazy"
             onerror="this.style.display='none'">
      </div>

      <h3>${escapeHTML(product.name)}</h3>
      <div class="product-brand">
        ${escapeHTML(product.brand)} • ${product.category}
      </div>

      <div class="product-price">${formatPrice(product.price)}</div>

      <div class="product-specs">
        RAM: ${product.ram} GB |
        Storage: ${product.storage} GB<br>
        Camera: ${product.camera} MP |
        Battery: ${product.battery} mAh
      </div>

      <div class="product-actions">
        <button class="add-btn" data-action="add" data-id="${product.id}">
          Add Cart
        </button>

        <button class="heart-btn ${isSaved ? "active" : ""}"
                data-action="wishlist" data-id="${product.id}">
          ${isSaved ? "♥ Saved" : "♡ Save"}
        </button>

        <button data-action="compare" data-id="${product.id}">
          ${isCompared ? "✓ Compare" : "⇄ Compare"}
        </button>

        <button data-action="details" data-id="${product.id}">
          Details
        </button>
      </div>
    </article>
  `;
}

function displayProducts(list = products) {
  const grid = document.getElementById("productGrid");

  document.getElementById("resultCount").textContent =
    `Showing ${list.length} mobile(s)`;

  if (!list.length) {
    grid.innerHTML = "<p>No mobiles found. Try different filters.</p>";
    return;
  }

  grid.innerHTML = list.map(productCard).join("");
  observeReveal();
}


// ======================================
// ADVANCED FILTERS
// ======================================

function applyFilters() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const brand = document.getElementById("brandFilter").value;
  const category = document.getElementById("categoryFilter").value;
  const ram = document.getElementById("ramFilter").value;
  const storage = document.getElementById("storageFilter").value;
  const camera = document.getElementById("cameraFilter").value;
  const minPrice = Number(document.getElementById("minPrice").value) || 0;
  const maxPrice = Number(document.getElementById("maxPrice").value) || Infinity;
  const sort = document.getElementById("sortFilter").value;

  let filtered = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.brand.toLowerCase().includes(search);

    return matchesSearch &&
      (brand === "all" || product.brand === brand) &&
      (category === "all" || product.category === category) &&
      (ram === "all" || product.ram >= Number(ram)) &&
      (storage === "all" || product.storage >= Number(storage)) &&
      (camera === "all" || product.camera >= Number(camera)) &&
      product.price >= minPrice &&
      product.price <= maxPrice;
  });

  if (sort === "low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "high") filtered.sort((a, b) => b.price - a.price);
  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));

  displayProducts(filtered);
}

document.getElementById("applyFilters").addEventListener("click", applyFilters);

document.getElementById("searchInput").addEventListener("input", applyFilters);

document.getElementById("resetFilters").addEventListener("click", () => {
  document.querySelectorAll(".filter-panel input").forEach(input => {
    input.value = "";
  });

  document.querySelectorAll(".filter-panel select").forEach(select => {
    select.selectedIndex = 0;
  });

  displayProducts(products);
});


// ======================================
// PRODUCT BUTTON ACTIONS
// ======================================

document.getElementById("productGrid").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "add") addToCart(id);
  if (action === "wishlist") toggleWishlist(id);
  if (action === "compare") toggleCompare(id);
  if (action === "details") showProductDetails(id);
});

function addToCart(id) {
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveData();
  updateCart();
  showToast("Mobile added to cart!");
}

function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(id);
    showToast("Added to wishlist!");
  }

  saveData();
  updateWishlist();
  updateCounts();
  displayProducts();
}


// ======================================
// WISHLIST
// ======================================

function updateWishlist() {
  const grid = document.getElementById("wishlistGrid");
  const savedProducts = wishlist.map(getProduct).filter(Boolean);

  if (!savedProducts.length) {
    grid.innerHTML = "<p>Your wishlist is empty. Save a mobile to see it here.</p>";
    return;
  }

  grid.innerHTML = savedProducts.map(productCard).join("");
}

document.getElementById("wishlistGrid").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);

  if (button.dataset.action === "add") addToCart(id);
  if (button.dataset.action === "wishlist") toggleWishlist(id);
  if (button.dataset.action === "compare") toggleCompare(id);
  if (button.dataset.action === "details") showProductDetails(id);
});


// ======================================
// CART
// ======================================

function updateCounts() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("wishCount").textContent = wishlist.length;
}

function updateCart() {
  const cartItems = document.getElementById("cartItems");

  if (!cart.length) {
    cartItems.innerHTML = "<p>Your cart is empty. Explore mobiles and add one!</p>";
  } else {
    cartItems.innerHTML = cart.map(item => {
      const product = getProduct(item.id);
      if (!product) return "";

      return `
        <div class="cart-item">
          <img src="${product.image}" alt="${escapeHTML(product.name)}">
          <div class="cart-item-info">
            <h4>${escapeHTML(product.name)}</h4>
            <p>${formatPrice(product.price)}</p>

            <div class="quantity-controls">
              <button data-cart-action="minus" data-id="${product.id}">−</button>
              <span>${item.quantity}</span>
              <button data-cart-action="plus" data-id="${product.id}">+</button>
            </div>
          </div>
          <button class="remove-btn"
                  data-cart-action="remove"
                  data-id="${product.id}">Remove</button>
        </div>
      `;
    }).join("");
  }

  updateCartSummary();
  updateCounts();
}

function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const actualDiscount = Math.min(discount, subtotal);
  const total = subtotal - actualDiscount;

  document.getElementById("cartSubtotal").textContent = formatPrice(subtotal);
  document.getElementById("cartDiscount").textContent = formatPrice(actualDiscount);
  document.getElementById("cartTotal").textContent = formatPrice(total);
}

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("button[data-cart-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const item = cart.find(product => product.id === id);

  if (!item) return;

  const action = button.dataset.cartAction;

  if (action === "plus") item.quantity++;
  if (action === "minus") item.quantity--;
  if (action === "remove" || item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  saveData();
  updateCart();
});


// ======================================
// OFFERS & COUPONS
// ======================================

document.getElementById("applyCoupon").addEventListener("click", applyCoupon);

function applyCoupon() {
  const code = document.getElementById("couponInput").value.trim().toUpperCase();
  const message = document.getElementById("couponMessage");

  const subtotal = cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  if (subtotal === 0) {
    discount = 0;
    appliedCoupon = "";
    message.textContent = "Add a mobile to your cart first.";
  } else if (code === "MG10") {
    discount = Math.round(subtotal * 0.10);
    appliedCoupon = code;
    message.textContent = "MG10 applied! Demo 10% discount.";
  } else if (code === "MG500" && subtotal >= 10000) {
    discount = 500;
    appliedCoupon = code;
    message.textContent = "MG500 applied! Demo ₹500 discount.";
  } else {
    discount = 0;
    appliedCoupon = "";
    message.textContent = "Invalid coupon or minimum cart value not reached.";
  }

  updateCartSummary();
}

document.querySelectorAll(".coupon-copy").forEach(button => {
  button.addEventListener("click", async () => {
    const code = button.dataset.coupon;

    try {
      await navigator.clipboard.writeText(code);
      showToast(code + " copied!");
    } catch {
      document.getElementById("couponInput").value = code;
      showToast("Coupon filled in cart. Copy it if needed.");
    }
  });
});


// ======================================
// DEMO ORDER HISTORY
// ======================================

document.getElementById("placeOrderBtn").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Your cart is empty!");
    return;
  }

  const subtotal = cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const total = Math.max(0, subtotal - Math.min(discount, subtotal));

  const order = {
    id: "MG" + Date.now().toString().slice(-8),
    date: new Date().toLocaleString("en-IN"),
    items: cart.map(item => {
      const product = getProduct(item.id);
      return {
        name: product.name,
        quantity: item.quantity
      };
    }),
    total: total,
    status: "Demo Order Created"
  };

  orders.unshift(order);
  cart = [];
  discount = 0;
  appliedCoupon = "";

  document.getElementById("couponInput").value = "";
  document.getElementById("couponMessage").textContent = "Try demo coupon: MG10";

  saveData();
  updateCart();
  displayOrders();

  showToast("Demo order created successfully!");
  document.getElementById("orders").scrollIntoView({ behavior: "smooth" });
});

function displayOrders() {
  const history = document.getElementById("orderHistory");

  if (!orders.length) {
    history.innerHTML = "<p>No orders yet. Your demo orders will appear here.</p>";
    return;
  }

  history.innerHTML = orders.map(order => `
    <div class="order-card">
      <h3>Order ID: ${escapeHTML(order.id)}</h3>
      <p>Date: ${escapeHTML(order.date)}</p>
      <p>Products: ${order.items.map(item =>
        `${escapeHTML(item.name)} × ${item.quantity}`
      ).join(", ")}</p>
      <p>Total: <strong>${formatPrice(order.total)}</strong></p>
      <p>Status: ${escapeHTML(order.status)}</p>
    </div>
  `).join("");
}


// ======================================
// AI MOBILE FINDER
// Rule-based recommendation demo
// ======================================

document.getElementById("findMobileBtn").addEventListener("click", () => {
  const budget = Number(document.getElementById("finderBudget").value);
  const priority = document.getElementById("finderPriority").value;

  const affordable = products.filter(product => product.price <= budget);

  if (!affordable.length) {
    document.getElementById("finderResult").textContent =
      "No matching mobile found. Try increasing your budget.";
    return;
  }

  let recommended;

  if (priority === "camera") {
    recommended = affordable.sort((a, b) => b.camera - a.camera)[0];
  } else if (priority === "gaming") {
    recommended = affordable.sort((a, b) => b.performance - a.performance)[0];
  } else if (priority === "battery") {
    recommended = affordable.sort((a, b) => b.battery - a.battery)[0];
  } else {
    recommended = affordable.sort((a, b) =>
      (b.performance + b.camera / 10 + b.ram) -
      (a.performance + a.camera / 10 + a.ram)
    )[0];
  }

  document.getElementById("finderResult").innerHTML = `
    <strong>✨ Our Recommendation: ${escapeHTML(recommended.name)}</strong><br>
    Brand: ${escapeHTML(recommended.brand)}<br>
    Price: ${formatPrice(recommended.price)}<br>
    RAM: ${recommended.ram} GB |
    Camera: ${recommended.camera} MP<br>
    Battery: ${recommended.battery} mAh<br>
    <button class="btn primary-btn" data-finder-add="${recommended.id}">
      Add to Cart
    </button>
  `;
});

document.getElementById("finderResult").addEventListener("click", event => {
  const button = event.target.closest("[data-finder-add]");
  if (button) addToCart(Number(button.dataset.finderAdd));
});


// ======================================
// COMPARE MOBILES
// ======================================

function toggleCompare(id) {
  if (compareList.includes(id)) {
    compareList = compareList.filter(item => item !== id);
    showToast("Removed from compare");
  } else if (compareList.length >= 3) {
    showToast("You can compare up to 3 mobiles");
    return;
  } else {
    compareList.push(id);
    showToast("Added to comparison");
  }

  displayCompare();
  displayProducts();
  updateWishlist();
}

function displayCompare() {
  const area = document.getElementById("compareArea");
  const selected = compareList.map(getProduct).filter(Boolean);

  if (!selected.length) {
    area.textContent = "No mobiles selected for comparison.";
    return;
  }

  const rows = [
    ["Brand", "brand"],
    ["Price", "price"],
    ["RAM", "ram"],
    ["Storage", "storage"],
    ["Camera", "camera"],
    ["Battery", "battery"],
    ["Performance score", "performance"]
  ];

  area.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Feature</th>
          ${selected.map(product =>
            `<th>${escapeHTML(product.name)}</th>`
          ).join("")}
        </tr>
      </thead>
      <tbody>
        ${rows.map(([label, key]) => `
          <tr>
            <th>${label}</th>
            ${selected.map(product => `
              <td>${key === "price"
                ? formatPrice(product[key])
                : key === "brand"
                  ? escapeHTML(product[key])
                  : product[key] + (key === "battery" ? " mAh" :
                    key === "camera" ? " MP" :
                    key === "performance" ? "/100" : " GB")
              }</td>
            `).join("")}
          </tr>
        `).join("")}
      </tbody>
    </table>
    <button class="btn outline-btn" id="clearCompare">Clear Comparison</button>
  `;

  document.getElementById("clearCompare").addEventListener("click", () => {
    compareList = [];
    displayCompare();
    displayProducts();
    updateWishlist();
  });
}


// ======================================
// PRODUCT DETAILS MODAL
// ======================================

function showProductDetails(id) {
  const product = getProduct(id);
  if (!product) return;

  document.getElementById("modalDetails").innerHTML = `
    <img src="${product.image}" alt="${escapeHTML(product.name)}">
    <h2>${escapeHTML(product.name)}</h2>
    <p>${escapeHTML(product.brand)} • ${product.category}</p>
    <h3 class="product-price">${formatPrice(product.price)}</h3>
    <p class="product-specs">
      RAM: ${product.ram} GB<br>
      Storage: ${product.storage} GB<br>
      Camera: ${product.camera} MP<br>
      Battery: ${product.battery} mAh<br>
      Performance score: ${product.performance}/100
    </p>
    <button class="btn primary-btn" id="modalAddCart">Add to Cart</button>
  `;

  document.getElementById("productModal").classList.add("show");

  document.getElementById("modalAddCart").addEventListener("click", () => {
    addToCart(id);
    document.getElementById("productModal").classList.remove("show");
  });
}

document.getElementById("modalClose").addEventListener("click", () => {
  document.getElementById("productModal").classList.remove("show");
});

document.getElementById("productModal").addEventListener("click", event => {
  if (event.target.id === "productModal") {
    event.currentTarget.classList.remove("show");
  }
});


// ======================================
// CUSTOMER REVIEWS
// ======================================

function displayReviews() {
  const list = document.getElementById("reviewList");

  if (!reviews.length) {
    list.innerHTML = "<p>No reviews yet. Be the first to share feedback!</p>";
    return;
  }

  list.innerHTML = reviews.map(review => `
    <div class="review-card">
      <h3>${escapeHTML(review.name)}</h3>
      <div class="review-stars">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</div>
      <p>${escapeHTML(review.text)}</p>
    </div>
  `).join("");
}

document.getElementById("reviewForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("reviewName").value.trim();
  const rating = Number(document.getElementById("reviewRating").value);
  const text = document.getElementById("reviewText").value.trim();

  if (!name || !text) return;

  reviews.unshift({ name, rating, text });

  saveData();
  displayReviews();

  event.target.reset();
  showToast("Thank you for your review!");
});


// ======================================
// DARK / LIGHT MODE
// ======================================

const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("mgTheme") === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☾";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");

  const isLight = document.body.classList.contains("light");

  localStorage.setItem("mgTheme", isLight ? "light" : "dark");
  themeToggle.textContent = isLight ? "☾" : "☀";
});


// ======================================
// MOBILE NAVIGATION
// ======================================

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navMenu").classList.toggle("open");
});

document.querySelectorAll("#navMenu a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navMenu").classList.remove("open");
  });
});


// ======================================
// WHATSAPP SUPPORT
// ======================================

// Replace this placeholder with your own WhatsApp business number.
// Include country code, without + or spaces.
const whatsappNumber = "91XXXXXXXXXX";

document.getElementById("whatsappBtn").href =
  `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hello MG MOBILES! I need help with mobile details."
  )}`;


// ======================================
// SCROLL REVEAL ANIMATION
// ======================================

let revealObserver;

function observeReveal() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(element => {
      element.classList.add("visible");
    });
    return;
  }

  if (revealObserver) revealObserver.disconnect();

  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  document.querySelectorAll(".reveal:not(.visible)").forEach(element => {
    revealObserver.observe(element);
  });
}


// ======================================
// INITIAL WEBSITE LOAD
// ======================================

function initializeWebsite() {
  displayProducts();
  updateCart();
  updateWishlist();
  displayOrders();
  displayReviews();
  displayCompare();
  updateCounts();
  observeReveal();
}

initializeWebsite();
