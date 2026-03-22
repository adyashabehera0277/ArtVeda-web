/**
 * Auth screen UI: login/register toggle, role pills, form handlers.
 * Depends on auth.js + app-routes.js (optional redirect on load).
 */
(function () {
  function showLoginView(viewLogin, viewRegister) {
    viewLogin.classList.remove("auth-view-hidden");
    viewRegister.classList.add("auth-view-hidden");
  }

  function showRegisterView(viewLogin, viewRegister) {
    viewRegister.classList.remove("auth-view-hidden");
    viewLogin.classList.add("auth-view-hidden");
  }

  function setRole(regRole, roleUser, roleArtist, role) {
    regRole.value = role;
    var active =
      "role-pill-active bg-primary-container text-on-primary-container ring-0";
    var inactive =
      "role-pill-inactive text-on-surface border border-outline-variant/40 bg-surface-container/80";

    if (role === "user") {
      roleUser.className =
        "flex-1 min-h-[44px] rounded-full text-sm font-medium transition-all duration-300 " +
        active;
      roleArtist.className =
        "flex-1 min-h-[44px] rounded-full text-sm font-medium transition-all duration-300 " +
        inactive;
    } else {
      roleArtist.className =
        "flex-1 min-h-[44px] rounded-full text-sm font-medium transition-all duration-300 " +
        active;
      roleUser.className =
        "flex-1 min-h-[44px] rounded-full text-sm font-medium transition-all duration-300 " +
        inactive;
    }
  }

  document.addEventListener(
    "DOMContentLoaded",
    function () {
    if (typeof getCurrentUser === "function" && getCurrentUser()) {
      if (typeof AppRoutes !== "undefined" && AppRoutes.redirectIfLoggedInToFeed) {
        AppRoutes.redirectIfLoggedInToFeed();
      }
      return;
    }

    var viewLogin = document.getElementById("view-login");
    var viewRegister = document.getElementById("view-register");
    if (!viewLogin || !viewRegister) return;

    var roleUser = document.getElementById("role-user");
    var roleArtist = document.getElementById("role-artist");
    var regRole = document.getElementById("reg-role");

    var btnShowRegister = document.getElementById("btn-show-register");
    var btnShowLogin = document.getElementById("btn-show-login");
    var loginPillUser = document.getElementById("login-pill-user");
    var loginPillArtist = document.getElementById("login-pill-artist");

    function showRegWithRole(role) {
      showRegisterView(viewLogin, viewRegister);
      if (regRole && roleUser && roleArtist) setRole(regRole, roleUser, roleArtist, role);
    }

    if (btnShowRegister) {
      btnShowRegister.addEventListener("click", function () {
        showRegisterView(viewLogin, viewRegister);
      });
    }
    if (btnShowLogin) {
      btnShowLogin.addEventListener("click", function () {
        showLoginView(viewLogin, viewRegister);
      });
    }

    if (loginPillUser) {
      loginPillUser.addEventListener("click", function () {
        showRegWithRole("user");
      });
    }
    if (loginPillArtist) {
      loginPillArtist.addEventListener("click", function () {
        showRegWithRole("artist");
      });
    }

    if (roleUser && roleArtist && regRole) {
      roleUser.addEventListener("click", function () {
        setRole(regRole, roleUser, roleArtist, "user");
      });
      roleArtist.addEventListener("click", function () {
        setRole(regRole, roleUser, roleArtist, "artist");
      });
      setRole(regRole, roleUser, roleArtist, regRole.value || "user");
    }

    var formLogin = document.getElementById("form-login");
    if (formLogin) {
      formLogin.addEventListener("submit", async function (e) {
        e.preventDefault();
        var emailEl = document.getElementById("login-email");
        var passEl = document.getElementById("login-password");
        var email = emailEl ? emailEl.value.trim() : "";
        var password = passEl ? passEl.value : "";
        await loginUser(email, password);
      });
    }

    var formRegister = document.getElementById("form-register");
    if (formRegister) {
      formRegister.addEventListener("submit", async function (e) {
        e.preventDefault();
        var usernameEl = document.getElementById("reg-username");
        var emailEl = document.getElementById("reg-email");
        var passEl = document.getElementById("reg-password");
        var username = usernameEl ? usernameEl.value.trim() : "";
        var email = emailEl ? emailEl.value.trim() : "";
        var password = passEl ? passEl.value : "";
        var role = regRole ? regRole.value : "user";
        await registerUser(username, email, password, role);
      });
    }
    },
    { once: true }
  );
})();
