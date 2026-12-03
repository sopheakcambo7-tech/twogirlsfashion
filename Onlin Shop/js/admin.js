/**
 * ============================================================
 * LUXE KH - ADMIN LOGIC
 * Product CRUD, Orders, Supabase config
 * ============================================================
 */

const adminState = {
  products: [],
  orders: []
};
let currentReportView = 'daily';
let currentReportData = [];

async function refreshAdminData() {
  try {
    // ទាញទិន្នន័យពី Backend (LocalStorage ឬ Supabase)
    adminState.products = await api.getProducts();
    adminState.orders = await api.getOrders();
    
    // បង្ហាញលើផ្ទាំងគ្រប់គ្រង
    renderAdminDashboard();
  } catch (error) {
    console.error("Error loading admin data:", error);
    showToast('មិនអាចទាញទិន្នន័យបានទេ: ' + error.message, 'error');
  }
}

function renderAdminDashboard() {
  try {
    // ១. ពិនិត្យមើលថាតើ Element មានឬអត់ មុននឹងបញ្ចូលទិន្នន័យ
    const kpiRevenue = document.getElementById('kpiRevenue');
    if (!kpiRevenue) return; // បើគ្មាន Element ទេ កុំឱ្យវាគាំង

    // Update KPIs
    const revenue = adminState.orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const lowStock = adminState.products.filter(p => Number(p.stock) < CONFIG.LOW_STOCK_THRESHOLD).length;

    document.getElementById('kpiRevenue').textContent = formatPrice(revenue);
    document.getElementById('kpiOrders').textContent = adminState.orders.length;
    document.getElementById('kpiProducts').textContent = adminState.products.length;
    document.getElementById('kpiLowStock').textContent = lowStock;

    // Render Products Table
    const pBody = document.getElementById('adminProductsTableBody');
    if (pBody) {
      pBody.innerHTML = adminState.products.map(p => `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4">
            <div class="flex items-center gap-3">
              <img src="${p.image}" onerror="this.src='https://placehold.co/80x80/F1F5F9/0F172A?text=Img'" class="w-11 h-11 rounded-xl object-cover border border-slate-200">
              <div>
                <p class="font-bold text-navy-900 line-clamp-1">${p.name}</p>
                <p class="text-xs text-slate-400">ID: #${p.id}</p>
              </div>
            </div>
          </td>
          <td class="py-3.5 px-4">
            <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">${getCategoryLabel(p.category)}</span>
          </td>
          <td class="py-3.5 px-4 font-extrabold text-navy-900">${formatPrice(p.price)}</td>
          <td class="py-3.5 px-4">
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${p.stock < CONFIG.LOW_STOCK_THRESHOLD ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
              ${p.stock} ក្នុងស្តុក
            </span>
          </td>
          <td class="py-3.5 px-4 text-right space-x-1.5">
            <button onclick="openProductFormModal(${p.id})" class="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold transition">
              <i class="fa-solid fa-pen-to-square"></i> កែ
            </button>
            <button onclick="deleteAdminProduct(${p.id})" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition">
              <i class="fa-solid fa-trash"></i> លុប
            </button>
          </td>
        </tr>
      `).join('');
    }

    // Render Orders Table
    const oBody = document.getElementById('adminOrdersTableBody');
    if (oBody) {
      if (adminState.orders.length === 0) {
        oBody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">មិនទាន់មានការបញ្ជាទិញទេ</td></tr>`;
      } else {
        oBody.innerHTML = adminState.orders.map(o => `
          <tr class="hover:bg-slate-50/80 transition">
            <td class="py-3.5 px-4 font-extrabold text-navy-900">${o.order_code}</td>
            <td class="py-3.5 px-4">
              <p class="font-bold text-navy-900">${o.customer_name}</p>
              <p class="text-xs text-slate-500">${o.customer_phone}</p>
              <p class="text-xs text-slate-400">${o.customer_address}</p>
            </td>
            <td class="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
              ${o.items.map(i => `<div>• ${i.name} (x${i.qty})</div>`).join('')}
            </td>
            <td class="py-3.5 px-4 font-extrabold text-amber-600">${formatPrice(o.total)}</td>
            <td class="py-3.5 px-4 text-xs font-semibold text-slate-600">${o.payment_method}</td>
            <td class="py-3.5 px-4">
              <select onchange="changeOrderStatus(${o.id}, this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold ${getStatusBadgeClass(o.status)} outline-none">
                <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
                <option value="Confirmed" ${o.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
              </select>
            </td>
          </tr>
        `).join('');
      }
    }
  } catch (error) {
    console.error("Render Error:", error);
  }
}

 
 

function openProductFormModal(editId = null) {
  const titleEl = document.getElementById('productFormTitle');
  document.getElementById('editProductId').value = editId || '';

  // ១. Reset ទម្រង់បែបបទ (លាក់រូបភាពចាស់ និងបង្ហាញ Placeholder)
  const preview = document.getElementById('prodImagePreview');
  const placeholder = document.getElementById('prodImagePlaceholder');
  const fileInput = document.getElementById('prodImageFile');
  
  if (preview) preview.classList.add('hidden');
  if (placeholder) placeholder.classList.remove('hidden');
  if (fileInput) fileInput.value = ''; // លុប File ចាស់ចេញ

  if (editId) {
    const p = adminState.products.find(item => item.id == editId);
    if (!p) return;
    
    titleEl.textContent = 'កែប្រែផលិតផល';
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodCategory').value = p.category;
    document.getElementById('prodStock').value = p.stock;
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodOldPrice').value = p.old_price || '';
    document.getElementById('prodDesc').value = p.description || '';
    
    // ២. បង្ហាញរូបភាពចាស់ (បើមាន)
    if (p.image) {
      document.getElementById('prodImage').value = p.image;
      if (preview) {
        preview.src = p.image;
        preview.classList.remove('hidden'); // 👈 បន្ថែម if ពិនិត្យថាមាន Element ឬអត់
      }
      if (placeholder) {
        placeholder.classList.add('hidden');
      }
    } else {
      document.getElementById('prodImage').value = '';
    }
  } else {
    // ៣. សម្រាប់ការបន្ថែមថ្មី (Reset ទាំងអស់)
    titleEl.textContent = 'បន្ថែមផលិតផលថ្មី';
    document.getElementById('prodName').value = '';
    document.getElementById('prodCategory').value = 'clothing';
    document.getElementById('prodStock').value = 15;
    document.getElementById('prodPrice').value = '';
    document.getElementById('prodOldPrice').value = '';
    document.getElementById('prodImage').value = '';
    document.getElementById('prodDesc').value = '';
  }
  
  openModal('productFormModal');
}

async function saveProductForm(e) {
  e.preventDefault();
  const editId = document.getElementById('editProductId').value;
  const oldPriceVal = document.getElementById('prodOldPrice').value;
  
  // យកតម្លៃរូបភាពពី Hidden Input (ដែលជា Base64 ឬ URL ចាស់)
  const imageValue = document.getElementById('prodImage').value;

  if (!imageValue) {
    showToast('សូម Upload រូបភាពផលិតផល!', 'warning');
    return;
  }

  const payload = {
    name: document.getElementById('prodName').value.trim(),
    category: document.getElementById('prodCategory').value,
    stock: parseInt(document.getElementById('prodStock').value, 10),
    price: parseFloat(document.getElementById('prodPrice').value),
    old_price: oldPriceVal ? parseFloat(oldPriceVal) : null,
    image: imageValue, // 👈 ប្រើតម្លៃពី Upload
    description: document.getElementById('prodDesc').value.trim()
  };

  try {
    await api.saveProduct(payload, editId || null);
    await refreshAdminData();
    closeModal('productFormModal');
    showToast(editId ? 'បានកែប្រែដោយជោគជ័យ!' : 'បានបន្ថែមដោយជោគជ័យ!', 'success');
  } catch (err) {
    showToast('កំហុស៖ ' + err.message, 'error');
  }
}

async function deleteAdminProduct(id) {
  if (!confirm('តើអ្នកប្រាកដជាចង់លុបផលិតផលនេះទេ?')) return;
  try {
    await api.deleteProduct(id);
    await refreshAdminData();
    showToast('បានលុបដោយជោគជ័យ!', 'info');
  } catch (err) {
    showToast('មិនអាចលុបបាន៖ ' + err.message, 'error');
  }
}

async function changeOrderStatus(orderId, status) {
  try {
    await api.updateOrderStatus(orderId, status);
    await refreshAdminData();
    showToast(`ប្តូរទៅ ${status} រួចរាល់`, 'success');
  } catch (err) {
    showToast('កំហុស៖ ' + err.message, 'error');
  }
}
/* ============================================================
   របាយការណ៍លម្អិត (Reports) - កែសម្រួលថ្មី
   ============================================================ */

// ប្រកាសអថេរនៅកម្រិតកំពូល (Global Scope) ដើម្បីឱ្យគ្រប់ Function អាចប្រើបាន

function switchAdminTab(tab) {
  // ប្រកាសអថេរទាំងអស់នៅខាងក្នុង Function នេះ
  const prodSec = document.getElementById('adminProductsSection');
  const ordSec = document.getElementById('adminOrdersSection');
  const slideSec = document.getElementById('adminSlidesSection');
  const reportSec = document.getElementById('adminReportsSection');
  
  const tabProd = document.getElementById('adminTabProducts');
  const tabOrd = document.getElementById('adminTabOrders');
  const tabSlide = document.getElementById('adminTabSlides');
  const tabReport = document.getElementById('adminTabReports');

  // លាក់ Section ទាំងអស់ជាមុនសិន
  if (prodSec) prodSec.classList.add('hidden');
  if (ordSec) ordSec.classList.add('hidden');
  if (slideSec) slideSec.classList.add('hidden');
  if (reportSec) reportSec.classList.add('hidden');

  // កំណត់ Class ធម្មតាឱ្យប៊ូតុងទាំងអស់
  const inactiveClass = "px-5 py-2.5 rounded-xl bg-white text-slate-600 hover:bg-slate-100 text-sm font-bold border border-slate-200 transition";
  const activeClass = "px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold transition";
  
  if (tabProd) tabProd.className = inactiveClass;
  if (tabOrd) tabOrd.className = inactiveClass;
  if (tabSlide) tabSlide.className = inactiveClass;
  if (tabReport) tabReport.className = inactiveClass;

  // បង្ហាញ Section តាម Tab ដែលបានជ្រើសរើស
  if (tab === 'products' && prodSec) {
    prodSec.classList.remove('hidden');
    if (tabProd) tabProd.className = activeClass;
  } 
  else if (tab === 'orders' && ordSec) {
    ordSec.classList.remove('hidden');
    if (tabOrd) tabOrd.className = activeClass;
  } 
  else if (tab === 'slides' && slideSec) {
    slideSec.classList.remove('hidden');
    if (tabSlide) tabSlide.className = activeClass;
    if (typeof loadSlides === 'function') loadSlides();
  }
  else if (tab === 'reports' && reportSec) {
    reportSec.classList.remove('hidden');
    if (tabReport) tabReport.className = activeClass;
    
    // កំណត់ថ្ងៃខែថ្ងៃនេះជា Default
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.substring(0, 7);
    
    const datePicker = document.getElementById('reportDatePicker');
    const monthPicker = document.getElementById('reportMonthPicker');
    
    if (datePicker && !datePicker.value) datePicker.value = today;
    if (monthPicker && !monthPicker.value) monthPicker.value = thisMonth;
    
    renderReports();
  }
}

function switchReportView(view) {
  currentReportView = view;
  
  const btnDaily = document.getElementById('btnReportDaily');
  const btnMonthly = document.getElementById('btnReportMonthly');
  const datePicker = document.getElementById('reportDatePicker');
  const monthPicker = document.getElementById('reportMonthPicker');
  
  if (view === 'daily') {
    if (btnDaily) btnDaily.className = 'px-3.5 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold';
    if (btnMonthly) btnMonthly.className = 'px-3.5 py-1.5 rounded-lg text-slate-600 hover:bg-white text-xs font-bold transition';
    if (datePicker) datePicker.classList.remove('hidden');
    if (monthPicker) monthPicker.classList.add('hidden');
  } else {
    if (btnMonthly) btnMonthly.className = 'px-3.5 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold';
    if (btnDaily) btnDaily.className = 'px-3.5 py-1.5 rounded-lg text-slate-600 hover:bg-white text-xs font-bold transition';
    if (monthPicker) monthPicker.classList.remove('hidden');
    if (datePicker) datePicker.classList.add('hidden');
  }
  
  renderReports();
}

function renderReports() {
  const tbody = document.getElementById('reportTableBody');
  if (!tbody) return;

  if (!adminState.orders || adminState.orders.length === 0) {
    updateReportSummary(0, 0, 0);
    tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">មិនទាន់មានទិន្នន័យ</td></tr>';
    currentReportData = [];
    return;
  }

  let filteredOrders = [];
  const datePicker = document.getElementById('reportDatePicker');
  const monthPicker = document.getElementById('reportMonthPicker');

  if (currentReportView === 'daily') {
    const selectedDate = datePicker ? datePicker.value : new Date().toISOString().split('T')[0];
    filteredOrders = adminState.orders.filter(o => {
      const orderDate = new Date(o.created_at || Date.now()).toISOString().split('T')[0];
      return orderDate === selectedDate;
    });
  } else {
    const selectedMonth = monthPicker ? monthPicker.value : new Date().toISOString().substring(0, 7);
    filteredOrders = adminState.orders.filter(o => {
      const orderDate = new Date(o.created_at || Date.now()).toISOString().substring(0, 7);
      return orderDate === selectedMonth;
    });
  }

  const totalRevenue = filteredOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const totalOrders = filteredOrders.length;
  const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  updateReportSummary(totalRevenue, totalOrders, avgOrder);

  currentReportData = filteredOrders.map(o => ({
    'កាលបរិច្ឆេទ': new Date(o.created_at).toLocaleString('en-GB'),
    'លេខកូដ': o.order_code,
    'ឈ្មោះអតិថិជន': o.customer_name,
    'លេខទូរស័ព្ទ': o.customer_phone,
    'អាសយដ្ឋាន': o.customer_address,
    'វិធីទូទាត់': o.payment_method,
    'ចំណូល (USD)': Number(o.total).toFixed(2)
  }));

  if (filteredOrders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-slate-400">មិនទាន់មានទិន្នន័យសម្រាប់រយៈពេលនេះ</td></tr>';
    return;
  }

  tbody.innerHTML = filteredOrders.map(o => `
    <tr class="hover:bg-slate-50/80 transition">
      <td class="py-3.5 px-4 text-xs text-slate-600">${new Date(o.created_at).toLocaleDateString('en-GB')}</td>
      <td class="py-3.5 px-4 font-bold text-navy-900">${o.order_code}</td>
      <td class="py-3.5 px-4 font-semibold text-navy-900">${o.customer_name}</td>
      <td class="py-3.5 px-4 text-slate-600">${o.customer_phone}</td>
      <td class="py-3.5 px-4 text-xs text-slate-500 max-w-xs truncate" title="${o.customer_address}">${o.customer_address}</td>
      <td class="py-3.5 px-4">
        <span class="px-2 py-1 rounded-lg bg-sky-100 text-sky-700 text-xs font-bold">${o.payment_method}</span>
      </td>
      <td class="py-3.5 px-4 text-right font-extrabold text-amber-600">$${Number(o.total).toFixed(2)}</td>
    </tr>
  `).join('');
  renderAdvancedAnalytics();
}

function updateReportSummary(revenue, orders, avg) {
  const revEl = document.getElementById('reportTotalRevenue');
  const ordEl = document.getElementById('reportTotalOrders');
  const avgEl = document.getElementById('reportAvgOrder');
  
  if (revEl) revEl.textContent = `$${revenue.toFixed(2)}`;
  if (ordEl) ordEl.textContent = orders;
  if (avgEl) avgEl.textContent = `$${avg.toFixed(2)}`;
}

/* ============================================================
   Export ទៅ Excel ស្អាតៗ (មានតារាង ពណ៌ អក្សរខ្មែរ)
   ============================================================ */
function exportReportToCSV() {
  if (currentReportData.length === 0) {
    showToast('គ្មានទិន្នន័យសម្រាប់ Export ទេ', 'warning');
    return;
  }

  // ១. បង្កើត Workbook ថ្មី
  const wb = XLSX.utils.book_new();
  
  // ២. បង្កើត Header Row
  const headers = ['កាលបរិច្ឆេទ', 'លេខកូដ', 'ឈ្មោះអតិថិជន', 'លេខទូរស័ព្ទ', 'អាសយដ្ឋាន', 'វិធីទូទាត់', 'ចំណូល (USD)'];
  
  // ៣. រៀបចំទិន្នន័យ
  const wsData = [headers];
  currentReportData.forEach(row => {
    wsData.push([
      row['កាលបរិច្ឆេទ'],
      row['លេខកូដ'],
      row['ឈ្មោះអតិថិជន'],
      row['លេខទូរស័ព្ទ'],
      row['អាសយដ្ឋាន'],
      row['វិធីទូទាត់'],
      parseFloat(row['ចំណូល (USD)'])
    ]);
  });

  // ៤. បង្កើត Sheet
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // ៥. កំណត់ទទឹង Column (ស្អាតៗ)
  ws['!cols'] = [
    { wch: 20 }, // កាលបរិច្ឆេទ
    { wch: 15 }, // លេខកូដ
    { wch: 25 }, // ឈ្មោះ
    { wch: 18 }, // ទូរស័ព្ទ
    { wch: 40 }, // អាសយដ្ឋាន
    { wch: 20 }, // វិធីទូទាត់
    { wch: 15 }  // ចំណូល
  ];

  // ៦. បន្ថែម Sheet ទៅ Workbook
  XLSX.utils.book_append_sheet(wb, ws, 'របាយការណ៍');

  // ៧. Save File
  const filename = `TwoGirls_Report_${currentReportView}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
  
  showToast('Export ទៅ Excel ជោគជ័យ!', 'success');
}

/* ---------- Supabase Config ---------- */
function openSupabaseModal() {
  document.getElementById('sbUrlInput').value = localStorage.getItem(CONFIG.STORAGE_KEYS.SB_URL) || '';
  document.getElementById('sbKeyInput').value = localStorage.getItem(CONFIG.STORAGE_KEYS.SB_KEY) || '';
  openModal('supabaseModal');
}

async function connectSupabase(e) {
  e.preventDefault();
  const url = document.getElementById('sbUrlInput').value.trim();
  const key = document.getElementById('sbKeyInput').value.trim();
  if (!url || !key) return;

  api.connectSupabase(url, key);
  updateAdminDbBadgeUI();
  await refreshAdminData();
  closeModal('supabaseModal');
  showToast('ភ្ជាប់ Supabase ដោយជោគជ័យ!', 'success');
}

async function disconnectSupabase() {
  api.disconnectSupabase();
  updateAdminDbBadgeUI();
  await refreshAdminData();
  closeModal('supabaseModal');
  showToast('ប្តូរមក Local Mode វិញ!', 'info');
}

function copySqlSchema() {
  const sqlText = document.getElementById('supabaseSqlCode').innerText;
  navigator.clipboard.writeText(sqlText).then(() => {
    showToast('Copy SQL រួចរាល់!', 'success');
  }).catch(() => {
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = sqlText;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Copy SQL រួចរាល់!', 'success');
  });
}
/* ============================================================
   គ្រប់គ្រង Slide Show (បន្ថែមការលុប)
   ============================================================ */

async function handleSlideUpload(input, index) {
  const file = input.files[0];
  if (!file) return;

  const preview = document.getElementById(`slidePreview${index}`);
  const placeholder = document.getElementById(`slidePlaceholder${index}`);

  if (preview) {
    preview.classList.remove('hidden');
    preview.src = 'https://placehold.co/600x400/F1F5F9/0F172A?text=Uploading...';
  }

  try {
    const imageUrl = await uploadImageToStorage(file, 'slides');
    
    if (preview) preview.src = imageUrl;
    if (placeholder) placeholder.classList.add('hidden');
    
    window[`tempSlide${index}`] = imageUrl;
    showToast(`Upload Slide ${index} ជោគជ័យ!`, 'success');
  } catch (err) {
    showToast(err.message, 'error');
    if (preview) preview.classList.add('hidden');
    if (placeholder) placeholder.classList.remove('hidden');
    input.value = '';
  }
}

async function saveSlide(index) {
  const imageUrl = window[`tempSlide${index}`];
  if (!imageUrl) {
    showToast('សូម Upload រូបភាពជាមុនសិន', 'warning');
    return;
  }

  // បើមាន Supabase -> Save ទៅ Database
  if (api.isLiveSupabase && api.supabase) {
    const { error } = await api.supabase
      .from('slides')
      .upsert(
        { slide_number: index, image_url: imageUrl }, 
        { onConflict: 'slide_number' }
      );
    
    if (error) {
      showToast('កំហុស: ' + error.message, 'error');
      return;
    }
  } else {
    // Local Mode
    localStorage.setItem(`luxekh_slide_${index}`, imageUrl);
  }

  showToast(`រក្សាទុក Slide ${index} ជោគជ័យ!`, 'success');
}

// បន្ថែម Function សម្រាប់លុបរូបភាព
async function deleteSlide(index) {
  if (!confirm(`តើអ្នកប្រាកដជាចង់លុបរូបភាព Slide ${index} នេះទេ?`)) return;
  
  // បើមាន Supabase -> លុបពី Database
  if (api.isLiveSupabase && api.supabase) {
    const { error } = await api.supabase
      .from('slides')
      .delete()
      .eq('slide_number', index);
    
    if (error) {
      showToast('កំហុស: ' + error.message, 'error');
      return;
    }
  } else {
    // Local Mode
    localStorage.removeItem(`luxekh_slide_${index}`);
  }
  
  window[`tempSlide${index}`] = null;
  
  const preview = document.getElementById(`slidePreview${index}`);
  const placeholder = document.getElementById(`slidePlaceholder${index}`);
  const fileInput = document.getElementById(`slideFile${index}`);
  
  if (preview) {
    preview.src = '';
    preview.classList.add('hidden');
  }
  if (placeholder) placeholder.classList.remove('hidden');
  if (fileInput) fileInput.value = '';
  
  showToast(`លុបរូបភាព Slide ${index} ជោគជ័យ!`, 'info');
}

async function loadSlides() {
  // ១. បើមាន Supabase -> ទាញពី Database
  if (api.isLiveSupabase && api.supabase) {
    const { data, error } = await api.supabase
      .from('slides')
      .select('*')
      .order('slide_number', { ascending: true });
    
    if (!error && data) {
      data.forEach(slide => {
        const i = slide.slide_number;
        const preview = document.getElementById(`slidePreview${i}`);
        const placeholder = document.getElementById(`slidePlaceholder${i}`);
        
        if (preview) {
          preview.src = slide.image_url;
          preview.classList.remove('hidden');
        }
        if (placeholder) placeholder.classList.add('hidden');
        
        window[`tempSlide${i}`] = slide.image_url;
      });
      return;
    }
  }
  
  // ២. Local Mode -> ទាញពី LocalStorage
  for (let i = 1; i <= 5; i++) {
    const saved = localStorage.getItem(`luxekh_slide_${i}`);
    if (saved) {
      const preview = document.getElementById(`slidePreview${i}`);
      const placeholder = document.getElementById(`slidePlaceholder${i}`);
      if (preview) {
        preview.src = saved;
        preview.classList.remove('hidden');
      }
      if (placeholder) placeholder.classList.add('hidden');
      window[`tempSlide${i}`] = saved;
    }
  }
}

/* ============================================================
   Advanced Analytics
   ============================================================ */
function renderAdvancedAnalytics() {
  if (!adminState.orders || adminState.orders.length === 0) return;

  // ១. Top Products
  const productSales = {};
  adminState.orders.forEach(o => {
    o.items.forEach(item => {
      if (!productSales[item.name]) {
        productSales[item.name] = { qty: 0, revenue: 0 };
      }
      productSales[item.name].qty += item.qty;
      productSales[item.name].revenue += item.price * item.qty;
    });
  });

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 5);

  document.getElementById('topProductsList').innerHTML = topProducts.map(([name, data], idx) => `
    <div class="flex items-center gap-3">
      <span class="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">${idx + 1}</span>
      <div class="flex-1 min-w-0">
        <p class="font-bold text-sm text-navy-900 truncate">${name}</p>
        <p class="text-xs text-slate-500">${data.qty} ដុំ • $${data.revenue.toFixed(2)}</p>
      </div>
    </div>
  `).join('') || '<p class="text-center text-slate-400 text-sm">គ្មានទិន្នន័យ</p>';

  // ២. Top Customers
  const customerSpending = {};
  adminState.orders.forEach(o => {
    if (!customerSpending[o.customer_name]) {
      customerSpending[o.customer_name] = { count: 0, total: 0, phone: o.customer_phone };
    }
    customerSpending[o.customer_name].count += 1;
    customerSpending[o.customer_name].total += Number(o.total);
  });

  const topCustomers = Object.entries(customerSpending)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5);

  document.getElementById('topCustomersList').innerHTML = topCustomers.map(([name, data], idx) => `
    <div class="flex items-center gap-3">
      <span class="w-6 h-6 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-xs font-bold">${idx + 1}</span>
      <div class="flex-1 min-w-0">
        <p class="font-bold text-sm text-navy-900 truncate">${name}</p>
        <p class="text-xs text-slate-500">${data.count} ការបញ្ជាទិញ • $${data.total.toFixed(2)}</p>
      </div>
    </div>
  `).join('') || '<p class="text-center text-slate-400 text-sm">គ្មានទិន្នន័យ</p>';

  // ៣. Sales by Category
  const categorySales = { clothing: 0, shoes: 0, watches: 0 };
  adminState.orders.forEach(o => {
    o.items.forEach(item => {
      const product = adminState.products.find(p => p.name === item.name);
      if (product && categorySales[product.category] !== undefined) {
        categorySales[product.category] += item.price * item.qty;
      }
    });
  });

  const totalSales = Object.values(categorySales).reduce((s, v) => s + v, 0) || 1;
  const categoryLabels = { clothing: 'សម្លៀកបំពាក់', shoes: 'ស្បែកជើង', watches: 'នាឡិកា' };
  const categoryColors = { clothing: 'sky', shoes: 'amber', watches: 'emerald' };

  document.getElementById('salesByCategory').innerHTML = Object.entries(categorySales).map(([cat, amount]) => {
    const pct = (amount / totalSales) * 100;
    return `
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <span class="font-semibold text-navy-900">${categoryLabels[cat]}</span>
          <span class="text-slate-500">$${amount.toFixed(2)}</span>
        </div>
        <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div class="h-full bg-${categoryColors[cat]}-500 rounded-full transition-all" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  // ៤. Sales by Payment Method
  const paymentSales = {};
  adminState.orders.forEach(o => {
    if (!paymentSales[o.payment_method]) paymentSales[o.payment_method] = 0;
    paymentSales[o.payment_method] += Number(o.total);
  });

  document.getElementById('salesByPayment').innerHTML = Object.entries(paymentSales).map(([method, amount]) => {
    const pct = (amount / totalSales) * 100;
    return `
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <span class="font-semibold text-navy-900">${method}</span>
          <span class="text-slate-500">$${amount.toFixed(2)}</span>
        </div>
        <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div class="h-full bg-purple-500 rounded-full transition-all" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

