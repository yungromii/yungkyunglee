(() => {
    const mixer = document.getElementById('meme-mixer-demo');
    const controller = document.getElementById('meme-controller-demo');
    let startingController = false;

    function alignController() {
        if (mixer.readyState < 1 || controller.readyState < 1) return;

        if (Math.abs(controller.currentTime - mixer.currentTime) > 0.09) {
            controller.currentTime = mixer.currentTime;
        }
        if (controller.playbackRate !== mixer.playbackRate) {
            controller.playbackRate = mixer.playbackRate;
        }
    }

    function followMixer() {
        alignController();

        if (mixer.paused || mixer.seeking || mixer.readyState < 3) {
            controller.pause();
            return;
        }
        if (controller.paused && controller.readyState >= 2 && !startingController) {
            startingController = true;
            controller.play().catch(() => {}).finally(() => {
                startingController = false;
            });
        }
    }

    for (const event of ['play', 'playing', 'pause', 'waiting', 'seeking', 'seeked', 'timeupdate', 'ratechange']) {
        mixer.addEventListener(event, followMixer);
    }
    controller.addEventListener('canplay', followMixer);
    followMixer();
})();
