const TUTORIAL_API = "http://localhost:3000/tutorials";
const STEP_API = "http://localhost:3000/tutorial_steps";
const ARTICLE_API = "http://localhost:3000/articles";
const USERS_API = "http://localhost:3000/users";

/** Normalize list responses (json-server v1 may wrap in { data } when paginated). */
function toArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

function redirectToTutorialDetails(tutorialId) {
  window.location.href = `tutorial-details.html?id=${encodeURIComponent(tutorialId)}`;
}

async function getTutorials() {
  try {
    const res = await fetch(TUTORIAL_API);
    if (!res.ok) throw new Error("Failed to load tutorials");
    const raw = await res.json();
    return toArray(raw).filter((t) => t.is_published !== false);
  } catch (err) {
    console.error("Error fetching tutorials:", err);
    return [];
  }
}

async function getTutorialById(id) {
  if (!id) return null;
  try {
    const res = await fetch(`${TUTORIAL_API}/${encodeURIComponent(id)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Failed to load tutorial");
    return await res.json();
  } catch (err) {
    console.error("Error fetching tutorial:", err);
    return null;
  }
}

async function getUserById(id) {
  if (!id) return null;
  try {
    const res = await fetch(`${USERS_API}/${encodeURIComponent(id)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Failed to load user");
    return await res.json();
  } catch (err) {
    console.error("Error fetching user:", err);
    return null;
  }
}

async function getAllUsers() {
  try {
    const res = await fetch(USERS_API);
    if (!res.ok) throw new Error("Failed to load users");
    return toArray(await res.json());
  } catch (err) {
    console.error("Error fetching users:", err);
    return [];
  }
}

async function getAllTutorialSteps() {
  try {
    const res = await fetch(STEP_API);
    if (!res.ok) throw new Error("Failed to load steps");
    return toArray(await res.json());
  } catch (err) {
    console.error("Error fetching all steps:", err);
    return [];
  }
}

async function getSteps(tutorialId) {
  if (!tutorialId) return [];
  try {
    const res = await fetch(
      `${STEP_API}?tutorial_id=${encodeURIComponent(tutorialId)}`
    );
    if (!res.ok) throw new Error("Failed to load steps");
    const raw = await res.json();
    const steps = toArray(raw);
    return steps.sort((a, b) => (a.step_number || 0) - (b.step_number || 0));
  } catch (err) {
    console.error("Error fetching steps:", err);
    return [];
  }
}

async function createTutorial(user) {
  try {
    const tutorial = {
      author_id: user.id,
      title: document.getElementById("tTitle").value,
      description: document.getElementById("tDesc").value,
      thumbnail_url: document.getElementById("tThumb").value,
      difficulty_level: document.getElementById("difficulty").value,
      category: document.getElementById("category").value,
      estimated_duration: parseInt(document.getElementById("duration").value, 10),
      tags: document.getElementById("tags").value,

      is_published: true,
      is_featured: false,
      view_count: 0,
      like_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const res = await fetch(TUTORIAL_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tutorial),
    });

    const data = await res.json();

    alert("Tutorial created!");
    console.log("Tutorial ID:", data.id);

    return data.id;
  } catch (err) {
    console.error("Error creating tutorial:", err);
  }
}

async function addStep() {
  try {
    const step = {
      tutorial_id: document.getElementById("stepTutorialId").value,
      step_number: parseInt(document.getElementById("stepNumber").value, 10),
      title: document.getElementById("stepTitle").value,
      content: document.getElementById("stepContent").value,
      image_url: document.getElementById("stepImage").value,
      video_url: document.getElementById("stepVideo").value,
      created_at: new Date().toISOString(),
    };

    await fetch(STEP_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(step),
    });

    alert("Step added!");
  } catch (err) {
    console.error("Error adding step:", err);
  }
}

async function createArticle(user) {
  try {
    const article = {
      author_id: user.id,
      title: document.getElementById("aTitle").value,
      content: document.getElementById("aContent").value,
      excerpt: document.getElementById("excerpt").value,
      featured_image_url: document.getElementById("image").value,
      category: document.getElementById("categoryA").value,
      tags: document.getElementById("tagsA").value,

      is_published: true,
      is_featured: false,
      view_count: 0,
      like_count: 0,
      comment_count: 0,
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await fetch(ARTICLE_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(article),
    });

    alert("Article created!");
  } catch (err) {
    console.error("Error creating article:", err);
  }
}

async function getArticles() {
  try {
    const res = await fetch(ARTICLE_API);
    if (!res.ok) throw new Error("Failed to load articles");
    const data = await res.json();
    return toArray(data);
  } catch (err) {
    console.error("Error fetching articles:", err);
    return [];
  }
}

function formatDurationMinutes(minutes) {
  const m = Number(minutes);
  if (!Number.isFinite(m) || m <= 0) return "";
  if (m < 60) return `${Math.round(m)} min`;
  const h = m / 60;
  if (h >= 24) return `${Math.round(h / 24)} Days`;
  const rounded = h >= 10 ? Math.round(h) : Math.round(h * 10) / 10;
  return `${rounded} Hours`;
}
