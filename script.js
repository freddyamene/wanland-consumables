// —— Product grid ——
const itemGrid = document.getElementById('itemGrid');
const searchInput = document.getElementById('productSearch');
const searchClear = document.getElementById('searchClear');
const searchStatus = document.getElementById('searchStatus');
const searchEmpty = document.getElementById('searchEmpty');
const clearSearchLink = document.getElementById('clearSearchLink');
const filterTabs = document.getElementById('filterTabs');

let activeCat = 'all';

function renderItems() {
  const query = (searchInput.value || '').trim().toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);

  searchClear.hidden = !query;

  const filtered = PRODUCTS.filter(p => {
    if (activeCat !== 'all' && p.cat !== activeCat) return false;
    if (!terms.length) return true;
    const hay = (p.name + ' ' + (p.desc || '') + ' ' + (CAT_LABELS[p.cat] || '')).toLowerCase();
    return terms.every(t => hay.includes(t));
  });

  itemGrid.innerHTML = filtered.map(p => {
    const hasCatalog = Array.isArray(CATALOG_PAGES[p.cat]);
    const action = hasCatalog ? 'View in catalogue →' : 'View details →';
    const pageAttr = p.page != null ? p.page : '';
    const descAttr = (p.desc || '').replace(/"/g, '&quot;');
    return `
    <button type="button" class="item-card" data-cat="${p.cat}" data-page="${pageAttr}" data-name="${p.name.replace(/"/g, '&quot;')}" data-desc="${descAttr}">
      <span class="item-cat">${CAT_LABELS[p.cat] || p.cat}</span>
      <span class="item-name">${p.name}</span>
      <span class="item-action">${action}</span>
    </button>`;
  }).join('');

  if (query || activeCat !== 'all') {
    searchStatus.textContent = `Showing ${filtered.length} of ${PRODUCTS.length} products`;
  } else {
    searchStatus.textContent = `${PRODUCTS.length} products available`;
  }

  searchEmpty.hidden = filtered.length > 0;

  itemGrid.querySelectorAll('.item-card').forEach(btn => {
    btn.addEventListener('click', () => {
      openProduct(btn.dataset.cat, btn.dataset.page, btn.dataset.name, btn.dataset.desc);
    });
  });
}

function clearAllFilters() {
  searchInput.value = '';
  activeCat = 'all';
  filterTabs.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.cat === 'all');
  });
  renderItems();
  searchInput.focus();
}

if (searchInput) {
  searchInput.addEventListener('input', renderItems);
  searchInput.addEventListener('keydown', e => { if (e.key === 'Escape') clearAllFilters(); });
}
if (searchClear) searchClear.addEventListener('click', clearAllFilters);
if (clearSearchLink) clearSearchLink.addEventListener('click', clearAllFilters);

filterTabs.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    activeCat = tab.dataset.cat;
    filterTabs.querySelectorAll('.filter-tab').forEach(t => t.classList.toggle('active', t === tab));
    renderItems();
  });
});

renderItems();

// —— Catalogue / detail modal ——
let currentCat = null;
let currentPage = 0;

const modal = document.getElementById('catalogModal');
const modalTitle = document.getElementById('modalTitle');
const modalProduct = document.getElementById('modalProduct');
const modalGallery = document.getElementById('modalGallery');
const modalNav = document.querySelector('.modal-nav');
const pageIndicator = document.getElementById('pageIndicator');
const prevBtn = document.getElementById('prevPage');
const nextBtn = document.getElementById('nextPage');

function openProduct(cat, page, productName, desc) {
  const pages = CATALOG_PAGES[cat];
  currentCat = cat;
  modalTitle.textContent = CAT_LABELS[cat] || cat;
  modalProduct.textContent = productName ? productName : '';

  if (pages && pages.length) {
    currentPage = Math.min(parseInt(page, 10) || 0, pages.length - 1);
    if (modalNav) modalNav.style.display = '';
    renderPage();
  } else {
    if (modalNav) modalNav.style.display = 'none';
    const detail = desc
      ? `<div class="product-detail"><p class="product-detail-desc">${desc}</p><p class="product-detail-note">Contact us for sizing, pricing and current stock.</p></div>`
      : `<div class="product-detail"><p class="product-detail-note">Contact us for product details, sizing, pricing and current stock.</p></div>`;
    modalGallery.innerHTML = detail;
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCatalog() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  currentCat = null;
  if (modalNav) modalNav.style.display = '';
}

function renderPage() {
  const pages = CATALOG_PAGES[currentCat];
  if (!pages) return;
  const img = pages[currentPage];
  modalGallery.innerHTML = `<img src="${img}" alt="${CAT_LABELS[currentCat]} page ${currentPage + 1}" loading="eager">`;
  pageIndicator.textContent = `${currentPage + 1} / ${pages.length}`;
  prevBtn.style.opacity = currentPage === 0 ? '0.4' : '1';
  nextBtn.style.opacity = currentPage === pages.length - 1 ? '0.4' : '1';
  prevBtn.disabled = currentPage === 0;
  nextBtn.disabled = currentPage === pages.length - 1;
}

document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeCatalog));

prevBtn.addEventListener('click', () => {
  if (currentPage > 0) { currentPage--; renderPage(); }
});
nextBtn.addEventListener('click', () => {
  const pages = CATALOG_PAGES[currentCat];
  if (pages && currentPage < pages.length - 1) { currentPage++; renderPage(); }
});

document.addEventListener('keydown', e => {
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') closeCatalog();
  if (e.key === 'ArrowLeft') prevBtn.click();
  if (e.key === 'ArrowRight') nextBtn.click();
});

// —— Mobile menu ——
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));
}

// —— Contact form ——
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const message = document.getElementById('message').value.trim();
    const subject = encodeURIComponent(`Enquiry from ${name} — Wanland Website`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\n\nMessage:\n${message}`);
    window.location.href = `mailto:wanlandconsumables@gmail.com?subject=${subject}&body=${body}`;
  });
}
