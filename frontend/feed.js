/**
 * Discovery feed: GET artworks + users + artist_profiles; like & comment via json-server.
 * Expects auth.js (getCurrentUser) on the same page.
 */
(function () {
  var API = "http://localhost:3000";

  function toArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.data)) return payload.data;
    return [];
  }

  function escapeHtml(s) {
    if (s == null) return "";
    var d = document.createElement("div");
    d.textContent = String(s);
    return d.innerHTML;
  }

  function formatTime(iso) {
    if (!iso) return "";
    var t = new Date(iso).getTime();
    if (Number.isNaN(t)) return "";
    var sec = Math.floor((Date.now() - t) / 1000);
    if (sec < 60) return "just now";
    if (sec < 3600) return Math.floor(sec / 60) + "m ago";
    if (sec < 86400) return Math.floor(sec / 3600) + "h ago";
    if (sec < 604800) return Math.floor(sec / 86400) + "d ago";
    return new Date(iso).toLocaleDateString();
  }

  function userDisplayName(u) {
    if (!u) return "Artist";
    return (u.username && String(u.username).trim()) || (u.email && u.email.split("@")[0]) || "Artist";
  }

  /** Match json-server ids whether stored as string or number. */
  function idKey(id) {
    if (id == null || id === "") return "";
    return String(id);
  }

  /**
   * Extra rows for every meaningful field from the artwork JSON (besides title/description/tags).
   */
  function buildArtworkDetailRows(art) {
    var rows = [];
    function add(label, val, escape) {
      if (val == null || val === "") return;
      if (typeof val === "string" && !val.trim()) return;
      var v = escape ? escapeHtml(String(val)) : String(val);
      rows.push(
        '<li class="flex gap-2 py-0.5 border-b border-outline-variant/10 last:border-0">' +
          '<span class="text-on-surface-variant font-semibold shrink-0 w-28">' +
          escapeHtml(label) +
          "</span>" +
          '<span class="text-on-surface min-w-0 break-words">' +
          v +
          "</span></li>"
      );
    }

    if (art.artist_id != null && art.artist_id !== "")
      add("artist_id", idKey(art.artist_id), true);
    add("Category", art.category, true);
    add("Medium", art.medium, true);
    add("Style", art.style, true);
    if (art.is_for_sale === true) {
      rows.push(
        '<li class="flex gap-2 py-0.5"><span class="text-on-surface-variant font-semibold shrink-0 w-28">Sale</span>' +
          '<span><span class="inline-block bg-primary text-on-primary text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full">For sale</span></span></li>'
      );
    }
    if (art.is_featured === true) {
      rows.push(
        '<li class="flex gap-2 py-0.5"><span class="text-on-surface-variant font-semibold shrink-0 w-28">Featured</span>' +
          '<span class="text-primary font-medium text-sm">Yes</span></li>'
      );
    }
    if (art.is_mature_content === true) {
      add("Content", "Mature audience", true);
    }
    add("Views", art.view_count != null ? String(art.view_count) : "", false);
    if (art.created_at)
      add("Posted", formatTime(art.created_at) + " · " + new Date(art.created_at).toLocaleString(), true);
    if (art.updated_at && art.updated_at !== art.created_at)
      add("Updated", new Date(art.updated_at).toLocaleString(), true);
    if (art.allow_critique === true)
      add("Critique", "Open for critique", true);

    if (!rows.length) return "";
    return (
      '<div class="mt-3 rounded-lg border border-outline-variant/20 bg-surface-container-low/80 px-3 py-2">' +
      '<p class="text-[10px] font-bold uppercase tracking-widest text-outline mb-2">Artwork details (from JSON)</p>' +
      "<ul class=\"text-xs space-y-0.5\">" +
      rows.join("") +
      "</ul></div>"
    );
  }

  async function toggleLike(artworkId) {
    var user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
    if (!user) {
      alert("Sign in to like posts.");
      return;
    }
    try {
      var q =
        API +
        "/artwork_likes?user_id=" +
        encodeURIComponent(String(user.id)) +
        "&artwork_id=" +
        encodeURIComponent(String(artworkId));
      var likesRes = await fetch(q);
      var likes = toArray(await likesRes.json());
      var artRes = await fetch(API + "/artworks/" + encodeURIComponent(String(artworkId)));
      if (!artRes.ok) throw new Error("artwork");
      var art = await artRes.json();
      var n = Number(art.like_count) || 0;

      if (likes.length === 0) {
        await fetch(API + "/artwork_likes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.id,
            artwork_id: artworkId,
            created_at: new Date().toISOString(),
          }),
        });
        await fetch(API + "/artworks/" + encodeURIComponent(String(artworkId)), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ like_count: n + 1, updated_at: new Date().toISOString() }),
        });
      } else {
        await fetch(API + "/artwork_likes/" + encodeURIComponent(String(likes[0].id)), {
          method: "DELETE",
        });
        await fetch(API + "/artworks/" + encodeURIComponent(String(artworkId)), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            like_count: Math.max(0, n - 1),
            updated_at: new Date().toISOString(),
          }),
        });
      }
      await loadFeed();
    } catch (e) {
      console.error(e);
      alert("Could not update like. Is json-server running?");
    }
  }

  async function submitComment(artworkId, textarea) {
    var user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
    if (!user) {
      alert("Sign in to comment.");
      return;
    }
    var text = textarea && textarea.value ? textarea.value.trim() : "";
    if (!text) return;
    try {
      await fetch(API + "/artwork_comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artwork_id: artworkId,
          user_id: user.id,
          body: text,
          created_at: new Date().toISOString(),
        }),
      });
      var artRes = await fetch(API + "/artworks/" + encodeURIComponent(String(artworkId)));
      var art = artRes.ok ? await artRes.json() : { comment_count: 0 };
      var c = Number(art.comment_count) || 0;
      await fetch(API + "/artworks/" + encodeURIComponent(String(artworkId)), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comment_count: c + 1,
          updated_at: new Date().toISOString(),
        }),
      });
      textarea.value = "";
      await loadFeed();
    } catch (e) {
      console.error(e);
      alert("Could not post comment.");
    }
  }

  function buildCommentLines(comments, userById) {
    return comments
      .map(function (cm) {
        var author = userById[cm.user_id];
        var name = escapeHtml(userDisplayName(author));
        var body = escapeHtml(cm.body || "");
        var when = formatTime(cm.created_at);
        return (
          '<div class="text-sm border-t border-outline-variant/20 pt-3 mt-3 first:border-0 first:pt-0 first:mt-0">' +
          '<p><span class="font-bold text-primary">' +
          name +
          "</span> " +
          body +
          '</p><p class="text-[10px] text-outline mt-1">' +
          escapeHtml(when) +
          "</p></div>"
        );
      })
      .join("");
  }

  function renderItem(ctx) {
    var art = ctx.artwork;
    var img =
      art.image_url ||
      art.thumbnail_url ||
      "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=1200&h=800&fit=crop";
    var title = escapeHtml(art.title || "Untitled");
    var desc = art.description ? escapeHtml(art.description) : "";
    var category = escapeHtml(art.category || art.medium || "Artwork");
    var artistName = escapeHtml(ctx.artistName);
    var avatar = ctx.avatarUrl
      ? escapeHtml(ctx.avatarUrl)
      : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face";
    var liked = ctx.liked ? "1" : "0";
    var likeFill = ctx.liked ? "1" : "0";
    var likeCount = Number(art.like_count) || 0;
    var commentCount = Number(art.comment_count) || ctx.comments.length;
    var allowComments = art.allow_comments !== false;
    var commentsHtml = buildCommentLines(ctx.comments, ctx.userById);
    var tags = Array.isArray(art.tags)
      ? art.tags
      : art.tags
        ? String(art.tags).split(",")
        : [];
    var tagsHtml = tags
      .slice(0, 4)
      .map(function (t) {
        return (
          '<span class="bg-surface-container-high px-2 py-1 text-[10px] font-bold text-outline uppercase tracking-tighter rounded">' +
          escapeHtml(String(t).trim()) +
          "</span>"
        );
      })
      .join(" ");

    var detailBlock = buildArtworkDetailRows(art);

    return (
      '<article class="feed-art-card space-y-4 scroll-mt-28" role="article" data-artwork-id="' +
      escapeHtml(String(art.id)) +
      '" data-artist-user-id="' +
      escapeHtml(idKey(art.artist_id)) +
      '">' +
      '<div class="flex items-center justify-between gap-3">' +
      '<div class="flex items-center gap-3 min-w-0">' +
      '<div class="w-11 h-11 rounded-full bg-surface-container-high overflow-hidden shrink-0 border border-outline-variant/30">' +
      '<img alt="" class="w-full h-full object-cover" src="' +
      avatar +
      '" onerror="this.src=\'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face\'"/>' +
      "</div>" +
      '<div class="min-w-0">' +
      '<p class="text-sm font-bold truncate">' +
      artistName +
      "</p>" +
      '<p class="text-xs text-outline truncate" title="artist_id: ' +
      escapeHtml(idKey(art.artist_id)) +
      '">' +
      category +
      " · " +
      escapeHtml(formatTime(art.created_at)) +
      "</p>" +
      "</div></div>" +
      '<span class="text-[10px] font-bold uppercase tracking-widest text-outline shrink-0 px-2 py-1 rounded-full border border-outline-variant/30">Artwork</span>' +
      "</div>" +
      '<div class="bg-surface-container-low overflow-hidden editorial-shadow rounded-lg border border-outline-variant/10">' +
      '<img alt="" class="w-full aspect-[4/3] object-cover" src="' +
      escapeHtml(img) +
      '" onerror="this.src=\'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=1200&h=800&fit=crop\'"/>' +
      "</div>" +
      '<div class="flex flex-wrap items-center justify-between gap-3 px-1">' +
      '<div class="flex items-center gap-5">' +
      '<button type="button" class="feed-like-btn flex items-center gap-1.5 group" data-artwork-id="' +
      escapeHtml(String(art.id)) +
      '" data-liked="' +
      liked +
      '" aria-pressed="' +
      (ctx.liked ? "true" : "false") +
      '">' +
      '<span class="material-symbols-outlined text-2xl transition-colors feed-like-icon" style="font-variation-settings: \'FILL\' ' +
      likeFill +
      ';">favorite</span>' +
      '<span class="text-xs font-bold text-outline feed-like-count">' +
      likeCount +
      "</span></button>" +
      (allowComments
        ? '<button type="button" class="feed-toggle-comments flex items-center gap-1.5 group text-left">' +
          '<span class="material-symbols-outlined text-2xl group-hover:text-primary transition-colors">chat_bubble</span>' +
          '<span class="text-xs font-bold text-outline feed-comment-count">' +
          commentCount +
          "</span></button>"
        : "") +
      "</div>" +
      "</div>" +
      '<div class="px-1 space-y-2">' +
      '<p class="text-sm leading-relaxed"><span class="font-bold text-primary font-headline italic mr-2">' +
      title +
      "</span>" +
      (desc ? desc : "") +
      "</p>" +
      (tagsHtml ? '<div class="flex flex-wrap gap-2 pt-1">' + tagsHtml + "</div>" : "") +
      detailBlock +
      "</div>" +
      (allowComments
        ? '<div class="feed-comments-panel hidden border border-outline-variant/20 rounded-xl bg-white p-4 editorial-shadow">' +
          '<h4 class="text-xs font-bold uppercase tracking-widest text-outline mb-3">Comments</h4>' +
          '<div class="feed-comments-list max-h-60 overflow-y-auto mb-4">' +
          (commentsHtml ||
            '<p class="text-sm text-outline">No comments yet — start the conversation.</p>') +
          "</div>" +
          '<div class="flex gap-2">' +
          '<textarea class="feed-comment-input flex-1 rounded-lg border border-outline-variant/40 px-3 py-2 text-sm bg-surface-container-low resize-none min-h-[44px]" rows="2" placeholder="Write a comment…"></textarea>' +
          '<button type="button" class="feed-comment-submit bg-primary text-on-primary px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest self-end hover:opacity-90">Post</button>' +
          "</div></div>"
        : "") +
      "</article>"
    );
  }

  async function loadFeed() {
    var listEl = document.getElementById("feed-artwork-list");
    var loadingEl = document.getElementById("feed-loading");
    var errEl = document.getElementById("feed-error");
    if (!listEl) return;

    if (loadingEl) loadingEl.classList.remove("hidden");
    if (errEl) {
      errEl.classList.add("hidden");
      errEl.textContent = "";
    }
    listEl.innerHTML = "";

    var user =
      typeof getCurrentUser === "function" ? getCurrentUser() : null;

    try {
      /* json-server v1: _order is NOT a reserved param — it becomes a where-filter and returns []. Use _sort=-field for descending (sort-on). */
      var artRes = await fetch(API + "/artworks?_sort=-created_at");
      if (!artRes.ok) {
        artRes = await fetch(API + "/artworks");
      }
      if (!artRes.ok) {
        throw new Error("artworks HTTP " + artRes.status);
      }
      var usersRes = await fetch(API + "/users");
      var profRes = await fetch(API + "/artist_profiles");
      var likesRes = await fetch(API + "/artwork_likes");
      var commRes = await fetch(API + "/artwork_comments?_sort=created_at");

      var artworks = toArray(await artRes.json());
      artworks.sort(function (a, b) {
        return (
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
        );
      });
      var users = toArray(await usersRes.json());
      var profiles = toArray(await profRes.json());
      var allLikes = toArray(await likesRes.json());
      var allComments = toArray(await commRes.json());

      var userById = {};
      users.forEach(function (u) {
        userById[idKey(u.id)] = u;
      });
      var profileByUserId = {};
      profiles.forEach(function (p) {
        profileByUserId[idKey(p.user_id)] = p;
      });

      var likesByArtwork = {};
      allLikes.forEach(function (L) {
        var aid = idKey(L.artwork_id);
        if (!likesByArtwork[aid]) likesByArtwork[aid] = [];
        likesByArtwork[aid].push(L);
      });

      var commentsByArtwork = {};
      allComments.forEach(function (c) {
        var aid = idKey(c.artwork_id);
        if (!commentsByArtwork[aid]) commentsByArtwork[aid] = [];
        commentsByArtwork[aid].push(c);
      });

      if (loadingEl) loadingEl.classList.add("hidden");

      if (artworks.length === 0) {
        listEl.innerHTML =
          '<div class="text-center py-16 px-6 rounded-2xl border border-dashed border-outline-variant/40 bg-surface-container-low">' +
          '<p class="font-headline italic text-xl text-primary mb-2">The feed is quiet</p>' +
          '<p class="text-sm text-outline max-w-md mx-auto">When artists publish work from Profile, it will appear here for everyone to scroll, like, and comment.</p>' +
          '<a href="profile.html?upload=1" class="inline-flex mt-6 text-primary font-bold text-sm underline underline-offset-4">Upload from your profile</a>' +
          "</div>";
        return;
      }

      var html = artworks
        .map(function (art) {
          var artistKey = idKey(art.artist_id);
          var artistUser = artistKey ? userById[artistKey] : null;
          var prof = artistKey ? profileByUserId[artistKey] : null;
          var artistName = userDisplayName(artistUser);
          if (!artistUser && artistKey) {
            artistName = "Artist (" + artistKey.slice(0, 8) + "…)";
          }
          var avatarUrl =
            prof && prof.profile_image_url ? prof.profile_image_url : "";
          var aid = idKey(art.id);
          var liked = false;
          if (user && likesByArtwork[aid]) {
            liked = likesByArtwork[aid].some(function (L) {
              return idKey(L.user_id) === idKey(user.id);
            });
          }
          var comments = commentsByArtwork[aid] || [];
          return renderItem({
            artwork: art,
            artistName: artistName,
            avatarUrl: avatarUrl,
            liked: liked,
            comments: comments,
            userById: userById,
          });
        })
        .join("");

      listEl.innerHTML = html;

      listEl.querySelectorAll(".feed-like-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.getAttribute("data-artwork-id");
          if (id) toggleLike(id);
        });
      });

      listEl.querySelectorAll(".feed-toggle-comments").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var card = btn.closest(".feed-art-card");
          if (!card) return;
          var panel = card.querySelector(".feed-comments-panel");
          if (panel) panel.classList.toggle("hidden");
        });
      });

      listEl.querySelectorAll(".feed-comment-submit").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var card = btn.closest(".feed-art-card");
          if (!card) return;
          var id = card.getAttribute("data-artwork-id");
          var ta = card.querySelector(".feed-comment-input");
          if (id && ta) submitComment(id, ta);
        });
      });
    } catch (e) {
      console.error(e);
      if (loadingEl) loadingEl.classList.add("hidden");
      if (errEl) {
        errEl.classList.remove("hidden");
        errEl.textContent =
          "Could not load the feed. Start json-server (port 3000) and refresh.";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadFeed();
  }, { once: true });
})();
