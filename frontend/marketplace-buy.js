/**
 * marketplace-buy.js — Art Veda
 * Checkout demo: load listing by ?id=, confirm purchase, store order in localStorage.
 */

(function () {
  const MARKETPLACE_API = "http://localhost:3000/marketplace_listings";
  const USERS_API = "http://localhost:3000/users";
  const ORDERS_KEY = "artveda_market_orders";

  function formatPriceUSD(n) {
    const v = Number(n);
    if (!Number.isFinite(v) || v <= 0) return "—";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(v);
  }

  function escapeHtml(str) {
    if (str == null || str === "") return "";
    const d = document.createElement("div");
    d.textContent = String(str);
    return d.innerHTML;
  }

  function getListingIdFromQuery() {
    const q = new URLSearchParams(window.location.search);
    return q.get("id") || "";
  }

  function saveOrder(record) {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return;
      list.push(record);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
    } catch (e) {
      console.error("saveOrder:", e);
    }
  }

  async function loadListing(id) {
    const res = await fetch(`${MARKETPLACE_API}/${encodeURIComponent(id)}`);
    if (!res.ok) return null;
    return res.json();
  }

  async function loadSeller(artistId) {
    if (!artistId) return null;
    const res = await fetch(`${USERS_API}/${encodeURIComponent(String(artistId))}`);
    if (!res.ok) return null;
    return res.json();
  }

  function showError(msg) {
    const el = document.getElementById("buy-error");
    const main = document.getElementById("buy-main");
    const ok = document.getElementById("buy-success");
    if (el) {
      el.textContent = msg;
      el.classList.remove("hidden");
    }
    if (main) main.classList.add("hidden");
    if (ok) ok.classList.add("hidden");
  }

  function showSuccess() {
    const main = document.getElementById("buy-main");
    const ok = document.getElementById("buy-success");
    if (main) main.classList.add("hidden");
    if (ok) ok.classList.remove("hidden");
  }

  async function init() {
    const id = getListingIdFromQuery();
    if (!id) {
      showError("Missing listing. Go back to the marketplace and choose an artwork.");
      return;
    }

    const listing = await loadListing(id);
    if (!listing) {
      showError("This listing could not be found.");
      return;
    }
    if (listing.status !== "active" || !listing.is_for_sale) {
      showError("This artwork is not available for purchase.");
      return;
    }

    const seller = await loadSeller(listing.artist_id);
    const sellerName =
      (seller && seller.username && String(seller.username).trim()) || "Artist";

    const img = document.getElementById("buy-image");
    const title = document.getElementById("buy-title");
    const meta = document.getElementById("buy-meta");
    const price = document.getElementById("buy-price");
    const sellerEl = document.getElementById("buy-seller");

    if (img) {
      img.src = listing.image_url || "";
      img.alt = listing.title || "";
    }
    if (title) title.textContent = listing.title || "Untitled";
    if (meta) {
      const parts = [listing.medium, listing.style, listing.category].filter(Boolean);
      meta.textContent = parts.join(" · ");
    }
    if (price) price.textContent = formatPriceUSD(listing.price_usd);
    if (sellerEl) sellerEl.textContent = sellerName;

    const btn = document.getElementById("buy-confirm");
    if (btn) {
      btn.addEventListener("click", function () {
        saveOrder({
          listing_id: listing.id,
          artwork_id: listing.artwork_id,
          title: listing.title,
          price_usd: Number(listing.price_usd) || 0,
          artist_id: listing.artist_id,
          purchased_at: new Date().toISOString(),
        });
        showSuccess();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
