
(() => {
    "use strict";

    // ==========================================
    // CONFIGURAZIONE
    // ==========================================

    const CONFIG = {
        // Spazio di scroll aggiuntivo per ogni passaggio
        // tra due piani, espresso in viewport height.
        scrollPerTransition: 85,

        // Rispetta le preferenze di accessibilità.
        respectReducedMotion: true
    };

    // ==========================================
    // ELEMENTI HTML
    // ==========================================

    const section = document.querySelector("#abbonamenti");

    if (!section) return;

    const stage = section.querySelector(".ts-pricing-stage");
    const card = section.querySelector("[data-pricing-card]");

    const elements = {
        name: section.querySelector("[data-plan-name]"),
        description: section.querySelector("[data-plan-description]"),
        price: section.querySelector("[data-plan-price]"),
        period: section.querySelector("[data-plan-period]"),
        features: section.querySelector("[data-plan-features]"),
        details: section.querySelector("[data-plan-details-link]"),
        cart: section.querySelector("[data-plan-cart-link]"),
        prev: section.querySelector("[data-pricing-prev]"),
        next: section.querySelector("[data-pricing-next]"),
        indicators: section.querySelector("[data-pricing-indicators]")
    };

    if (
        !stage ||
        !card ||
        !elements.name ||
        !elements.description ||
        !elements.price ||
        !elements.period ||
        !elements.features ||
        !elements.prev ||
        !elements.next ||
        !elements.indicators
    ) {
        console.warn(
            "TechApp Pricing: struttura HTML incompleta."
        );
        return;
    }

    // ==========================================
    // LETTURA DEL PIANO GIÀ PRESENTE NELL'HTML
    // ==========================================

    function readInitialPlan() {
        return {
            name: elements.name.textContent.trim(),

            description:
                elements.description.textContent.trim(),

            price: elements.price.textContent.trim(),

            period: elements.period.textContent.trim(),

            features: Array.from(
                elements.features.querySelectorAll("li")
            ).map(item => item.textContent.trim()),

            detailsUrl: elements.details?.getAttribute("href") || "#",

            cartUrl: elements.cart?.getAttribute("href") || "#"
        };
    }

    // Il primo piano viene letto direttamente dall'HTML.
    // Gli altri potranno essere aggiunti alla configurazione
    // window.TS_PRICING_PLANS.

    const plans = [
        readInitialPlan(),
        ...(Array.isArray(window.TS_PRICING_PLANS)
            ? window.TS_PRICING_PLANS
            : [])
    ];

    if (plans.length === 0) return;

    // ==========================================
    // STATO
    // ==========================================

    let currentIndex = 0;
    let animationFrame = null;

    const reducedMotion = CONFIG.respectReducedMotion &&
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    // ==========================================
    // CREAZIONE INDICATORI
    // ==========================================

    const indicators = [];

    function createIndicators() {
        elements.indicators.replaceChildren();

        plans.forEach((plan, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "ts-pricing-indicator";

            button.setAttribute(
                "aria-label",
                `Mostra ${plan.name}`
            );

            button.addEventListener("click", () => {
                navigateToPlan(index);
            });

            elements.indicators.appendChild(button);

            indicators.push(button);
        });
    }

    // ==========================================
    // AGGIORNAMENTO DEL CONTENUTO
    // ==========================================

    function renderPlan(index) {
        const plan = plans[index];

        if (!plan) return;

        currentIndex = index;

        elements.name.textContent = plan.name;
        elements.description.textContent = plan.description;
        elements.price.textContent = plan.price;
        elements.period.textContent = plan.period;

        // Aggiornamento funzionalità.
        elements.features.replaceChildren();

        plan.features.forEach(feature => {
            const item = document.createElement("li");

            item.className = "mb-3";

            const icon = document.createElement("i");

            icon.className = "bi bi-check-circle";

            item.appendChild(icon);
            item.appendChild(
                document.createTextNode(` ${feature}`)
            );

            elements.features.appendChild(item);
        });

        // Aggiornamento collegamenti.
        if (elements.details) {
            elements.details.href = plan.detailsUrl || "#";
        }

        if (elements.cart) {
            elements.cart.href = plan.cartUrl || "#";
        }

        // Aggiornamento frecce.
        elements.prev.disabled = index === 0;
        elements.next.disabled = index === plans.length - 1;

        // Aggiornamento indicatori.
        indicators.forEach((indicator, i) => {
            const active = i === index;

            indicator.classList.toggle("is-active", active);

            indicator.setAttribute(
                "aria-current",
                active ? "true" : "false"
            );
        });
    }

    // ==========================================
    // CALCOLO DELLA PROGRESSIONE
    // ==========================================

    function getScrollProgress() {
        const sectionTop =
            section.getBoundingClientRect().top + window.scrollY;

        const scrollDistance =
            section.offsetHeight - window.innerHeight;

        if (scrollDistance <= 0) return 0;

        const distanceScrolled =
            window.scrollY - sectionTop;

        return Math.max(
            0,
            Math.min(1, distanceScrolled / scrollDistance)
        );
    }

    function updateAnimation() {
        animationFrame = null;

        if (plans.length <= 1 || reducedMotion) return;

        const progress = getScrollProgress();

        // Trasformiamo la progressione generale in una
        // posizione compresa tra i diversi piani.

        const position = progress * (plans.length - 1);

        const nearestIndex = Math.round(position);

        const distanceFromPlan =
            Math.abs(position - nearestIndex);

        // La card scompare progressivamente a metà
        // del passaggio e riappare sul piano successivo.

        const opacity = Math.max(
            0,
            Math.min(1, 1 - distanceFromPlan * 2)
        );

        const translateY = (1 - opacity) * 14;

        card.style.opacity = opacity;
        card.style.transform = `translateY(${translateY}px)`;

        if (nearestIndex !== currentIndex) {
            renderPlan(nearestIndex);
        }
    }

    function requestAnimationUpdate() {
        if (animationFrame !== null) return;

        animationFrame = requestAnimationFrame(
            updateAnimation
        );
    }

    // ==========================================
    // NAVIGAZIONE MANUALE
    // ==========================================

    function navigateToPlan(index) {
        index = Math.max(
            0,
            Math.min(plans.length - 1, index)
        );

        if (plans.length === 1 || reducedMotion) {
            renderPlan(index);
            return;
        }

        const sectionTop =
            section.getBoundingClientRect().top + window.scrollY;

        const scrollDistance =
            section.offsetHeight - window.innerHeight;

        const targetProgress =
            index / (plans.length - 1);

        const targetPosition =
            sectionTop + targetProgress * scrollDistance;

        window.scrollTo({
            top: targetPosition,
            behavior: reducedMotion ? "auto" : "smooth"
        });
    }

    elements.prev.addEventListener("click", () => {
        navigateToPlan(currentIndex - 1);
    });

    elements.next.addEventListener("click", () => {
        navigateToPlan(currentIndex + 1);
    });

    // ==========================================
    // INIZIALIZZAZIONE PINNING
    // ==========================================

    function configureSection() {
        const extraScroll =
            Math.max(0, plans.length - 1) *
            CONFIG.scrollPerTransition;

        section.style.setProperty(
            "--ts-pricing-scroll-distance",
            `${extraScroll}vh`
        );

        section.classList.toggle(
            "ts-pricing-no-pin",
            reducedMotion
        );

        card.style.opacity = "1";
        card.style.transform = "translateY(0)";
    }

    // ==========================================
    // EVENTI
    // ==========================================

    window.addEventListener(
        "scroll",
        requestAnimationUpdate,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        () => {
            configureSection();
            requestAnimationUpdate();
        },
        { passive: true }
    );

    // ==========================================
    // AVVIO
    // ==========================================

    createIndicators();
    configureSection();
    renderPlan(0);

    requestAnimationUpdate();

})();
