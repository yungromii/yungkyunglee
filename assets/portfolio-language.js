(() => {
    const storageKey = "portfolio-language";
    let language = "en";
    try {
        if (localStorage.getItem(storageKey) === "ko") language = "ko";
    } catch {
        // Keep the default when storage is unavailable.
    }
    document.documentElement.lang = language;

    document.addEventListener("DOMContentLoaded", () => {
        const buttons = document.querySelectorAll(".portfolio-language button");
        const tabs = document.querySelectorAll("[data-label-en][data-label-ko]");

        function applyLanguage() {
            document.documentElement.lang = language;
            buttons.forEach(button => {
                button.setAttribute("aria-pressed", String(button.dataset.language === language));
            });
            tabs.forEach(tab => {
                tab.dataset.label = language === "ko" ? tab.dataset.labelKo : tab.dataset.labelEn;
            });
        }

        buttons.forEach(button => {
            button.addEventListener("click", () => {
                language = button.dataset.language;
                try {
                    localStorage.setItem(storageKey, language);
                } catch {
                    // The current page can still switch languages.
                }
                const restoreFocus = document.activeElement === button;
                applyLanguage();
                if (restoreFocus) {
                    document.querySelector(`.portfolio-language button:not([data-language="${language}"])`)?.focus();
                }
            });
        });
        applyLanguage();
    });
})();
