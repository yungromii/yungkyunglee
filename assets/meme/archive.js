document.querySelectorAll('.meme section').forEach(section => {
    const frame = section.querySelector('iframe');
    const buttons = section.querySelectorAll('button');
    let scene = 0;
    const scale = () => {
        frame.style.transform = 'scale(' + frame.parentElement.clientWidth / frame.offsetWidth + ')';
    };
    const show = () => frame.contentWindow.postMessage(scene, '*');
    const resize = new ResizeObserver(scale);
    resize.observe(frame.parentElement);
    resize.observe(frame);
    scale();
    frame.addEventListener('load', show);
    buttons.forEach((button, i) => button.addEventListener('click', () => {
        scene = i;
        buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === scene)));
        show();
    }));
});
