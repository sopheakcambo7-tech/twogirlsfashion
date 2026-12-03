/**
 * ============================================================
 * LUXE KH - STOREFRONT ENTRY POINT
 * ============================================================
 */

window.addEventListener('DOMContentLoaded', async () => {
  updateDbBadgeUI();
  await refreshStoreData();
  renderCart();
  startSlideshow();
  initScrollReveal();
});

function updateDbBadgeUI() {
  const badge = document.getElementById('dbStatusBadge');
  if (!badge) return;
  if (api.isLiveSupabase) {
    badge.innerHTML = `<i class="fa-solid fa-cloud-bolt text-[10px]"></i> Live Supabase`;
    badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30';
  } else {
    badge.innerHTML = `<i class="fa-solid fa-database text-[10px]"></i> Local Mode`;
    badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
  }
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  const icon = document.getElementById('mobileMenuIcon');
  menu.classList.toggle('hidden');
  icon.className = menu.classList.contains('hidden') ? 'fa-solid fa-bars text-xl' : 'fa-solid fa-xmark text-xl';
}
window.addEventListener('DOMContentLoaded', async () => {
  // ... កូដផ្សេងៗ
  startSlideshow(); // ហៅ Function នេះដើម្បីចាប់ផ្តើម Slide
  initScrollReveal();
});