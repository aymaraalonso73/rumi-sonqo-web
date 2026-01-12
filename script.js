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
// ===== VIDEOS POR CATEGORÍA (CURADURÍA MANUAL) =====
const videoCategories = {
  huaylia: [
    "2NcBAH0-7mY"
  ],
  takanakuy: [
    "nbaRT2kLks8",
    "TLN6Ofq3Cc0",
    "Zpfv-qgqT40",
    "8DyC8HGhV7Q",
    "16giuHtPs0M",
    "nVj6k3nHwuU",
    "UOcTSPjz99E",
    "88BsmoLebrE"
  ],
  carnavales: [
    "qA-0zG3EIPM",
    "7nf87oIynVM",
    "ua1AbMukrh8",
    "ESaAuZT88dU",
    "3nnRFUgygs8"
  ],
  eventos: [
        "q3735bKKo5s",
    
  ]
};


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

// ===== CATEGORÍAS POR PALABRAS CLAVE =====
const categoryButtons = document.querySelectorAll("[data-cat]");

const categories = {
  huaylia: ["huaylia", "huaylía"],
  takanakuy: ["takanakuy"],
  carnavales: ["carnavales"],
  evento: ["evento", "festival"]
};

function filterByCategory(cat){
  if(cat === "all"){
    render(cached);
    return;
  }

  const keys = categories[cat] || [];

  const filtered = cached.filter(video =>
    keys.some(k => video.title.toLowerCase().includes(k))
  );

  render(filtered);
}

categoryButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterByCategory(btn.dataset.cat);
  });
});

function renderCategory(category, root = document) {
  // IMPORTANTE: buscar el grid dentro del root (panel) o del documento (página)
  const grid = root.querySelector("#videosGrid");
  if (!grid) return;

  grid.innerHTML = "";

  const addVideoCard = (id) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="ratio">
        <iframe
          src="https://www.youtube.com/embed/${id}"
          title="YouTube video"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen>
        </iframe>
      </div>
    `;
    grid.appendChild(card);
  };

  if (category === "all") {
    const allIds = [
      ...(videoCategories.huaylia || []),
      ...(videoCategories.takanakuy || []),
      ...(videoCategories.carnavales || []),
      ...(videoCategories.eventos || [])
    ];
    if (allIds.length === 0) {
      grid.innerHTML = "<div class='card'>No hay videos todavía.</div>";
      return;
    }
    allIds.forEach(addVideoCard);
    return;
  }

  const ids = videoCategories[category] || [];
  if (ids.length === 0) {
    grid.innerHTML = "<div class='card'>No hay videos en esta categoría aún.</div>";
    return;
  }
  ids.forEach(addVideoCard);
}


function addVideoCard(id) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="ratio">
      <iframe
        src="https://www.youtube.com/embed/${id}"
        title="YouTube video"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    </div>
  `;
  videosGrid.appendChild(card);
}

// Conectar botones
document.querySelectorAll("[data-cat]").forEach(btn => {
  btn.addEventListener("click", () => {
    renderCategory(btn.dataset.cat);
  });
});

// Opcional: al cargar la página, mostrar Takanakuy o Todos:
renderCategory("all");

// ===== LETRAS: acordeón + copiar + buscar =====
document.querySelectorAll("[data-toggle]").forEach(btn => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".lyrics-card");
    card.classList.toggle("open");
  });
});

document.querySelectorAll("[data-copy]").forEach(btn => {
  btn.addEventListener("click", async () => {
    const sel = btn.getAttribute("data-copy");
    const el = document.querySelector(sel);
    if (!el) return;
    try{
      await navigator.clipboard.writeText(el.innerText);
      btn.textContent = "✅ Copiado";
      setTimeout(() => btn.textContent = "Copiar letra", 1200);
    }catch{
      alert("No se pudo copiar. Prueba manual: selecciona y copia.");
    }
  });
});

const lyricsSearch = document.getElementById("lyricsSearch");
if (lyricsSearch) {
  lyricsSearch.addEventListener("input", () => {
    const q = lyricsSearch.value.toLowerCase().trim();
    document.querySelectorAll("[data-lyrics]").forEach(card => {
      const text = card.innerText.toLowerCase();
      card.style.display = text.includes(q) ? "" : "none";
    });
  });
}

function openPanel(sectionId) {
  const section = document.getElementById(sectionId);
  const panelContent = document.getElementById("panelContent");
  const overlay = document.getElementById("panelOverlay");

  if (!section) return;

  panelContent.innerHTML = section.innerHTML;
  overlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // ✅ Re-inicializar funciones dentro del panel
  if (sectionId === "videos") {
    initVideoPanel(panelContent);
  }
}


function closePanel() {
  document.getElementById("panelOverlay").classList.add("hidden");
  document.getElementById("panelContent").innerHTML = "";
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-panel]").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault(); // 🔴 CLAVE
    openPanel(link.dataset.panel);
  });
});

function initVideoPanel(panelRoot) {
  // Botones de categorías dentro del panel
  panelRoot.querySelectorAll("[data-cat]").forEach(btn => {
    btn.addEventListener("click", () => {
      renderCategory(btn.dataset.cat, panelRoot);
    });
  });

  // Mostrar algo por defecto
  renderCategory("all", panelRoot);
}
