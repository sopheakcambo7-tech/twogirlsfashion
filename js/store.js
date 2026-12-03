/**
 * ============================================================
 * LUXE KH - STOREFRONT
 * Product listing, filtering, search, slideshow
 * ============================================================
 */

const storeState = {
  products: [],
  currentCategory: 'all',
  searchQuery: '',
  sortBy: 'newest',
  currentSlide: 0,
  slideInterval: null
};

/* ---------- Data Refresh ---------- */
async function refreshStoreData() {
  storeState.products = await api.getProducts();
  updateCategoryCounts();
  renderProducts();
}

/* ---------- Category Counts ---------- */
function updateCategoryCounts() {
  ['clothing', 'shoes', 'watches'].forEach(cat => {
    const count = storeState.products.filter(p => p.category === cat).length;
    const el = document.getElementById(`catCount${cat.charAt(0).toUpperCase() + cat.slice(1)}`);
    if (el) el.textContent = `${count} ម៉ូដកំពុងដាក់លក់`;
  });
}

/* ---------- Filtering & Rendering ---------- */
function filterCategory(category) {
  storeState.currentCategory = category;
  updateNavActive(category);
  updatePillActive(category);
  renderProducts();
}

function updateNavActive(category) {
  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.classList.toggle('bg-slate-100', btn.dataset.nav === category);
    btn.classList.toggle('text-navy-900', btn.dataset.nav === category);
  });
}

function updatePillActive(category) {
  document.querySelectorAll('.cat-pill').forEach(pill => {
    if (pill.dataset.cat === category) {
      pill.className = 'cat-pill active px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-navy-900 text-white shadow-sm transition';
    } else {
      const isSale = pill.dataset.cat === 'sale';
      pill.className = `cat-pill px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold ${isSale ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-600 hover:text-navy-900'} transition`;
    }
  });
}

function handleSearch(query) {
  storeState.searchQuery = query.trim().toLowerCase();
  renderProducts();
}

function handleSort(sortVal) {
  storeState.sortBy = sortVal;
  renderProducts();
}

function resetFilters() {
  storeState.currentCategory = 'all';
  storeState.searchQuery = '';
  storeState.sortBy = 'newest';
  const searchInput = document.getElementById('globalSearchInput');
  if (searchInput) searchInput.value = '';
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) sortSelect.value = 'newest';
  filterCategory('all');
}

function scrollToProducts(category) {
  filterCategory(category);
  document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
}

/* ---------- Render Products ---------- */
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const emptyState = document.getElementById('emptyProductsState');
  const countDisplay = document.getElementById('productCountDisplay');
  const resetBtn = document.getElementById('resetFiltersBtn');
  if (!grid) return;

  let filtered = [...storeState.products];

  if (storeState.currentCategory === 'sale') {
    filtered = filtered.filter(p => p.old_price && Number(p.old_price) > Number(p.price));
  } else if (storeState.currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category === storeState.currentCategory);
  }

  if (storeState.searchQuery) {
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(storeState.searchQuery) ||
      (p.description && p.description.toLowerCase().includes(storeState.searchQuery)) ||
      getCategoryLabel(p.category).includes(storeState.searchQuery)
    );
  }

  if (storeState.sortBy === 'price-asc') {
    filtered.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (storeState.sortBy === 'price-desc') {
    filtered.sort((a, b) => Number(b.price) - Number(a.price));
  }

  if (countDisplay) countDisplay.textContent = filtered.length;
  if (resetBtn) resetBtn.classList.toggle('hidden', storeState.currentCategory === 'all' && !storeState.searchQuery);

  if (filtered.length === 0) {
    grid.innerHTML = '';
    emptyState?.classList.remove('hidden');
    return;
  }

  emptyState?.classList.add('hidden');
  grid.innerHTML = filtered.map(renderProductCard).join('');
}

function renderProductCard(product) {
  const isSale = product.old_price && Number(product.old_price) > Number(product.price);
  const discountPct = isSale ? Math.round(((product.old_price - product.price) / product.old_price) * 100) : 0;
  const outOfStock = Number(product.stock) <= 0;

  return `
    <article class="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div class="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img src="${product.image}" 
             onerror="this.src='https://placehold.co/600x450/F1F5F9/0F172A?text=LUXE+KH'"
             alt="${product.name}" 
             onclick="openQuickView(${product.id})"
             class="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500 cursor-pointer">
        <div class="absolute top-3 left-3 flex flex-col gap-1.5">
          <span class="px-2.5 py-1 rounded-lg bg-navy-900/85 backdrop-blur-xs text-white text-[11px] font-semibold">
            ${getCategoryLabel(product.category)}
          </span>
          ${isSale ? `<span class="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold shadow">-${discountPct}% OFF</span>` : ''}
        </div>
        <button onclick="openQuickView(${product.id})" title="មើលលម្អិត" class="absolute top-3 right-3 w-9 h-9 rounded-xl bg-white/90 hover:bg-amber-500 text-navy-900 shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <i class="fa-regular fa-eye"></i>
        </button>
        ${outOfStock ? `
        <div class="absolute inset-0 bg-navy-950/60 flex items-center justify-center">
          <span class="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold uppercase">អស់ពីស្តុក (Out of Stock)</span>
        </div>` : ''}
      </div>
      <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span class="flex items-center gap-1 text-amber-500 font-bold">
              <i class="fa-solid fa-star"></i> ${product.rating || '4.9'}
            </span>
            <span>ស្តុក៖ <strong class="${product.stock < CONFIG.LOW_STOCK_THRESHOLD ? 'text-rose-600' : 'text-slate-600'}">${product.stock}</strong></span>
          </div>
          <h3 onclick="openQuickView(${product.id})" class="font-bold text-navy-900 text-base line-clamp-2 hover:text-amber-600 cursor-pointer transition">
            ${product.name}
          </h3>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span class="text-lg sm:text-xl font-extrabold text-navy-900">${formatPrice(product.price)}</span>
            ${isSale ? `<span class="text-xs text-slate-400 line-through ml-1.5">${formatPrice(product.old_price)}</span>` : ''}
          </div>
          <button onclick="addToCart(${product.id})" ${outOfStock ? 'disabled' : ''} 
            class="px-3.5 py-2.5 rounded-xl ${outOfStock ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-navy-900 hover:bg-amber-500 text-white hover:text-navy-950'} text-xs font-bold flex items-center gap-1.5 shadow-xs transition">
            <i class="fa-solid fa-cart-plus"></i>
            <span>ដាក់កន្ត្រក</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

/* ---------- Quick View ---------- */
function openQuickView(productId) {
  const product = storeState.products.find(p => p.id == productId);
  if (!product) return;
  const isSale = product.old_price && Number(product.old_price) > Number(product.price);
  const content = document.getElementById('quickViewContent');

  content.innerHTML = `
    <div class="bg-slate-100 h-72 md:h-full">
      <img src="${product.image}" onerror="this.src='https://placehold.co/600x600/F1F5F9/0F172A?text=LUXE+KH'" alt="${product.name}" class="w-full h-full object-cover">
    </div>
    <div class="p-6 sm:p-8 flex flex-col justify-between space-y-5">
      <div>
        <span class="px-3 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">${getCategoryLabel(product.category)}</span>
        <h3 class="text-xl sm:text-2xl font-extrabold text-navy-900 mt-3">${product.name}</h3>
        <div class="flex items-center gap-3 mt-2">
          <span class="text-2xl font-extrabold text-amber-600">${formatPrice(product.price)}</span>
          ${isSale ? `<span class="text-sm text-slate-400 line-through">${formatPrice(product.old_price)}</span>` : ''}
        </div>
        <p class="text-sm text-slate-600 leading-relaxed mt-4">${product.description || 'ផលិតផលគុណភាពខ្ពស់ នាំចូលផ្ទាល់ពីរោងចក្រស្តង់ដារអន្តរជាតិ។'}</p>
        <div class="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1.5">
          <p><i class="fa-solid fa-check text-emerald-500 mr-1.5"></i> ស្ថានភាពស្តុក៖ <strong>នៅសល់ ${product.stock} ក្នុងស្តុក</strong></p>
          <p><i class="fa-solid fa-truck text-amber-500 mr-1.5"></i> ដឹកជញ្ជូនដល់ទីកន្លែងទូទាំងប្រទេសកម្ពុជា</p>
        </div>
      </div>
      <button onclick="addToCart(${product.id}); closeModal('quickViewModal')" ${product.stock <= 0 ? 'disabled' : ''}
        class="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-amber-500 text-white hover:text-navy-950 font-bold text-sm shadow-lg transition">
        <i class="fa-solid fa-bag-shopping mr-2"></i> បញ្ចូលទៅក្នុងកន្ត្រកទំនិញ
      </button>
    </div>
  `;
  openModal('quickViewModal');
}

/* ---------- Hero Slideshow ---------- */
function showSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.slide-dot');
  if (!slides.length) return;
  storeState.currentSlide = (index + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('active', i === storeState.currentSlide));
  dots.forEach((d, i) => {
    d.className = i === storeState.currentSlide
      ? 'slide-dot w-8 h-2.5 rounded-full bg-amber-400 transition-all'
      : 'slide-dot w-2.5 h-2.5 rounded-full bg-white/40 hover:bg-white transition-all';
  });
}

function nextSlide() { showSlide(storeState.currentSlide + 1); resetSlideshowTimer(); }
function prevSlide() { showSlide(storeState.currentSlide - 1); resetSlideshowTimer(); }
function goToSlide(i) { showSlide(i); resetSlideshowTimer(); }

function startSlideshow() {
  storeState.slideInterval = setInterval(() => showSlide(storeState.currentSlide + 1), CONFIG.SLIDESHOW_INTERVAL);
}
function resetSlideshowTimer() {
  clearInterval(storeState.slideInterval);
  startSlideshow();
}

/* ---------- Scroll Reveal ---------- */
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
function showSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.slide-dot');
  if (!slides.length) return;
  
  // គណនា index ថ្មី
  storeState.currentSlide = (index + slides.length) % slides.length;

  // បង្ហាញ Slide តាម index
  slides.forEach((s, i) => s.classList.toggle('active', i === storeState.currentSlide));
  
  // ផ្លាស់ប្តូរពណ៌ Dot
  dots.forEach((d, i) => {
    d.className = i === storeState.currentSlide
      ? 'slide-dot w-8 h-2.5 rounded-full bg-amber-400 transition-all'
      : 'slide-dot w-2.5 h-2.5 rounded-full bg-white/40 hover:bg-white transition-all';
  });
}

function nextSlide() { showSlide(storeState.currentSlide + 1); resetSlideshowTimer(); }
function prevSlide() { showSlide(storeState.currentSlide - 1); resetSlideshowTimer(); }
function goToSlide(i) { showSlide(i); resetSlideshowTimer(); }

function startSlideshow() {
  // រត់រៀងរាល់ 5.5 វិនាទី
  storeState.slideInterval = setInterval(() => showSlide(storeState.currentSlide + 1), CONFIG.SLIDESHOW_INTERVAL);
}

function resetSlideshowTimer() {
  clearInterval(storeState.slideInterval);
  startSlideshow();
}