/**
 * marketplace.js — Art Veda
 * Loads active marketplace_listings, filters client-side, renders grid + hero.
 */

(function () {
  const MARKETPLACE_API = "http://localhost:3000/marketplace_listings";
  const USERS_API = "http://localhost:3000/users";

  function toArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.data)) return payload.data;
    return [];
  }

  function escapeHtml(str) {
    if (str == null || str === "") return "";
    const d = document.createElement("div");
    d.textContent = String(str);
    return d.innerHTML;
  }

  function formatPriceUSD(n) {
    const v = Number(n);
    if (!Number.isFinite(v) || v <= 0) return "—";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(v);
  }

  function sortListingsNewestFirst(listings) {
    return listings.slice().sort((a, b) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
  }

  /**
   * json-server v1 beta returns [] when both _sort and _order are used on this resource.
   * Filter via query params, then sort in the client.
   */
  async function fetchActiveListings() {
    const res = await fetch(
      `${MARKETPLACE_API}?status=active&is_for_sale=true`
    );
    if (!res.ok) throw new Error("Failed to load listings");
    const raw = toArray(await res.json());
    return sortListingsNewestFirst(raw);
  }

  const artistNameCache = Object.create(null);

  async function fetchArtistName(artistId) {
    if (!artistId) return "Artist";
    if (artistNameCache[artistId]) return artistNameCache[artistId];
    try {
      const res = await fetch(`${USERS_API}/${encodeURIComponent(String(artistId))}`);
      if (!res.ok) {
        artistNameCache[artistId] = "Artist";
        return "Artist";
      }
      const u = await res.json();
      const name = (u && u.username && String(u.username).trim()) || "Artist";
      artistNameCache[artistId] = name;
      return name;
    } catch {
      artistNameCache[artistId] = "Artist";
      return "Artist";
    }
  }

  async function buildArtistNameMap(listings) {
    const ids = [...new Set(listings.map((l) => l.artist_id).filter(Boolean))];
    const map = Object.create(null);
    await Promise.all(
      ids.map(async (id) => {
        map[id] = await fetchArtistName(id);
      })
    );
    return map;
  }

  function applyFilters(listings, artistNames, filters) {
    const q = (filters.search || "").trim().toLowerCase();
    const med = filters.medium || "all";
    const sty = filters.style || "all";
    const bucket = filters.priceBucket || "all";

    return listings.filter((l) => {
      const artist = artistNames[l.artist_id] || "";
      const hay = `${l.title || ""} ${l.medium || ""} ${l.style || ""} ${l.category || ""} ${artist}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (med !== "all" && (l.medium || "") !== med) return false;
      if (sty !== "all" && (l.style || "") !== sty) return false;

      const p = Number(l.price_usd);
      const price = Number.isFinite(p) ? p : 0;
      if (bucket === "under500" && price >= 500) return false;
      if (bucket === "500-2000" && (price < 500 || price > 2000)) return false;
      if (bucket === "2000plus" && price <= 2000) return false;
      return true;
    });
  }

  function fillSelect(selectEl, values, labelAll) {
    if (!selectEl) return;
    const opts = [{ value: "all", text: labelAll }];
    values.sort().forEach((v) => {
      if (v) opts.push({ value: v, text: v });
    });
    selectEl.innerHTML = opts
      .map((o) => `<option value="${escapeHtml(o.value)}">${escapeHtml(o.text)}</option>`)
      .join("");
  }

  function renderMarketplaceGrid(container, listings, artistNames) {
    if (!container) return;
    container.innerHTML = "";

    if (!listings.length) {
      const empty = document.createElement("p");
      empty.className = "col-span-full text-center text-secondary py-16 font-body";
      empty.textContent = "No artworks match your filters.";
      container.appendChild(empty);
      return;
    }

    listings.forEach((l) => {
      const artist = artistNames[l.artist_id] || "Artist";
      const price = formatPriceUSD(l.price_usd);
      const subtitle = [artist, l.medium || l.category || ""].filter(Boolean).join(" • ");
      const buyHref = `marketplace-buy.html?id=${encodeURIComponent(l.id)}`;
      const img = l.image_url || "";
      const title = l.title || "Untitled";

      const wrap = document.createElement("div");
      wrap.className = "group flex flex-col";
      wrap.innerHTML = `
        <div class="aspect-[3/4] overflow-hidden bg-surface-container mb-4 relative">
          <img class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="" src="${escapeHtml(img)}" loading="lazy"/>
          <div class="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button type="button" class="marketplace-fav w-10 h-10 bg-white rounded-full flex items-center justify-center text-primary shadow-lg hover:bg-primary hover:text-white transition-all" aria-label="Favorite">
              <span class="material-symbols-outlined">favorite</span>
            </button>
            <a href="${buyHref}" class="w-10 h-10 bg-white rounded-full flex items-center justify-center text-primary shadow-lg hover:bg-primary hover:text-white transition-all" aria-label="Buy">
              <span class="material-symbols-outlined">shopping_bag</span>
            </a>
          </div>
        </div>
        <div class="flex flex-col">
          <div class="flex justify-between items-start mb-1 gap-2">
            <h4 class="font-bold text-primary text-lg leading-tight">${escapeHtml(title)}</h4>
            <span class="font-bold text-primary shrink-0">${escapeHtml(price)}</span>
          </div>
          <p class="text-sm text-secondary font-medium mb-4">${escapeHtml(subtitle)}</p>
          <a href="${buyHref}" class="block w-full py-3 bg-surface-container-high text-primary font-bold text-xs uppercase tracking-widest rounded-full hover:bg-primary hover:text-white transition-all text-center">Buy</a>
        </div>
      `;
      container.appendChild(wrap);
    });
  }

  function populateHero(listings, artistNames) {
    const heroImg = document.getElementById("marketplace-hero-img");
    const heroTitle = document.getElementById("marketplace-hero-title");
    const heroSubtitle = document.getElementById("marketplace-hero-subtitle");
    const heroPrice = document.getElementById("marketplace-hero-price");
    const heroLink = document.getElementById("marketplace-hero-link");

    const a = listings[0];
    if (!a) {
      if (heroTitle) heroTitle.textContent = "No listings yet";
      if (heroSubtitle) heroSubtitle.textContent = "List an artwork for sale from your artist profile.";
      if (heroPrice) heroPrice.textContent = "";
      return;
    }

    if (heroImg && heroTitle) {
      heroImg.src = a.image_url || "";
      heroImg.alt = a.title || "";
      heroTitle.textContent = a.title || "Featured work";
      if (heroSubtitle) {
        const art = artistNames[a.artist_id] || "Artist";
        const line = `${art} — ${a.medium || a.style || ""}`.replace(/\s—\s$/, "");
        heroSubtitle.textContent = line;
      }
      if (heroPrice) heroPrice.textContent = formatPriceUSD(a.price_usd);
      if (heroLink) {
        heroLink.href = `marketplace-buy.html?id=${encodeURIComponent(a.id)}`;
        heroLink.classList.remove("pointer-events-none", "opacity-50");
      }
    }

    function fillSecondary(idx, listing) {
      const link = document.getElementById(`marketplace-hero-secondary-${idx}-link`);
      const img = document.getElementById(`marketplace-hero-secondary-${idx}-img`);
      const t = document.getElementById(`marketplace-hero-secondary-${idx}-title`);
      const p = document.getElementById(`marketplace-hero-secondary-${idx}-price`);
      if (!link || !img || !t) return;
      if (!listing) {
        link.classList.add("hidden");
        return;
      }
      link.classList.remove("hidden");
      img.src = listing.image_url || "";
      img.alt = listing.title || "";
      t.textContent = listing.title || "";
      if (p) p.textContent = `${listing.medium || "Work"} — ${formatPriceUSD(listing.price_usd)}`;
      link.href = `marketplace-buy.html?id=${encodeURIComponent(listing.id)}`;
    }

    fillSecondary(1, listings[1]);
    fillSecondary(2, listings[2]);
  }

  let allListings = [];
  let artistNames = Object.create(null);
  let debounceTimer;

  function getFilterState() {
    const search = document.getElementById("marketplace-search");
    const medium = document.getElementById("marketplace-filter-medium");
    const price = document.getElementById("marketplace-filter-price");
    const style = document.getElementById("marketplace-filter-style");
    return {
      search: search ? search.value : "",
      medium: medium ? medium.value : "all",
      priceBucket: price ? price.value : "all",
      style: style ? style.value : "all",
    };
  }

  function refreshGrid() {
    const grid = document.getElementById("marketplace-grid");
    const filters = getFilterState();
    const filtered = applyFilters(allListings, artistNames, filters);
    renderMarketplaceGrid(grid, filtered, artistNames);
  }

  async function init() {
    const grid = document.getElementById("marketplace-grid");
    const loading = document.getElementById("marketplace-loading");
    const errEl = document.getElementById("marketplace-error");

    if (!grid) return;

    try {
      allListings = await fetchActiveListings();
      artistNames = await buildArtistNameMap(allListings);

      const mediums = [...new Set(allListings.map((l) => l.medium).filter(Boolean))];
      const styles = [...new Set(allListings.map((l) => l.style).filter(Boolean))];

      fillSelect(document.getElementById("marketplace-filter-medium"), mediums, "Medium");
      fillSelect(document.getElementById("marketplace-filter-style"), styles, "Style");

      populateHero(allListings, artistNames);
      refreshGrid();

      if (loading) loading.classList.add("hidden");
      if (errEl) errEl.classList.add("hidden");
    } catch (e) {
      console.error("marketplace init:", e);
      if (loading) loading.classList.add("hidden");
      if (errEl) {
        errEl.classList.remove("hidden");
        errEl.textContent =
          "Could not load the marketplace. Is json-server running on port 3000?";
      }
    }

    const search = document.getElementById("marketplace-search");
    if (search) {
      search.addEventListener("input", function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(refreshGrid, 200);
      });
    }

    ["marketplace-filter-medium", "marketplace-filter-price", "marketplace-filter-style"].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("change", refreshGrid);
      }
    );

    const resetBtn = document.getElementById("marketplace-filter-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (search) search.value = "";
        const med = document.getElementById("marketplace-filter-medium");
        const price = document.getElementById("marketplace-filter-price");
        const style = document.getElementById("marketplace-filter-style");
        if (med) med.value = "all";
        if (price) price.value = "all";
        if (style) style.value = "all";
        refreshGrid();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
