const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const sewingFrames = ["1.1","1.2","vertical/1.3","vertical/1.4","3.1","3.2","vertical/3.3","vertical/3.4","4.1","4.2","vertical/4.3","vertical/4.4","6.1","6.2","vertical/6.3","vertical/6.4","7.1","7.2","vertical/7.3","vertical/7.4","13.1","13.2","vertical/13.3","vertical/13.4","2","5.1","5.2","5.3","8.1","8.2","8.3","9.1","9.2","9.3","10.1","10.2","10.3","10.4","vertical/11.1","vertical/11.3","11.2","11.4","12.1","12.2","12.3","12.4"].map(name => "assets/img/emb/" + name + ".webp");

function sewingPreview(thumbnail) {
    let timer;
    let active = false;
    let generation = 0;
    let start;
    const queue = [];

    function pick() {
        start = Math.floor(Math.random() * sewingFrames.length);
        thumbnail.src = sewingFrames[start];
    }

    function toggle(play) {
        if (active === play) return;
        active = play;
        const current = ++generation;
        clearTimeout(timer);
        queue.length = 0;
        if (!play) {
            thumbnail.src = sewingFrames[start];
            return;
        }
        let next = start;
        function preload() {
            next = (next + 1) % sewingFrames.length;
            const image = new Image();
            image.src = sewingFrames[next];
            const ready = image.decode ? image.decode().catch(() => null) : Promise.resolve();
            queue.push({ image, ready });
        }

        async function advance() {
            const { image, ready } = queue.shift();
            await ready;
            if (generation !== current) return;
            if (image.naturalWidth) thumbnail.src = image.src;
            preload();
            timer = setTimeout(advance, 100);
        }

        // Keep a small buffer rather than downloading the whole archive on load.
        for (let i = 0; i < 4; i++) preload();
        advance();
    }
    pick();
    return { pick, toggle };
}

document.querySelectorAll("#works img[data-sewing-preview], #works img[data-animation], #works img[data-preview-video]").forEach(thumbnail => {
    const card = thumbnail.closest(".work-item");
    let still = thumbnail.getAttribute("src");
    let pointerOver = false;
    let keyboardFocused = false;
    let request = 0;
    let video;
    let clip, clipURL;

    const sewing = thumbnail.hasAttribute("data-sewing-preview") ? sewingPreview(thumbnail) : null;
    if (sewing) {
        window.addEventListener("pageshow", event => {
            if (!event.persisted) return;
            pointerOver = false;
            keyboardFocused = false;
            updatePreview();
            sewing.pick();
        });
    }

    function updatePreview() {
        const currentRequest = ++request;
        const previewing = (pointerOver || keyboardFocused) && !reducedMotion.matches;
        card.classList.toggle("is-previewing", previewing);

        if (sewing) {
            sewing.toggle(previewing);
            return;
        }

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
            if (clipURL) URL.revokeObjectURL(clipURL);
            clipURL = null;
            thumbnail.setAttribute("src", still);
            return;
        }

        if (thumbnail.hasAttribute("data-once")) {
            if (clipURL) return;
            clip ??= fetch(thumbnail.dataset.animation).then(response => {
                if (!response.ok) throw new Error("Preview unavailable");
                return response.blob();
            });
            clip.then(blob => {
                if (currentRequest !== request) return;
                clipURL = URL.createObjectURL(blob);
                thumbnail.src = clipURL;
            }).catch(() => { clip = null; });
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
