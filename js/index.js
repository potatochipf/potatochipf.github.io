const html = document.documentElement;
const hamburger = document.getElementById("hamburger");
const panel = document.getElementById("mobilePanel");
const toggleDesk = document.getElementById("theme-toggle");
const toggleMobile = document.getElementById("theme-toggle-mobile");

if (
    sessionStorage.theme === "dark" ||
    (!("theme" in sessionStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches)
) {
    html.classList.add("dark");
}
function toggleDark() {
    html.classList.toggle("dark");
    sessionStorage.theme = html.classList.contains("dark") ? "dark" : "light";
}

if (toggleDesk) toggleDesk.addEventListener("click", toggleDark);
if (toggleMobile) toggleMobile.addEventListener("click", toggleDark);

function closeMobile() {
    if (hamburger) hamburger.classList.remove("open");
    if (panel) panel.classList.remove("open");
}

window.closeMobile = closeMobile;

function openMobile() {
    if (hamburger) hamburger.classList.add("open");
    if (panel) panel.classList.add("open");
}

if (hamburger) {
    hamburger.addEventListener("click", () => {
        if (panel.classList.contains("open")) {
            closeMobile();
        } else {
            openMobile();
        }
    });
}

document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", closeMobile);
});

const textElement = document.getElementById("dynamic-text");

if (textElement) {
    const phrases = ["Muhamad Ihlal", "UIUX Designer", "Graphic Designer"];
    let currentIndex = 0;
    let isFirstLoad = true;

    window.setInterval(() => {
        if (isFirstLoad) {
            isFirstLoad = false;
            return;
        }

        textElement.style.opacity = "0";

        window.setTimeout(() => {
            currentIndex = (currentIndex + 1) % phrases.length;
            textElement.innerText = phrases[currentIndex];
            textElement.style.opacity = "1";
        }, 700);
    }, 4000);
}
