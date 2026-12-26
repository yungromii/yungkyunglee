const tabs = [...document.querySelectorAll(".media-tabs [role='tab']")];
const video = document.querySelector("#project-container video");

function selectMediaTab(selectedTab) {
    tabs.forEach(tab => {
        const selected = tab === selectedTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    });

    if (tabs[0] === selectedTab) {
        video.play().catch(() => {});
    } else {
        video.pause();
    }
    window.scrollTo(0, 0);
}

tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectMediaTab(tab));
    tab.addEventListener("keydown", event => {
        let nextTab;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") nextTab = tabs[1 - index];
        if (event.key === "Home") nextTab = tabs[0];
        if (event.key === "End") nextTab = tabs[tabs.length - 1];
        if (!nextTab) return;

        event.preventDefault();
        selectMediaTab(nextTab);
        nextTab.focus();
    });
});
