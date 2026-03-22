/**
 * profile-page.js — Art Veda
 * Handles:
 *  - Artist profile: create (POST) + update (PATCH)
 *  - Artworks: upload (POST), edit (PATCH), delete (DELETE), display grid
 */

const ARTIST_API  = "http://localhost:3000/artist_profiles";
const ARTWORK_API = "http://localhost:3000/artworks";

/* ════════════════════════════════════════════════
   UTILITIES
════════════════════════════════════════════════ */
function toArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem("user")) || null; }
  catch { return null; }
}

const $ = (id) => document.getElementById(id);
function show(el) { el && el.classList.remove("hidden"); }
function hide(el) { el && el.classList.add("hidden"); }

function showToast(message, type = "success") {
  const existing = $("av-toast");
  if (existing) existing.remove();
  const t = document.createElement("div");
  t.id = "av-toast";
  t.style.cssText = `
    position:fixed;bottom:88px;left:50%;transform:translateX(-50%);
    z-index:9999;padding:12px 28px;border-radius:999px;
    font-family:Inter,sans-serif;font-size:13px;font-weight:600;
    letter-spacing:.04em;box-shadow:0 8px 32px rgba(0,0,0,.18);
    background:${type === "error" ? "#ba1a1a" : "#182442"};
    color:#fff;transition:opacity .4s;white-space:nowrap;
  `;
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 400); }, 3000);
}

/* ════════════════════════════════════════════════
   PROFILE — fetch / render / form
════════════════════════════════════════════════ */
async function fetchArtistProfileByUserId(userId) {
  if (!userId) return null;
  try {
    const res  = await fetch(`${ARTIST_API}?user_id=${encodeURIComponent(String(userId))}`);
    const list = toArray(await res.json());
    return list.length ? list[0] : null;
  } catch (e) { console.error(e); return null; }
}

function renderProfile(user, profile) {
  const setText = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  setText("display-role-label", user.role === "artist" ? "Artist" : "Collector");
  setText("display-name",  user.name || user.email?.split("@")[0] || "—");
  setText("display-email", user.email || "");

  if (!profile) return;

  if (profile.profile_image_url) {
    const img = $("profile-avatar-img");
    if (img) img.src = profile.profile_image_url;
  }
  if (profile.cover_image_url) {
    const wrap = $("profile-cover-wrap"), img = $("profile-cover-img");
    if (wrap && img) { img.src = profile.cover_image_url; show(wrap); }
  }

  const tagParts = [profile.specialization, profile.location].filter(Boolean);
  const tagEl = $("display-tagline");
  if (tagEl && tagParts.length) tagEl.textContent = tagParts.join(" · ");

  const bioEl = $("display-bio");
  if (bioEl && profile.bio) { bioEl.textContent = profile.bio; show(bioEl); }

  if (profile.is_verified_artist) show($("verified-badge"));

  setText("stat-artworks",   String(profile.total_artworks  ?? 0));
  setText("stat-followers",  String(profile.total_followers  ?? 0));
  setText("stat-experience", profile.experience_level || "—");

  const linksWrap = $("social-links");
  if (linksWrap) {
    linksWrap.innerHTML = "";
    if (profile.website_url) linksWrap.innerHTML += `
      <a href="${profile.website_url}" target="_blank" rel="noopener"
         class="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold uppercase tracking-widest">
        <span class="material-symbols-outlined text-base">language</span> Website</a>`;
    if (profile.instagram_handle) {
      const h = profile.instagram_handle.replace(/^@/, "");
      linksWrap.innerHTML += `
        <a href="https://instagram.com/${h}" target="_blank" rel="noopener"
           class="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold uppercase tracking-widest">
          <span class="material-symbols-outlined text-base">photo_camera</span> @${h}</a>`;
    }
    if (profile.twitter_handle) {
      const h = profile.twitter_handle.replace(/^@/, "");
      linksWrap.innerHTML += `
        <a href="https://x.com/${h}" target="_blank" rel="noopener"
           class="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold uppercase tracking-widest">
          <span class="material-symbols-outlined text-base">alternate_email</span> @${h}</a>`;
    }
  }
}

function fillFormFromProfile(profile) {
  if (!profile) return;
  const set = (id, val) => { const el = $(id); if (el) el.value = val || ""; };
  set("bio",           profile.bio);
  set("profileImage",  profile.profile_image_url);
  set("coverImage",    profile.cover_image_url);
  set("location",      profile.location);
  set("website",       profile.website_url);
  set("instagram",     profile.instagram_handle);
  set("twitter",       profile.twitter_handle);
  set("specialization",profile.specialization);
  if (profile.experience_level && window.syncExperienceChips) window.syncExperienceChips(profile.experience_level);
  ["profileImage","coverImage"].forEach(id => $(id)?.dispatchEvent(new Event("input")));
}

function switchFormToEditMode() {
  const setText = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  setText("profile-form-title",    "Edit your artist profile");
  setText("profile-form-subtitle", "Update your bio, images, and links. Changes go live immediately.");
  setText("submit-label", "Save changes");
  setText("submit-icon",  "save");
  const btn = $("form-submit-btn");
  if (btn) btn.dataset.mode = "update";
  show($("form-close-btn"));
  show($("form-cancel-btn"));
  show($("edit-profile-toggle"));
  show($("upload-artwork-btn"));
}

function buildProfilePayload(userId) {
  return {
    user_id: userId,
    bio:               $("bio")?.value?.trim() || "",
    profile_image_url: $("profileImage")?.value?.trim() || "",
    cover_image_url:   $("coverImage")?.value?.trim() || "",
    location:          $("location")?.value?.trim() || "",
    website_url:       $("website")?.value?.trim() || "",
    instagram_handle:  $("instagram")?.value?.trim() || "",
    twitter_handle:    $("twitter")?.value?.trim() || "",
    specialization:    $("specialization")?.value?.trim() || "",
    experience_level:  document.querySelector('.experience-chip input[type=radio]:checked')?.value
                       || $("experience-select")?.value || "Emerging",
    updated_at: new Date().toISOString(),
  };
}

async function handleProfileSubmit(e, user) {
  e.preventDefault();
  const isUpdate = $("form-submit-btn")?.dataset?.mode === "update";

  if (isUpdate) {
    const existing = await fetchArtistProfileByUserId(user.id);
    if (!existing) { showToast("No profile found to update.", "error"); return; }
    try {
      const res = await fetch(`${ARTIST_API}/${existing.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildProfilePayload(user.id)),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      showToast("Profile updated!");
      renderProfile(user, updated);
      hide($("create-profile-card"));
    } catch { showToast("Could not update profile.", "error"); }
    return;
  }

  // CREATE
  const payload = {
    ...buildProfilePayload(user.id),
    is_featured: false, is_verified_artist: false,
    total_followers: 0, total_artworks: 0,
    created_at: new Date().toISOString(),
  };
  try {
    const res = await fetch(ARTIST_API, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error();
    const created = await res.json();
    showToast("Artist profile created!");
    renderProfile(user, created);
    hide($("create-profile-card"));
    switchFormToEditMode();
    fillFormFromProfile(created);
    loadMyArtworks(user.id);
  } catch { showToast("Could not create profile.", "error"); }
}

/* ════════════════════════════════════════════════
   ARTWORKS — load + render grid
════════════════════════════════════════════════ */
async function loadMyArtworks(artistId) {
  const section = $("my-artworks-section");
  const grid    = $("artworks-grid");
  const empty   = $("artworks-empty");
  if (!section || !grid) return;

  show(section);
  grid.innerHTML = `<div class="col-span-full text-center py-12 text-on-surface-variant text-sm animate-pulse">Loading artworks…</div>`;

  try {
    const res  = await fetch(`${ARTWORK_API}?artist_id=${encodeURIComponent(String(artistId))}`);
    const list = toArray(await res.json());

    if (!list.length) {
      grid.innerHTML = "";
      show(empty);
      return;
    }
    hide(empty);
    grid.innerHTML = list.map(artworkCard).join("");

    grid.querySelectorAll("[data-edit-id]").forEach(btn =>
      btn.addEventListener("click", () => openArtworkModal(btn.dataset.editId))
    );
    grid.querySelectorAll("[data-delete-id]").forEach(btn =>
      btn.addEventListener("click", () => deleteArtwork(btn.dataset.deleteId, artistId))
    );
  } catch (e) {
    console.error(e);
    grid.innerHTML = `<p class="col-span-full text-error text-sm py-8 text-center">Could not load artworks.</p>`;
  }
}

function artworkCard(art) {
  const img  = art.thumbnail_url || art.image_url
    || "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=400&h=400&fit=crop";
  const sale = art.is_for_sale
    ? `<span class="absolute top-3 left-3 bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full z-10">For Sale</span>`
    : "";
  const tags = Array.isArray(art.tags) ? art.tags : (art.tags ? String(art.tags).split(",") : []);
  const tagHtml = tags.slice(0, 3).map(t =>
    `<span class="text-[10px] uppercase tracking-widest font-semibold text-on-surface-variant border border-outline-variant/40 px-2 py-0.5 rounded-full">${t.trim()}</span>`
  ).join("");

  return `
    <article class="group relative bg-white border border-outline-variant/20 rounded-2xl overflow-hidden editorial-shadow hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
      <div class="relative aspect-[4/3] overflow-hidden bg-surface-container-low">
        <img src="${img}" alt="${art.title || 'Artwork'}"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onerror="this.src='https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=400&h=300&fit=crop'"/>
        ${sale}
        <!-- hover overlay with actions -->
        <div class="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
          <button data-edit-id="${art.id}"
            class="flex items-center gap-1.5 bg-white text-primary px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg hover:scale-105 transition-transform"
            title="Edit">
            <span class="material-symbols-outlined text-sm">edit</span> Edit
          </button>
          <button data-delete-id="${art.id}"
            class="flex items-center gap-1.5 bg-white text-error px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg hover:scale-105 transition-transform"
            title="Delete">
            <span class="material-symbols-outlined text-sm">delete</span>
          </button>
        </div>
      </div>
      <div class="p-4 md:p-5">
        <h4 class="font-headline italic text-[#182442] text-lg leading-tight truncate mb-1">${art.title || "Untitled"}</h4>
        <div class="flex items-center justify-between">
          <span class="text-xs text-on-surface-variant uppercase tracking-widest font-medium">${art.category || ""}${art.medium ? " · " + art.medium : ""}</span>
          <div class="flex items-center gap-2.5 text-xs text-on-surface-variant">
            <span class="flex items-center gap-0.5">
              <span class="material-symbols-outlined text-sm" style="font-variation-settings:'FILL' 1;">favorite</span>
              ${art.like_count ?? 0}
            </span>
            <span class="flex items-center gap-0.5">
              <span class="material-symbols-outlined text-sm">visibility</span>
              ${art.view_count ?? 0}
            </span>
          </div>
        </div>
        ${tagHtml ? `<div class="flex flex-wrap gap-1.5 mt-2.5">${tagHtml}</div>` : ""}
      </div>
    </article>`;
}

/* ════════════════════════════════════════════════
   ARTWORK MODAL — open / close / submit / delete
════════════════════════════════════════════════ */
async function openArtworkModal(artworkId = null) {
  const modal = $("artwork-modal");
  const form  = $("artwork-form");
  if (!modal || !form) return;

  form.reset();
  const setText = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  setText("artwork-modal-title",  artworkId ? "Edit Artwork" : "Upload New Artwork");
  setText("artwork-submit-label", artworkId ? "Save changes" : "Upload artwork");
  setText("artwork-submit-icon",  artworkId ? "save" : "cloud_upload");
  form.dataset.artworkId = artworkId || "";

  // hide previews
  ["aw-imageUrl-preview","aw-thumbnailUrl-preview"].forEach(id => {
    const el = $(id); if (el) { el.src = ""; el.classList.add("hidden"); }
  });

  if (artworkId) {
    try {
      const res = await fetch(`${ARTWORK_API}/${artworkId}`);
      const art = await res.json();
      const set = (id, val) => { const el = $(id); if (el) el.value = val || ""; };
      set("aw-title",        art.title);
      set("aw-description",  art.description);
      set("aw-imageUrl",     art.image_url);
      set("aw-thumbnailUrl", art.thumbnail_url);
      set("aw-category",     art.category);
      set("aw-style",        art.style);
      set("aw-medium",       art.medium);
      set("aw-tags",         Array.isArray(art.tags) ? art.tags.join(", ") : (art.tags || ""));
      const fs = $("aw-forSale"); if (fs) fs.checked = !!art.is_for_sale;
      ["aw-imageUrl","aw-thumbnailUrl"].forEach(id => $(id)?.dispatchEvent(new Event("input")));
    } catch(e) { console.error(e); }
  }

  show(modal);
  requestAnimationFrame(() => {
    const inner = $("artwork-modal-inner");
    if (inner) { inner.style.transform = "scale(1)"; inner.style.opacity = "1"; }
  });
  document.body.style.overflow = "hidden";
}

function closeArtworkModal() {
  const modal = $("artwork-modal");
  const inner = $("artwork-modal-inner");
  if (inner) { inner.style.transform = "scale(0.97)"; inner.style.opacity = "0"; }
  setTimeout(() => {
    if (modal) hide(modal);
    document.body.style.overflow = "";
    if (inner) { inner.style.transform = ""; inner.style.opacity = ""; }
  }, 180);
}

async function handleArtworkSubmit(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const submitBtn = $("artwork-submit-btn");
  if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = "0.7"; }

  const form = $("artwork-form");
  const artworkId = form?.dataset?.artworkId || "";

  const rawTags = $("aw-tags")?.value?.trim() || "";
  const tags = rawTags ? rawTags.split(",").map(t => t.trim()).filter(Boolean) : [];

  const payload = {
    artist_id:     user.id,
    title:         $("aw-title")?.value?.trim() || "",
    description:   $("aw-description")?.value?.trim() || "",
    image_url:     $("aw-imageUrl")?.value?.trim() || "",
    thumbnail_url: $("aw-thumbnailUrl")?.value?.trim() || "",
    category:      $("aw-category")?.value || "",
    style:         $("aw-style")?.value?.trim() || "",
    medium:        $("aw-medium")?.value?.trim() || "",
    tags,
    is_for_sale:       $("aw-forSale")?.checked || false,
    is_featured:       false,
    is_mature_content: false,
    allow_comments:    true,
    allow_critique:    false,
    updated_at: new Date().toISOString(),
  };

  try {
    let res;
    if (artworkId) {
      res = await fetch(`${ARTWORK_API}/${artworkId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      res = await fetch(ARTWORK_API, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, view_count: 0, like_count: 0, comment_count: 0, created_at: new Date().toISOString() }),
      });
    }
    if (!res.ok) throw new Error("API error");
    showToast(artworkId ? "Artwork updated!" : "Artwork uploaded successfully!");
    closeArtworkModal();
    loadMyArtworks(user.id);
  } catch {
    showToast("Could not save artwork.", "error");
  } finally {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.style.opacity = ""; }
  }
}

async function deleteArtwork(artworkId, artistId) {
  if (!confirm("Delete this artwork? This cannot be undone.")) return;
  try {
    const res = await fetch(`${ARTWORK_API}/${artworkId}`, { method: "DELETE" });
    if (!res.ok) throw new Error();
    showToast("Artwork deleted.");
    loadMyArtworks(artistId);
  } catch { showToast("Could not delete artwork.", "error"); }
}

/* ════════════════════════════════════════════════
   LOGOUT
════════════════════════════════════════════════ */
function logout() { localStorage.removeItem("user"); window.location.href = "index.html"; }
window.logout = logout;

/* ════════════════════════════════════════════════
   INIT
════════════════════════════════════════════════ */
async function initProfilePage() {
  const loadingEl = $("profile-loading");
  const user = getCurrentUser();

  if (!user) {
    if (loadingEl) loadingEl.textContent = "Not logged in.";
    return;
  }
  hide(loadingEl);

  if (user.role !== "artist") {
    show($("collector-panel"));
    const emailEl = $("collector-email");
    if (emailEl) emailEl.textContent = user.email || "";
    hide($("create-profile-card"));
    hide($("my-artworks-section"));
    renderProfile(user, null);
    return;
  }

  const profile = await fetchArtistProfileByUserId(user.id);
  renderProfile(user, profile);

  if (!profile) {
    show($("create-profile-card"));
  } else {
    fillFormFromProfile(profile);
    switchFormToEditMode();
    hide($("create-profile-card"));
    loadMyArtworks(user.id);
  }

  // Profile form
  $("create-artist-profile-form")?.addEventListener("submit", (e) => handleProfileSubmit(e, user));

  // Upload artwork buttons
  $("upload-artwork-btn")?.addEventListener("click", () => openArtworkModal(null));
  $("upload-artwork-btn-empty")?.addEventListener("click", () => openArtworkModal(null));

  // Artwork modal
  $("artwork-form")?.addEventListener("submit", handleArtworkSubmit);
  $("artwork-modal-close")?.addEventListener("click", closeArtworkModal);
  $("artwork-modal-cancel")?.addEventListener("click", closeArtworkModal);
  $("artwork-modal")?.addEventListener("click", (e) => {
    if (e.target === $("artwork-modal")) closeArtworkModal();
  });

  // Live image previews inside artwork modal
  [["aw-imageUrl","aw-imageUrl-preview"], ["aw-thumbnailUrl","aw-thumbnailUrl-preview"]].forEach(([inId, prevId]) => {
    $(inId)?.addEventListener("input", () => {
      const prev = $(prevId), url = $(inId)?.value?.trim();
      if (!prev) return;
      if (url) {
        prev.src = url;
        prev.onload  = () => prev.classList.remove("hidden");
        prev.onerror = () => prev.classList.add("hidden");
      } else { prev.classList.add("hidden"); }
    });
  });
}

document.addEventListener("DOMContentLoaded", initProfilePage);