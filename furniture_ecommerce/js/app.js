/* ===== PRODUCTS DATA (விடுபட்ட தரவு தற்போது இணைக்கப்பட்டுள்ளது) ===== */
const products = [
  {
    id: 1,
    name: "URBAN LUX HIGH CHAIR",
    category: "chair",
    price: 2668.15,
    rating: 5,
    image: "assets/light1.png",
    sale: false,
    description: "Sleek and comfortable high chair for modern interiors."
  },
  {
    id: 2,
    name: "MODERN BLACK HANGING LIGHT",
    category: "lamp",
    price: 1595.60,
    rating: 5,
    image: "assets/light2.png",
    sale: false,
    description: "Premium hanging light with industrial matte finish."
  },
  {
    id: 3,
    name: "METRO FUSION TABLE",
    category: "table",
    price: 2238.30,
    rating: 5,
    image: "assets/light3.png",
    sale: false,
    description: "Elegant wooden fusion table for dining or workspace."
  },
  {
    id: 4,
    name: "LUMIN DESK LAMP",
    category: "lamp",
    price: 1477.80,
    rating: 5,
    image: "assets/light4.png",
    sale: true,
    originalPrice: 1800.00,
    description: "Minimalist desk lamp providing perfect focused lighting."
  },
  {
    id: 5,
    name: "TIMELESS EDGE HANGING CLOCK",
    category: "decor",
    price: 1071.60,
    rating: 5,
    image: "assets/light5.png",
    sale: false,
    description: "Sophisticated wall clock to elevate your room's aesthetic."
  },
  {
    id: 6,
    name: "ZENITH PENDANT LIGHT",
    category: "lamp",
    price: 2069.59,
    rating: 5,
    image: "assets/light6.png",
    sale: true,
    originalPrice: 2500.00,
    description: "Luxury geometric pendant lighting for high ceilings."
  }
];

/* ===== STATE ===== */
let cart = JSON.parse(localStorage.getItem('furnitur_cart')) || [];
let activeCategory = 'all';
let searchQuery = '';
 
/* ===== DOM ===== */
const productsGrid   = document.getElementById('productsGrid');
const noResults      = document.getElementById('noResults');
const cartCount      = document.getElementById('cartCount');
const cartItemCount  = document.getElementById('cartItemCount');
const cartItemsEl    = document.getElementById('cartItems');
const cartTotalEl    = document.getElementById('cartTotal');
const cartFtr        = document.getElementById('cartFtr');
const cartEmptyEl    = document.getElementById('cartEmpty');
const cartSidebar    = document.getElementById('cartSidebar');
const cartOverlay    = document.getElementById('cartOverlay');
const toastEl        = document.getElementById('toast');
const searchInput    = document.getElementById('searchInput');
 
/* ===== FILTER ===== */
function getFiltered() {
  let list = [...products];
  
  // 1. Category Filter
  if (activeCategory === 'sale') {
    list = list.filter(p => p.sale);
  } else if (activeCategory !== 'all') {
    list = list.filter(p => p.category === activeCategory);
  }
  
  // 2. Search Filter (பெயரில் மட்டும் தேடுமாறு மாற்றப்பட்டுள்ளது)
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    
    // "all" என்று தேடினால் குழப்பமடையாமல் இருக்க
    if (q !== 'all') {
      list = list.filter(p => p.name.toLowerCase().includes(q)); 
      // மேலே உள்ள வரியில் description பகுதி நீக்கப்பட்டுள்ளதால் நாற்காலி வராது!
    }
  }
  return list;
}
 
/* ===== RENDER STARS ===== */
function stars(n) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}
 
/* ===== RENDER PRODUCTS ===== */
function renderProducts() {
  const list = getFiltered();
  if (list.length === 0) {
    productsGrid.innerHTML = '';
    noResults.style.display = 'block';
    return;
  }
  noResults.style.display = 'none';
  const inCartIds = new Set(cart.map(c => c.id));
 
  productsGrid.innerHTML = list.map(p => {
    const added = inCartIds.has(p.id);
    return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img-box">
        <img
          src="${p.image}"
          alt="${p.name}"
          onerror="this.src='https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&q=80'"
        />
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-rating">${stars(p.rating)}</div>
        <div class="product-price">
          ${p.originalPrice ? `<span style="text-decoration: line-through; color: #888; font-size: 0.85rem; margin-right: 8px;">$${p.originalPrice.toFixed(2)}</span>` : ''}
          $${p.price.toFixed(2)}
        </div>
        <button class="add-cart-btn ${added ? 'added' : ''}" data-id="${p.id}" style="margin-top: 10px; background: #222; color: #fff; padding: 6px 12px; font-size: 0.75rem; font-weight: 700; letter-spacing: 1px; border: none; cursor: pointer;">
          ${added ? 'ADDED' : 'ADD TO CART'}
        </button>
      </div>
    </div>`;
  }).join('');
 
  productsGrid.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(parseInt(btn.dataset.id));
    });
  });
}
 
/* ===== CART LOGIC ===== */
function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: p.id, name: p.name, price: p.price, image: p.image, qty: 1 });
  }
  saveCart();
  renderProducts();
  renderCart();
  updateBadge();
  showToast(p.name + ' added to cart!');
}
 
function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart(); renderCart(); renderProducts(); updateBadge();
}
 
function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { removeFromCart(id); return; }
  saveCart(); renderCart(); updateBadge();
}
 
function clearCart() {
  cart = [];
  saveCart(); renderCart(); renderProducts(); updateBadge();
}
 
function saveCart() {
  localStorage.setItem('furnitur_cart', JSON.stringify(cart));
}
 
function updateBadge() {
  const total = cart.reduce((s, c) => s + c.qty, 0);
  if (cartCount) {
    cartCount.textContent = total;
    cartCount.style.display = total > 0 ? 'inline-flex' : 'none';
  }
}
 
function renderCart() {
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  if (cartItemCount) cartItemCount.textContent = '(' + totalQty + ')';
 
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '';
    cartFtr.style.display = 'none';
    cartEmptyEl.style.display = 'flex';
    return;
  }
  cartEmptyEl.style.display = 'none';
  cartFtr.style.display = 'block';
 
  const totalPrice = cart.reduce((s, c) => s + c.price * c.qty, 0);
  cartTotalEl.textContent = '$' + totalPrice.toFixed(2);
 
  cartItemsEl.innerHTML = cart.map(c => `
    <div class="cart-item" data-id="${c.id}" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
      <img src="${c.image}" alt="${c.name}" style="width: 50px; height: 50px; object-fit: contain; background: #f7f7f7; margin-right: 10px;" onerror="this.src='https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=120&q=80'" />
      <div class="cart-item-info" style="flex-grow: 1;">
        <h4 style="font-size: 0.8rem; font-weight: 700; margin: 0 0 5px 0;">${c.name}</h4>
        <span style="font-size: 0.85rem; color: #444;">$${c.price.toFixed(2)}</span>
        <div class="qty-ctrl" style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">
          <button class="qty-btn" data-id="${c.id}" data-delta="-1" style="background: #eee; padding: 2px 8px; font-weight: bold; border: none; cursor: pointer;">−</button>
          <span class="qty-num">${c.qty}</span>
          <button class="qty-btn" data-id="${c.id}" data-delta="1" style="background: #eee; padding: 2px 8px; font-weight: bold; border: none; cursor: pointer;">+</button>
        </div>
      </div>
      <button class="remove-btn" data-id="${c.id}" style="background: none; border: none; color: #888; cursor: pointer;">
        ✕
      </button>
    </div>
  `).join('');
 
  cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => changeQty(parseInt(btn.dataset.id), parseInt(btn.dataset.delta)));
  });
  cartItemsEl.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
  });
}
 
/* ===== TOAST ===== */
let toastTimer;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}
 
/* ===== CART SIDEBAR ===== */
function openCart() { cartSidebar.classList.add('open'); cartOverlay.classList.add('show'); document.body.style.overflow = 'hidden'; }
function closeCart() { cartSidebar.classList.remove('open'); cartOverlay.classList.remove('show'); document.body.style.overflow = ''; }
 
if (document.getElementById('cartBtn')) document.getElementById('cartBtn').addEventListener('click', openCart);
if (document.getElementById('cartClose')) document.getElementById('cartClose').addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
if (document.getElementById('clearCartBtn')) document.getElementById('clearCartBtn').addEventListener('click', clearCart);
 
/* ===== FILTER TABS ===== */
const filterTabsEl = document.getElementById('filterTabs');
if (filterTabsEl) {
  filterTabsEl.addEventListener('click', e => {
    const btn = e.target.closest('.filter-tab');
    if (!btn) return;
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.cat;
    renderProducts();
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
  });
}
 
/* exposed for dropdown nav */
function filterCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll('.filter-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === cat);
  });
  renderProducts();
  document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
}
 
/* ===== SEARCH BAR FUNCTIONALITY ===== */
if (searchInput) {
  searchInput.addEventListener('input', e => {
    searchQuery = e.target.value;
    renderProducts(); // Live filtering occurs on every typed character
  });
}
 
/* ===== HAMBURGER ===== */
const hamburger = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  }));
}
 
/* ===== INIT ===== */
document.addEventListener("DOMContentLoaded", () => {
  updateBadge();
  renderCart();
  renderProducts();
});