// Reusable scroll entrance animations using IntersectionObserver
// - Elements to animate on scroll should use .animate-on-scroll (solo) or .animate-group (children with .animate-child)
// - Attributes:
//    data-once="true"  => animate only once (unobserve after entering)
//    data-stagger="X"  => for groups, set stagger in ms between children. Default: 60

(function () {
    const defaultOptions = {
        root: null,
        rootMargin: '0px 0px -8% 0px', // trigger a little before element fully visible
        threshold: 0.05
    };

    function animateElements(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const target = entry.target;

            // If this is a group, animate children together
            if (target.classList.contains('animate-group')) {
                const children = Array.from(target.querySelectorAll('.animate-child'));
                const stagger = Number(target.getAttribute('data-stagger')) || 60;

                // apply .in-view to all children simultaneously (or with optional stagger)
                children.forEach((child, i) => {
                    // if already in view, skip
                    if (child.classList.contains('in-view')) return;
                    const delay = i * stagger;
                    child.style.animationDelay = `${delay}ms`;
                    child.classList.add('in-view');

                    // cleanup delay after animation so future toggles work naturally
                    child.addEventListener('animationend', () => {
                        child.style.animationDelay = '';
                    }, { once: true });
                });

                if (target.getAttribute('data-once') !== 'false')
                    observer.unobserve(target);
                return;
            }

            if (target.classList.contains('animate-on-scroll') || target.classList.contains('animate-solo') || target.classList.contains('animate-child')) {
                if (!target.classList.contains('in-view'))
                    target.classList.add('in-view');
                if (target.getAttribute('data-once') !== 'false')
                    observer.unobserve(target);
            }
        });
    }

    const observer = new IntersectionObserver(animateElements, defaultOptions);

    // Observe groups and solo elements
    function init() {
        const groups = document.querySelectorAll('.animate-group');
        const solos = document.querySelectorAll('.animate-on-scroll, .animate-solo');

        groups.forEach(g => observer.observe(g));
        solos.forEach(s => observer.observe(s));

        // also observe any standalone children (useful if you want single child animate by itself)
        const children = document.querySelectorAll('.animate-child');
        children.forEach(c => {
            const parentIsGroup = c.closest('.animate-group');
            if (!parentIsGroup) observer.observe(c);
        });

        // If you want the main-logo to animate on load even if it's already in view, trigger check
        // IntersectionObserver will fire for elements already in view, but we can force a check after init
        // to ensure animations on page load run consistently.
        requestAnimationFrame(() => {
            // no-op, just let the observer deliver initial notifications
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

// Booking modal behaviors
(function () {
    const modal = document.getElementById('booking-modal');
    const modalPanel = modal && modal.querySelector('.modal-panel');
    const closeEls = modal && modal.querySelectorAll('[data-close]');
    const barberNameEl = document.getElementById('barber-name');
    const readyTimeEl = document.getElementById('ready-time');
    const bookingForm = document.getElementById('booking-form');

    if (!modal) return;

    function openModal({ barberName = 'Barber', readyText = '—' } = {}) {
        barberNameEl.textContent = barberName;
        readyTimeEl.textContent = readyText;
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        // focus first input
        const firstInput = bookingForm.querySelector('input');
        firstInput && firstInput.focus();
    }

    function closeModal() {
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        bookingForm.reset();
    }

    // Click handlers for book buttons
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.book-button');
        if (!btn) return;

        // find the card element and get barber info
        const card = btn.closest('.card');
        const name = card && card.querySelector('.barber-name') ? card.querySelector('.barber-name').textContent.trim() : 'Barber';
        const waitEl = card && card.querySelector('.barber-wait-time') ? card.querySelector('.barber-wait-time').textContent.trim() : '';

        // Extract minutes if possible (e.g., "Wait Time: 25 mins")
        let readyText = '—';
        if (waitEl) {
            const m = waitEl.match(/(\d+)\s*mins?/i);
            if (m) {
                const mins = Number(m[1]);
                const now = new Date();
                now.setMinutes(now.getMinutes() + mins);
                readyText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }
        }

        openModal({ barberName: name, readyText });
    });

    // close elements
    closeEls.forEach(el => el.addEventListener('click', closeModal));

    // click outside panel to close
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.classList.contains('modal-backdrop')) closeModal();
    });

    // ESC to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal();
    });

    // submit
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Here you would send the data to your backend. We'll just close the modal.
        closeModal();
        // Optionally show an inline success message or toast. For now, we'll use alert.
        // alert('Booking submitted — we will contact you when your barber is ready.');
    });

})();
