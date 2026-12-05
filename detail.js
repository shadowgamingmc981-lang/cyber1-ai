const params = new URLSearchParams(window.location.search);
const itemId = Number(params.get("id"));
const item = imageData.find(image => image.id === itemId);

const detailBox = document.getElementById("detailBox");
const relatedGrid = document.getElementById("relatedGrid");
const relatedSection = document.getElementById("relatedSection");

let favorites = [];

try {
    favorites = JSON.parse(localStorage.getItem("cyberFavorites") || "[]");
} catch (error) {
    favorites = [];
}

function saveFavorites() {
    localStorage.setItem("cyberFavorites", JSON.stringify(favorites));
}

function renderDetail() {
    if (!item) {
        detailBox.innerHTML = `
            <p class="empty-message">
                Image not found. <a href="index.html" class="back-link">Go back home</a>
            </p>
        `;
        relatedSection.hidden = true;
        return;
    }

    document.title = item.title + " - CYBER AI";

    const saved = favorites.includes(item.id);

    detailBox.innerHTML = `
        <div class="detail-layout">
            <img src="${item.image}" alt="${item.title}">

            <div class="detail-info">
                <span class="eyebrow">IMAGE PROMPT</span>
                <span class="detail-category">${item.category}</span>
                <h1>${item.title}</h1>

                <div class="prompt-box">${item.prompt}</div>

                <div class="detail-actions">
                    <button class="hero-button" id="detailCopy">Copy Prompt ↗</button>
                    <button class="detail-fav ${saved ? "saved" : ""}" id="detailFav">
                        ${saved ? "♥ Saved" : "♡ Save to Favorites"}
                    </button>
                </div>
            </div>
        </div>
    `;

    document.getElementById("detailCopy").addEventListener("click", copyPromptText);
    document.getElementById("detailFav").addEventListener("click", toggleFavorite);
    document.querySelector(".detail-layout > img").addEventListener("click", openLightbox);
}

async function copyPromptText() {
    const button = document.getElementById("detailCopy");

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(item.prompt);
        } else {
            const textarea = document.createElement("textarea");
            textarea.value = item.prompt;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();

            const copied = document.execCommand("copy");
            textarea.remove();

            if (!copied) throw new Error("Copy failed");
        }

        button.textContent = "Copied Successfully ✓";

        setTimeout(() => {
            button.textContent = "Copy Prompt ↗";
        }, 1800);

    } catch (error) {
        button.textContent = "Copy failed - Select text manually";
    }
}

function toggleFavorite() {
    const button = document.getElementById("detailFav");

    if (favorites.includes(item.id)) {
        favorites = favorites.filter(id => id !== item.id);
    } else {
        favorites.push(item.id);
    }

    saveFavorites();

    const saved = favorites.includes(item.id);
    button.classList.toggle("saved", saved);
    button.textContent = saved ? "♥ Saved" : "♡ Save to Favorites";
}

function renderRelated() {
    const related = imageData
        .filter(image => image.category === item.category && image.id !== item.id)
        .slice(0, 3);

    if (related.length === 0) {
        relatedSection.hidden = true;
        return;
    }

    relatedGrid.innerHTML = related.map(image => `
        <article class="image-card">
            <a href="detail.html?id=${image.id}">
                <img src="${image.image}" alt="${image.title}" class="loaded" loading="lazy">
            </a>

            <div class="card-info">
                <span class="card-category">${image.category}</span>
                <h3>${image.title}</h3>
                <a class="page-link" href="detail.html?id=${image.id}">Open Page ↗</a>
            </div>
        </article>
    `).join("");
}

// Mobile menu
const navbar = document.querySelector(".navbar");
const menuToggle = document.getElementById("menuToggle");

function setMenu(open) {
    navbar.classList.toggle("open", open);
    menuToggle.textContent = open ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
}

menuToggle.addEventListener("click", function() {
    setMenu(!navbar.classList.contains("open"));
});

document.querySelector(".nav-links").addEventListener("click", function(event) {
    if (event.target.closest("a")) setMenu(false);
});
// Full-size preview
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox() {
    lightboxImage.src = item.image;
    lightboxImage.alt = item.title;
    lightbox.classList.add("show");
}

function closeLightbox() {
    lightbox.classList.remove("show");
}

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", function(event) {
    if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeLightbox();
        setMenu(false);
    }
});
// Start page
renderDetail();

if (item) {
    renderRelated();
}