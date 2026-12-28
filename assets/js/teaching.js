(() => {
    const page = document.querySelector('.teaching');
    let active;

    function closeDeck() {
        active.observer?.disconnect();
        active.panel.hidden = true;
        active.panel.replaceChildren();
        active.button.setAttribute('aria-expanded', 'false');
        active.button.textContent = 'Slides';
        active = null;
    }

    function revealDeck() {
        if (!active || document.fullscreenElement) return;
        const item = active.panel.parentElement;
        const box = item.getBoundingClientRect();
        if (box.top < 0 || box.bottom > window.innerHeight) {
            const heading = item.previousElementSibling;
            const fits = heading?.matches('h3') &&
                box.bottom - heading.getBoundingClientRect().top + 24 <= window.innerHeight;
            (fits ? heading : item).scrollIntoView({ block: 'start' });
        }
    }

    // A browser may reset the parent page's scroll position on leaving full screen.
    document.addEventListener('fullscreenchange', () => requestAnimationFrame(revealDeck));

    function fitControls(frame) {
        const doc = frame.contentDocument;
        const nav = doc.querySelector('nav');
        // Only the unit decks place exercises in a separate row below the slide.
        const work = doc.querySelector('body > #work');
        const observer = new ResizeObserver(() => {
            if (!frame.isConnected || document.fullscreenElement) return;
            const height = nav.offsetHeight + (work ? work.offsetHeight : 0);
            frame.style.setProperty('--controls-height', height + 'px');
        });
        observer.observe(nav);
        if (work) observer.observe(work);
        active.observer = observer;
    }

    page.addEventListener('click', event => {
        const button = event.target.closest('button[data-src]');
        if (!button) return;
        const closing = active?.button === button;
        if (active) closeDeck();
        if (closing) return;

        const panel = document.getElementById(button.getAttribute('aria-controls'));
        const frame = document.createElement('iframe');
        const status = document.createElement('p');
        status.textContent = 'Loading slides…';
        active = { button, panel };
        button.setAttribute('aria-expanded', 'true');
        button.textContent = 'Close';
        frame.allowFullscreen = true;
        frame.addEventListener('load', () => {
            if (!frame.isConnected) return;
            if (!frame.contentDocument?.getElementById('slide')) {
                status.textContent = 'Unable to load slides. Close and try again.';
                return;
            }
            fitControls(frame);
            status.remove();
            if (document.activeElement === button) frame.focus({ preventScroll: true });
        }, { once: true });
        frame.src = button.dataset.src;
        panel.hidden = false;
        panel.append(status, frame);
        revealDeck();
    });
})();
