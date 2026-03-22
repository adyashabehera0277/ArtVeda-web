const ARTWORK_API = "http://localhost:3000/artworks";

async function createArtwork() {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
  
      if (!user || user.role !== "artist") {
        alert("Only artists can upload artworks");
        return;
      }

      const rawTags = (document.getElementById("tags")?.value || "").trim();
      const tags = rawTags
        ? rawTags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
  
      const artwork = {
        artist_id: user.id,
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        image_url: document.getElementById("imageUrl").value,
        thumbnail_url: document.getElementById("thumbnailUrl").value,
        category: document.getElementById("category").value,
        style: document.getElementById("style").value,
        medium: document.getElementById("medium").value,
        tags,
  
        // flags
        is_featured: false,
        is_for_sale: document.getElementById("forSale").checked,
        is_mature_content: false,
        allow_comments: true,
        allow_critique: false,
  
        // stats
        view_count: 0,
        like_count: 0,
        comment_count: 0,
  
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
  
      await fetch(ARTWORK_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(artwork)
      });
  
      alert("Artwork uploaded successfully!");
  
    } catch (err) {
      console.error(err);
    }
  }


  async function getAllArtworks() {
    const res = await fetch(ARTWORK_API);
    const artworks = await res.json();
  
    const container = document.getElementById("gallery");
    container.innerHTML = "";
  
    artworks.forEach(art => {
      const div = document.createElement("div");
  
      div.innerHTML = `
        <h3>${art.title}</h3>
        <img src="${art.image_url}" width="200" />
        <p>${art.category}</p>
        <p>❤️ ${art.like_count}</p>
      `;
  
      container.appendChild(div);
    });
  }


  async function getMyArtworks() {
    const user = JSON.parse(localStorage.getItem("user"));
  
    const res = await fetch(`${ARTWORK_API}?artist_id=${user.id}`);
    const data = await res.json();
  
    console.log(data);
  }