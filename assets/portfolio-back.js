const portfolioBack = document.querySelector("[data-portfolio-back]");
portfolioBack.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!document.referrer || history.length < 2) return;

    const previousPage = new URL(document.referrer);
    if (previousPage.origin !== location.origin || previousPage.pathname === location.pathname) return;

    event.preventDefault();
    history.back();
});
