// state.js — client state persisted in localStorage (cart + user preferences).
const CART_KEY = 'shopstream:cart';
const PREFS_KEY = 'shopstream:prefs';

const defaultPrefs = { category: 'all', sort: 'default', query: '' };

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export const state = {
  products: [],
  categories: [],
  cart: load(CART_KEY, []), // [{ id, title, price, image, qty }]
  prefs: { ...defaultPrefs, ...load(PREFS_KEY, {}) },
};

export function setPrefs(patch) {
  state.prefs = { ...state.prefs, ...patch };
  save(PREFS_KEY, state.prefs);
}

export function addToCart(product) {
  const item = state.cart.find((i) => i.id === product.id);
  if (item) item.qty += 1;
  else
    state.cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  save(CART_KEY, state.cart);
}

export function changeQty(id, delta) {
  const item = state.cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((i) => i.id !== id);
  save(CART_KEY, state.cart);
}

export function removeFromCart(id) {
  state.cart = state.cart.filter((i) => i.id !== id);
  save(CART_KEY, state.cart);
}

export function clearCart() {
  state.cart = [];
  save(CART_KEY, state.cart);
}

export const cartCount = () => state.cart.reduce((n, i) => n + i.qty, 0);
export const cartTotal = () => state.cart.reduce((sum, i) => sum + i.qty * i.price, 0);
