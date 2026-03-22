/**
 * Global navigation: use with auth.js (getCurrentUser, logout).
 * Load after auth.js on pages that need redirects between app areas.
 */
var AppRoutes = {
  paths: {
    auth: "index.html",
    authAlt: "auth.html",
    feed: "feed.html",
    gallery: "Gallery.html",
    learning: "learninghub.html",
    marketplace: "marketplace.html",
    marketplaceBuy: "marketplace-buy.html",
    profile: "profile.html",
  },

  go: function (key) {
    var p = this.paths[key];
    if (p) window.location.href = p;
  },

  /** Call on auth entry pages (index, auth): skip form if already signed in. */
  redirectIfLoggedInToFeed: function () {
    var u = typeof getCurrentUser === "function" ? getCurrentUser() : null;
    if (u) window.location.replace(this.paths.feed);
  },

  /** Call on protected pages (e.g. feed). */
  redirectToAuthIfNotLoggedIn: function () {
    if (typeof getCurrentUser === "function" && !getCurrentUser()) {
      window.location.replace(this.paths.auth);
    }
  },
};
