/**
 * ============================================================
 * LUXE KH - UTILITIES
 * Shared helper functions
 * ============================================================
 */

/* ---------- Toast Notifications ---------- */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const config = {
    success: { bg: 'bg-emerald-600', icon: 'fa-circle-check' },
    error:   { bg: 'bg-rose-600',    icon: 'fa-circle-xmark' },
    warning: { bg: 'bg-amber-600',   icon: 'fa-triangle-exclamation' },
    info:    { bg: 'bg-sky-600',     icon: 'fa-circle-info' }
  }[type] || { bg: 'bg-slate-700', icon: 'fa-circle-info' };

  const toast = document.createElement('div');
  toast.className = `${config.bg} text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-semibold pointer-events-auto animate-fade-in-up`;
  toast.innerHTML = `<i class="fa-solid ${config.icon}"></i><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

/* ---------- Modal Helpers ---------- */
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }
}

/* ---------- Formatting ---------- */
function formatPrice(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function getCategoryLabel(cat, lang = 'kh') {
  const c = CONFIG.CATEGORIES[cat];
  return c ? c[lang] : cat;
}

function getStatusBadgeClass(status) {
  return CONFIG.ORDER_STATUS[status]?.class || 'bg-slate-200 text-slate-700';
}

function getStatusLabel(status, lang = 'kh') {
  return CONFIG.ORDER_STATUS[status]?.[lang] || status;
}

/* ---------- Newsletter ---------- */
function handleNewsletter(e) {
  e.preventDefault();
  showToast('បានចុះឈ្មោះដោយជោគជ័យ! សូមពិនិត្យអ៊ីមែលរបស់អ្នក។', 'success');
  e.target.reset();
}
/* ---------- Upload Image Handler (Base64) ---------- */
async function handleImageUpload(input, hiddenInputId, previewId, placeholderId) {
  const file = input.files[0];
  if (!file) return;

  const preview = document.getElementById(previewId);
  const placeholder = document.getElementById(placeholderId);

  // បង្ហាញ Loading
  if (preview) {
    preview.classList.remove('hidden');
    preview.src = 'https://placehold.co/200x200/F1F5F9/0F172A?text=Uploading...';
  }

  try {
    const imageUrl = await uploadImageToStorage(file, 'product-images');
    
    document.getElementById(hiddenInputId).value = imageUrl;
    if (preview) preview.src = imageUrl;
    if (placeholder) placeholder.classList.add('hidden');
    
    showToast('Upload រូបភាពជោគជ័យ!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
    if (preview) preview.classList.add('hidden');
    if (placeholder) placeholder.classList.remove('hidden');
    input.value = '';
  }
}
/* ============================================================
   Upload Image ទៅ Supabase Storage (ឬ Base64 បើ Local Mode)
   ============================================================ */
async function uploadImageToStorage(file, bucket = 'product-images') {
  // ១. ពិនិត្យទំហំ (កំណត់ 5MB)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('រូបភាពធំពេក (កំណត់ 5MB)');
  }

  // ២. ពិនិត្យប្រភេទ File
  if (!file.type.startsWith('image/')) {
    throw new Error('សូមជ្រើសរើស File រូបភាពប៉ុណ្ណោះ (JPG, PNG, WEBP)');
  }

  // ៣. បើមាន Supabase -> Upload ទៅ Cloud
  if (typeof api !== 'undefined' && api.isLiveSupabase && api.supabase) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    
    const { data, error } = await api.supabase.storage
      .from(bucket)
      .upload(fileName, file, { cacheControl: '3600', upsert: false });

    if (error) throw new Error('Upload បរាជ័យ: ' + error.message);

    // យក Public URL
    const { data: urlData } = api.supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  } 
  
  // ៤. បើគ្មាន Supabase (Local Mode) -> ប្រើ Base64
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('អានរូបភាពបរាជ័យ'));
    reader.readAsDataURL(file);
  });
}

/* ============================================================
   Handler Upload រូបភាពផលិតផល (Async)
   ============================================================ */
async function handleImageUpload(input, hiddenInputId, previewId, placeholderId) {
  const file = input.files[0];
  if (!file) return;

  const preview = document.getElementById(previewId);
  const placeholder = document.getElementById(placeholderId);

  // បង្ហាញ Loading
  if (preview) {
    preview.classList.remove('hidden');
    preview.src = 'https://placehold.co/200x200/F1F5F9/0F172A?text=Uploading...';
  }

  try {
    const imageUrl = await uploadImageToStorage(file, 'product-images');
    
    document.getElementById(hiddenInputId).value = imageUrl;
    if (preview) preview.src = imageUrl;
    if (placeholder) placeholder.classList.add('hidden');
    
    showToast('Upload រូបភាពជោគជ័យ!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
    if (preview) preview.classList.add('hidden');
    if (placeholder) placeholder.classList.remove('hidden');
    input.value = '';
  }
}
/* ============================================================
   ផ្ញើការជូនដំណឹងទៅ Telegram
   ============================================================ */
async function sendTelegramNotification(message) {
  try {
    const response = await fetch('https://luxngopadzyiiarrps.supabase.co/functions/v1/rapid-service', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    const result = await response.json();
    if (result.ok) console.log('✅ Telegram notification sent!');
    else console.error('❌ Telegram error:', result.description);
  } catch (err) {
    console.error('❌ Telegram fetch failed:', err);
  }
}
