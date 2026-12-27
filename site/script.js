// Année automatique dans le pied de page
const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// Menu de navigation pour mobile
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.textContent = "☰";
        });
    });
}

// Recherche et filtrage des projets
const searchInput = document.getElementById("project-search");
const projectCards = document.querySelectorAll(".project-card");
const projectCount = document.getElementById("project-count");
const noResults = document.getElementById("no-results");

function filterProjects() {
    const search = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    projectCards.forEach((card) => {
        const content = card.textContent.toLowerCase();
        const keywords = (card.dataset.search || "").toLowerCase();

        const matches =
            content.includes(search) || keywords.includes(search);

        card.hidden = !matches;

        if (matches) {
            visibleCount++;
        }
    });

    projectCount.textContent =
        `${visibleCount} projet${visibleCount > 1 ? "s" : ""}`;

    noResults.hidden = visibleCount !== 0;
}

if (searchInput) {
    searchInput.addEventListener("input", filterProjects);
}