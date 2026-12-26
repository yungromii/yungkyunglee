(() => {
    const gallery = document.querySelector(".home-objects");
    const cards = Array.from(gallery.children).filter(card => {
        const id = card.getAttribute("href").replace(/\.html$/, "");
        return window.homeProjects?.[id] === true;
    });

    if (!cards.length) return;

    function shuffleGallery() {
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        gallery.replaceChildren(...cards);
    }

    shuffleGallery();
    window.addEventListener("pageshow", event => {
        if (event.persisted) shuffleGallery();
    });
})();
