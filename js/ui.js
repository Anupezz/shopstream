// ui.js — pure DOM rendering helpers (no fetching, no state mutation).
const $ = (sel) => document.querySelector(sel);

export const money = (n) => `$${n.toFixed(2)}`;

export function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

export function renderSkeletons(count = 8) {
  $('#grid').innerHTML = Array.from({ length: count }, () => `
    <article class="card skeleton" aria-hidden="true">
      <div class="sk sk-img"></div>
      <div class="sk sk-line"></div>
      <div class="sk sk-line short"></div>
      <div class="sk sk-btn"></div>
    </article>`).join('');
}

export function renderTabs(categories, active) {
  const tabs = ['all', ...categories];
  $('#tabs').innerHTML = tabs.map((c) => `
    <button class="tab ${c === active ? 'active' : ''}" role="tab"
            aria-selected="${c === active}" data-category="${escapeHTML(c)}">
      ${c === 'all' ? 'All' : escapeHTML(c)}
    </button>`).join('');
}

export function renderProducts(products) {
  const grid = $('#grid');
  if (!products.length) {
    grid.innerHTML = '<p class="empty">No products match your search.</p>';
    return;
  }
  grid.innerHTML = products.map((p) => `
    <article class="card">
      <div class="img-wrap"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" loading="lazy"></div>
      <span class="badge">${escapeHTML(p.category)}</span>
      <h3 title="${escapeHTML(p.title)}">${escapeHTML(p.title)}</h3>
      <p class="rating">★ ${p.rating?.rate ?? '–'} <span>(${p.rating?.count ?? 0})</span></p>
      <div class="card-foot">
        <strong>${money(p.price)}</strong>
        <button class="btn" data-add="${p.id}">Add to cart</button>
      </div>
    </article>`).join('');
}

export function renderResultCount(shown, total) {
  $('#result-count').textContent = `Showing ${shown} of ${total} products`;
}

export function renderCart(cart, total, count) {
  $('#cart-count').textContent = count;
  $('#cart-total').textContent = money(total);
  $('#cart-items').innerHTML = cart.length
    ? cart.map((i) => `
      <li class="cart-row">
        <img src="${escapeHTML(i.image)}" alt="">
        <div>
          <p class="cart-title">${escapeHTML(i.title)}</p>
          <p class="cart-price">${money(i.price)}</p>
          <div class="qty">
            <button data-dec="${i.id}" aria-label="Decrease quantity">−</button>
            <span>${i.qty}</span>
            <button data-inc="${i.id}" aria-label="Increase quantity">+</button>
            <button class="link" data-remove="${i.id}">Remove</button>
          </div>
        </div>
      </li>`).join('')
    : '<li class="empty">Your cart is empty.</li>';
}

export function showError(message, { retry = true } = {}) {
  const banner = $('#banner');
  banner.className = 'banner error';
  banner.innerHTML = `
    <span>⚠️ ${escapeHTML(message)}</span>
    ${retry ? '<button id="retry" class="btn small">Retry</button>' : ''}
    <button id="dismiss" class="link" aria-label="Dismiss">✕</button>`;
  banner.hidden = false;
}

export function showNotice(message) {
  const banner = $('#banner');
  banner.className = 'banner notice';
  banner.innerHTML = `<span>ℹ️ ${escapeHTML(message)}</span>
    <button id="dismiss" class="link" aria-label="Dismiss">✕</button>`;
  banner.hidden = false;
}

export function hideBanner() {
  $('#banner').hidden = true;
}
