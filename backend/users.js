const API = "http://localhost:3000/users";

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

function getCurrentUser() {
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}
