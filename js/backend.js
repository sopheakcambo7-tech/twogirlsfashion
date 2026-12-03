/**
 * ============================================================
 * LUXE KH - BACKEND SERVICE
 * Handles all data operations: Supabase OR LocalStorage
 * ============================================================
 */

class BackendService {
  constructor() {
    this.supabase = null;
    this.isLiveSupabase = false;
    this.initSupabaseFromStorage();
  }

  /* ---------- Supabase Init ---------- */
 initSupabaseFromStorage() {
  this.supabase = null;
  this.isLiveSupabase = false;

  // ប្រើ Key ពី config.js ដោយផ្ទាល់
  if (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase) {
    try {
      if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.trim() === '') {
        console.error("Supabase Key ទទេ! សូមពិនិត្យ config.js");
        return;
      }
      
      this.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      });
      this.isLiveSupabase = true;
    } catch (e) {
      console.error("❌ Supabase init failed:", e);
      this.isLiveSupabase = false;
    }
  } else {
    console.warn("⚠️ មិនទាន់បញ្ចូល SUPABASE_URL ឬ SUPABASE_ANON_KEY នៅក្នុង config.js ទេ");
  }
}
  /* ---------- PRODUCTS ---------- */
  async getProducts() {
    if (this.isLiveSupabase && this.supabase) {
      const { data, error } = await this.supabase
        .from('products')
        .select('*')
        .order('id', { ascending: false });
      if (!error && data) return data;
    }
    const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.PRODUCTS);
    if (!saved) {
      localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      return [...INITIAL_PRODUCTS];
    }
    return JSON.parse(saved);
  }

  async saveProduct(productData, editId = null) {
    if (this.isLiveSupabase && this.supabase) {
      if (editId) {
        const { error } = await this.supabase
          .from('products')
          .update(productData)
          .eq('id', editId);
        if (error) throw error;
      } else {
        const { error } = await this.supabase.from('products').insert([productData]);
        if (error) throw error;
      }
      return;
    }
    const products = await this.getProducts();
    if (editId) {
      const idx = products.findIndex(p => p.id == editId);
      if (idx !== -1) products[idx] = { ...products[idx], ...productData };
    } else {
      products.unshift({ id: Date.now(), rating: 4.9, ...productData });
    }
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  async deleteProduct(id) {
    if (this.isLiveSupabase && this.supabase) {
      const { error } = await this.supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const products = await this.getProducts();
    const updated = products.filter(p => p.id != id);
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
  }

  /* ---------- ORDERS ---------- */
  async getOrders() {
    if (this.isLiveSupabase && this.supabase) {
      const { data, error } = await this.supabase
        .from('orders')
        .select('*')
        .order('id', { ascending: false });
      if (!error && data) return data;
    }
    const saved = localStorage.getItem(CONFIG.STORAGE_KEYS.ORDERS);
    if (!saved) {
      localStorage.setItem(CONFIG.STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      return [...INITIAL_ORDERS];
    }
    return JSON.parse(saved);
  }

  async createOrder(orderPayload) {
    if (this.isLiveSupabase && this.supabase) {
      const { error } = await this.supabase.from('orders').insert([orderPayload]);
      if (error) throw error;
      return;
    }
    const orders = await this.getOrders();
    orders.unshift({
      id: Date.now(),
      created_at: new Date().toISOString(),
      ...orderPayload
    });
    localStorage.setItem(CONFIG.STORAGE_KEYS.ORDERS, JSON.stringify(orders));

    // Deduct stock locally
    const products = await this.getProducts();
    orderPayload.items.forEach(item => {
      const prod = products.find(p => p.id == item.id);
      if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
    });
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  async updateOrderStatus(orderId, newStatus) {
    if (this.isLiveSupabase && this.supabase) {
      const { error } = await this.supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);
      if (error) throw error;
      return;
    }
    const orders = await this.getOrders();
    const idx = orders.findIndex(o => o.id == orderId);
    if (idx !== -1) {
      orders[idx].status = newStatus;
      localStorage.setItem(CONFIG.STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
  }

  /* ---------- Connection helpers ---------- */
  connectSupabase(url, key) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.SB_URL, url);
    localStorage.setItem(CONFIG.STORAGE_KEYS.SB_KEY, key);
    this.initSupabaseFromStorage();
  }

  disconnectSupabase() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.SB_URL);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.SB_KEY);
    this.supabase = null;
    this.isLiveSupabase = false;
  }
}

// Singleton instance
const api = new BackendService();