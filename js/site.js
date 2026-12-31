(function () {
    const updateCopyrightYear = () => {
        const currentYear = String(new Date().getFullYear());
        document.querySelectorAll('[data-copyright-year]').forEach((el) => {
            el.textContent = currentYear;
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updateCopyrightYear);
    } else {
        updateCopyrightYear();
    }
})();
