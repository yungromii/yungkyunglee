const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Source images in the same order as the Sewing Works GIF.
const sewingFrames = [
    "1.1", "1.2", "vertical/1.3", "vertical/1.4",
    "3.1", "3.2", "vertical/3.3", "vertical/3.4",
    "4.1", "4.2", "vertical/4.3", "vertical/4.4",
    "6.1", "6.2", "vertical/6.3", "vertical/6.4",
    "7.1", "7.2", "vertical/7.3", "vertical/7.4",
    "13.1", "13.2", "vertical/13.3", "vertical/13.4",
    "2", "5.1", "5.2", "5.3",
    "8.1", "8.2", "8.3", "9.1",
    "9.2", "9.3", "10.1", "10.2",
    "10.3", "10.4", "vertical/11.1", "vertical/11.3",
    "11.2", "11.4", "12.1", "12.2",
    "12.3", "12.4",
];

document.querySelectorAll("#works img[data-animation], #works img[data-preview-video]").forEach(thumbnail => {
    const card = thumbnail.closest(".work-item");
    let still = thumbnail.getAttribute("src");
    let pointerOver = false;
    let keyboardFocused = false;
    let request = 0;
    let video;

    if (thumbnail.hasAttribute("data-sewing-preview")) {
        function pickFrame() {
            const frame = sewingFrames[Math.floor(Math.random() * sewingFrames.length)];
            still = `assets/img/emb/${frame}.webp`;
            thumbnail.src = still;
        }

        pickFrame();
        window.addEventListener("pageshow", event => {
            if (!event.persisted) return;
            pointerOver = false;
            keyboardFocused = false;
            pickFrame();
            updatePreview();
        });
    }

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
