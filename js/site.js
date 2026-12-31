(function () {
    const updateCopyrightYear = () => {
        const currentYear = String(new Date().getFullYear());
        document.querySelectorAll('[data-copyright-year]').forEach((el) => {
            el.textContent = currentYear;
        });
    };

    const initGlassCursor = () => {
        const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!supportsFinePointer || prefersReducedMotion || !document.body) return;

        const cursor = document.createElement('div');
        cursor.className = 'site-glass-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        cursor.innerHTML = `
            <div class="site-glass-cursor-glass"></div>
            <svg class="site-glass-cursor-svg" viewBox="0 0 28 32" fill="none">
                <polygon points="2,2 2,26 8.5,20 13.5,29.5 17,28 12,18.5 22,17"
                    stroke="rgba(24,24,27,0.22)" stroke-width="1.8" stroke-linejoin="round" />
                <polygon points="2,2 2,26 8.5,20 13.5,29.5 17,28 12,18.5 22,17"
                    stroke="rgba(255,255,255,0.9)" stroke-width="0.95" stroke-linejoin="round" />
            </svg>
        `;
        document.body.appendChild(cursor);

        const interactiveSelector = 'a, button, [role="button"], .glass-card-3d, .id-card-assembly, .song-card';
        let targetX = -100;
        let targetY = -100;
        let currentX = -100;
        let currentY = -100;
        let scale = 1;
        let targetScale = 1;
        let isHovering = false;
        let isPressed = false;
        let rafId = null;
        let visible = false;

        const syncTargetScale = () => {
            if (isPressed) {
                targetScale = 0.88;
            } else if (isHovering) {
                targetScale = 1.15;
            } else {
                targetScale = 1;
            }
        };

        const render = () => {
            currentX += (targetX - currentX) * 0.58;
            currentY += (targetY - currentY) * 0.58;
            scale += (targetScale - scale) * 0.25;

            cursor.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-2px, -2px) scale(${scale.toFixed(3)})`;

            const settled =
                Math.abs(targetX - currentX) < 0.08 &&
                Math.abs(targetY - currentY) < 0.08 &&
                Math.abs(targetScale - scale) < 0.004;

            if (settled) {
                rafId = null;
                return;
            }
            rafId = requestAnimationFrame(render);
        };

        const ensureLoop = () => {
            if (rafId === null) {
                rafId = requestAnimationFrame(render);
            }
        };

        document.addEventListener('pointermove', (event) => {
            if (event.pointerType === 'touch') return;
            targetX = event.clientX;
            targetY = event.clientY;

            if (!visible) {
                currentX = targetX;
                currentY = targetY;
                visible = true;
                document.documentElement.classList.add('has-glass-cursor');
                cursor.classList.add('is-visible');
            }

            isHovering = Boolean(event.target && event.target.closest && event.target.closest(interactiveSelector));
            cursor.classList.toggle('is-hover', isHovering);
            syncTargetScale();
            ensureLoop();
        }, { passive: true });

        document.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'touch') return;
            isPressed = true;
            syncTargetScale();
            ensureLoop();
        }, { passive: true });

        const releasePress = () => {
            isPressed = false;
            syncTargetScale();
            ensureLoop();
        };

        window.addEventListener('pointerup', releasePress, { passive: true });
        window.addEventListener('pointercancel', releasePress, { passive: true });

        document.addEventListener('mouseleave', () => {
            visible = false;
            isHovering = false;
            isPressed = false;
            document.documentElement.classList.remove('has-glass-cursor');
            cursor.classList.remove('is-visible', 'is-hover');
        });
    };

    const initAutoNav = () => {
        const nav = document.querySelector('[data-site-nav]');
        if (!nav) return;
        const hamburger = document.getElementById('hamburger');
        const panel = document.getElementById('mobilePanel');

        if (hamburger && panel) {
            hamburger.addEventListener('click', () => {
                const isOpen = panel.classList.toggle('open');
                hamburger.classList.toggle('open', isOpen);
                hamburger.setAttribute('aria-expanded', String(isOpen));
                panel.setAttribute('aria-hidden', String(!isOpen));
            });
        }

        window.closeMobile = () => {
            if (panel) {
                panel.classList.remove('open');
                panel.setAttribute('aria-hidden', 'true');
            }
            if (hamburger) {
                hamburger.classList.remove('open');
                hamburger.setAttribute('aria-expanded', 'false');
            }
        };
    };

    const init = () => {
        updateCopyrightYear();
        initAutoNav();
        initGlassCursor();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
