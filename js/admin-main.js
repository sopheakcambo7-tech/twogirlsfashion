/**
 * ============================================================
 * LUXE KH - ADMIN ENTRY POINT
 * ============================================================
 */

window.addEventListener('DOMContentLoaded', async () => {
  try {
    // ១. ពិនិត្យ Database Mode
    updateAdminDbBadgeUI();
    
    // ២. ទាញទិន្នន័យ និងបង្ហាញលើតារាង
    await refreshAdminData();
    
  } catch (error) {
    console.error("Admin Init Error:", error);
    alert("មានបញ្ហាក្នុងការទាញទិន្នន័យ: " + error.message);
  }
});

// បង្ហាញ Badge ពណ៌បៃតង/ខៀវ តាម Database ដែលកំពុងប្រើ
function updateAdminDbBadgeUI() {
  const badge = document.getElementById('dbStatusBadge');
  const adminText = document.getElementById('adminDbModeText');
  if (!badge) return;

  if (api.isLiveSupabase) {
    badge.innerHTML = `<i class="fa-solid fa-cloud-bolt text-[10px]"></i> Live Supabase`;
    badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30';
    if (adminText) adminText.textContent = '● Connected to Live Supabase';
  } else {
    badge.innerHTML = `<i class="fa-solid fa-database text-[10px]"></i> Local Mode`;
    badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    if (adminText) adminText.textContent = '● Connected to Local Store';
  }
}