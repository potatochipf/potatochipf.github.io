const hamburger = document.getElementById("hamburger");
const panel = document.getElementById("mobilePanel");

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

/* Hanging 3D Glass Carousel: slow auto-scroll, cursor drag, 3D tilt, and flip */
const viewport = document.getElementById("projectsViewport");
const track = document.getElementById("projectsTrack");

if (viewport && track) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const originals = Array.from(track.children);

    originals.forEach((item) => {
        const clone = item.cloneNode(true);
        clone.setAttribute("data-clone", "true");
        clone.setAttribute("aria-hidden", "true");
        clone.querySelectorAll("a, [tabindex]").forEach((el) => {
            el.setAttribute("tabindex", "-1");
        });
        track.appendChild(clone);
    });

    const getLoopWidth = () => track.scrollWidth / 2;
    let isPointerDown = false;
    let isHovering = false;
    let hasDragged = false;
    let suppressClick = false;
    let startX = 0;
    let startScrollLeft = 0;
    let autoScrollCarry = 0;

    const allItems = Array.from(track.children);

    const updateWireCurve = () => {
        const vpRect = viewport.getBoundingClientRect();
        if (!vpRect.width) return;

        allItems.forEach((item) => {
            const itemRect = item.getBoundingClientRect();
            const centerX = itemRect.left + itemRect.width / 2 - vpRect.left;
            const t = Math.max(0, Math.min(1, centerX / vpRect.width));
            const sag = 28 * 4 * t * (1 - t);
            item.style.setProperty("--wire-drop", `${sag.toFixed(1)}px`);
        });
    };

    const wrapScroll = () => {
        const loopWidth = getLoopWidth();
        if (loopWidth <= 0) return;
        if (viewport.scrollLeft >= loopWidth) {
            viewport.scrollLeft -= loopWidth;
        } else if (viewport.scrollLeft <= 0) {
            viewport.scrollLeft += loopWidth;
        }
        updateWireCurve();
    };

    const bindCardInteractions = (item) => {
        const card = item.querySelector(".glass-card-3d");
        if (!card) return;

        const toggleFlip = () => {
            const flipped = item.classList.toggle("is-flipped");
            card.setAttribute("aria-pressed", String(flipped));
        };

        card.addEventListener("click", (event) => {
            if (suppressClick) {
                event.preventDefault();
                return;
            }
            if (event.target.closest("a")) return;
            toggleFlip();
        });

        card.addEventListener("keydown", (event) => {
            if (event.target.closest("a")) return;
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleFlip();
            }
        });

        if (!prefersReducedMotion) {
            const tilt = {
                cx: 0, cy: 0, cgx: 35, cgy: 25,
                tx: 0, ty: 0, tgx: 35, tgy: 25,
                rafId: null
            };

            const stepTilt = () => {
                const ease = 0.1;
                tilt.cx += (tilt.tx - tilt.cx) * ease;
                tilt.cy += (tilt.ty - tilt.cy) * ease;
                tilt.cgx += (tilt.tgx - tilt.cgx) * ease;
                tilt.cgy += (tilt.tgy - tilt.cgy) * ease;

                card.style.setProperty("--rx", `${tilt.cx.toFixed(3)}deg`);
                card.style.setProperty("--ry", `${tilt.cy.toFixed(3)}deg`);
                card.style.setProperty("--gx", `${tilt.cgx.toFixed(1)}%`);
                card.style.setProperty("--gy", `${tilt.cgy.toFixed(1)}%`);

                const done =
                    Math.abs(tilt.tx - tilt.cx) < 0.02 &&
                    Math.abs(tilt.ty - tilt.cy) < 0.02 &&
                    Math.abs(tilt.tgx - tilt.cgx) < 0.1 &&
                    Math.abs(tilt.tgy - tilt.cgy) < 0.1;

                if (done) {
                    tilt.rafId = null;
                    return;
                }
                tilt.rafId = requestAnimationFrame(stepTilt);
            };

            const ensureTiltLoop = () => {
                if (tilt.rafId === null) {
                    tilt.rafId = requestAnimationFrame(stepTilt);
                }
            };

            card.addEventListener("pointermove", (event) => {
                if (event.pointerType === "touch" || isPointerDown) return;
                const rect = card.getBoundingClientRect();
                const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
                const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
                const nx = (px - 0.5) * 2;
                const ny = (py - 0.5) * 2;

                tilt.tx = -ny * 5.5;
                tilt.ty = nx * 7;
                tilt.tgx = px * 100;
                tilt.tgy = py * 100;
                ensureTiltLoop();
            });

            const resetTilt = () => {
                tilt.tx = 0;
                tilt.ty = 0;
                tilt.tgx = 35;
                tilt.tgy = 25;
                ensureTiltLoop();
            };

            card.addEventListener("pointerleave", resetTilt);
            card.addEventListener("pointercancel", resetTilt);
        }
    };

    Array.from(track.children).forEach(bindCardInteractions);

    viewport.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "touch" || event.button !== 0) return;
        if (event.target.closest("a")) return;
        isPointerDown = true;
        hasDragged = false;
        startX = event.clientX;
        startScrollLeft = viewport.scrollLeft;
        viewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", (event) => {
        if (!isPointerDown) return;
        const dx = event.clientX - startX;
        if (Math.abs(dx) > 6) {
            hasDragged = true;
        }
        if (hasDragged) {
            const loopWidth = getLoopWidth();
            let targetScroll = startScrollLeft - dx;
            if (loopWidth > 0) {
                if (targetScroll < 1) {
                    startScrollLeft += loopWidth;
                    targetScroll += loopWidth;
                } else if (targetScroll >= loopWidth) {
                    startScrollLeft -= loopWidth;
                    targetScroll -= loopWidth;
                }
            }
            viewport.scrollLeft = targetScroll;
        }
    });

    const endDrag = () => {
        if (!isPointerDown) return;
        isPointerDown = false;
        viewport.classList.remove("is-dragging");
        if (hasDragged) {
            suppressClick = true;
            window.setTimeout(() => {
                suppressClick = false;
            }, 60);
        }
    };

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    viewport.addEventListener("mouseenter", () => {
        isHovering = true;
    });

    viewport.addEventListener("mouseleave", () => {
        isHovering = false;
    });

    viewport.addEventListener("scroll", wrapScroll, { passive: true });
    window.addEventListener("resize", updateWireCurve, { passive: true });
    updateWireCurve();

    if (!prefersReducedMotion) {
        let lastTime = performance.now();
        const speedPxPerSec = 26;

        const tick = (now) => {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;

            if (!isPointerDown && !isHovering && !document.hidden) {
                autoScrollCarry += speedPxPerSec * dt;
                const step = Math.floor(autoScrollCarry);
                if (step >= 1) {
                    viewport.scrollLeft += step;
                    autoScrollCarry -= step;
                    wrapScroll();
                }
            }
            requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    }
}
