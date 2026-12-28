const readerDocuments = {
  barrage: {
    title: "Le barrage d'Écluselac refait surface",
    category: "Reportage — univers Saga",
    file: "content/lesarticles/reportage/barrage-ecluselac.md",
    image: "assets/images/articles/ecluselac/barrage2.webp",
    alt: "Le barrage Le Serre-Étoile",
  },
  livreur: {
    title: "Le livreur fantôme",
    category: "Le bruit qui court — univers Saga",
    file: "content/lesarticles/lebruitquicour/lelivreurfantome.md",
    image: "assets/images/articles/ecluselac/livreurdepizza.webp",
    alt: "Le livreur fantôme",
  },
  lune: {
    title: "Lune Éternelle",
    category: "Récit — univers Saga",
    file: "content/luneeternelle.md",
    image: "assets/images/chronologie/noctheriga.webp",
    alt: "Nocthériga, entité cosmique",
  },
  antoine: {
    title: "Antoine Debrizuela",
    category: "Fiche-personnage — Écluselac",
    file: "content/lespersonnages/antoinedebrizuela.md",
    image: "assets/images/personnages/antoine-debrizuela/antoinedebrizuela.webp",
    alt: "Portrait d'Antoine Debrizuela",
  },
  lice: {
    title: "Lice Ohara",
    category: "Fiche-personnage — Écluselac",
    file: "content/lespersonnages/liceohara.md",
    image: "assets/images/personnages/lice-ohara/lice-ohara.webp",
    alt: "Portrait de Lice Ohara",
  },
  pierre: {
    title: "Pierre Debrask",
    category: "Fiche-personnage — Écluselac",
    file: "content/lespersonnages/pierredebrask.md",
    image: "assets/images/personnages/pierredebrask/pierredebrask.webp",
    alt: "Portrait de Pierre Debrask",
  },
};

const titleElement = document.querySelector("#reader-title");
const categoryElement = document.querySelector("#reader-category");
const contentElement = document.querySelector("#reader-content");
const imageElement = document.querySelector("#reader-image");
const documentId = new URLSearchParams(window.location.search).get("document");
const selectedDocument = readerDocuments[documentId];

function renderDocument(markdown) {
  const normalized = markdown
    .replace(/\n?#{1,6}\s+([^\n]+)/g, "\n\n$1\n\n")
    .replace(/<img[^>]*>/gi, "")
    .replace(/\*\*\*(.*?)\*\*\*/g, "« $1 »")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/ {2,}\n/g, "\n")
    .trim();

  contentElement.textContent = "";
  normalized
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .forEach((paragraph) => {
      const element = document.createElement("p");
      element.textContent = paragraph;
      contentElement.append(element);
    });
}

async function loadDocument() {
  if (!selectedDocument) {
    titleElement.textContent = "Document introuvable";
    contentElement.textContent = "Ce texte n'existe pas dans le portfolio.";
    return;
  }

  document.title = `${selectedDocument.title} — Le Scribouill'art`;
  titleElement.textContent = selectedDocument.title;
  categoryElement.textContent = selectedDocument.category;
  imageElement.src = selectedDocument.image;
  imageElement.alt = selectedDocument.alt;
  imageElement.hidden = false;

  try {
    const response = await fetch(selectedDocument.file);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    renderDocument(await response.text());
  } catch (error) {
    contentElement.textContent =
      "Le document n'a pas pu être chargé. Ouvrez le portfolio depuis un serveur local ou un hébergement web.";
    console.error(`Impossible de charger ${selectedDocument.file}`, error);
  }
}

loadDocument();
