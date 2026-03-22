const API = "http://localhost:3000/users";

/** Normalize list response (json-server v1 may wrap in { data } when paginated). */
function toArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

async function registerUser(username, email, password, role) {
  try {
    const res = await fetch(`${API}?email=${encodeURIComponent(email)}`);
    const existing = toArray(await res.json());

    if (existing.length > 0) {
      alert("User already exists!");
      return false;
    }

    const newUser = {
      username,
      email,
      password,
      role,
    };

    const postRes = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newUser),
    });

    if (!postRes.ok) {
      alert("Registration failed. Try again.");
      return false;
    }

    const created = await postRes.json();
    localStorage.setItem("user", JSON.stringify(created));
    window.location.href = "feed.html";
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

/**
 * Login: fetch by email only, then verify password in JS.
 * json-server v1 coerces query values (e.g. "123456" → number), so
 * ?email=&password= breaks string equality against stored passwords.
 */
async function loginUser(email, password) {
  try {
    const res = await fetch(`${API}?email=${encodeURIComponent(email)}`);
    const users = toArray(await res.json());

    if (users.length === 0) {
      alert("Invalid credentials");
      return;
    }

    const candidate = users[0];
    if (String(candidate.password) !== String(password)) {
      alert("Invalid credentials");
      return;
    }

    localStorage.setItem("user", JSON.stringify(candidate));

    alert(`Welcome ${candidate.username || "back"}`);

    window.location.href = "feed.html";
  } catch (err) {
    console.error(err);
  }
}

/**
 * Valid session requires a persisted user object with an id (json-server user row).
 * Rejects corrupt / placeholder strings so auth gates and redirects stay stable.
 */
function getCurrentUser() {
  const raw = localStorage.getItem("user");
  if (!raw || raw === "undefined" || raw === "null") return null;
  try {
    const u = JSON.parse(raw);
    if (!u || typeof u !== "object") return null;
    if (u.id == null || u.id === "") return null;
    return u;
  } catch {
    return null;
  }
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}
