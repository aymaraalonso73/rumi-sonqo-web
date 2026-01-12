// ===== TIPS CULTURALES =====
const tips = [
  "La cultura se transmite mejor cuando explicas el contexto, no solo el hecho.",
  "Un buen video cultural siempre muestra personas, no solo paisajes.",
  "La música es memoria colectiva: cuéntala.",
  "Combina emoción + información para conectar mejor.",
  "La identidad se fortalece cuando se comparte."
];

const btnTip = document.getElementById("btnTip");
const tipEl = document.getElementById("tip");

btnTip?.addEventListener("click", () => {
  const r = Math.floor(Math.random() * tips.length);
  tipEl.textContent = tips[r];
});

// ===== VIDEOS DE YOUTUBE =====
const CHANNEL_ID = "UCBJ8Rqk_PwFHllczgDN-4gg";

const videosGrid = document.getElementById("videosGrid");
const btnLoad = document.getElementById("btnLoad");
const qInput = document.getElementById("q");

let cached = [];

const feedUrl = `https://rss2json.com/api.json?rss_url=${encodeURIComponent(
  `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`
)}`;

function render(items){
  videosGrid.innerHTML = "";
  items.slice(0,9).forEach(v => {
    const match = v.link.match(/v=([^&]+)/);
    const id = match ? match[1] : "";
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${v.title}</h3>
      <div class="ratio">
        <iframe src="https://www.youtube.com/embed/${id}" allowfullscreen></iframe>
      </div>
      <p class="muted">${new Date(v.pubDate).toLocaleDateString()}</p>
    `;
    videosGrid.appendChild(card);
  });
}

async function loadVideos(){
  videosGrid.innerHTML = "<div class='card'>Cargando videos...</div>";
  try{
    const res = await fetch(feedUrl);
    const data = await res.json();
    cached = data.items || [];
    render(cached);
  }catch{
    videosGrid.innerHTML = "<div class='card'>Error al cargar videos</div>";
  }
}

function filter(){
  const q = qInput.value.toLowerCase();
  render(cached.filter(v => v.title.toLowerCase().includes(q)));
}

btnLoad?.addEventListener("click", loadVideos);
qInput?.addEventListener("input", filter);
