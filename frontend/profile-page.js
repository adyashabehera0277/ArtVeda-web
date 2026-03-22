/**
 * Profile UI: logged-in user + optional artist_profiles record.
 */
(function () {
  var STATIC_AVATAR =
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face";
  var STATIC_COVER =
    "https://images.unsplash.com/photo-1541961017774-49849b17b8f0?w=1600&h=500&fit=crop";

  function $(id) {
    return document.getElementById(id);
  }

  function boot() {
    var user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
    if (!user) return;

    $("display-name").textContent = user.username || "Member";
    $("display-email").textContent = user.email || "";
    var roleLabel = $("display-role-label");
    var isArtist = user.role === "artist";
    if (roleLabel) {
      roleLabel.textContent = isArtist ? "Artist" : "Collector";
    }

    $("collector-panel").classList.toggle("hidden", isArtist);
    if (!isArtist) {
      if ($("profile-loading")) $("profile-loading").classList.add("hidden");
      $("collector-email").textContent = user.email || "—";
      $("display-tagline").textContent = "Art enthusiast & community member";
      $("profile-avatar-img").src = STATIC_AVATAR;
      $("stat-artworks").textContent = "—";
      $("stat-followers").textContent = "—";
      $("stat-experience").textContent = "—";
      $("collections-section").classList.remove("hidden");
      return;
    }

    $("collector-panel").classList.add("hidden");

    fetchArtistProfileByUserId(user.id)
      .then(function (profile) {
        if ($("profile-loading")) $("profile-loading").classList.add("hidden");
        if (profile) {
          renderArtistProfile(user, profile);
          $("create-profile-card").classList.add("hidden");
          $("collections-section").classList.remove("hidden");
        } else {
          $("create-profile-card").classList.remove("hidden");
          $("profile-cover-wrap").classList.add("hidden");
          $("display-tagline").textContent =
            "Create your public artist profile to showcase work and stats.";
          $("profile-avatar-img").src = STATIC_AVATAR;
          $("stat-artworks").textContent = "0";
          $("stat-followers").textContent = "0";
          $("stat-experience").textContent = "—";
          $("collections-section").classList.add("hidden");
          if ($("profileImage")) $("profileImage").value = STATIC_AVATAR;
          if ($("coverImage")) $("coverImage").value = STATIC_COVER;
        }
      })
      .catch(function (err) {
        console.error(err);
        if ($("profile-loading")) {
          $("profile-loading").textContent =
            "Could not load artist profile (check json-server).";
        }
      });
  }

  function renderArtistProfile(user, p) {
    $("display-name").textContent = user.username || "Artist";
    $("display-tagline").textContent =
      p.specialization || "Artist on Art Veda";
    var bioEl = $("display-bio");
    if (p.bio) {
      bioEl.textContent = p.bio;
      bioEl.classList.remove("hidden");
    } else {
      bioEl.classList.add("hidden");
    }

    var avatar = p.profile_image_url || STATIC_AVATAR;
    $("profile-avatar-img").src = avatar;

    $("profile-cover-wrap").classList.remove("hidden");
    $("profile-cover-img").src = p.cover_image_url || STATIC_COVER;

    $("verified-badge").classList.toggle("hidden", !p.is_verified_artist);

    $("stat-artworks").textContent =
      p.total_artworks != null ? String(p.total_artworks) : "0";
    $("stat-followers").textContent =
      p.total_followers != null ? String(p.total_followers) : "0";
    $("stat-experience").textContent = p.experience_level || "—";

    var social = $("social-links");
    social.innerHTML = "";
    if (p.location) {
      var loc = document.createElement("span");
      loc.className = "text-on-surface-variant inline-flex items-center gap-1";
      loc.innerHTML =
        '<span class="material-symbols-outlined text-base">location_on</span> ' +
        escapeHtml(p.location);
      social.appendChild(loc);
    }
    if (p.website_url) {
      var a = document.createElement("a");
      a.href = p.website_url.startsWith("http")
        ? p.website_url
        : "https://" + p.website_url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.className = "text-primary font-medium underline underline-offset-2";
      a.textContent = "Website";
      social.appendChild(a);
    }
    if (p.instagram_handle) {
      var ig = document.createElement("span");
      ig.className = "text-on-surface-variant";
      ig.textContent = "Instagram: " + p.instagram_handle;
      social.appendChild(ig);
    }
    if (p.twitter_handle) {
      var tw = document.createElement("span");
      tw.className = "text-on-surface-variant";
      tw.textContent = "X: " + p.twitter_handle;
      social.appendChild(tw);
    }
  }

  function escapeHtml(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function wireForm() {
    var form = $("create-artist-profile-form");
    if (!form) return;
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var user = getCurrentUser();
      if (!user || user.role !== "artist") {
        alert("Only artists can create a profile.");
        return;
      }

      var existing = await fetchArtistProfileByUserId(user.id);
      if (existing) {
        alert("Profile already exists.");
        return;
      }

      var profile = {
        user_id: user.id,
        bio: $("bio").value.trim() || "Art Veda artist",
        profile_image_url: $("profileImage").value.trim() || STATIC_AVATAR,
        cover_image_url: $("coverImage").value.trim() || STATIC_COVER,
        location: $("location").value.trim(),
        website_url: $("website").value.trim(),
        instagram_handle: $("instagram").value.trim(),
        twitter_handle: $("twitter").value.trim(),
        specialization: $("specialization").value.trim() || "Visual arts",
        experience_level: $("experience").value,
        is_featured: false,
        is_verified_artist: false,
        total_followers: 0,
        total_artworks: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      var created = await createArtistProfileRecord(profile);
      if (created) {
        window.location.reload();
      } else {
        alert("Could not create profile. Is json-server running?");
      }
    });
  }

  function init() {
    wireForm();
    boot();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

