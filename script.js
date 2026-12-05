const imageGrid = document.getElementById("imageGrid");
const categoryList = document.getElementById("categoryList");
const searchInput = document.getElementById("searchInput");
const emptyMessage = document.getElementById("emptyMessage");

const modal = document.getElementById("promptModal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalPrompt = document.getElementById("modalPrompt");
const modalCategory = document.getElementById("modalCategory");
const closeModal = document.getElementById("closeModal");
const copyPrompt = document.getElementById("copyPrompt");

const statPrompts = document.getElementById("statPrompts");
const statCategories = document.getElementById("statCategories");

let selectedCategory = "All";
let searchText = "";

let favorites = [];

try {
    favorites = JSON.parse(localStorage.getItem("cyberFavorites") || "[]");
} catch (error) {
    favorites = [];
}

function saveFavorites() {
    localStorage.setItem("cyberFavorites", JSON.stringify(favorites));
}

// Agar koi image na khule to yeh backup tasveer dikhegi
const FALLBACK_IMAGE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="700" height="500">' +
    '<rect width="100%" height="100%" fill="#191820"/>' +
    '<text x="50%" y="50%" fill="#8e72ce" font-family="Arial" font-size="26" text-anchor="middle">Image unavailable</text>' +
    '</svg>'
);

function useFallback(img) {
    if (img.dataset.failed) return;
    img.dataset.failed = "1";
    img.src = FALLBACK_IMAGE;
}

// Gallery ki kisi bhi image ka link toote to fallback lagao
imageGrid.addEventListener("error", function(event) {
    if (event.target.tagName === "IMG") {
        useFallback(event.target);
    }
}, true);

// Image load ho jaye to skeleton hata do
imageGrid.addEventListener("load", function(event) {
    if (event.target.tagName === "IMG") {
        event.target.classList.add("loaded");
    }
}, true);

modalImage.addEventListener("error", function() {
    useFallback(modalImage);
});

// Hero ke numbers asli data se
statPrompts.textContent = imageData.length;
statCategories.textContent = new Set(imageData.map(item => item.category)).size;

function renderGallery() {
    const filteredImages = imageData.filter(item => {
        const categoryMatch =
            selectedCategory === "All" ||
            (selectedCategory === "Favorites" && favorites.includes(item.id)) ||
            item.category === selectedCategory;

        const searchMatch =
            item.title.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText) ||
            item.prompt.toLowerCase().includes(searchText);

        return categoryMatch && searchMatch;
    });

    imageGrid.innerHTML = filteredImages.map(item => `
        <article class="image-card">
            <img
                src="${item.image}"
                alt="${item.title}"
                class="open-image"
                data-id="${item.id}"
                loading="lazy"
            >

            <div class="card-info">
                <span class="card-category">${item.category}</span>
                <h3>${item.title}</h3>

                <div class="card-actions">
                    <button
                        class="details-button"
                        data-id="${item.id}"
                    >
                        View Prompt ↗
                    </button>
                    <a class="page-link" href="detail.html?id=${item.id}">Open Page ↗</a>
                    <button
                        class="favorite-button ${favorites.includes(item.id) ? "saved" : ""}"
                        data-favorite="${item.id}"
                        title="Add to favorites"
                    >
                        ${favorites.includes(item.id) ? "♥" : "♡"}
                    </button>
                </div>
            </div>
        </article>
    `).join("");

    // Pehle se load (cache) wali images ko foran dikhao
    imageGrid.querySelectorAll("img").forEach(img => {
        if (img.complete) img.classList.add("loaded");
    });

    emptyMessage.hidden = filteredImages.length !== 0;

    // FIX 2: Favorites khali ho to sahi message dikhao
    emptyMessage.textContent =
        selectedCategory === "Favorites" && searchText === ""
            ? "No favorites yet. Tap the ♡ on any image to save it."
            : "No images found. Try another search.";
}

// Category buttons
categoryList.addEventListener("click", function(event) {
    const button = event.target.closest(".category");

    if (!button) return;

    document.querySelectorAll(".category").forEach(item => {
        item.classList.remove("active");
    });

    button.classList.add("active");
    selectedCategory = button.dataset.category;

    renderGallery();
});

// Search
searchInput.addEventListener("input", function() {
    searchText = searchInput.value.toLowerCase().trim();
    renderGallery();
});

// Gallery buttons
imageGrid.addEventListener("click", function(event) {
    const favoriteButton = event.target.closest("[data-favorite]");
    const detailsButton = event.target.closest(".details-button");
    const imageButton = event.target.closest(".open-image");

    if (favoriteButton) {
        const id = Number(favoriteButton.dataset.favorite);

        if (favorites.includes(id)) {
            favorites = favorites.filter(item => item !== id);
        } else {
            favorites.push(id);
        }

        saveFavorites();
        renderGallery();
        return;
    }

    const selectedButton = detailsButton || imageButton;

    if (selectedButton) {
        const id = Number(selectedButton.dataset.id);
        openPrompt(id);
    }
});

// Open prompt details
function openPrompt(id) {
    const item = imageData.find(image => image.id === id);

    if (!item) return;

    delete modalImage.dataset.failed;
    modalImage.src = item.image;
    modalImage.alt = item.title;
    modalTitle.textContent = item.title;
    modalCategory.textContent = item.category;
    modalPrompt.textContent = item.prompt;

    // FIX 3: Copy button ka text har baar reset karo
    copyPrompt.textContent = "Copy Prompt ↗";

    modal.classList.add("show");
}

// Close modal
closeModal.addEventListener("click", function() {
    modal.classList.remove("show");
});

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        modal.classList.remove("show");
    }
});

// Copy prompt
copyPrompt.addEventListener("click", async function() {
    const text = modalPrompt.textContent;

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const textarea = document.createElement("textarea");
            textarea.value = text;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();

            const copied = document.execCommand("copy");
            textarea.remove();

            if (!copied) throw new Error("Copy failed");
        }

        copyPrompt.textContent = "Copied Successfully ✓";

        setTimeout(() => {
            copyPrompt.textContent = "Copy Prompt ↗";
        }, 1800);

    } catch (error) {
        copyPrompt.textContent = "Copy failed - Select text manually";
    }
});

// Close modal using Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        setMenu(false);
        modal.classList.remove("show");
    }
});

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

// Link dabane par menu band ho jaye
document.querySelector(".nav-links").addEventListener("click", function(event) {
    if (event.target.closest("a")) setMenu(false);
});

// Start website
renderGallery();
