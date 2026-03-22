/* ═══════════════════════════════════════════════════════════
   ARTVEDA — script.js
   Full interactive application logic
═══════════════════════════════════════════════════════════ */

"use strict";

/* ────────────────────────────────────────────────────────────
   DUMMY DATA
──────────────────────────────────────────────────────────── */
const DATA = {
  users: [
    { id:1, name:"Arjun Sharma",   email:"arjun@artveda.com",   role:"artist", avatar:"https://i.pravatar.cc/100?img=11", joined:"2023-06-12" },
    { id:2, name:"Priya Mehta",    email:"priya@artveda.com",   role:"artist", avatar:"https://i.pravatar.cc/100?img=47", joined:"2023-08-22" },
    { id:3, name:"Rohan Das",      email:"rohan@artveda.com",   role:"user",   avatar:"https://i.pravatar.cc/100?img=33", joined:"2023-11-01" },
    { id:4, name:"Kavya Iyer",     email:"kavya@artveda.com",   role:"artist", avatar:"https://i.pravatar.cc/100?img=57", joined:"2024-01-18" },
    { id:5, name:"Admin User",     email:"admin@artveda.com",   role:"admin",  avatar:"https://i.pravatar.cc/100?img=68", joined:"2023-01-01" },
    { id:6, name:"Siddharth Roy",  email:"sid@artveda.com",     role:"user",   avatar:"https://i.pravatar.cc/100?img=22", joined:"2024-03-05" },
  ],

  artworks: [
    { id:1, user_id:1, title:"Radha Krishna",     category:"Traditional",  description:"A vibrant depiction of divine love using Pahari miniature technique with natural pigments.", image:"https://images.unsplash.com/photo-1579541671172-43429ce17aca?w=600&q=80", likes:241, date:"2024-01-10" },
    { id:2, user_id:2, title:"Urban Mandala",      category:"Digital Art",  description:"Geometric mandala patterns reimagined in a modern urban context. SVG-based digital art.", image:"https://images.unsplash.com/photo-1620503374956-c942862f0372?w=600&q=80", likes:189, date:"2024-01-18" },
    { id:3, user_id:4, title:"Golden Peacock",     category:"Illustration", description:"Intricate peacock illustration inspired by Rajasthani folk art. Gold leaf effect.", image:"https://images.unsplash.com/photo-1560762484-813fc97650a0?w=600&q=80", likes:320, date:"2024-02-05" },
    { id:4, user_id:1, title:"Sacred Geometry",   category:"Digital Art",  description:"The cosmic dance of geometric forms in golden hues. Meditative and hypnotic.", image:"https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80", likes:145, date:"2024-02-14" },
    { id:5, user_id:2, title:"Monsoon Melody",     category:"Photography",  description:"Street photography capturing the first monsoon rain in Kolkata's old streets.", image:"https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80", likes:278, date:"2024-03-02" },
    { id:6, user_id:4, title:"Lotus Temple",       category:"Photography",  description:"The ethereal Lotus Temple at dusk — architecture meeting meditation.", image:"https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80", likes:312, date:"2024-03-15" },
    { id:7, user_id:1, title:"Warli Narrative",    category:"Traditional",  description:"Contemporary take on the ancient Warli tribal art of Maharashtra.", image:"https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=600&q=80", likes:198, date:"2024-03-22" },
    { id:8, user_id:2, title:"Neon Bharatnatyam",  category:"Digital Art",  description:"Classical dance form reinterpreted through neon light digital painting.", image:"https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=600&q=80", likes:255, date:"2024-04-01" },
    { id:9, user_id:4, title:"Ghat at Sunrise",    category:"Photography",  description:"Varanasi ghats bathed in the golden morning light. Long exposure shot.", image:"https://images.unsplash.com/photo-1561361058-c24e021e4b08?w=600&q=80", likes:430, date:"2024-04-10" },
    { id:10,user_id:1, title:"Mughal Garden",      category:"Illustration", description:"Detailed illustration of a Mughal-era garden with floral arabesques.", image:"https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80", likes:167, date:"2024-04-18" },
    { id:11,user_id:2, title:"Tribal Patterns",    category:"Traditional",  description:"Gond tribal art patterns translated into a large-format digital canvas.", image:"https://images.unsplash.com/photo-1605379399642-870262d3d051?w=600&q=80", likes:203, date:"2024-05-01" },
    { id:12,user_id:4, title:"Himalayan Dawn",     category:"Photography",  description:"First light over the Himalayan peaks. Shot at 5800m altitude.", image:"https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=600&q=80", likes:389, date:"2024-05-08" },
  ],

  comments: [
    { id:1, art_id:1, user_id:3, text:"Absolutely mesmerising! The use of natural pigments is evident.", date:"2024-01-12" },
    { id:2, art_id:1, user_id:6, text:"This brings back memories of visiting Himachal. Stunning work.", date:"2024-01-15" },
    { id:3, art_id:2, user_id:3, text:"The geometric precision is incredible. How long did this take?",  date:"2024-01-20" },
    { id:4, art_id:3, user_id:1, text:"The gold leaf effect is perfectly executed. Love the details!",   date:"2024-02-07" },
    { id:5, art_id:9, user_id:3, text:"Varanasi at its most magical. I can almost feel the mist.",       date:"2024-04-12" },
    { id:6, art_id:9, user_id:6, text:"The light in this shot is divine. Masterclass in patience.",      date:"2024-04-14" },
  ],

  blogs: [
    { id:1, user_id:2, title:"The Art of Miniature Painting: A Beginner's Journey", author:"Priya Mehta", date:"2024-02-10", image:"https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=500&q=80", content:"Miniature painting is one of India's most treasured art forms, tracing its roots back to the Mughal era. In this post, I share my journey from a complete beginner to creating my first Pahari miniature..." },
    { id:2, user_id:1, title:"Sacred Geometry: Where Mathematics Meets Spirituality", author:"Arjun Sharma", date:"2024-03-05", image:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80", content:"The mandala has been a symbol of the cosmos in Hindu and Buddhist traditions for millennia. Today, we explore how sacred geometric patterns reflect deeper mathematical truths..." },
    { id:3, user_id:4, title:"Photography in India: Finding Light in Chaos", author:"Kavya Iyer", date:"2024-03-28", image:"https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=500&q=80", content:"India is arguably the most photographically rich country on earth. Every street corner is a story, every face a universe. Here's how I approach street photography in bustling Indian cities..." },
    { id:4, user_id:2, title:"Digital Art Meets Tradition: Reimagining Folk Art", author:"Priya Mehta", date:"2024-04-15", image:"https://images.unsplash.com/photo-1605379399642-870262d3d051?w=500&q=80", content:"What happens when centuries-old folk art traditions collide with modern digital tools? In this exploration, I document my experiment of recreating Gond tribal art using a drawing tablet..." },
  ],

  tutorials: [
    { id:1, title:"Basics of Warli Art", category:"Traditional Art", duration:"45 min", image:"https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=500&q=80", description:"Learn the foundational strokes and symbols of Warli art, one of India's oldest tribal art forms.", content:"Warli art uses basic geometric shapes — circles, triangles, squares — to depict village life and nature..." },
    { id:2, title:"Digital Mandala Design", category:"Digital Art",   duration:"60 min", image:"https://images.unsplash.com/photo-1620503374956-c942862f0372?w=500&q=80", description:"Create stunning digital mandalas using vector tools and symmetry guides in any design software.", content:"The key to a perfect mandala is symmetry. Start with a centre point and work outwards in concentric rings..." },
    { id:3, title:"Street Photography Mastery", category:"Photography", duration:"90 min", image:"https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=500&q=80", description:"Master composition, lighting and storytelling for compelling street photography in Indian cities.", content:"Great street photography requires patience, a quick eye and deep respect for your subjects..." },
    { id:4, title:"Watercolour Landscapes", category:"Painting",     duration:"75 min", image:"https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=500&q=80", description:"Capture the moody atmosphere of Indian landscapes using wet-on-wet watercolour techniques.", content:"Watercolour is all about understanding how water and pigment interact on paper..." },
    { id:5, title:"Procreate for Indian Artists", category:"Digital Art", duration:"50 min", image:"https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=500&q=80", description:"Learn to use Procreate specifically for creating traditional Indian art motifs digitally.", content:"Procreate's brush engine is powerful enough to mimic the feel of traditional Indian brushwork..." },
    { id:6, title:"Portrait Sketching Basics", category:"Drawing",   duration:"40 min", image:"https://images.unsplash.com/photo-1579541671172-43429ce17aca?w=500&q=80", description:"Foundations of portrait sketching with special emphasis on capturing emotional expression.", content:"A great portrait captures not just likeness but emotion. Start with the basic structure of the face..." },
  ],
};

/* ────────────────────────────────────────────────────────────
   APP STATE
──────────────────────────────────────────────────────────── */
const App = {
  currentUser:   null,
  currentPage:   'home',
  galleryFilter: 'All',
  likedArtworks: new Set(),
  savedArtworks: new Set(),
};

/* ────────────────────────────────────────────────────────────
   INIT
──────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initScrollAnimations();
  initNavScroll();
  renderHomeSections();
  renderGallery();
  renderTutorials();
  renderBlogs();
  renderAdminPanel();
  restoreSession();
});

/* ────────────────────────────────────────────────────────────
   NAVIGATION
──────────────────────────────────────────────────────────── */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pg = document.getElementById('p-' + id);
  if (pg) {
    pg.classList.add('active');
    App.currentPage = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Update active nav links
  document.querySelectorAll('.nav-link-av').forEach(l => {
    l.classList.toggle('active', l.dataset.page === id);
  });

  // Special page loads
  if (id === 'dashboard' || id === 'artist-dash') {
    if (!App.currentUser) { showPage('login'); return; }
    const isDash = id === 'artist-dash' || App.currentUser.role === 'artist';
    if (App.currentUser.role === 'artist') loadArtistDash();
    else loadUserDash();
    showPage(App.currentUser.role === 'artist' ? 'artist-dash' : 'user-dash');
    return;
  }
  if (id === 'admin' && (!App.currentUser || App.currentUser.role !== 'admin')) {
    toast('Admin access only.', 'error'); showPage('login'); return;
  }
  if (id === 'upload' && (!App.currentUser || App.currentUser.role !== 'artist')) {
    toast('Only artists can upload.', 'error'); return;
  }
}

function initNavScroll() {
  const nav = document.getElementById('mainNav');
  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 30);
  });
}

function toggleMobileMenu() {
  document.querySelector('#mainNav .navbar-collapse')?.classList.toggle('show');
}

/* ────────────────────────────────────────────────────────────
   AUTH
──────────────────────────────────────────────────────────── */
function handleRegister(e) {
  e && e.preventDefault();
  const name   = document.getElementById('reg-name')?.value.trim();
  const email  = document.getElementById('reg-email')?.value.trim();
  const pass   = document.getElementById('reg-pass')?.value;
  const isArtist = document.getElementById('reg-artist-toggle')?.checked;

  if (!name || !email || !pass) { toast('Please fill all fields.', 'error'); return; }
  if (pass.length < 6)           { toast('Password must be at least 6 characters.', 'error'); return; }

  const existing = DATA.users.find(u => u.email === email);
  if (existing)                  { toast('Email already registered.', 'error'); return; }

  const newUser = {
    id: DATA.users.length + 1,
    name, email,
    role: isArtist ? 'artist' : 'user',
    avatar: `https://i.pravatar.cc/100?img=${Math.floor(Math.random()*70)+1}`,
    joined: new Date().toISOString().slice(0,10),
  };
  DATA.users.push(newUser);
  loginUser(newUser);
  toast(`Welcome to ARTVEDA, ${name}! 🎨`, 'success');
}

function handleLogin(e) {
  e && e.preventDefault();
  const email = document.getElementById('login-email')?.value.trim();
  const pass  = document.getElementById('login-pass')?.value;

  if (!email || !pass) { toast('Please enter your credentials.', 'error'); return; }

  // Demo shortcut — accept any password matching demo emails
  const user = DATA.users.find(u => u.email === email);
  if (!user) { toast('No account found with that email.', 'error'); return; }

  loginUser(user);
  toast(`Welcome back, ${user.name}! ✨`, 'success');
}

function loginUser(user) {
  App.currentUser = user;
  sessionStorage.setItem('av_user', JSON.stringify(user));
  updateNavForAuth();
  if (user.role === 'admin') showPage('admin');
  else if (user.role === 'artist') { loadArtistDash(); showPage('artist-dash'); }
  else { loadUserDash(); showPage('user-dash'); }
}

function logout() {
  App.currentUser = null;
  sessionStorage.removeItem('av_user');
  App.likedArtworks.clear();
  App.savedArtworks.clear();
  updateNavForAuth();
  showPage('home');
  toast('Logged out. See you soon! 🙏', 'success');
}

function restoreSession() {
  const saved = sessionStorage.getItem('av_user');
  if (saved) try { App.currentUser = JSON.parse(saved); updateNavForAuth(); } catch {}
}

function updateNavForAuth() {
  const loggedIn = !!App.currentUser;
  document.querySelectorAll('.auth-only').forEach(el => el.style.display = loggedIn ? '' : 'none');
  document.querySelectorAll('.guest-only').forEach(el => el.style.display = loggedIn ? 'none' : '');
  document.querySelectorAll('.artist-only').forEach(el => el.style.display = (loggedIn && App.currentUser?.role === 'artist') ? '' : 'none');
  document.querySelectorAll('.admin-only').forEach(el => el.style.display = (loggedIn && App.currentUser?.role === 'admin') ? '' : 'none');

  if (loggedIn) {
    const el = document.getElementById('nav-user-name');
    if (el) el.textContent = App.currentUser.name.split(' ')[0];
  }
}

/* ────────────────────────────────────────────────────────────
   HOME SECTIONS
──────────────────────────────────────────────────────────── */
function renderHomeSections() {
  renderFeaturedCarousel();
  renderArtistSpotlight();
}

function renderFeaturedCarousel() {
  const wrap = document.getElementById('featured-carousel-inner');
  if (!wrap) return;
  const featured = DATA.artworks.slice(0, 5);
  wrap.innerHTML = featured.map((a, i) => `
    <div class="carousel-item ${i === 0 ? 'active' : ''}">
      <img src="${a.image}" alt="${a.title}" style="height:500px;object-fit:cover;border-radius:var(--r-lg)"/>
      <div class="carousel-caption-av">
        <span class="sec-label">${a.category}</span>
        <h3 class="sec-title" style="font-size:26px">${a.title}</h3>
        <p style="color:var(--text-muted);font-size:13px;margin-top:5px">
          by ${DATA.users.find(u => u.id === a.user_id)?.name || 'Unknown Artist'}
          &nbsp;·&nbsp; ♥ ${a.likes}
        </p>
        <button class="btn-outline-gold" style="margin-top:14px;font-size:10px;padding:10px 28px" onclick="openArtModal(${a.id})">View Artwork</button>
      </div>
    </div>
  `).join('');
}

function renderArtistSpotlight() {
  const wrap = document.getElementById('artist-spotlight');
  if (!wrap) return;
  const artists = DATA.users.filter(u => u.role === 'artist');
  wrap.innerHTML = artists.map((a, i) => `
    <div class="col-6 col-md-4 col-lg-3" data-av data-av-delay="${i+1}">
      <div class="glass-card artist-card" style="animation-delay:${i*0.1}s">
        <img src="${a.avatar}" alt="${a.name}" class="artist-avatar"/>
        <div class="artist-name">${a.name}</div>
        <div class="artist-style">${['Miniature Painting','Digital Art','Photography','Illustration'][i % 4]}</div>
        <div style="margin-top:12px">
          <span style="font-size:11px;color:var(--text-dim)">${DATA.artworks.filter(w => w.user_id === a.id).length} works</span>
        </div>
      </div>
    </div>
  `).join('');
  initScrollAnimations();
}

/* ────────────────────────────────────────────────────────────
   GALLERY
──────────────────────────────────────────────────────────── */
function renderGallery(filter = 'All') {
  const wrap = document.getElementById('gallery-masonry');
  if (!wrap) return;
  App.galleryFilter = filter;

  document.querySelectorAll('.ftab-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === filter));

  const arts = filter === 'All' ? DATA.artworks : DATA.artworks.filter(a => a.category === filter);
  wrap.innerHTML = arts.map((a, i) => artCardHTML(a, i)).join('');
  initScrollAnimations();
}

function artCardHTML(a, delay = 0) {
  const artist = DATA.users.find(u => u.id === a.user_id);
  const liked  = App.likedArtworks.has(a.id);
  const saved  = App.savedArtworks.has(a.id);
  return `
    <div class="art-card" style="animation-delay:${delay * 60}ms" onclick="openArtModal(${a.id})">
      <img src="${a.image}" alt="${a.title}" loading="lazy"/>
      <div class="art-card-ovr">
        <div class="art-card-title">${a.title}</div>
        <div class="art-card-artist">by ${artist?.name || '—'}</div>
        <div class="art-card-actions">
          <button class="ico-art ${liked ? 'active' : ''}" onclick="event.stopPropagation();toggleLike(${a.id},this)" title="Like">
            ${liked ? '♥' : '♡'}
          </button>
          <button class="ico-art ${saved ? 'active' : ''}" onclick="event.stopPropagation();toggleSave(${a.id},this)" title="Save">
            ${saved ? '🔖' : '🏷'}
          </button>
          <button class="ico-art" onclick="event.stopPropagation();openArtModal(${a.id})" title="View" style="font-size:10px;letter-spacing:.05em;width:auto;padding:0 10px;border-radius:4px">View</button>
        </div>
      </div>
    </div>
  `;
}

function filterGallery(cat) { renderGallery(cat); }

function toggleLike(id, btn) {
  if (!App.currentUser) { toast('Login to like artworks', 'error'); return; }
  if (App.likedArtworks.has(id)) {
    App.likedArtworks.delete(id);
    btn.innerHTML = '♡'; btn.classList.remove('active');
    const art = DATA.artworks.find(a => a.id === id);
    if (art) art.likes = Math.max(0, art.likes - 1);
    toast('Unliked', 'info');
  } else {
    App.likedArtworks.add(id);
    btn.innerHTML = '♥'; btn.classList.add('active');
    const art = DATA.artworks.find(a => a.id === id);
    if (art) art.likes++;
    toast('Liked! ♥', 'success');
  }
}

function toggleSave(id, btn) {
  if (!App.currentUser) { toast('Login to save artworks', 'error'); return; }
  if (App.savedArtworks.has(id)) {
    App.savedArtworks.delete(id);
    btn.innerHTML = '🏷'; btn.classList.remove('active');
    toast('Removed from saved', 'info');
  } else {
    App.savedArtworks.add(id);
    btn.innerHTML = '🔖'; btn.classList.add('active');
    toast('Saved! 🔖', 'success');
  }
}

/* ────────────────────────────────────────────────────────────
   ARTWORK MODAL
──────────────────────────────────────────────────────────── */
function openArtModal(id) {
  const art    = DATA.artworks.find(a => a.id === id);
  const artist = DATA.users.find(u => u.id === art?.user_id);
  if (!art) return;

  document.getElementById('modal-art-img').src      = art.image;
  document.getElementById('modal-art-title').textContent   = art.title;
  document.getElementById('modal-art-artist').textContent  = 'by ' + (artist?.name || '—');
  document.getElementById('modal-art-cat').textContent     = art.category;
  document.getElementById('modal-art-desc').textContent    = art.description;
  document.getElementById('modal-art-likes').textContent   = '♥ ' + art.likes;
  document.getElementById('modal-art-date').textContent    = '📅 ' + art.date;

  // Comments
  const comments = DATA.comments.filter(c => c.art_id === id);
  const cWrap = document.getElementById('modal-comments');
  if (cWrap) {
    cWrap.innerHTML = comments.length ? comments.map((c, i) => {
      const u = DATA.users.find(x => x.id === c.user_id);
      return `
        <div class="comment-item" style="animation-delay:${i*80}ms">
          <div class="comment-av">${(u?.name||'?')[0]}</div>
          <div>
            <div class="comment-name">${u?.name || 'Anonymous'}</div>
            <div class="comment-text">${c.text}</div>
            <div style="font-size:10px;color:var(--text-dim);margin-top:3px">${c.date}</div>
          </div>
        </div>
      `;
    }).join('') : '<p style="color:var(--text-dim);font-size:13px;padding:12px 0">No comments yet. Be the first!</p>';
  }

  // Store current art ID for comment submit
  document.getElementById('art-modal').dataset.artId = id;

  const modal = new bootstrap.Modal(document.getElementById('art-modal'));
  modal.show();
}

function submitComment() {
  if (!App.currentUser) { toast('Login to comment', 'error'); return; }
  const inp    = document.getElementById('new-comment');
  const text   = inp?.value.trim();
  const art_id = parseInt(document.getElementById('art-modal')?.dataset.artId);
  if (!text)   { toast('Write something first!', 'error'); return; }

  const newComment = {
    id: DATA.comments.length + 1,
    art_id,
    user_id: App.currentUser.id,
    text,
    date: new Date().toISOString().slice(0,10),
  };
  DATA.comments.push(newComment);
  if (inp) inp.value = '';

  // Re-render comments inside modal
  const cWrap = document.getElementById('modal-comments');
  const all = DATA.comments.filter(c => c.art_id === art_id);
  const newEl = document.createElement('div');
  newEl.className = 'comment-item';
  newEl.style.animationDelay = '0ms';
  newEl.innerHTML = `
    <div class="comment-av">${App.currentUser.name[0]}</div>
    <div>
      <div class="comment-name">${App.currentUser.name}</div>
      <div class="comment-text">${text}</div>
      <div style="font-size:10px;color:var(--text-dim);margin-top:3px">${newComment.date}</div>
    </div>
  `;
  cWrap?.appendChild(newEl);
  toast('Comment posted!', 'success');
}

/* ────────────────────────────────────────────────────────────
   TUTORIALS
──────────────────────────────────────────────────────────── */
function renderTutorials() {
  const wrap = document.getElementById('tut-grid');
  if (!wrap) return;
  wrap.innerHTML = DATA.tutorials.map((t, i) => `
    <div class="col-md-6 col-lg-4" data-av data-av-delay="${(i%3)+1}">
      <div class="glass-card content-card" style="animation-delay:${i*80}ms" onclick="openTutModal(${t.id})">
        <div style="overflow:hidden">
          <img src="${t.image}" alt="${t.title}"/>
        </div>
        <div class="card-body-av">
          <div class="card-cat-av">${t.category}</div>
          <div class="card-title-av">${t.title}</div>
          <div class="card-text-av">${t.description}</div>
          <div class="card-meta">
            <span>⏱ ${t.duration}</span>
          </div>
        </div>
      </div>
    </div>
  `).join('');
  initScrollAnimations();
}

function openTutModal(id) {
  const t = DATA.tutorials.find(x => x.id === id);
  if (!t) return;
  document.getElementById('tut-modal-title').textContent = t.title;
  document.getElementById('tut-modal-img').src = t.image;
  document.getElementById('tut-modal-cat').textContent  = t.category + ' · ' + t.duration;
  document.getElementById('tut-modal-body').textContent = t.content + ' This is an expanded tutorial covering all the key techniques, materials needed, and step-by-step instructions to help you master this art form. Join thousands of learners who have already completed this tutorial.';
  new bootstrap.Modal(document.getElementById('tut-modal')).show();
}

/* ────────────────────────────────────────────────────────────
   BLOGS
──────────────────────────────────────────────────────────── */
function renderBlogs() {
  const wrap = document.getElementById('blog-grid');
  if (!wrap) return;
  wrap.innerHTML = DATA.blogs.map((b, i) => `
    <div class="col-md-6 col-lg-3" data-av data-av-delay="${(i%4)+1}">
      <div class="glass-card content-card" style="animation-delay:${i*80}ms" onclick="expandBlog(${b.id},this)">
        <div style="overflow:hidden">
          <img src="${b.image}" alt="${b.title}"/>
        </div>
        <div class="card-body-av">
          <div class="card-title-av">${b.title}</div>
          <div class="card-meta">
            <span>✍ ${b.author}</span> · <span>${b.date}</span>
          </div>
          <div class="card-text-av" style="margin-top:9px">${b.content.slice(0,110)}…</div>
          <button class="btn-outline-gold" style="margin-top:14px;font-size:10px;padding:8px 22px" onclick="event.stopPropagation();openBlogModal(${b.id})">Read More</button>
        </div>
      </div>
    </div>
  `).join('');
  initScrollAnimations();
}

function openBlogModal(id) {
  const b = DATA.blogs.find(x => x.id === id);
  if (!b) return;
  document.getElementById('blog-modal-title').textContent  = b.title;
  document.getElementById('blog-modal-author').textContent = '✍ ' + b.author + ' · ' + b.date;
  document.getElementById('blog-modal-img').src = b.image;
  document.getElementById('blog-modal-body').textContent   = b.content + ' This article has been expanded with additional insights, historical context, and practical takeaways for artists at every level. The intersection of tradition and modern practice is where the most exciting artistic discoveries happen.';
  new bootstrap.Modal(document.getElementById('blog-modal')).show();
}

/* ────────────────────────────────────────────────────────────
   UPLOAD
──────────────────────────────────────────────────────────── */
function initDropzone() {
  const zone = document.getElementById('dropzone');
  const fileInput = document.getElementById('art-file');
  const preview = document.getElementById('art-preview');
  if (!zone || !fileInput) return;

  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('over');
    const file = e.dataTransfer?.files[0];
    if (file) handleFileSelect(file, preview, zone);
  });
  zone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handleFileSelect(fileInput.files[0], preview, zone);
  });
}

function handleFileSelect(file, preview, zone) {
  if (!file.type.startsWith('image/')) { toast('Please select an image file.', 'error'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    preview.src = e.target.result;
    preview.classList.add('show');
    zone.querySelector('.drop-icon').textContent = '✓';
    zone.querySelector('p')?.remove();
    zone.querySelector('small')?.remove();
  };
  reader.readAsDataURL(file);
}

function submitUpload(e) {
  e && e.preventDefault();
  if (!App.currentUser || App.currentUser.role !== 'artist') {
    toast('Only artists can upload.', 'error'); return;
  }
  const title = document.getElementById('art-title')?.value.trim();
  const cat   = document.getElementById('art-cat')?.value;
  const desc  = document.getElementById('art-desc')?.value.trim();
  const prev  = document.getElementById('art-preview');
  if (!title || !cat || !desc) { toast('Please fill all fields.', 'error'); return; }

  const newArt = {
    id: DATA.artworks.length + 1,
    user_id: App.currentUser.id,
    title, category: cat, description: desc,
    image: prev?.src || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600',
    likes: 0,
    date: new Date().toISOString().slice(0,10),
  };
  DATA.artworks.unshift(newArt);

  toast('Artwork uploaded successfully! 🎨', 'success');
  // Reset form
  ['art-title','art-cat','art-desc'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  if (prev) { prev.src=''; prev.classList.remove('show'); }
  const zone = document.getElementById('dropzone');
  if (zone) { zone.querySelector('.drop-icon').textContent='🎨'; }

  // Refresh gallery and dash
  renderGallery(App.galleryFilter);
  loadArtistDash();
  setTimeout(() => showPage('artist-dash'), 1200);
}

/* ────────────────────────────────────────────────────────────
   DASHBOARDS
──────────────────────────────────────────────────────────── */
function loadUserDash() {
  const u = App.currentUser;
  if (!u) return;
  setEl('ud-name',   u.name);
  setEl('ud-email',  u.email);
  setEl('ud-role',   u.role);
  setImg('ud-avatar',u.avatar);
  setEl('ud-joined', 'Joined ' + u.joined);

  // Liked artworks
  const likedWrap = document.getElementById('ud-liked-grid');
  if (likedWrap) {
    const liked = DATA.artworks.filter(a => App.likedArtworks.has(a.id));
    likedWrap.innerHTML = liked.length
      ? liked.map(a => `<div class="art-card" style="animation-delay:0" onclick="openArtModal(${a.id})"><img src="${a.image}" alt="${a.title}" style="height:140px"/><div class="art-card-ovr"><div class="art-card-title">${a.title}</div></div></div>`).join('')
      : '<p style="color:var(--text-dim);font-size:13px">No liked artworks yet. Explore the gallery!</p>';
  }

  // Saved artworks
  const savedWrap = document.getElementById('ud-saved-grid');
  if (savedWrap) {
    const saved = DATA.artworks.filter(a => App.savedArtworks.has(a.id));
    savedWrap.innerHTML = saved.length
      ? saved.map(a => `<div class="art-card" style="animation-delay:0" onclick="openArtModal(${a.id})"><img src="${a.image}" alt="${a.title}" style="height:140px"/><div class="art-card-ovr"><div class="art-card-title">${a.title}</div></div></div>`).join('')
      : '<p style="color:var(--text-dim);font-size:13px">Nothing saved yet.</p>';
  }
}

function loadArtistDash() {
  const u = App.currentUser;
  if (!u) return;
  setEl('ad-name',   u.name);
  setEl('ad-email',  u.email);
  setImg('ad-avatar', u.avatar);
  setEl('ad-role',   'Artist');

  const myArts = DATA.artworks.filter(a => a.user_id === u.id);
  const totalLikes = myArts.reduce((s,a) => s + a.likes, 0);
  const totalComments = DATA.comments.filter(c => myArts.some(a => a.id === c.art_id)).length;

  setEl('ad-stat-works',    myArts.length);
  setEl('ad-stat-likes',    totalLikes);
  setEl('ad-stat-comments', totalComments);

  // My artworks mini grid
  const wrap = document.getElementById('ad-my-works');
  if (wrap) {
    wrap.innerHTML = myArts.length
      ? myArts.map(a => `
          <div class="mini-card glass-card">
            <img src="${a.image}" alt="${a.title}"/>
            <div class="mini-card-info">
              <div class="mini-card-title">${a.title}</div>
              <div class="mini-card-price">♥ ${a.likes} likes</div>
            </div>
            <div class="mini-card-actions">
              <button class="btn-sm-edit" onclick="editArtwork(${a.id})">Edit</button>
              <button class="btn-sm-del" onclick="deleteArtwork(${a.id})">Delete</button>
            </div>
          </div>
        `).join('')
      : '<p style="color:var(--text-dim);font-size:13px">No artworks yet. Upload your first piece!</p>';
  }
}

function switchDashPanel(panelId) {
  document.querySelectorAll('.dash-content-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.dash-nav-lnk').forEach(l => l.classList.remove('active'));
  const panel = document.getElementById(panelId);
  if (panel) panel.classList.add('active');
  event.currentTarget?.classList.add('active');
}

function editArtwork(id) {
  toast('Edit panel for artwork #' + id + ' — would open edit form.', 'info');
}

function deleteArtwork(id) {
  const idx = DATA.artworks.findIndex(a => a.id === id);
  if (idx !== -1) DATA.artworks.splice(idx, 1);
  loadArtistDash();
  renderGallery(App.galleryFilter);
  toast('Artwork deleted.', 'info');
}

/* ────────────────────────────────────────────────────────────
   ADMIN PANEL
──────────────────────────────────────────────────────────── */
function renderAdminPanel() {
  // KPIs
  setEl('admin-kpi-users',    DATA.users.length);
  setEl('admin-kpi-artworks', DATA.artworks.length);
  setEl('admin-kpi-blogs',    DATA.blogs.length);
  setEl('admin-kpi-comments', DATA.comments.length);

  // Users table
  const uTbody = document.getElementById('admin-users-tbody');
  if (uTbody) {
    uTbody.innerHTML = DATA.users.map(u => `
      <tr>
        <td>${u.id}</td>
        <td style="color:var(--text-light);font-weight:600">${u.name}</td>
        <td>${u.email}</td>
        <td><span class="role-badge-sm rb-${u.role}">${u.role}</span></td>
        <td>${u.joined}</td>
        <td>
          <button class="btn-sm-edit" onclick="adminEditUser(${u.id})">Edit</button>
          <button class="btn-sm-del" onclick="adminDeleteUser(${u.id})" style="margin-left:5px">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  // Artworks table
  const aTbody = document.getElementById('admin-artworks-tbody');
  if (aTbody) {
    aTbody.innerHTML = DATA.artworks.map(a => {
      const artist = DATA.users.find(u => u.id === a.user_id);
      return `
        <tr>
          <td>${a.id}</td>
          <td>
            <div style="display:flex;align-items:center;gap:9px">
              <img src="${a.image}" style="width:38px;height:38px;object-fit:cover;border-radius:5px;border:1px solid rgba(212,175,55,0.2)"/>
              <span style="color:var(--text-light)">${a.title}</span>
            </div>
          </td>
          <td>${artist?.name || '—'}</td>
          <td><span style="font-size:10px;color:var(--gold3)">${a.category}</span></td>
          <td>♥ ${a.likes}</td>
          <td>
            <button class="btn-sm-del" onclick="adminDeleteArtwork(${a.id})">Remove</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Comments table
  const cTbody = document.getElementById('admin-comments-tbody');
  if (cTbody) {
    cTbody.innerHTML = DATA.comments.map(c => {
      const user = DATA.users.find(u => u.id === c.user_id);
      const art  = DATA.artworks.find(a => a.id === c.art_id);
      return `
        <tr>
          <td>${c.id}</td>
          <td style="color:var(--text-light)">${user?.name || '—'}</td>
          <td>${art?.title || '—'}</td>
          <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.text}</td>
          <td>${c.date}</td>
          <td><button class="btn-sm-del" onclick="adminDeleteComment(${c.id})">Remove</button></td>
        </tr>
      `;
    }).join('');
  }
}

function switchAdminSection(id) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.admin-nav-lnk').forEach(l => l.classList.remove('active'));
  const sec = document.getElementById('admin-sec-' + id);
  if (sec) sec.classList.add('active');
  event.currentTarget?.classList.add('active');
}

function adminEditUser(id) { toast(`Edit user #${id} — would open edit form.`, 'info'); }
function adminDeleteUser(id) {
  const idx = DATA.users.findIndex(u => u.id === id);
  if (idx !== -1) DATA.users.splice(idx, 1);
  renderAdminPanel(); toast('User removed.', 'info');
}
function adminDeleteArtwork(id) {
  const idx = DATA.artworks.findIndex(a => a.id === id);
  if (idx !== -1) DATA.artworks.splice(idx, 1);
  renderAdminPanel(); renderGallery(App.galleryFilter);
  toast('Artwork removed.', 'info');
}
function adminDeleteComment(id) {
  const idx = DATA.comments.findIndex(c => c.id === id);
  if (idx !== -1) DATA.comments.splice(idx, 1);
  renderAdminPanel(); toast('Comment removed.', 'info');
}

/* ────────────────────────────────────────────────────────────
   FEEDBACK
──────────────────────────────────────────────────────────── */
function submitFeedback(e) {
  e && e.preventDefault();
  const name    = document.getElementById('fb-name')?.value.trim();
  const email   = document.getElementById('fb-email')?.value.trim();
  const message = document.getElementById('fb-msg')?.value.trim();
  if (!name || !email || !message) { toast('Please fill all fields.', 'error'); return; }

  const wrap = document.getElementById('feedback-form');
  if (wrap) wrap.innerHTML = `
    <div class="success-anim">
      <div style="font-size:52px;margin-bottom:14px">🙏</div>
      <div style="font-family:'Cinzel',serif;font-size:22px;color:var(--gold);margin-bottom:8px">Namaste, ${name}!</div>
      <div style="color:var(--text-muted);font-family:'Crimson Pro',serif;font-size:16px;font-style:italic">Your message has been received. We'll be in touch shortly.</div>
    </div>
  `;
}

/* ────────────────────────────────────────────────────────────
   PARTICLES (Hero background)
──────────────────────────────────────────────────────────── */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x     = Math.random() * W;
      this.y     = Math.random() * H;
      this.r     = Math.random() * 1.4 + 0.3;
      this.speed = Math.random() * 0.4 + 0.1;
      this.alpha = Math.random() * 0.6 + 0.15;
      this.dx    = (Math.random() - 0.5) * 0.3;
      this.dy    = -this.speed;
    }
    update() {
      this.x += this.dx; this.y += this.dy;
      if (this.y < -5 || this.x < -5 || this.x > W + 5) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212,175,55,${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
}

/* ────────────────────────────────────────────────────────────
   SCROLL ANIMATIONS
──────────────────────────────────────────────────────────── */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); observer.unobserve(e.target); } });
  }, { threshold: 0.12 });

  document.querySelectorAll('[data-av]').forEach(el => {
    el.classList.remove('vis');
    observer.observe(el);
  });
}

/* ────────────────────────────────────────────────────────────
   TOAST
──────────────────────────────────────────────────────────── */
function toast(msg, type = 'info') {
  const c = document.getElementById('toastContainer');
  if (!c) return;
  const el = document.createElement('div');
  el.className = `av-toast ${type}`;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

/* ────────────────────────────────────────────────────────────
   UTILITIES
──────────────────────────────────────────────────────────── */
function setEl(id, val) { const el = document.getElementById(id); if(el) el.textContent = val; }
function setImg(id, src){ const el = document.getElementById(id); if(el) el.src = src; }

// Expose globals
window.showPage          = showPage;
window.handleLogin       = handleLogin;
window.handleRegister    = handleRegister;
window.logout            = logout;
window.renderGallery     = renderGallery;
window.filterGallery     = filterGallery;
window.openArtModal      = openArtModal;
window.submitComment     = submitComment;
window.toggleLike        = toggleLike;
window.toggleSave        = toggleSave;
window.initDropzone      = initDropzone;
window.submitUpload      = submitUpload;
window.submitFeedback    = submitFeedback;
window.switchDashPanel   = switchDashPanel;
window.switchAdminSection= switchAdminSection;
window.adminEditUser     = adminEditUser;
window.adminDeleteUser   = adminDeleteUser;
window.adminDeleteArtwork= adminDeleteArtwork;
window.adminDeleteComment= adminDeleteComment;
window.editArtwork       = editArtwork;
window.deleteArtwork     = deleteArtwork;
window.openTutModal      = openTutModal;
window.openBlogModal     = openBlogModal;
window.loadUserDash      = loadUserDash;
window.loadArtistDash    = loadArtistDash;
window.toggleMobileMenu  = toggleMobileMenu;