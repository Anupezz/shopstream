// app.js — entry point: wires API, state and UI together.
import { fetchProducts, fetchCategories } from './api.js';
import { state, setPrefs, addToCart, changeQty, removeFromCart, clearCart, cartCount, cartTotal } from './state.js';
import {
  renderSkeletons, renderTabs, renderProducts, renderResultCount,
  renderCart, showError, showNotice, hideBanner,
} from './ui.js';

const $ = (sel) => document.querySelector(sel);

const sorters = {
  default: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'rating-desc': (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0),
  'title-asc': (a, b) => a.title.localeCompare(b.title),
};

/** Filter by category + search text, then sort — returns a new array. */
function getVisibleProducts() {
  const { category, query, sort } = state.prefs;
  const q = query.trim().toLowerCase();
  let list = state.products.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      (!q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
  );
  const cmp = sorters[sort];
  if (cmp) list = [...list].sort(cmp);
  return list;
}

function refreshProducts() {
  const visible = getVisibleProducts();
  renderProducts(visible);
  renderResultCount(visible.length, state.products.length);
}

function refreshCart() {
  renderCart(state.cart, cartTotal(), cartCount());
}

async function loadData() {
  hideBanner();
  renderSkeletons();
  $('#result-count').textContent = 'Loading…';
  try {
    const [products, categories] = await Promise.all([fetchProducts(), fetchCategories()]);
    state.products = products.data;
    state.categories = categories.data;
    // guard against a saved category that no longer exists
    if (state.prefs.category !== 'all' && !state.categories.includes(state.prefs.category)) {
      setPrefs({ category: 'all' });
    }
    renderTabs(state.categories, state.prefs.category);
    refreshProducts();
    if (products.stale || categories.stale) {
      showNotice('You appear to be offline — showing previously saved products.');
    }
  } catch (err) {
    $('#grid').innerHTML = '';
    $('#result-count').textContent = '';
    showError(err.message || 'Something went wrong while loading products.');
  }
}

function debounce(fn, delay = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

function bindEvents() {
  // real-time search (debounced)
  $('#search').addEventListener('input', debounce((e) => {
    setPrefs({ query: e.target.value });
    refreshProducts();
  }));

  // sorting
  $('#sort').addEventListener('change', (e) => {
    setPrefs({ sort: e.target.value });
    refreshProducts();
  });

  // category tabs (event delegation)
  $('#tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    setPrefs({ category: btn.dataset.category });
    renderTabs(state.categories, state.prefs.category);
    refreshProducts();
  });

  // add to cart
  $('#grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const product = state.products.find((p) => p.id === Number(btn.dataset.add));
    if (!product) return;
    addToCart(product);
    refreshCart();
    btn.textContent = 'Added ✓';
    setTimeout(() => (btn.textContent = 'Add to cart'), 900);
  });

  // cart controls
  $('#cart-items').addEventListener('click', (e) => {
    const t = e.target;
    if (t.dataset.inc) changeQty(Number(t.dataset.inc), 1);
    else if (t.dataset.dec) changeQty(Number(t.dataset.dec), -1);
    else if (t.dataset.remove) removeFromCart(Number(t.dataset.remove));
    else return;
    refreshCart();
  });
  $('#clear-cart').addEventListener('click', () => { clearCart(); refreshCart(); });
  $('#cart-toggle').addEventListener('click', () => $('#cart').classList.toggle('open'));
  $('#cart-close').addEventListener('click', () => $('#cart').classList.remove('open'));

  // banner buttons
  $('#banner').addEventListener('click', (e) => {
    if (e.target.id === 'retry') loadData();
    if (e.target.id === 'dismiss') hideBanner();
  });
}

function init() {
  // restore saved preferences into the controls
  $('#search').value = state.prefs.query;
  $('#sort').value = state.prefs.sort;
  bindEvents();
  refreshCart();
  loadData();
}

init();
