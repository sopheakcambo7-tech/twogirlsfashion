/**
 * ============================================================
 * LUXE KH - AUTHENTICATION (Fixed Version)
 * ============================================================
 */

// 🔐 ព័ត៌មាន Admin សម្រាប់ Local Mode
const LOCAL_ADMIN = {
  email: '',
  password: ''
};

const AUTH_KEY = 'luxekh_admin_session';

/* ---------- ពិនិត្យថាតើ Login រួចហើយឬនៅ ---------- */
function isAdminLoggedIn() {
  const session = localStorage.getItem(AUTH_KEY);
  if (!session) return false;
  try {
    const data = JSON.parse(session);
    return data.expiresAt > Date.now();
  } catch (e) { 
    return false; 
  }
}

/* ---------- បង្កើត Session ---------- */
function createAdminSession(email) {
  const session = {
    email: email,
    loginAt: Date.now(),
    expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 ម៉ោង
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

/* ---------- Logout (សម្រាប់ Admin) ---------- */
function adminLogout() {
  localStorage.removeItem(AUTH_KEY);
  window.location.replace('login.html');
}

/* ---------- ដំណើរការ Login (ទាញពី Supabase ជាអាទិភាព) ---------- */
async function handleLogin(e) {
  if (e) e.preventDefault();
  
  const emailInput = document.getElementById('emailInput');
  const passwordInput = document.getElementById('passwordInput');
  if (!emailInput || !passwordInput) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  
  const btn = document.getElementById('loginBtn');
  const btnText = document.getElementById('btnText');
  const btnIcon = document.getElementById('btnIcon');
  const errorMsg = document.getElementById('errorMsg');
  const errorText = document.getElementById('errorText');

  if (errorMsg) errorMsg.classList.add('hidden');

  // Loading State
  if (btn) {
    btn.disabled = true;
    btn.classList.add('opacity-70', 'cursor-not-allowed');
  }
  if (btnIcon) btnIcon.className = 'spinner';
  if (btnText) btnText.textContent = 'កំពុងផ្ទៀងផ្ទាត់...';

  try {
    let success = false;
    let errorMessage = '';

    // ============================================================
    // ១. ព្យាយាម Login ជាមួយ Supabase Auth មុនគេ
    // ============================================================
    if (typeof api !== 'undefined' && api.isLiveSupabase && api.supabase) {
      const { data, error } = await api.supabase.auth.signInWithPassword({ 
        email: email, 
        password: password 
      });
      
      if (error) {
        // បើ Supabase បដិសេធ (ឧ. លេខសម្ងាត់ខុស) បង្ហាញ Error
        errorMessage = 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ! (' + error.message + ')';
      } else if (data.user) {
        // បើ Supabase អនុញ្ញាត -> ជោគជ័យ
        success = true;
        console.log('Supabase Login ជោគជ័យ:', data.user.email);
      }
    } 
    // ============================================================
    // ២. ប្រសិនបើមិនបានភ្ជាប់ Supabase -> ប្រើ Local Check
    // ============================================================
    else {
      if (email === LOCAL_ADMIN.email && password === LOCAL_ADMIN.password) {
        success = true;
      } else {
        errorMessage = 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ! (Local Mode)';
      }
    }

    // ============================================================
    // ៣. បង្ហាញលទ្ធផល
    // ============================================================
    if (success) {
      createAdminSession(email); // រក្សាទុក Session ក្នុង LocalStorage
      
      if (btnIcon) btnIcon.className = 'fa-solid fa-circle-check';
      if (btnText) btnText.textContent = 'ជោគជ័យ! កំពុងចូល...';
      if (btn) {
        btn.classList.remove('bg-amber-500', 'hover:bg-amber-400');
        btn.classList.add('bg-emerald-600');
      }
      
      if (typeof showToast === 'function') {
        showToast('ចូលប្រើប្រាស់ជោគជ័យ!', 'success');
      }
      
      setTimeout(() => {
        window.location.replace('admin.html');
      }, 1000);
    } else {
      throw new Error(errorMessage);
    }
  } catch (err) {
    if (errorText) errorText.textContent = err.message;
    if (errorMsg) errorMsg.classList.remove('hidden');
    
    const card = document.getElementById('loginCard');
    if (card) {
      card.classList.add('animate-shake');
      setTimeout(() => card.classList.remove('animate-shake'), 500);
    }

    if (btn) {
      btn.disabled = false;
      btn.classList.remove('opacity-70', 'cursor-not-allowed');
    }
    if (btnIcon) btnIcon.className = 'fa-solid fa-arrow-right-to-bracket';
    if (btnText) btnText.textContent = 'ចូលប្រើប្រាស់ (Login)';
  }
}

/* ---------- បង្ហាញ/លាក់ ពាក្យសម្ងាត់ ---------- */
function togglePassword() {
  const input = document.getElementById('passwordInput');
  const icon = document.getElementById('eyeIcon');
  if (!input || !icon) return;
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-regular fa-eye-slash text-sm';
  } else {
    input.type = 'password';
    icon.className = 'fa-regular fa-eye text-sm';
  }
}

/* ---------- Particle Animation Background (សម្រាប់ Login Page) ---------- */
function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: null, y: null, radius: 150 };
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  
  window.addEventListener('mousemove', function(e) {
    mouse.x = e.x;
    mouse.y = e.y;
  });
  
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x > canvas.width) this.x = 0;
      if (this.x < 0) this.x = canvas.width;
      if (this.y > canvas.height) this.y = 0;
      if (this.y < 0) this.y = canvas.height;
      
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        this.x -= dx * force * 0.03;
        this.y -= dy * force * 0.03;
      }
    }
    draw() {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.6)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  for (let i = 0; i < 80; i++) {
    particles.push(new Particle());
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(function(p) { p.update(); p.draw(); });
    
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.strokeStyle = 'rgba(251, 191, 36, ' + (0.15 - dist / 800) + ')';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
}

/* ---------- ចាប់ផ្តើមដំណើរការ (Init) ---------- */
document.addEventListener('DOMContentLoaded', function() {
  // ប្រសិនបើនៅលើទំព័រ Login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    if (isAdminLoggedIn()) {
      window.location.replace('admin.html');
      return;
    }
    
    initParticles();
    loginForm.addEventListener('submit', handleLogin);
  }
});

/* ============================================================
   Upload Image ទៅ Supabase Storage (ឬ Local បើគ្មាន Supabase)
   ============================================================ */
async function uploadImageToStorage(file, bucket = 'product-images') {
  // ១. ពិនិត្យទំហំ
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('រូបភាពធំពេក (កំណត់ 5MB)');
  }

  // ២. ប្រសិនបើមាន Supabase -> Upload ទៅ Cloud
  if (typeof api !== 'undefined' && api.isLiveSupabase && api.supabase) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { data, error } = await api.supabase.storage
      .from(bucket)
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (error) throw new Error('Upload បរាជ័យ: ' + error.message);

    // យក Public URL
    const { data: urlData } = api.supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } 
  
  // ៣. ប្រសិនបើគ្មាន Supabase -> ប្រើ Base64 (Local Mode)
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(new Error('អានរូបភាពបរាជ័យ'));
    reader.readAsDataURL(file);
  });
}