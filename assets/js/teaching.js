(() => {
    const page = document.querySelector('.teaching');

    function revealDeck(frame) {
        if (!frame.isConnected || document.fullscreenElement) return;
        const item = frame.closest('.teaching-item');
        const box = item.getBoundingClientRect();
        if (box.top < 0 || box.bottom > window.innerHeight) {
            const heading = item.previousElementSibling;
            const fits = heading?.matches('h3') &&
                box.bottom - heading.getBoundingClientRect().top + 24 <= window.innerHeight;
            (fits ? heading : item).scrollIntoView({ block: 'start' });
        }
    }

    function fitControls(frame) {
        const doc = frame.contentDocument;
        const nav = doc.querySelector('nav');
        // Only the unit decks place exercises in a separate row below the slide.
        const work = doc.querySelector('body > #work');
        const observer = new ResizeObserver(() => {
            if (!frame.isConnected || document.fullscreenElement === frame) return;
            const height = nav.offsetHeight + (work ? work.offsetHeight : 0);
            frame.style.setProperty('--controls-height', height + 'px');
        });
        observer.observe(nav);
        if (work) observer.observe(work);
        return observer;
    }

    page.querySelectorAll('button[data-src]').forEach(button => {
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        let observer;

        button.addEventListener('click', () => {
            if (!panel.hidden) {
                observer?.disconnect();
                observer = null;
                panel.hidden = true;
                panel.replaceChildren();
                button.setAttribute('aria-expanded', 'false');
                button.textContent = 'Slides';
                return;
            }

            const frame = document.createElement('iframe');
            const status = document.createElement('p');
            status.textContent = 'Loading slides…';
            button.setAttribute('aria-expanded', 'true');
            button.textContent = 'Close';
            frame.allowFullscreen = true;
            // Only restore the deck that was actually in full screen.
            frame.addEventListener('fullscreenchange', () => {
                if (!document.fullscreenElement) requestAnimationFrame(() => revealDeck(frame));
            });
            frame.addEventListener('load', () => {
                if (!frame.isConnected) return;
                if (!frame.contentDocument?.getElementById('slide')) {
                    status.textContent = 'Unable to load slides. Close and try again.';
                    return;
                }
                observer = fitControls(frame);
                status.remove();
                if (document.activeElement === button) frame.focus({ preventScroll: true });
            }, { once: true });
            frame.src = button.dataset.src;
            panel.hidden = false;
            panel.append(status, frame);
        });
    });
})();
