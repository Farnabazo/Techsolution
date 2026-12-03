
/* =====================================================
   TECHSOLUTION - PRICING CINEMATIC TRANSITION
   Vanilla JavaScript
   ===================================================== */

(() => {
    'use strict';

    const section = document.querySelector('#abbonamenti');

    if (!section) return;

    const stage = section.querySelector(
        '.ts-pricing-transition-stage'
    );

    if (!stage) return;

    const mobileQuery = window.matchMedia(
        '(max-width: 767.98px)'
    );

    const reducedMotionQuery = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    let active = false;
    let rafPending = false;

    const clamp01 = value =>
        Math.min(1, Math.max(0, value));

    const smooth = value => {
        const t = clamp01(value);
        return t * t * (3 - 2 * t);
    };

    function setStaticMode() {
        active = false;

        section.classList.remove(
            'ts-pricing-transition'
        );

        section.classList.add(
            'ts-pricing-transition-static'
        );

        stage.style.removeProperty('--heading-opacity');
        stage.style.removeProperty('--heading-y');

        stage.style.removeProperty('--card-opacity');
        stage.style.removeProperty('--card-y');
        stage.style.removeProperty('--card-scale');
        stage.style.removeProperty('--card-glow');

        stage.style.removeProperty('--feature-opacity');
        stage.style.removeProperty('--feature-y');
    }

    function setAnimatedMode() {
        active = true;

        section.classList.remove(
            'ts-pricing-transition-static'
        );

        section.classList.add(
            'ts-pricing-transition'
        );
    }

    function update() {
        rafPending = false;

        if (!active) return;

        const rect = section.getBoundingClientRect();

        const totalScroll = Math.max(
            1,
            section.offsetHeight - stage.offsetHeight
        );

        const progress = clamp01(
            -rect.top / totalScroll
        );

        /* FASE 1 - Titolo */
        const heading = smooth(
            progress / 0.30
        );

        /* FASE 2 - Ingresso card */
        const card = smooth(
            (progress - 0.15) / 0.40
        );

        /* FASE 3 - Funzionalità */
        const features = smooth(
            (progress - 0.40) / 0.35
        );

        /* FASE 4 - Enfasi finale */
        const finish = smooth(
            (progress - 0.75) / 0.25
        );

        /* Titolo */
        stage.style.setProperty(
            '--heading-opacity',
            heading
        );

        stage.style.setProperty(
            '--heading-y',
            `${(1 - heading) * 30}px`
        );

        /* Card */
        stage.style.setProperty(
            '--card-opacity',
            card
        );

        stage.style.setProperty(
            '--card-y',
            `${(1 - card) * 60}px`
        );

        stage.style.setProperty(
            '--card-scale',
            `${0.96 + card * 0.04}`
        );

        stage.style.setProperty(
            '--card-glow',
            `${finish * 28}px`
        );

        /* Funzionalità */
        stage.style.setProperty(
            '--feature-opacity',
            features
        );

        stage.style.setProperty(
            '--feature-y',
            `${(1 - features) * 12}px`
        );
    }

    function scheduleUpdate() {
        if (!active || rafPending) return;

        rafPending = true;

        requestAnimationFrame(update);
    }

    function refreshMode() {
        if (
            mobileQuery.matches ||
            reducedMotionQuery.matches
        ) {
            setStaticMode();
        } else {
            setAnimatedMode();
            scheduleUpdate();
        }
    }

    /* Eventi */
    window.addEventListener(
        'scroll',
        scheduleUpdate,
        { passive: true }
    );

    window.addEventListener(
        'resize',
        refreshMode,
        { passive: true }
    );

    mobileQuery.addEventListener?.(
        'change',
        refreshMode
    );

    reducedMotionQuery.addEventListener?.(
        'change',
        refreshMode
    );

    /* Inizializzazione */
    refreshMode();

    document.querySelectorAll('[data-pricing-complete-link]')
    .forEach(link => {

        link.addEventListener('click', event => {

            event.preventDefault();

            const totalScroll = Math.max(
                1,
                section.offsetHeight - stage.offsetHeight
            );

            const target =
                section.getBoundingClientRect().top +
                window.scrollY +
                totalScroll;

            window.scrollTo({
                top: target,
                // behavior: 'smooth'
                behavior: 'instant'
            });

            history.replaceState(
                null,
                '',
                '#abbonamenti'
            );

        });

    });

})();