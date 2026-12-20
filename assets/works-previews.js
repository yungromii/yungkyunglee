const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("#works img[data-animation], #works img[data-preview-video]").forEach(thumbnail => {
    const card = thumbnail.closest(".work-item");
    const still = thumbnail.getAttribute("src");
    let pointerOver = false;
    let keyboardFocused = false;
    let request = 0;
    let video;

    function updatePreview() {
        const currentRequest = ++request;
        const previewing = (pointerOver || keyboardFocused) && !reducedMotion.matches;
        card.classList.toggle("is-previewing", previewing);

        if (thumbnail.dataset.previewVideo) {
            if (!previewing) {
                if (video) {
                    video.pause();
                    video.classList.remove("is-playing");
                    video.currentTime = 0;
                }
                return;
            }
            if (!video) {
                video = document.createElement("video");
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                video.preload = "none";
                video.classList.remove("is-playing");
                video.setAttribute("aria-hidden", "true");
                thumbnail.after(video);
                video.src = thumbnail.dataset.previewVideo;
            }
            video.play().then(() => {
                if (currentRequest === request) video.classList.add("is-playing");
            }).catch(() => {});
            return;
        }

        if (!previewing) {
            thumbnail.setAttribute("src", still);
            return;
        }

        const animation = new Image();
        animation.onload = () => {
            if (currentRequest === request) {
                thumbnail.setAttribute("src", thumbnail.dataset.animation);
            }
        };
        animation.src = thumbnail.dataset.animation;
    }

    card.addEventListener("pointerenter", event => {
        if (event.pointerType === "touch") return;
        pointerOver = true;
        updatePreview();
    });
    card.addEventListener("pointerleave", () => {
        pointerOver = false;
        updatePreview();
    });
    card.addEventListener("focus", () => {
        keyboardFocused = card.matches(":focus-visible");
        updatePreview();
    });
    card.addEventListener("blur", () => {
        keyboardFocused = false;
        updatePreview();
    });
    reducedMotion.addEventListener("change", updatePreview);
});
