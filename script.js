/* -------------------------------------------------
   CONFIG – put your YouTube Data API key below
   ------------------------------------------------- */
const API_KEY = 'AIzaSyCYlmT-FsSu7ZJVTA_WD-izkkWfRXDBw24';   // <-- <<< REPLACE WITH YOUR KEY

/* -------------------------------------------------
   Helper: fetch items from a single playlist
   ------------------------------------------------- */
async function fetchPlaylistItems(playlistId) {
  const endpoint = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${playlistId}&key=${API_KEY}`;
  const resp = await fetch(endpoint);
  if (!resp.ok) throw new Error(`YouTube API error: ${resp.status}`);
  const data = await resp.json();
  return data.items || [];
}

/* -------------------------------------------------
   Render all playlists → DOM
   ------------------------------------------------- */
async function renderGallery() {
  const cfg = await fetch('playlists.json').then(r => r.json());
  const gallery = document.getElementById('video-gallery');

  for (const pl of cfg.playlists) {
    const videos = await fetchPlaylistItems(pl.id);
    const section = document.createElement('section');
    section.innerHTML = `<h2>${pl.title}</h2><div class="grid"></div>`;
    const grid = section.querySelector('.grid');

    videos.forEach(v => {
      const vid   = v.contentDetails.videoId;
      const title = v.snippet.title;
      const thumb = v.snippet.thumbnails.medium?.url
                    || v.snippet.thumbnails.default?.url;

      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <a href="https://www.youtube.com/watch?v=${vid}" target="_blank">
          <img src="${thumb}" alt="${title}">
          <h3>${title}</h3>
        </a>
      `;
      grid.appendChild(card);
    });

    gallery.appendChild(section);
  }
}

/* -------------------------------------------------
   Search / filter (client‑side)
   ------------------------------------------------- */
function enableSearch() {
  const input = document.getElementById('search');
  input.addEventListener('input', e => {
    const term = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.card').forEach(card => {
      const txt = card.innerText.toLowerCase();
      card.style.display = txt.includes(term) ? '' : 'none';
    });
  });
}

/* -------------------------------------------------
   Init
   ------------------------------------------------- */
(async () => {
  try {
    await renderGallery();
    enableSearch();
  } catch (err) {
    console.error(err);
    document.body.insertAdjacentHTML('beforeend',
      `<p style="color:red; text-align:center;">❌ Failed to load videos – check the console for details.</p>`);
  }
})();
