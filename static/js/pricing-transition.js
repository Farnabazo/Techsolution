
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


    /* =================================================
       NAVIGAZIONE ABBONAMENTI
       ================================================= */

    const pricingCards = Array.from(
        stage.querySelectorAll('[data-pricing-card]')
    );

    const previousButton = stage.querySelector('[data-pricing-prev]');
    const nextButton = stage.querySelector('[data-pricing-next]');
    const indicators = stage.querySelector('[data-pricing-indicators]');

    let currentPlan = 0;
    let isPlanAnimating = false;
    let carouselViewport = null;

    // Calcola l'altezza effettivamente occupata dalla card,
    // considerando translateY e scale applicati durante lo scroll.
    function getVisibleCardHeight(card) {
        const viewportRect = carouselViewport.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();

        return Math.ceil(
            cardRect.bottom - viewportRect.top
        ) + 3;
    }

    // Crea automaticamente la viewport che contiene tutte le card
    if (pricingCards.length) {
        const cardsParent = pricingCards[0].parentElement;

        carouselViewport = document.createElement('div');
        carouselViewport.className = 'ts-pricing-carousel-viewport';

        cardsParent.insertBefore(carouselViewport, pricingCards[0]);

        pricingCards.forEach(card => {
            carouselViewport.appendChild(card);
            card.hidden = true;
            card.setAttribute('aria-hidden', 'true');
        });

        pricingCards[0].hidden = false;
        pricingCards[0].setAttribute('aria-hidden', 'false');

        carouselViewport.style.height = `${getVisibleCardHeight(pricingCards[0])}px`;
    }

    function updatePlanIndicators() {
        if (!indicators) return;

        indicators.querySelectorAll('button').forEach(
            (button, buttonIndex) => {
                const isActive = buttonIndex === currentPlan;

                button.classList.toggle('active', isActive);

                button.setAttribute(
                    'aria-current',
                    isActive ? 'true' : 'false'
                );
            }
        );
    }

    function showPlan(index, direction = 1) {
        if (!pricingCards.length || isPlanAnimating) return;

        const nextPlan =
            (index + pricingCards.length) % pricingCards.length;

        if (nextPlan === currentPlan) return;

        const outgoingCard = pricingCards[currentPlan];
        const incomingCard = pricingCards[nextPlan];

        // Mostra la card entrante prima di misurarla
        incomingCard.hidden = false;
        incomingCard.setAttribute('aria-hidden', 'false');

        outgoingCard.setAttribute('aria-hidden', 'true');

        const oldHeight = carouselViewport.offsetHeight;

        const newHeight = getVisibleCardHeight(incomingCard);

        const travel = direction >= 0 ? 1 : -1;
        const duration = reducedMotionQuery.matches ? 0 : 480;

        currentPlan = nextPlan;
        updatePlanIndicators();

        // Modalità senza animazione
        if (!duration) {
            outgoingCard.hidden = true;
            incomingCard.hidden = false;
            carouselViewport.style.height = `${newHeight}px`;
            return;
        }

        isPlanAnimating = true;

        const easing = 'cubic-bezier(0.22, 0.75, 0.25, 1)';
        
        // Nasconde immediatamente il piano precedente
        outgoingCard.hidden = true;

        // Anima soltanto il piano entrante
        const incomingAnimation = incomingCard.animate(
            [
                { translate: `${travel * 100}% 0` },
                { translate: '0 0' }
            ],
            {
                duration,
                easing,
                fill: 'both'
            }
        );

        // Adatta contemporaneamente l'altezza del contenitore
        const heightAnimation = carouselViewport.animate(
            [
                { height: `${oldHeight}px` },
                { height: `${newHeight}px` }
            ],
            {
                duration,
                easing,
                fill: 'both'
            }
        );

        Promise.all([
            incomingAnimation.finished,
            heightAnimation.finished
        ]).then(() => {

            incomingAnimation.cancel();
            heightAnimation.cancel();

            carouselViewport.style.height = `${newHeight}px`;

            isPlanAnimating = false;

        }).catch(() => {
            isPlanAnimating = false;
        });

    }

    if (pricingCards.length > 1) {

        if (indicators) {
            indicators.replaceChildren();

            pricingCards.forEach((card, index) => {
                const name =
                    card.querySelector('[data-plan-name]')
                        ?.textContent.trim()
                    || `Piano ${index + 1}`;

                const indicator = document.createElement('button');

                indicator.type = 'button';
                indicator.className = 'ts-pricing-indicator';

                indicator.setAttribute(
                    'aria-label',
                    `Mostra ${name}`
                );

                indicator.addEventListener('click', () => {
                    if (isPlanAnimating || index === currentPlan) return;

                    showPlan(
                        index,
                        index > currentPlan ? 1 : -1
                    );
                });

                indicators.appendChild(indicator);
            });
        }

        previousButton?.addEventListener('click', () => {
            showPlan(currentPlan - 1, -1);
        });

        nextButton?.addEventListener('click', () => {
            showPlan(currentPlan + 1, 1);
        });

        updatePlanIndicators();

    } else {
        previousButton?.setAttribute('disabled', '');
        nextButton?.setAttribute('disabled', '');
    }

    // Aggiorna l'altezza dopo resize e cambiamenti responsive
    window.addEventListener('resize', () => {
        if (!carouselViewport || isPlanAnimating) return;

        const activeCard = pricingCards[currentPlan];

        if (activeCard) {
            carouselViewport.style.height = `${getVisibleCardHeight(activeCard)}px`;
        }
    }, { passive: true });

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

        /* Aggiornamento altezza viewport durante lo scroll */
        if (carouselViewport && !isPlanAnimating) {
            const activeCard = pricingCards[currentPlan];

            if (activeCard && !activeCard.hidden) {
                carouselViewport.style.height =
                    `${getVisibleCardHeight(activeCard)}px`;
            }
        }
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

        /* =================================================
       MODAL DETTAGLI ABBONAMENTO
       ================================================= */

    const planModalElement = document.querySelector(
        '#planDetailsModal'
    );

    if (planModalElement) {

        const planModal = new bootstrap.Modal(planModalElement);
        const modalName = planModalElement.querySelector('[data-modal-plan-name]');
        const modalDescription = planModalElement.querySelector('[data-modal-plan-description]');
        const modalPrice = planModalElement.querySelector('[data-modal-plan-price]');
        const modalPeriod = planModalElement.querySelector('[data-modal-plan-period]');
        const modalFeatures = planModalElement.querySelector('[data-modal-plan-features]');

    // Funzionalità associate ai singoli piani
    const planFeatures = {

        'TechApp Basic': [
            {
                title: 'Compilazione rapporti',
                description: 'Compilazione semplice e digitale dei rapporti di lavoro.'
            },
            {
                title: 'Documenti PDF',
                description: 'Creazione e salvataggio di documenti tecnici in formato digitale.'
            },
            {
                title: 'Archivio interventi',
                description: 'Conservazione dei dati principali direttamente sul dispositivo.'
            },
            {
                title: 'Firma elettronica',
                description: 'Possibilità di utilizzare una firma elettronica personale.'
            },
            {
                title: 'Integrazione email',
                description: 'Invio automatico di documenti tramite email.'
            },
            {
                title: 'Anagrafica impianti',
                description: 'Registrazione delle informazioni relative agli impianti gestiti.'
            },
            {
                title: 'Scansione codici QR',
                description: 'Scanner integrato di QR code e codici a barre.'
            }
        ],

        'TechApp Premium': [
            {
                title: 'Integrazione con Basic',
                description: 'Accesso a tutte le funzionalità offerte dal piano TechApp Basic.'
            },
            {
                title: 'Modalità offline',
                description: 'Accesso alle principali funzionalità anche senza connessione Internet.'
            },
            {
                title: 'Gestione avanzata interventi',
                description: 'Pianificazione e monitoraggio delle attività con strumenti di gestione avanzati.'
            },
            {
                title: 'Aggiornamenti app prioritari',
                description: 'Possibilità di ottenere ogni aggiornamento prima del rilascio.'
            },
            {
                title: 'Caricamento foto e media',
                description: 'Archvio di foto, video e audio con algoritmi di elaborazione e categorizzazione.'
            },
            {
                title: 'Promemoria automatici',
                description: 'Notifiche e promemoria per manutenzioni e scadenze importanti.'
            },
            {
                title: 'Panoramica manutenzioni',
                description: 'Elenco avanzato di manutenzioni periodiche e straordinarie con tempi e priorità.'
            },
            {
                title: 'Gestione libretti impianto',
                description: 'Archiviazione e consultazione della documentazione relativa agli impianti.'
            },
            {
                title: 'Sincronizzazione dati automatica',
                description: 'Aggiornamento delle informazioni tra i dispositivi utilizzati.'
            }
        ],

        'TechApp Complete': [
            {
                title: 'Integrazione con Basic e Premium',
                description: 'Accesso a tutte le funzionalità offerte dal piano TechApp Basic e TechApp Premium.'
            },
            {
                title: 'Dashboard aziendale',
                description: 'Panoramica centralizzata delle attività e delle informazioni aziendali.'
            },
            {
                title: 'Gestione multiutente',
                description: 'Possibilità di gestire più collaboratori all\'interno della stessa piattaforma.'
            },
            {
                title: 'Assegnazioni interventi',
                description: 'Assegnazione rapida e diretta di tecnici o squadre per interventi mirati.'
            },
            {
                title: 'Gestione di squadre multiple',
                description: 'Possibilità di gestire più squadre di intervento contemporaneamente.'
            },
            {
                title: 'Gestione clienti centralizzata',
                description: 'Archivio condiviso per organizzare e consultare le informazioni dei clienti.'
            },            
            {
                title: 'Gestione ferie e permessi',
                description: 'Gestione di ferie e permessi dei dipendenti con calendario e agenda automatici.'
            },
            {
                title: 'Reportistica avanzata',
                description: 'Strumenti per consultare riepiloghi e statistiche delle attività.'
            },
            {
                title: 'Esportazioni avanzata di dati',
                description: 'Funzionalità per esportare dati e statistiche in ogni formato con compressione ad alta qualità.'
            },
            {
                title: 'Supporto prioritario',
                description: 'Canale di assistenza dedicato per le esigenze aziendali.'
            }
        ]

    };

        // Event delegation: funziona per tutte le card
        stage.addEventListener('click', event => {

            const detailsButton = event.target.closest(
                '[data-plan-details-link]'
            );

            if (!detailsButton) return;

            event.preventDefault();

            const card = detailsButton.closest(
                '[data-pricing-card]'
            );

            if (!card) return;

            // Recupera i dati direttamente dalla card
            const name = card.querySelector(
                '[data-plan-name]'
            )?.textContent.trim() || '';

            const description = card.querySelector(
                '[data-plan-description]'
            )?.textContent.trim() || '';

            const price = card.querySelector(
                '[data-plan-price]'
            )?.textContent.trim() || '';

            const period = card.querySelector(
                '[data-plan-period]'
            )?.textContent.trim() || '';

            // Aggiorna il contenuto del modal
            modalName.textContent = name;
            modalDescription.textContent = description;
            modalPrice.textContent = price;
            modalPeriod.textContent = period;


            // Recupera le funzionalità del piano selezionato
            const features = planFeatures[name] || [];


            // Genera dinamicamente le funzionalità
            modalFeatures.innerHTML = features.map(feature => `

                <div class="ts-modal-service">

                    <i class="bi bi-check-circle-fill"></i>

                    <div>
                        <strong>${feature.title}</strong>
                        <p>${feature.description}</p>
                    </div>

                </div>

            `).join('');


            // Apre il modal
            planModal.show();

        });

    }

})();