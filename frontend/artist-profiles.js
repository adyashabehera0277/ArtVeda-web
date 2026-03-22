/**
 * artist-profiles.js — Art Veda
 * Artist profile: GET/POST/PATCH on artist_profiles.
 * Artworks: POST/PATCH/DELETE on artworks; Active Collections grid + modal on profile.html.
 */

const ARTIST_API = "http://localhost:3000/artist_profiles";
const ARTWORK_API = "http://localhost:3000/artworks";
const MARKETPLACE_LISTINGS_API = "http://localhost:3000/marketplace_listings";

/* ─── helpers ─────────────────────────────────────── */
function toArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function findMarketplaceListingByArtworkId(artworkId) {
  if (!artworkId) return null;
  try {
    const res = await fetch(
      `${MARKETPLACE_LISTINGS_API}?artwork_id=${encodeURIComponent(String(artworkId))}`
    );
    const list = toArray(await res.json());
    return list.length ? list[0] : null;
  } catch (e) {
    console.error("findMarketplaceListingByArtworkId:", e);
    return null;
  }
}

const DEFAULT_LISTING_PRICE_USD = 149;

function buildMarketplaceListingPayload(artwork) {
  return {
    artwork_id: artwork.id,
    artist_id: artwork.artist_id,
    title: artwork.title || "",
    description: artwork.description || "",
    image_url: artwork.image_url || "",
    thumbnail_url: artwork.thumbnail_url || "",
    category: artwork.category || "",
    medium: artwork.medium || "",
    style: artwork.style || "",
    tags: Array.isArray(artwork.tags) ? artwork.tags : [],
    is_for_sale: !!artwork.is_for_sale,
    price_eth: artwork.is_for_sale ? "0.10" : "",
    price_usd: artwork.is_for_sale ? DEFAULT_LISTING_PRICE_USD : 0,
    status: artwork.is_for_sale ? "active" : "inactive",
    updated_at: new Date().toISOString(),
  };
}

/** Keep marketplace_listings in sync with artworks (json-server). */
async function upsertMarketplaceListing(artwork) {
  if (!artwork?.id) return;
  const existing = await findMarketplaceListingByArtworkId(artwork.id);
  const payload = buildMarketplaceListingPayload(artwork);
  if (existing && Number(existing.price_usd) > 0 && artwork.is_for_sale) {
    payload.price_usd = Number(existing.price_usd);
  }
  try {
    if (existing) {
      await fetch(`${MARKETPLACE_LISTINGS_API}/${existing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(MARKETPLACE_LISTINGS_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          created_at: artwork.created_at || new Date().toISOString(),
        }),
      });
    }
  } catch (e) {
    console.error("upsertMarketplaceListing:", e);
  }
}

async function removeMarketplaceListingForArtwork(artworkId) {
  const existing = await findMarketplaceListingByArtworkId(artworkId);
  if (!existing) return;
  try {
    await fetch(`${MARKETPLACE_LISTINGS_API}/${existing.id}`, {
      method: "DELETE",
    });
  } catch (e) {
    console.error("removeMarketplaceListingForArtwork:", e);
  }
}

async function fetchArtistProfileByUserId(userId) {
  if (!userId) return null;
  try {
    const res = await fetch(`${ARTIST_API}?user_id=${encodeURIComponent(String(userId))}`);
    const list = toArray(await res.json());
    return list.length ? list[0] : null;
  } catch (e) {
    console.error("fetchArtistProfileByUserId:", e);
    return null;
  }
}

/* ─── DOM refs ─────────────────────────────────────── */
const $ = (id) => document.getElementById(id);

/* ─── display helpers ─────────────────────────────── */
function show(el) { el && el.classList.remove("hidden"); }
function hide(el) { el && el.classList.add("hidden"); }

function escapeHtml(str) {
  if (str == null || str === "") return "";
  const d = document.createElement("div");
  d.textContent = String(str);
  return d.innerHTML;
}

/** `profile.html?upload=1` — clean URL after handling (feed “Upload Art” deep link). */
function stripUploadQueryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("upload") !== "1") return false;
  params.delete("upload");
  const qs = params.toString();
  history.replaceState(
    null,
    "",
    window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash
  );
  return true;
}

/**
 * Keep profile `total_artworks` in sync with the artworks list length.
 * Only PATCH when the count changes — avoids rewriting db.json on every load, which
 * triggers live-reload watchers and makes the profile (and index) appear to “refresh” forever.
 */
async function syncTotalArtworksCount(user, artistProfileRecord, artworkCount) {
  if (!user?.id || !artistProfileRecord?.id) return;
  let count = artworkCount;
  if (typeof count !== "number") {
    try {
      const res = await fetch(
        `${ARTWORK_API}?artist_id=${encodeURIComponent(String(user.id))}`
      );
      count = toArray(await res.json()).length;
    } catch (e) {
      console.error("syncTotalArtworksCount:", e);
      return;
    }
  }

  const prevRaw = artistProfileRecord.total_artworks;
  const prev =
    prevRaw == null || prevRaw === "" ? NaN : Number(prevRaw);
  if (!Number.isNaN(prev) && prev === count) return;

  try {
    const patch = await fetch(`${ARTIST_API}/${artistProfileRecord.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        total_artworks: count,
        updated_at: new Date().toISOString(),
      }),
    });
    if (!patch.ok) return;
    const updated = await patch.json();
    renderProfile(user, updated);
  } catch (e) {
    console.error("syncTotalArtworksCount:", e);
  }
}

function artworkThumb(art) {
  return (
    art.thumbnail_url ||
    art.image_url ||
    "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&h=600&fit=crop"
  );
}

function collectionCellActions(art, artistId) {
  const id = art.id != null ? String(art.id) : "";
  if (!id) return "";
  return `
    <div class="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
      <button type="button" data-edit-id="${escapeHtml(id)}"
        class="flex items-center gap-1 bg-white/95 text-primary px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg"
        title="Edit">Edit</button>
      <button type="button" data-delete-id="${escapeHtml(id)}"
        class="flex items-center gap-1 bg-white/95 text-error px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg"
        title="Delete">Del</button>
    </div>`;
}

function collectionPlaceholderCell(classes, label) {
  return `
    <div class="${classes} relative overflow-hidden rounded-lg border border-dashed border-outline-variant/40 bg-surface-container-low flex items-center justify-center min-h-[160px]">
      <span class="text-xs font-semibold uppercase tracking-widest text-on-surface-variant/70 text-center px-4">${label}</span>
    </div>`;
}

/**
 * Bento grid: hero (2×2), wide (2×1), two small — matches previous profile layout.
 */
function renderActiveCollectionGrid(artistId, artworks) {
  const grid = $("active-collection-grid");
  if (!grid) return;

  const sorted = [...artworks].sort((a, b) => {
    const ta = new Date(a.created_at || 0).getTime();
    const tb = new Date(b.created_at || 0).getTime();
    return tb - ta;
  });
  const extra = Math.max(0, sorted.length - 4);
  const slots = [sorted[0], sorted[1], sorted[2], sorted[3]];

  if (!sorted.length) {
    grid.innerHTML = `
      <div class="md:col-span-4 md:row-span-2 flex flex-col items-center justify-center rounded-xl border border-outline-variant/20 bg-surface-container-low py-16 px-6 text-center">
        <span class="material-symbols-outlined text-4xl text-primary/60 mb-3">palette</span>
        <p class="text-on-surface font-medium mb-1">No artworks in your collection yet</p>
        <p class="text-sm text-on-surface-variant mb-6 max-w-md">Add a piece to showcase it here and track it on your profile.</p>
        <button type="button" id="add-artwork-empty-btn"
          class="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity">
          <span class="material-symbols-outlined text-base">add_photo_alternate</span>
          Add your first artwork
        </button>
      </div>`;
    $("add-artwork-empty-btn")?.addEventListener("click", () => openArtworkModal(null));
    return;
  }

  const layouts = [
    "md:col-span-2 md:row-span-2 min-h-[280px] md:min-h-0",
    "md:col-span-2 md:row-span-1 min-h-[200px]",
    "md:col-span-1 md:row-span-1 min-h-[180px]",
    "md:col-span-1 md:row-span-1 min-h-[180px]",
  ];

  let html = "";
  for (let i = 0; i < 4; i++) {
    const art = slots[i];
    const cls = `relative overflow-hidden group rounded-lg border border-outline-variant/20 ${layouts[i]}`;
    if (!art) {
      html += collectionPlaceholderCell(cls, "Add another artwork");
      continue;
    }
    const img = artworkThumb(art);
    const title = escapeHtml(art.title || "Untitled");
    const isHero = i === 0;
    if (isHero) {
      html += `
        <div class="${cls}">
          <img src="${escapeHtml(img)}" alt="${title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onerror="this.src='https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&h=600&fit=crop'"/>
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"></div>
          ${art.is_for_sale ? `<span class="absolute top-3 left-3 z-10 bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full">For sale</span>` : ""}
          ${collectionCellActions(art, artistId)}
          <div class="absolute bottom-0 left-0 p-6 md:p-8 z-10 pointer-events-none">
            <span class="text-xs font-bold uppercase tracking-widest text-primary-fixed mb-2 block">Your collection</span>
            <h3 class="text-2xl md:text-3xl font-headline text-white">${title}</h3>
            <p class="text-white/80 text-sm mt-1 line-clamp-2">${escapeHtml(art.medium || art.category || "")}</p>
          </div>
        </div>`;
    } else if (i === 1) {
      html += `
        <div class="${cls}">
          <img src="${escapeHtml(img)}" alt="${title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onerror="this.src='https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&h=600&fit=crop'"/>
          <div class="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors"></div>
          ${collectionCellActions(art, artistId)}
          <div class="absolute inset-0 flex items-center justify-center p-4 z-10 pointer-events-none">
            <h3 class="text-xl md:text-2xl font-headline text-white text-center drop-shadow-md">${title}</h3>
          </div>
        </div>`;
    } else {
      const heart =
        (art.like_count ?? 0) > 0
          ? `<div class="absolute top-3 left-3 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow z-10 pointer-events-none">
               <span class="material-symbols-outlined text-sm text-primary" style="font-variation-settings: 'FILL' 1;">favorite</span>
             </div>`
          : "";
      const others =
        i === 3 && extra > 0
          ? `<div class="absolute inset-0 flex items-center justify-center p-4 z-10 pointer-events-none">
               <span class="text-xs font-bold uppercase tracking-widest text-white border border-white/80 px-3 py-1 rounded-full bg-black/30 backdrop-blur-sm">+ ${extra} more</span>
             </div>`
          : "";
      html += `
        <div class="${cls}">
          <img src="${escapeHtml(img)}" alt="${title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onerror="this.src='https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=400&h=300&fit=crop'"/>
          ${heart}
          ${collectionCellActions(art, artistId)}
          ${others}
        </div>`;
    }
  }

  grid.innerHTML = html;
  grid.querySelectorAll("[data-edit-id]").forEach((btn) =>
    btn.addEventListener("click", () => openArtworkModal(btn.getAttribute("data-edit-id")))
  );
  grid.querySelectorAll("[data-delete-id]").forEach((btn) =>
    btn.addEventListener("click", () => deleteArtwork(btn.getAttribute("data-delete-id"), artistId))
  );
}

async function loadActiveCollection(user, artistProfileRecord) {
  const grid = $("active-collection-grid");
  const loadingEl = $("active-collection-loading");
  if (!grid || !user?.id) return;

  if (loadingEl) loadingEl.remove();

  try {
    const res = await fetch(`${ARTWORK_API}?artist_id=${encodeURIComponent(String(user.id))}`);
    const list = toArray(await res.json());
    renderActiveCollectionGrid(user.id, list);
    if (artistProfileRecord)
      await syncTotalArtworksCount(user, artistProfileRecord, list.length);
  } catch (e) {
    console.error(e);
    grid.innerHTML = `<p class="col-span-full text-error text-sm py-8 text-center">Could not load artworks. Is json-server running on port 3000?</p>`;
  }
}

/* ─── Artwork modal (aligned with backend/art_work.js fields) ─── */
async function openArtworkModal(artworkId = null) {
  const modal = $("artwork-modal");
  const form = $("artwork-form");
  if (!modal || !form) return;

  form.reset();
  const setText = (id, val) => {
    const el = $(id);
    if (el) el.textContent = val;
  };
  setText("artwork-modal-title", artworkId ? "Edit Artwork" : "Upload New Artwork");
  setText("artwork-submit-label", artworkId ? "Save changes" : "Upload artwork");
  const iconEl = $("artwork-submit-icon");
  if (iconEl) iconEl.textContent = artworkId ? "save" : "cloud_upload";
  form.dataset.artworkId = artworkId || "";

  ["aw-imageUrl-preview", "aw-thumbnailUrl-preview"].forEach((id) => {
    const el = $(id);
    if (el) {
      el.src = "";
      el.classList.add("hidden");
    }
  });

  if (artworkId) {
    try {
      const res = await fetch(`${ARTWORK_API}/${artworkId}`);
      const art = await res.json();
      const set = (id, val) => {
        const el = $(id);
        if (el) el.value = val || "";
      };
      set("aw-title", art.title);
      set("aw-description", art.description);
      set("aw-imageUrl", art.image_url);
      set("aw-thumbnailUrl", art.thumbnail_url);
      set("aw-category", art.category);
      set("aw-style", art.style);
      set("aw-medium", art.medium);
      set(
        "aw-tags",
        Array.isArray(art.tags) ? art.tags.join(", ") : art.tags || ""
      );
      const fs = $("aw-forSale");
      if (fs) fs.checked = !!art.is_for_sale;
      ["aw-imageUrl", "aw-thumbnailUrl"].forEach((id) =>
        $(id)?.dispatchEvent(new Event("input"))
      );
    } catch (e) {
      console.error(e);
    }
  }

  show(modal);
  requestAnimationFrame(() => {
    const inner = $("artwork-modal-inner");
    if (inner) {
      inner.style.transform = "scale(1)";
      inner.style.opacity = "1";
    }
  });
  document.body.style.overflow = "hidden";
}

function closeArtworkModal() {
  const modal = $("artwork-modal");
  const inner = $("artwork-modal-inner");
  if (inner) {
    inner.style.transform = "scale(0.97)";
    inner.style.opacity = "0";
  }
  setTimeout(() => {
    if (modal) hide(modal);
    document.body.style.overflow = "";
    if (inner) {
      inner.style.transform = "";
      inner.style.opacity = "";
    }
  }, 180);
}

async function handleArtworkSubmit(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const submitBtn = $("artwork-submit-btn");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.style.opacity = "0.7";
  }

  const form = $("artwork-form");
  const artworkId = form?.dataset?.artworkId || "";
  const rawTags = $("aw-tags")?.value?.trim() || "";
  const tags = rawTags
    ? rawTags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  const payload = {
    artist_id: user.id,
    title: $("aw-title")?.value?.trim() || "",
    description: $("aw-description")?.value?.trim() || "",
    image_url: $("aw-imageUrl")?.value?.trim() || "",
    thumbnail_url: $("aw-thumbnailUrl")?.value?.trim() || "",
    category: $("aw-category")?.value || "",
    style: $("aw-style")?.value?.trim() || "",
    medium: $("aw-medium")?.value?.trim() || "",
    tags,
    is_for_sale: $("aw-forSale")?.checked || false,
    is_featured: false,
    is_mature_content: false,
    allow_comments: true,
    allow_critique: false,
    updated_at: new Date().toISOString(),
  };

  try {
    let res;
    if (artworkId) {
      res = await fetch(`${ARTWORK_API}/${artworkId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      res = await fetch(ARTWORK_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          view_count: 0,
          like_count: 0,
          comment_count: 0,
          created_at: new Date().toISOString(),
        }),
      });
    }
    if (!res.ok) throw new Error("API error");
    const saved = await res.json();
    await upsertMarketplaceListing(saved);
    showToast(artworkId ? "Artwork updated!" : "Artwork uploaded successfully!");
    closeArtworkModal();
    const artistProfileRecord = await fetchArtistProfileByUserId(user.id);
    await loadActiveCollection(user, artistProfileRecord);
  } catch {
    showToast("Could not save artwork.", "error");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.style.opacity = "";
    }
  }
}

async function deleteArtwork(artworkId, artistUserId) {
  if (!confirm("Delete this artwork? This cannot be undone.")) return;
  const user = getCurrentUser();
  const profile = user ? await fetchArtistProfileByUserId(user.id) : null;
  try {
    const res = await fetch(`${ARTWORK_API}/${artworkId}`, { method: "DELETE" });
    if (!res.ok) throw new Error();
    await removeMarketplaceListingForArtwork(artworkId);
    showToast("Artwork deleted.");
    if (user && String(user.id) === String(artistUserId))
      await loadActiveCollection(user, profile);
  } catch {
    showToast("Could not delete artwork.", "error");
  }
}

let artworkModalListenersAttached = false;

function ensureArtworkModalListeners() {
  if (artworkModalListenersAttached) return;
  artworkModalListenersAttached = true;

  $("add-artwork-btn")?.addEventListener("click", () => openArtworkModal(null));
  $("artwork-form")?.addEventListener("submit", handleArtworkSubmit);
  $("artwork-modal-close")?.addEventListener("click", closeArtworkModal);
  $("artwork-modal-cancel")?.addEventListener("click", closeArtworkModal);
  $("artwork-modal")?.addEventListener("click", (e) => {
    if (e.target === $("artwork-modal")) closeArtworkModal();
  });
  [["aw-imageUrl", "aw-imageUrl-preview"], ["aw-thumbnailUrl", "aw-thumbnailUrl-preview"]].forEach(
    ([inId, prevId]) => {
      $(inId)?.addEventListener("input", () => {
        const prev = $(prevId);
        const url = $(inId)?.value?.trim();
        if (!prev) return;
        if (url) {
          prev.src = url;
          prev.onload = () => prev.classList.remove("hidden");
          prev.onerror = () => prev.classList.add("hidden");
        } else prev.classList.add("hidden");
      });
    }
  );
}

function renderCollectorCollectionTeaser() {
  const grid = $("active-collection-grid");
  const loading = $("active-collection-loading");
  if (loading) loading.remove();
  if (grid) {
    grid.innerHTML = `
      <div class="md:col-span-4 flex flex-col items-center justify-center rounded-xl border border-outline-variant/20 bg-white py-14 px-6 text-center editorial-shadow">
        <p class="text-on-surface-variant text-sm max-w-md">Active Collections showcases artist uploads. Browse the Gallery for curated work.</p>
        <a href="Gallery.html" class="mt-4 inline-flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-widest hover:opacity-80">Open Gallery <span class="material-symbols-outlined text-base">arrow_forward</span></a>
      </div>`;
  }
}

function renderProfile(user, profile) {
  // role label
  const roleLabel = $("display-role-label");
  if (roleLabel) roleLabel.textContent = user.role === "artist" ? "Artist" : "Collector";

  // name / email
  const nameEl = $("display-name");
  if (nameEl)
    nameEl.textContent =
      user.name || user.username || user.email?.split("@")[0] || "—";
  const emailEl = $("display-email");
  if (emailEl) emailEl.textContent = user.email || "";

  if (!profile) return;

  // avatar / cover
  if (profile.profile_image_url) {
    const img = $("profile-avatar-img");
    if (img) img.src = profile.profile_image_url;
  }
  if (profile.cover_image_url) {
    const wrap = $("profile-cover-wrap");
    const img = $("profile-cover-img");
    if (wrap && img) { img.src = profile.cover_image_url; show(wrap); }
  }

  // tagline = specialization + location
  const tagParts = [profile.specialization, profile.location].filter(Boolean);
  const tagEl = $("display-tagline");
  if (tagEl && tagParts.length) tagEl.textContent = tagParts.join(" · ");

  // bio
  const bioEl = $("display-bio");
  if (bioEl && profile.bio) {
    bioEl.textContent = profile.bio;
    show(bioEl);
  }

  // verified badge
  if (profile.is_verified_artist) show($("verified-badge"));

  // stats
  const artEl = $("stat-artworks");
  if (artEl) artEl.textContent = profile.total_artworks ?? 0;
  const folEl = $("stat-followers");
  if (folEl) folEl.textContent = profile.total_followers ?? 0;
  const expEl = $("stat-experience");
  if (expEl) expEl.textContent = profile.experience_level || "—";

  // social links
  const linksWrap = $("social-links");
  if (linksWrap) {
    linksWrap.innerHTML = "";
    if (profile.website_url) {
      linksWrap.innerHTML += `<a href="${profile.website_url}" target="_blank" rel="noopener"
        class="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold uppercase tracking-widest">
        <span class="material-symbols-outlined text-base">language</span> Website</a>`;
    }
    if (profile.instagram_handle) {
      const handle = profile.instagram_handle.replace(/^@/, "");
      linksWrap.innerHTML += `<a href="https://instagram.com/${handle}" target="_blank" rel="noopener"
        class="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold uppercase tracking-widest">
        <span class="material-symbols-outlined text-base">photo_camera</span> @${handle}</a>`;
    }
    if (profile.twitter_handle) {
      const handle = profile.twitter_handle.replace(/^@/, "");
      linksWrap.innerHTML += `<a href="https://x.com/${handle}" target="_blank" rel="noopener"
        class="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold uppercase tracking-widest">
        <span class="material-symbols-outlined text-base">alternate_email</span> @${handle}</a>`;
    }
  }
}

/* ─── form helpers ─────────────────────────────────── */
function fillFormFromProfile(profile) {
  if (!profile) return;
  const set = (id, val) => { const el = $(id); if (el) el.value = val || ""; };
  set("bio", profile.bio);
  set("profileImage", profile.profile_image_url);
  set("coverImage", profile.cover_image_url);
  set("location", profile.location);
  set("website", profile.website_url);
  set("instagram", profile.instagram_handle);
  set("twitter", profile.twitter_handle);
  set("specialization", profile.specialization);
  const expEl = $("experience");
  if (expEl && profile.experience_level) expEl.value = profile.experience_level;
}

function switchFormToEditMode() {
  const card = $("create-profile-card");
  if (!card) return;

  // heading
  const h2 = card.querySelector("h2");
  if (h2) h2.textContent = "Edit your artist profile";
  const desc = card.querySelector("p");
  if (desc) desc.textContent = "Update your bio, images, and links. Changes go live immediately.";

  // submit button
  const btn = card.querySelector("button[type='submit']");
  if (btn) {
    btn.textContent = "Save changes";
    btn.dataset.mode = "update";
  }

  // inject "Edit Profile" toggle button into header if not already there
  if (!$("edit-profile-toggle")) {
    const headerSection = $("profile-header");
    if (headerSection) {
      const toggleBtn = document.createElement("button");
      toggleBtn.id = "edit-profile-toggle";
      toggleBtn.type = "button";
      toggleBtn.className =
        "self-start mt-2 inline-flex items-center gap-2 border border-primary text-primary px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-all";
      toggleBtn.innerHTML = `<span class="material-symbols-outlined text-base">edit</span> Edit Profile`;
      toggleBtn.addEventListener("click", () => {
        const c = $("create-profile-card");
        if (c) c.classList.toggle("hidden");
        c && c.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      headerSection.querySelector(".flex-grow")?.appendChild(toggleBtn);
    }
  }

  const addArtBtn = $("add-artwork-btn");
  if (addArtBtn) show(addArtBtn);
}

/* ─── SUBMIT handler ─────────────────────────────────── */
function buildProfilePayload(userId) {
  return {
    user_id: userId,
    bio: $("bio")?.value?.trim() || "",
    profile_image_url: $("profileImage")?.value?.trim() || "",
    cover_image_url: $("coverImage")?.value?.trim() || "",
    location: $("location")?.value?.trim() || "",
    website_url: $("website")?.value?.trim() || "",
    instagram_handle: $("instagram")?.value?.trim() || "",
    twitter_handle: $("twitter")?.value?.trim() || "",
    specialization: $("specialization")?.value?.trim() || "",
    experience_level: $("experience")?.value || "Emerging",
    updated_at: new Date().toISOString(),
  };
}

async function handleCreateSubmit(e, user) {
  e.preventDefault();
  const btn = e.target.querySelector("button[type='submit']");
  const isUpdate = btn?.dataset?.mode === "update";

  if (isUpdate) {
    // UPDATE — need the existing record id
    const existing = await fetchArtistProfileByUserId(user.id);
    if (!existing) {
      showToast("No profile found to update.", "error");
      return;
    }
    const payload = buildProfilePayload(user.id);
    try {
      const res = await fetch(`${ARTIST_API}/${existing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("PATCH failed");
      const updated = await res.json();
      showToast("Profile updated successfully!");
      renderProfile(user, updated);
      hide($("create-profile-card"));
    } catch (err) {
      console.error(err);
      showToast("Could not update profile.", "error");
    }
    return;
  }

  // CREATE
  const payload = {
    ...buildProfilePayload(user.id),
    is_featured: false,
    is_verified_artist: false,
    total_followers: 0,
    total_artworks: 0,
    created_at: new Date().toISOString(),
  };

  try {
    const res = await fetch(ARTIST_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("POST failed");
    const created = await res.json();
    showToast("Artist profile created!");
    renderProfile(user, created);
    hide($("create-profile-card"));
    switchFormToEditMode();
    fillFormFromProfile(created);
    show($("collections-section"));
    ensureArtworkModalListeners();
    await loadActiveCollection(user, created);
  } catch (err) {
    console.error(err);
    showToast("Could not create profile.", "error");
  }
}

/* ─── toast ─────────────────────────────────────────── */
function showToast(message, type = "success") {
  const existing = document.getElementById("av-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "av-toast";
  toast.style.cssText = `
    position: fixed; bottom: 88px; left: 50%; transform: translateX(-50%);
    z-index: 9999; padding: 12px 24px; border-radius: 999px;
    font-family: Inter, sans-serif; font-size: 13px; font-weight: 600;
    letter-spacing: 0.04em; box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    background: ${type === "error" ? "#ba1a1a" : "#182442"};
    color: white; transition: opacity 0.4s;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = "0"; setTimeout(() => toast.remove(), 400); }, 3000);
}

/* ─── logout ─────────────────────────────────────────── */
function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}
window.logout = logout;

/* ─── main init ───────────────────────────────────────── */
async function initProfilePage() {
  const loadingEl = $("profile-loading");
  const user = getCurrentUser();

  if (!user) {
    if (loadingEl) loadingEl.textContent = "Not logged in.";
    return;
  }

  hide(loadingEl);

  const wantsUpload =
    new URLSearchParams(window.location.search).get("upload") === "1";

  // Collectors — show collector panel only
  if (user.role !== "artist") {
    show($("collector-panel"));
    const emailEl = $("collector-email");
    if (emailEl) emailEl.textContent = user.email || "";
    hide($("create-profile-card"));
    hide($("add-artwork-btn"));
    show($("collections-section"));
    renderCollectorCollectionTeaser();
    renderProfile(user, null);
    if (wantsUpload) {
      stripUploadQueryFromUrl();
      showToast("Upload is for artist accounts. Switch to an artist profile to add work.", "error");
    }
    return;
  }

  // Artists — fetch existing profile
  const profile = await fetchArtistProfileByUserId(user.id);

  // Always render header
  renderProfile(user, profile);

  if (!profile) {
    hide($("collections-section"));
    hide($("add-artwork-btn"));
    // No profile yet — show create form
    show($("create-profile-card"));
    const formCard = $("create-profile-card");
    if (formCard) {
      const h2 = formCard.querySelector("h2");
      if (h2) h2.textContent = "Create your artist profile";
      const btn = formCard.querySelector("button[type='submit']");
      if (btn) {
        btn.textContent = "Create profile";
        delete btn.dataset.mode;
      }
    }
    if (wantsUpload) {
      stripUploadQueryFromUrl();
      showToast("Create your artist profile below, then you can upload art.");
      $("create-profile-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } else {
    // Has profile — switch form to edit mode, hide form initially
    fillFormFromProfile(profile);
    switchFormToEditMode();
    hide($("create-profile-card"));
    show($("collections-section"));
    ensureArtworkModalListeners();
    await loadActiveCollection(user, profile);
    if (wantsUpload) {
      stripUploadQueryFromUrl();
      openArtworkModal(null);
    }
  }

  // Attach submit handler
  const form = $("create-artist-profile-form");
  if (form) {
    form.addEventListener("submit", (e) => handleCreateSubmit(e, user));
  }
}

document.addEventListener("DOMContentLoaded", initProfilePage, { once: true });