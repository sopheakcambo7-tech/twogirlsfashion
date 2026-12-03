/**
 * ============================================================
 * LUXE KH - CART & CHECKOUT
 * ============================================================
 */

const cartState = {
  cart: JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.CART) || '[]')
};

/* ---------- Cart Mutations ---------- */
function addToCart(productId) {
  const product = storeState.products.find(p => p.id == productId);
  if (!product || product.stock <= 0) return;

  const existing = cartState.cart.find(item => item.id == productId);
  if (existing) {
    if (existing.qty >= product.stock) {
      showToast('ចំនួនក្នុងកន្ត្រកដល់កម្រិតស្តុកហើយ!', 'warning');
      return;
    }
    existing.qty += 1;
  } else {
    cartState.cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      qty: 1
    });
  }

  saveCart();
  renderCart();
  showToast(`បានបន្ថែម "${product.name}"!`, 'success');
}

function updateCartQty(productId, delta) {
  const idx = cartState.cart.findIndex(item => item.id == productId);
  if (idx === -1) return;

  const product = storeState.products.find(p => p.id == productId);
  const maxStock = product ? product.stock : 99;
  const newQty = cartState.cart[idx].qty + delta;

  if (newQty <= 0) {
    cartState.cart.splice(idx, 1);
  } else if (newQty <= maxStock) {
    cartState.cart[idx].qty = newQty;
  } else {
    showToast('អស់ស្តុកបន្ថែមទៀតហើយ!', 'warning');
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cartState.cart = cartState.cart.filter(item => item.id != productId);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cartState.cart));
}

/* ---------- Cart Rendering ---------- */
function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  const badge = document.getElementById('cartBadge');
  const footer = document.getElementById('cartFooter');
  if (!container) return;

  const totalQty = cartState.cart.reduce((sum, item) => sum + item.qty, 0);
  if (badge) badge.textContent = totalQty;

  if (cartState.cart.length === 0) {
    footer.classList.add('hidden');
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12">
        <div class="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mb-3">
          <i class="fa-solid fa-bag-shopping"></i>
        </div>
        <h4 class="font-bold text-navy-900">កន្ត្រកទំនិញនៅទទេ</h4>
        <p class="text-xs text-slate-500 mt-1 max-w-xs">សូមជ្រើសរើសផលិតផលដែលអ្នកពេញចិត្ត!</p>
      </div>
    `;
    return;
  }

  footer.classList.remove('hidden');
  const subtotal = cartState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const shipping = subtotal >= CONFIG.FREE_SHIPPING_THRESHOLD ? 0 : CONFIG.SHIPPING_FEE;
  const total = subtotal + shipping;

  document.getElementById('cartSubtotal').textContent = formatPrice(subtotal);
  document.getElementById('cartShipping').textContent = shipping === 0 ? 'ឥតគិតថ្លៃ' : formatPrice(shipping);
  document.getElementById('cartTotal').textContent = formatPrice(total);

  container.innerHTML = cartState.cart.map(item => `
    <div class="flex gap-3.5 bg-slate-50 p-3 rounded-2xl border border-slate-100">
      <img src="${item.image}" onerror="this.src='https://placehold.co/100x100/F1F5F9/0F172A?text=Item'" class="w-16 h-16 rounded-xl object-cover shrink-0">
      <div class="flex-1 min-w-0">
        <h4 class="font-bold text-xs sm:text-sm text-navy-900 truncate">${item.name}</h4>
        <p class="text-amber-600 font-extrabold text-sm mt-0.5">${formatPrice(item.price * item.qty)}</p>
        <div class="flex items-center justify-between mt-2">
          <div class="inline-flex items-center bg-white rounded-lg border border-slate-200">
            <button onclick="updateCartQty(${item.id}, -1)" class="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-navy-900 font-bold">-</button>
            <span class="px-2.5 text-xs font-bold">${item.qty}</span>
            <button onclick="updateCartQty(${item.id}, 1)" class="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-navy-900 font-bold">+</button>
          </div>
          <button onclick="removeFromCart(${item.id})" class="text-xs text-rose-500 hover:underline">លុប</button>
        </div>
      </div>
    </div>
  `).join('');
}

function toggleCartDrawer(open) {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartDrawerBackdrop');
  if (!drawer || !backdrop) return;
  if (open) {
    backdrop.classList.remove('hidden');
    drawer.classList.remove('translate-x-full');
  } else {
    backdrop.classList.add('hidden');
    drawer.classList.add('translate-x-full');
  }
}

/* ---------- Checkout ---------- */
function openCheckoutModal() {
  const subtotal = cartState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const shipping = subtotal >= CONFIG.FREE_SHIPPING_THRESHOLD ? 0 : CONFIG.SHIPPING_FEE;
  document.getElementById('checkoutFinalTotal').textContent = formatPrice(subtotal + shipping);
  toggleCartDrawer(false);
  openModal('checkoutModal');
}

async function submitOrder(e) {
  e.preventDefault();
  if (cartState.cart.length === 0) return;

  const subtotal = cartState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const shipping = subtotal >= CONFIG.FREE_SHIPPING_THRESHOLD ? 0 : CONFIG.SHIPPING_FEE;
  const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

  const orderPayload = {
    order_code: 'ORD-' + Math.floor(10000 + Math.random() * 90000),
    customer_name: document.getElementById('custName').value.trim(),
    customer_phone: document.getElementById('custPhone').value.trim(),
    customer_address: document.getElementById('custAddress').value.trim(),
    payment_method: paymentMethod,
    items: cartState.cart.map(i => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })),
    total: subtotal + shipping,
    status: 'Pending'
  };

  try {
    await api.createOrder(orderPayload);
    
    // ✅ បន្ថែមកូដនេះដើម្បីផ្ញើទៅ Telegram
    const telegramMsg = `
🛒 <b>ការបញ្ជាទិញថ្មី!</b>

📋 <b>លេខកូដ:</b> ${orderPayload.order_code}
👤 <b>អតិថិជន:</b> ${orderPayload.customer_name}
📞 <b>ទូរស័ព្ទ:</b> ${orderPayload.customer_phone}
📍 <b>អាសយដ្ឋាន:</b> ${orderPayload.customer_address}

📦 <b>ទំនិញ:</b>
${orderPayload.items.map(i => `• ${i.name} (x${i.qty}) - $${(i.price * i.qty).toFixed(2)}`).join('\n')}

💰 <b>សរុប:</b> $${orderPayload.total.toFixed(2)}
💳 <b>ទូទាត់:</b> ${orderPayload.payment_method}

⏰ ${new Date().toLocaleString('en-GB')}
`;
    // 👇 ហៅ Function នេះ
    await sendTelegramNotification(telegramMsg);
    
    cartState.cart = [];
    saveCart();
    await refreshStoreData();
    renderCart();
    closeModal('checkoutModal');
    e.target.reset();
    showToast(`បញ្ជាទិញជោគជ័យ! លេខកូដ៖ ${orderPayload.order_code}`, 'success');
  } catch (err) {
    showToast('មានបញ្ហា៖ ' + err.message, 'error');
  }
}

/* ---------- Order History ---------- */
async function openOrderHistoryModal() {
  const orders = await api.getOrders();
  const list = document.getElementById('orderHistoryList');

  if (orders.length === 0) {
    list.innerHTML = `<p class="text-center text-sm text-slate-500 py-8">មិនទាន់មានប្រវត្តិទេ។</p>`;
  } else {
    list.innerHTML = orders.map(o => `
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-sm text-navy-900">${o.order_code}</span>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusBadgeClass(o.status)}">${getStatusLabel(o.status)}</span>
        </div>
        <p class="text-xs text-slate-600">អតិថិជន៖ <strong>${o.customer_name}</strong> (${o.customer_phone})</p>
        <p class="text-xs text-slate-500">ទំនិញ៖ ${o.items.map(i => `${i.name} (x${i.qty})`).join(', ')}</p>
        <div class="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
          <span class="text-slate-500">${o.payment_method}</span>
          <span class="font-extrabold text-amber-600 text-sm">${formatPrice(o.total)}</span>
        </div>
      </div>
    `).join('');
  }
  openModal('orderHistoryModal');
}