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

document.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    alert("Maaf, fitur ini dinonaktifkan demi keamanan desain.");
});

document.addEventListener("keydown", (event) => {
    if (
        event.key === "F12" ||
        (event.ctrlKey && event.shiftKey && ["I", "C", "J"].includes(event.key)) ||
        (event.ctrlKey && ["u", "s"].includes(event.key.toLowerCase()))
    ) {
        event.preventDefault();
        alert("Maaf, fitur ini dinonaktifkan demi keamanan desain.");
    }
});

function loadChatbot() {
    import("https://cdn.jsdelivr.net/npm/flowise-embed/dist/web.js")
        .then(({ default: Chatbot }) => {
            Chatbot.init({
                chatflowid: "1a5ecc56-d3bf-44c2-8625-ceb05b0f4cc4",
                apiHost: "https://cloud.flowiseai.com",
                theme: {
                    button: {
                        backgroundColor: "#1a1a1a",
                        right: 24,
                        bottom: 24,
                    },
                    chatWindow: {
                        backgroundColor: "#ffffff",
                        width: 380,
                        height: 600,
                        borderRadius: 20,
                    },
                },
            });
        })
        .catch((error) => {
            console.error("Chatbot failed to load.", error);
        });
}

window.addEventListener(
    "load",
    () => {
        if ("requestIdleCallback" in window) {
            window.requestIdleCallback(loadChatbot, { timeout: 5000 });
        } else {
            window.setTimeout(loadChatbot, 3000);
        }
    },
    { once: true }
);
