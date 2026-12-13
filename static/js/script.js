(() => {
    'use strict';

        /* =================================================
       SESSION CART MANAGEMENT
       ================================================= */

    const CART_STORAGE_KEY = 'techsolution_cart';

    const PRODUCTS_STORAGE_KEY = 'techsolution_products';

    const productsBadge = document.getElementById('tsProductsBadge');

    function getPurchasedProducts() {
        try {
            return JSON.parse(
                sessionStorage.getItem(PRODUCTS_STORAGE_KEY)
            ) || {};
        } catch (error) {
            return {};
        }
    }

    function updateProductsBadge() {
        if (!productsBadge) return;

        const products = getPurchasedProducts();

        const total = Object.values(products).reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
        );

        productsBadge.textContent = total;
        productsBadge.hidden = total === 0;
    }

    const cartBadge = document.getElementById('tsCartBadge');

    function getCart() {
        try {
            return JSON.parse(
                sessionStorage.getItem(CART_STORAGE_KEY)
            ) || {};
        } catch (error) {
            return {};
        }
    }

    function saveCart(cart) {
        sessionStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );

        updateCartBadge();
        renderCart();
    }

    function getCartTotal() {
        return Object.values(getCart()).reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );
    }

    function updateCartBadge() {
        if (!cartBadge) return;

        const total = getCartTotal();

        cartBadge.textContent = total;
        cartBadge.hidden = total === 0;
    }

    function addToCart(name, quantity, priceCents) {
        if (!name || quantity < 1) return;
        const cart = getCart();
        if (cart[name]) {
            cart[name].quantity += quantity;

            // Aggiorna il prezzo unitario
            cart[name].unitPriceCents = priceCents;
        } else {
            cart[name] = {
                name: name,
                quantity: quantity,
                unitPriceCents: priceCents
            };
        }
        saveCart(cart);
    }


    /* =================================================
       CART PAGE RENDERING
       ================================================= */

    function renderCart() {

        const cartItems = document.getElementById('tsCartItems');

        // Se non siamo nella pagina carrello, non facciamo nulla
        if (!cartItems) return;

        const cartTable = document.getElementById('tsCartTable');
        const cartEmpty = document.getElementById('tsCartEmpty');
        const cartFooter = document.getElementById('tsCartFooter');
        const cartCount = document.getElementById('tsCartCount');
        const cartTotalElement = document.getElementById('tsCartTotal');
        const proceedButton = document.querySelector('.ts-cart-proceed');

        const cart = getCart();
        const entries = Object.entries(cart);

        const totalSubscriptions = entries.reduce(
            (total, [, item]) => total + Number(item.quantity || 0),
            0
        );

        const grandTotalCents = entries.reduce(
            (total, [, item]) => {

                const quantity = Number(item.quantity || 0);
                const unitPrice = Number(item.unitPriceCents || 0);

                return total + (quantity * unitPrice);
            },
            0
        );

        // Aggiorna il numero di abbonamenti distinti
        if (cartCount) {
            cartCount.textContent =
                `${entries.length} ${entries.length === 1 ? 'elemento' : 'elementi'}`;
        }

        // Aggiorna il totale delle sottoscrizioni
        if (cartTotalElement) {
            cartTotalElement.textContent = totalSubscriptions;
        }

        const grandTotalElement = document.getElementById('tsCartGrandTotal');

        if (grandTotalElement) {
            grandTotalElement.textContent = formatPrice(grandTotalCents);
        }

        // Gestione carrello vuoto
        const isEmpty = entries.length === 0;

        if (cartTable) {
            cartTable.hidden = isEmpty;
        }

        if (cartEmpty) {
            cartEmpty.hidden = !isEmpty;
        }

        if (cartFooter) {
            cartFooter.hidden = isEmpty;
        }

        if (proceedButton) {
            proceedButton.disabled = isEmpty;
        }

        // Elimina le righe precedenti
        cartItems.replaceChildren();

        if (isEmpty) return;

        // Genera una riga per ogni abbonamento
        entries.forEach(([key, item]) => {
            const row = document.createElement('tr');

            // Nome abbonamento
            const nameCell = document.createElement('td');
            nameCell.textContent = item.name;

            // Costo totale abbonamento
            const priceCell = document.createElement('td');
            priceCell.className = 'text-center';
            const unitPrice = Number(item.unitPriceCents || 0);
            const quantity = Number(item.quantity || 0);
            const subscriptionTotal = unitPrice * quantity;
            priceCell.textContent = formatPrice(subscriptionTotal);

            // Quantità e pulsanti
            const quantityCell = document.createElement('td');
            quantityCell.className = 'text-center';
            const quantityWrapper = document.createElement('div');
            quantityWrapper.className = 'ts-cart-quantity';
            const decreaseButton = document.createElement('button');
            decreaseButton.type = 'button';
            decreaseButton.dataset.cartAction = 'decrease';
            decreaseButton.dataset.cartKey = key;
            decreaseButton.setAttribute('aria-label', 'Diminuisci sottoscrizioni');
            decreaseButton.innerHTML = '<i class="bi bi-dash"></i>';
            const quantityValue = document.createElement('span');
            quantityValue.textContent = item.quantity;
            const increaseButton = document.createElement('button');
            increaseButton.type = 'button';
            increaseButton.dataset.cartAction = 'increase';
            increaseButton.dataset.cartKey = key;
            increaseButton.setAttribute('aria-label', 'Aumenta sottoscrizioni');
            increaseButton.innerHTML = '<i class="bi bi-plus"></i>';
            quantityWrapper.append(
                decreaseButton,
                quantityValue,
                increaseButton
            );
            quantityCell.appendChild(quantityWrapper);

            // Azioni
            const actionsCell = document.createElement('td');
            actionsCell.className = 'text-end';
            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'ts-cart-delete';
            deleteButton.dataset.cartAction = 'delete';
            deleteButton.dataset.cartKey = key;
            deleteButton.setAttribute('aria-label', 'Elimina abbonamento');
            deleteButton.innerHTML = '<i class="bi bi-trash3"></i>';
            actionsCell.appendChild(deleteButton);
            row.append(
                nameCell,
                priceCell,
                quantityCell,
                actionsCell
            );
            cartItems.appendChild(row);
        });
    }


    /* =================================================
       CART ACTIONS
       ================================================= */

    /* =================================================
   CART ACTIONS
   ================================================= */

    document.addEventListener('click', (event) => {

        const button = event.target.closest('[data-cart-action]');

        if (!button) return;

        const action = button.dataset.cartAction;
        const key = button.dataset.cartKey;

        const cart = getCart();

        if (!cart[key]) return;

        switch (action) {

            case 'increase':
                cart[key].quantity++;
                break;

            case 'decrease':
                cart[key].quantity--;

                if (cart[key].quantity <= 0) {
                    delete cart[key];
                }
                break;

            case 'delete':
                delete cart[key];
                break;

            default:
                return;
        }

        // Salva immediatamente i dati
        sessionStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );

        // Aggiorna immediatamente il badge della sidebar
        updateCartBadge();

        // Ridisegna immediatamente la tabella
        renderCart();

    });


    // Inizializzazione
    updateCartBadge();
    updateProductsBadge();
    renderCart();

        /* =================================================
       SESSION CART MANAGEMENT
       ================================================= */

    // Recupera il carrello dalla sessione
    function getCart() {
        try {
            return JSON.parse(
                sessionStorage.getItem(CART_STORAGE_KEY)
            ) || {};
        } catch (error) {
            return {};
        }
    }

    // Converte un prezzo testuale in centesimi
    function parsePriceToCents(value) {

        let price = String(value)
            .replace(/[^\d.,]/g, '')
            .trim();

        if (price.includes(',')) {
            price = price
                .replace(/\./g, '')
                .replace(',', '.');
        }

        return Math.round(parseFloat(price) * 100) || 0;
    }


    // Formatta un prezzo in euro
    function formatPrice(cents) {

        return new Intl.NumberFormat('it-IT', {
            style: 'currency',
            currency: 'EUR'
        }).format(cents / 100);
    }

    // Salva il carrello nella sessione
    function saveCart(cart) {
        sessionStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );

        updateCartBadge();
        renderCart();
    }

    // Calcola il numero totale di sottoscrizioni
    function getCartTotal() {
        const cart = getCart();

        return Object.values(cart).reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );
    }

    // Aggiorna il numerino nella sidebar
    function updateCartBadge() {

        if (!cartBadge) return;

        const total = getCartTotal();

        cartBadge.textContent = total;
        cartBadge.hidden = total === 0;
    }

    // Inizializza il numerino all'apertura della pagina
    updateCartBadge();

    const modalElement = document.getElementById('addToCartModal');

    if (modalElement && typeof bootstrap !== 'undefined') {
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        const toastElement = document.getElementById('tsCartToast');

        const toast = toastElement
            ? bootstrap.Toast.getOrCreateInstance(toastElement, {
                delay: 3500
            })
            : null;

        const planName = document.getElementById('tsSelectedPlanName');

        const planDescription = document.getElementById('tsSelectedPlanDescription');

        const quantityInput = document.getElementById('tsSubscriptionQuantity');

        const increaseButton = document.getElementById('tsQuantityIncrease');

        const decreaseButton = document.getElementById('tsQuantityDecrease');

        const confirmButton = document.getElementById('tsAddToCartConfirm');

        let showSuccessAfterClose = false;
        let selectedPlanPriceCents = 0;


        /* =================================================
        QUANTITY MANAGEMENT
        ================================================= */

        const MIN = 1;
        const MAX = 999;

        function normalizeQuantity(value) {

            const digits = String(value).replace(/\D/g, '');

            if (!digits) return MIN;

            return Math.min(
                MAX,
                Math.max(MIN, parseInt(digits, 10))
            );
        }

        function updateQuantity(value) {
            quantityInput.value = normalizeQuantity(value);
        }


        quantityInput.addEventListener('input', () => {

            let value = quantityInput.value.replace(/\D/g, '');

            if (value.length > 3) {
                value = value.slice(0, 3);
            }

            if (Number(value) > MAX) {
                value = String(MAX);
            }

            quantityInput.value = value;
        });


        quantityInput.addEventListener('blur', () => {
            updateQuantity(quantityInput.value);
        });


        quantityInput.addEventListener('keydown', (event) => {

            if (
                event.key === 'ArrowUp' ||
                event.key === 'ArrowDown'
            ) {
                event.preventDefault();

                const current = normalizeQuantity(
                    quantityInput.value
                );

                updateQuantity(
                    current + (event.key === 'ArrowUp' ? 1 : -1)
                );
            }
        });


        increaseButton.addEventListener('click', () => {

            updateQuantity(
                normalizeQuantity(quantityInput.value) + 1
            );

        });


        decreaseButton.addEventListener('click', () => {

            updateQuantity(
                normalizeQuantity(quantityInput.value) - 1
            );

        });


        /* =================================================
        OPEN MODAL FROM SUBSCRIPTION CARDS
        ================================================= */

        document.addEventListener('click', (event) => {

            const button = event.target.closest('.btn-add-cart');
            if (!button) return;
            const name = button.dataset.planName;
            const description = button.dataset.planDescription;
            const planCard = button.closest('[data-pricing-card]');
            const priceElement = planCard?.querySelector('[data-plan-price]');
            selectedPlanPriceCents = priceElement ? parsePriceToCents(priceElement.textContent) : 0;
            if (!name) return;
            planName.textContent = name;
            planDescription.textContent =
                description || '';
            quantityInput.value = 1;
            showSuccessAfterClose = false;
            modal.show();
        });


        /* =================================================
        CLOSE + SUCCESS NOTIFICATION
        ================================================= */

        confirmButton.addEventListener('click', () => {

            const name = planName.textContent.trim();

            const quantity = normalizeQuantity(
                quantityInput.value
            );

            addToCart(
                name,
                quantity,
                selectedPlanPriceCents
            );

            showSuccessAfterClose = true;

            modal.hide();

        });


        modalElement.addEventListener(
            'hidden.bs.modal',
            () => {
                if (showSuccessAfterClose) {
                    showSuccessAfterClose = false;
                    if (toast) {
                        toast.show();
                    }
                }
            }
        );

    }

    /* =================================================
    PAYMENT SYSTEM
    ================================================= */

    const paymentModalElement = document.getElementById('tsPaymentModal');

    if (paymentModalElement && typeof bootstrap !== 'undefined') {

        const paymentModal = bootstrap.Modal.getOrCreateInstance(
            paymentModalElement
        );

        const checkoutButton = document.getElementById('tsCheckoutButton');

        const paymentForm = document.getElementById('tsPaymentForm');

        const confirmPaymentButton = document.getElementById('tsConfirmPayment');

        const paymentTotal = document.getElementById('tsPaymentTotal');

        const paymentError = document.getElementById('tsPaymentError');

        const paymentSuccess = document.getElementById('tsPaymentSuccess');

        const cardHolder = document.getElementById('tsCardHolder');

        const cardNumber = document.getElementById('tsCardNumber');

        const cardExpiry = document.getElementById('tsCardExpiry');

        const cardCvv = document.getElementById('tsCardCvv');


        /* ---------------------------------------------
        LUHN CHECK
        --------------------------------------------- */

        function luhnCheck(number) {

            const digits = number.replace(/\D/g, '');

            if (digits.length < 13 || digits.length > 19) {
                return false;
            }

            let sum = 0;
            let doubleDigit = false;

            for (let i = digits.length - 1; i >= 0; i--) {

                let digit = Number(digits[i]);

                if (doubleDigit) {
                    digit *= 2;

                    if (digit > 9) {
                        digit -= 9;
                    }
                }

                sum += digit;
                doubleDigit = !doubleDigit;
            }

            return sum % 10 === 0;
        }


        /* ---------------------------------------------
        CARD NUMBER FORMATTING
        --------------------------------------------- */

        cardNumber.addEventListener('input', () => {

            let digits = cardNumber.value.replace(/\D/g, '').slice(0, 19);

            cardNumber.value = digits.replace(/(.{4})/g, '$1 ').trim();

        });


        /* ---------------------------------------------
        EXPIRY FORMATTING
        --------------------------------------------- */

        cardExpiry.addEventListener('input', () => {

            let digits = cardExpiry.value.replace(/\D/g, '').slice(0, 4);

            if (digits.length > 2) {
                digits = digits.slice(0, 2) + '/' + digits.slice(2);
            }

            cardExpiry.value = digits;

        });


        /* ---------------------------------------------
        CVV FORMATTING
        --------------------------------------------- */

        cardCvv.addEventListener('input', () => {

            cardCvv.value = cardCvv.value.replace(/\D/g, '').slice(0, 4);

        });


        /* ---------------------------------------------
        EXPIRY VALIDATION
        --------------------------------------------- */

        function validateExpiry(value) {

            if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
                return false;
            }

            const [month, year] = value.split('/').map(Number);

            const now = new Date();

            const currentMonth = now.getMonth() + 1;
            const currentYear = now.getFullYear() % 100;

            if (year < currentYear) return false;

            if (year === currentYear && month < currentMonth) {
                return false;
            }

            return true;
        }


        /* ---------------------------------------------
        OPEN PAYMENT MODAL
        --------------------------------------------- */

        if (checkoutButton) {

            checkoutButton.addEventListener('click', () => {

                const cart = getCart();

                if (Object.keys(cart).length === 0) return;

                const totalCents = Object.values(cart).reduce(
                    (sum, item) => {
                        return sum +
                            Number(item.quantity || 0) *
                            Number(item.unitPriceCents || 0);
                    },
                    0
                );

                paymentTotal.textContent = formatPrice(totalCents);

                paymentForm.reset();

                paymentForm.querySelectorAll('.is-invalid').forEach(element => {
                    element.classList.remove('is-invalid');
                });

                paymentError.hidden = true;
                paymentSuccess.hidden = true;

                confirmPaymentButton.disabled = false;

                paymentModal.show();

            });

        }


        /* ---------------------------------------------
        PAYMENT CONFIRMATION
        --------------------------------------------- */

        confirmPaymentButton.addEventListener('click', () => {

            paymentError.hidden = true;

            const holderValid = cardHolder.value.trim().length >= 3;

            const numberValid = luhnCheck(cardNumber.value);

            const expiryValid = validateExpiry(cardExpiry.value);

            const cvvValid = /^\d{3,4}$/.test(cardCvv.value);

            cardHolder.classList.toggle('is-invalid', !holderValid);

            cardNumber.classList.toggle('is-invalid', !numberValid);

            cardExpiry.classList.toggle('is-invalid', !expiryValid);

            cardCvv.classList.toggle('is-invalid', !cvvValid);


            if (!holderValid || !numberValid || !expiryValid || !cvvValid) {

                paymentError.textContent =
                    'Controlla i dati inseriti. Alcuni campi non sono validi.';

                paymentError.hidden = false;

                return;
            }


            /* -----------------------------------------
            TRANSFER CART TO PURCHASED PRODUCTS
            ----------------------------------------- */

            const cart = getCart();

            if (Object.keys(cart).length === 0) {
                paymentError.textContent = 'Il carrello è vuoto.';
                paymentError.hidden = false;
                return;
            }

            const products = getPurchasedProducts();

            Object.entries(cart).forEach(([key, item]) => {

                if (products[key]) {

                    products[key].quantity += Number(item.quantity || 0);

                } else {

                    products[key] = {
                        name: item.name,
                        quantity: Number(item.quantity || 0),
                        unitPriceCents: Number(item.unitPriceCents || 0)
                    };

                }

            });


            // Salva gli acquisti
            sessionStorage.setItem(
                PRODUCTS_STORAGE_KEY,
                JSON.stringify(products)
            );


            // Svuota il carrello
            sessionStorage.setItem(
                CART_STORAGE_KEY,
                JSON.stringify({})
            );


            // Aggiorna entrambi i badge
            updateCartBadge();
            updateProductsBadge();


            // Aggiorna la pagina carrello
            renderCart();


            // Non conservare mai i dati della carta
            paymentForm.reset();


            // Messaggio di conferma
            paymentSuccess.hidden = false;

            confirmPaymentButton.disabled = true;

            confirmPaymentButton.textContent = 'Pagamento completato';


            setTimeout(() => {

                paymentModal.hide();

                window.location.href = 'prodotti.html';

            }, 1300);

        });

    }

    /* =================================================
    PURCHASED PRODUCTS PAGE
    ================================================= */

    const purchasedProductsContainer =
        document.getElementById('tsPurchasedProducts');

    if (purchasedProductsContainer) {

        const products = getPurchasedProducts();

        const productsEmpty = document.getElementById('tsProductsEmpty');

        const productsCount = document.getElementById('tsProductsCount');

        const entries = Object.entries(products);

        const totalQuantity = entries.reduce(
            (sum, [, item]) => sum + Number(item.quantity || 0),
            0
        );

        productsCount.textContent =
            `${entries.length} ${entries.length === 1 ? 'elemento' : 'elementi'}`;

        productsEmpty.hidden = entries.length !== 0;

        purchasedProductsContainer.replaceChildren();

        entries.forEach(([key, item]) => {

            const card = document.createElement('div');

            card.className = 'ts-purchased-product';

            const info = document.createElement('div');

            info.className = 'ts-purchased-product-info';

            const name = document.createElement('h5');

            name.textContent = item.name;

            const quantity = document.createElement('span');

            quantity.textContent =
                `Sottoscrizioni acquistate: ${item.quantity}`;

            info.append(name, quantity);

            const status = document.createElement('span');

            status.className = 'ts-purchased-status';

            status.textContent = 'Acquistato';

            card.append(info, status);

            purchasedProductsContainer.appendChild(card);

        });

    }

})();