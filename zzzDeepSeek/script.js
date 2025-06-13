document.addEventListener('DOMContentLoaded', function () {
    // DOM Elements
    const darkModeToggle = document.querySelector('.dark-mode-toggle');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('nav ul');
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.querySelector('.cart-sidebar');
    const closeCart = document.querySelector('.close-cart');
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');
    const logoutBtn = document.getElementById('logoutBtn');
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    const closeModals = document.querySelectorAll('.close-modal');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuGrid = document.querySelector('.menu-grid');
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    const customizationModal = document.getElementById('customizationModal');
    const checkoutModal = document.getElementById('checkoutModal');
    const confirmationModal = document.getElementById('confirmationModal');
    const trackingModal = document.getElementById('trackingModal');
    const checkoutSteps = document.querySelectorAll('.checkout-step');
    const nextStepBtns = document.querySelectorAll('.next-step');
    const prevStepBtns = document.querySelectorAll('.prev-step');
    const confirmOrderBtn = document.querySelector('.confirm-order');
    const trackOrderBtn = document.querySelector('.track-order-btn');
    const voiceSearch = document.querySelector('.voice-search');
    const searchInput = document.querySelector('.search-container input');

    // Sample Menu Data
    const menuItems = [
        {
            id: 1,
            name: "Margherita Pizza",
            description: "Classic pizza with tomato sauce, mozzarella, and basil",
            price: 12.99,
            image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
            category: "pizza",
            tags: ["vegetarian"],
            popular: true
        },
        {
            id: 2,
            name: "Pepperoni Pizza",
            description: "Traditional pizza with tomato sauce, mozzarella, and pepperoni",
            price: 14.99,
            image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400",
            category: "pizza",
            tags: [],
            popular: true
        },
        {
            id: 3,
            name: "Veggie Burger",
            description: "Plant-based burger with lettuce, tomato, and special sauce",
            price: 9.99,
            image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400",
            category: "burgers",
            tags: ["vegetarian", "vegan"],
            popular: false
        },
        {
            id: 4,
            name: "Classic Cheeseburger",
            description: "Juicy beef patty with cheese, lettuce, tomato, and onion",
            price: 11.99,
            image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
            category: "burgers",
            tags: [],
            popular: true
        },
        {
            id: 5,
            name: "California Roll",
            description: "Crab, avocado, and cucumber wrapped in seaweed and rice",
            price: 8.99,
            image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400",
            category: "sushi",
            tags: [],
            popular: false
        },
        {
            id: 6,
            name: "Spicy Tuna Roll",
            description: "Fresh tuna with spicy mayo, wrapped in seaweed and rice",
            price: 10.99,
            image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400",
            category: "sushi",
            tags: ["spicy"],
            popular: true
        },
        {
            id: 7,
            name: "Pasta Carbonara",
            description: "Spaghetti with creamy sauce, pancetta, and parmesan",
            price: 13.99,
            image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400",
            category: "pasta",
            tags: [],
            popular: true
        },
        {
            id: 8,
            name: "Vegan Pasta",
            description: "Pasta with tomato sauce, mushrooms, and vegan cheese",
            price: 12.99,
            image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400",
            category: "pasta",
            tags: ["vegetarian", "vegan"],
            popular: false
        },
        {
            id: 9,
            name: "Caesar Salad",
            description: "Romaine lettuce, croutons, parmesan, and Caesar dressing",
            price: 8.99,
            image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400",
            category: "salads",
            tags: ["vegetarian"],
            popular: false
        },
        {
            id: 10,
            name: "Greek Salad",
            description: "Fresh vegetables, feta cheese, olives, and olive oil",
            price: 9.99,
            image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
            category: "salads",
            tags: ["vegetarian", "gluten-free"],
            popular: true
        }
    ];

    // Sample Cart Data
    let cart = [];

    // Sample User Data
    let currentUser = null;

    // Initialize the app
    init();

    function init() {
        // Load menu items
        loadMenuItems();

        // Check for saved user preference
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }

        // Check for logged in user
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            updateAuthUI();
        }

        // Load cart from localStorage
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
            updateCartCount();
        }
    }

    // Event Listeners
    darkModeToggle.addEventListener('click', toggleDarkMode);
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    cartIcon.addEventListener('click', toggleCart);
    closeCart.addEventListener('click', toggleCart);
    loginBtn.addEventListener('click', () => openModal(loginModal));
    registerBtn.addEventListener('click', () => openModal(registerModal));
    showRegister.addEventListener('click', () => {
        closeModal(loginModal);
        openModal(registerModal);
    });
    showLogin.addEventListener('click', () => {
        closeModal(registerModal);
        openModal(loginModal);
    });
    logoutBtn.addEventListener('click', logout);

    closeModals.forEach(btn => {
        btn.addEventListener('click', function () {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterMenuItems(this.dataset.filter);
        });
    });

    // Voice search
    voiceSearch.addEventListener('click', startVoiceRecognition);

    // Checkout navigation
    nextStepBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const nextStep = this.dataset.next;
            navigateCheckoutStep(nextStep);
        });
    });

    prevStepBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const prevStep = this.dataset.prev;
            navigateCheckoutStep(prevStep);
        });
    });

    confirmOrderBtn.addEventListener('click', confirmOrder);
    trackOrderBtn.addEventListener('click', () => {
        closeModal(confirmationModal);
        openModal(trackingModal);
    });

    // Close modals when clicking outside
    window.addEventListener('click', function (e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target);
        }
    });

    // Functions
    function toggleDarkMode() {
        const html = document.documentElement;
        if (html.getAttribute('data-theme') === 'dark') {
            html.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            html.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }

    function toggleMobileMenu() {
        navMenu.classList.toggle('active');
    }

    function toggleCart() {
        cartSidebar.classList.toggle('active');
        if (cartSidebar.classList.contains('active')) {
            renderCartItems();
        }
    }

    function openModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    function updateAuthUI() {
        const authButtons = document.querySelector('.auth-buttons');
        const userProfile = document.querySelector('.user-profile');

        if (currentUser) {
            authButtons.style.display = 'none';
            userProfile.classList.remove('hidden');
            document.getElementById('userAvatar').src = currentUser.avatar || 'assets/user-default.jpg';
        } else {
            authButtons.style.display = 'flex';
            userProfile.classList.add('hidden');
        }
    }

    function logout() {
        currentUser = null;
        localStorage.removeItem('currentUser');
        updateAuthUI();
    }

    function loadMenuItems() {
        menuGrid.innerHTML = '';

        menuItems.forEach(item => {
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';
            menuItem.dataset.id = item.id;
            menuItem.dataset.category = item.category;
            menuItem.dataset.tags = item.tags.join(' ');

            let tagsHTML = '';
            item.tags.forEach(tag => {
                tagsHTML += `<span class="item-tag ${tag}">${tag.replace('-', ' ')}</span>`;
            });

            menuItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="menu-item-img">
                <div class="menu-item-content">
                    <div class="menu-item-title">
                        <h4>${item.name}</h4>
                        <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                    </div>
                    <p class="menu-item-desc">${item.description}</p>
                    <div class="menu-item-footer">
                        <div class="item-tags">${tagsHTML}</div>
                        <button class="add-to-cart" data-id="${item.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            `;

            menuGrid.appendChild(menuItem);
        });

        // Add event listeners to add-to-cart buttons
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', function () {
                const itemId = parseInt(this.dataset.id);
                const menuItem = menuItems.find(item => item.id === itemId);
                openCustomizationModal(menuItem);
            });
        });
    }

    function filterMenuItems(filter) {
        const menuItems = document.querySelectorAll('.menu-item');

        menuItems.forEach(item => {
            if (filter === 'all') {
                item.style.display = 'block';
            } else {
                if (item.dataset.tags.includes(filter)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            }
        });
    }

    function openCustomizationModal(menuItem) {
        const modal = customizationModal;
        const img = modal.querySelector('#customizationImage');
        const title = modal.querySelector('#customizationTitle');
        const desc = modal.querySelector('#customizationDescription');
        const price = modal.querySelector('#customizationPrice');

        img.src = menuItem.image;
        img.alt = menuItem.name;
        title.textContent = menuItem.name;
        desc.textContent = menuItem.description;
        price.textContent = `$${menuItem.price.toFixed(2)}`;

        // Reset customization options
        modal.querySelectorAll('.option-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        modal.querySelector('.option-btn').classList.add('active');
        modal.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });
        modal.querySelector('textarea').value = '';
        modal.querySelector('.quantity').textContent = '1';

        // Add event listeners to option buttons
        modal.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                modal.querySelectorAll('.option-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                updateCustomizationPrice(modal);
            });
        });

        // Add event listeners to checkboxes
        modal.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => updateCustomizationPrice(modal));
        });

        // Add event listeners to quantity buttons
        const minusBtn = modal.querySelector('.quantity-btn.minus');
        const plusBtn = modal.querySelector('.quantity-btn.plus');
        const quantityDisplay = modal.querySelector('.quantity');

        minusBtn.addEventListener('click', function () {
            let quantity = parseInt(quantityDisplay.textContent);
            if (quantity > 1) {
                quantity--;
                quantityDisplay.textContent = quantity;
                updateCustomizationPrice(modal);
            }
        });

        plusBtn.addEventListener('click', function () {
            let quantity = parseInt(quantityDisplay.textContent);
            quantity++;
            quantityDisplay.textContent = quantity;
            updateCustomizationPrice(modal);
        });

        // Add to cart button
        const addToCartBtn = modal.querySelector('.add-to-cart-btn');
        addToCartBtn.onclick = function () {
            addCustomizedItemToCart(menuItem, modal);
            closeModal(modal);
            toggleCart();
        };

        // Cancel button
        const cancelBtn = modal.querySelector('.cancel-btn');
        cancelBtn.onclick = function () {
            closeModal(modal);
        };

        openModal(modal);
    }

    function updateCustomizationPrice(modal) {
        const basePrice = parseFloat(modal.querySelector('#customizationPrice').textContent.replace('$', ''));
        let totalPrice = basePrice;

        // Add selected options price
        const activeOption = modal.querySelector('.option-btn.active');
        if (activeOption) {
            totalPrice += parseFloat(activeOption.dataset.price || 0);
        }

        // Add toppings price
        modal.querySelectorAll('input[type="checkbox"]:checked').forEach(checkbox => {
            const label = checkbox.parentElement.textContent;
            const priceMatch = label.match(/\(\+\$([\d.]+)\)/);
            if (priceMatch) {
                totalPrice += parseFloat(priceMatch[1]);
            }
        });

        // Multiply by quantity
        const quantity = parseInt(modal.querySelector('.quantity').textContent);
        totalPrice *= quantity;

        // Update price display
        modal.querySelector('#customizationPrice').textContent = `$${totalPrice.toFixed(2)}`;
    }

    function addCustomizedItemToCart(menuItem, modal) {
        const quantity = parseInt(modal.querySelector('.quantity').textContent);
        const size = modal.querySelector('.option-btn.active').textContent.split(' (+')[0];
        const toppings = [];

        modal.querySelectorAll('input[type="checkbox"]:checked').forEach(checkbox => {
            toppings.push(checkbox.parentElement.textContent.split(' (+')[0]);
        });

        const specialInstructions = modal.querySelector('textarea').value;

        const cartItem = {
            id: Date.now(),
            menuItemId: menuItem.id,
            name: menuItem.name,
            price: parseFloat(modal.querySelector('#customizationPrice').textContent.replace('$', '')),
            quantity: quantity,
            image: menuItem.image,
            size: size,
            toppings: toppings,
            specialInstructions: specialInstructions
        };

        // Check if similar item already exists in cart
        const existingItemIndex = cart.findIndex(item =>
            item.menuItemId === cartItem.menuItemId &&
            item.size === cartItem.size &&
            JSON.stringify(item.toppings) === JSON.stringify(cartItem.toppings) &&
            item.specialInstructions === cartItem.specialInstructions
        );

        if (existingItemIndex !== -1) {
            cart[existingItemIndex].quantity += cartItem.quantity;
        } else {
            cart.push(cartItem);
        }

        updateCart();
    }

    function updateCart() {
        updateCartCount();
        renderCartItems();
        saveCartToLocalStorage();
    }

    function updateCartCount() {
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        document.querySelector('.cart-count').textContent = count;
    }

    function renderCartItems() {
        const cartItemsContainer = document.querySelector('.cart-items');
        const cartSummarySubtotal = document.querySelector('.cart-summary .subtotal');
        const cartSummaryTax = document.querySelector('.cart-summary .tax');
        const cartSummaryTotal = document.querySelector('.cart-summary .total-amount');

        cartItemsContainer.innerHTML = '';

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            cartSummarySubtotal.textContent = '$0.00';
            cartSummaryTax.textContent = '$0.00';
            cartSummaryTotal.textContent = '$0.00';
            return;
        }

        let subtotal = 0;

        cart.forEach(item => {
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.dataset.id = item.id;

            let optionsHTML = '';
            if (item.size) {
                optionsHTML += `<p><strong>Size:</strong> ${item.size}</p>`;
            }
            if (item.toppings.length > 0) {
                optionsHTML += `<p><strong>Toppings:</strong> ${item.toppings.join(', ')}</p>`;
            }
            if (item.specialInstructions) {
                optionsHTML += `<p><strong>Notes:</strong> ${item.specialInstructions}</p>`;
            }

            cartItemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-title">
                        <span class="cart-item-name">${item.name}</span>
                        <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div class="cart-item-options">${optionsHTML}</div>
                    <div class="cart-item-footer">
                        <div class="quantity-selector">
                            <button class="quantity-btn minus"><i class="fas fa-minus"></i></button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="quantity-btn plus"><i class="fas fa-plus"></i></button>
                        </div>
                        <span class="remove-item">Remove</span>
                    </div>
                </div>
            `;

            cartItemsContainer.appendChild(cartItemElement);

            // Add event listeners to quantity buttons
            const minusBtn = cartItemElement.querySelector('.quantity-btn.minus');
            const plusBtn = cartItemElement.querySelector('.quantity-btn.plus');
            const quantityDisplay = cartItemElement.querySelector('.quantity');
            const removeBtn = cartItemElement.querySelector('.remove-item');

            minusBtn.addEventListener('click', function () {
                if (item.quantity > 1) {
                    item.quantity--;
                    quantityDisplay.textContent = item.quantity;
                    updateCartItemPrice(cartItemElement, item);
                    updateCart();
                }
            });

            plusBtn.addEventListener('click', function () {
                item.quantity++;
                quantityDisplay.textContent = item.quantity;
                updateCartItemPrice(cartItemElement, item);
                updateCart();
            });

            removeBtn.addEventListener('click', function () {
                cart = cart.filter(cartItem => cartItem.id !== item.id);
                updateCart();
            });

            subtotal += item.price * item.quantity;
        });

        // Calculate totals
        const deliveryFee = 2.99;
        const tax = subtotal * 0.08; // 8% tax
        const total = subtotal + deliveryFee + tax;

        cartSummarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
        cartSummaryTax.textContent = `$${tax.toFixed(2)}`;
        cartSummaryTotal.textContent = `$${total.toFixed(2)}`;

        // Add event listener to checkout button
        const checkoutBtn = document.querySelector('.checkout-btn');
        checkoutBtn.onclick = function () {
            if (currentUser) {
                openModal(checkoutModal);
                renderCheckoutItems();
            } else {
                closeModal(cartSidebar);
                openModal(loginModal);
            }
        };
    }

    function updateCartItemPrice(cartItemElement, item) {
        const priceElement = cartItemElement.querySelector('.cart-item-price');
        priceElement.textContent = `$${(item.price * item.quantity).toFixed(2)}`;
    }

    function saveCartToLocalStorage() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function renderCheckoutItems() {
        const orderItemsContainer = document.querySelector('#reviewStep .order-items');
        orderItemsContainer.innerHTML = '';

        let subtotal = 0;

        cart.forEach(item => {
            const orderItemElement = document.createElement('div');
            orderItemElement.className = 'order-item';

            let optionsHTML = '';
            if (item.size) {
                optionsHTML += `<p><strong>Size:</strong> ${item.size}</p>`;
            }
            if (item.toppings.length > 0) {
                optionsHTML += `<p><strong>Toppings:</strong> ${item.toppings.join(', ')}</p>`;
            }

            orderItemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="order-item-img">
                <div class="order-item-details">
                    <div class="order-item-title">
                        <span class="order-item-name">${item.name}</span>
                        <span class="order-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div class="order-item-options">${optionsHTML}</div>
                    <p class="order-item-quantity">Quantity: ${item.quantity}</p>
                </div>
            `;

            orderItemsContainer.appendChild(orderItemElement);
            subtotal += item.price * item.quantity;
        });

        // Update order totals
        const deliveryOption = document.querySelector('input[name="deliveryOption"]:checked').value;
        let deliveryFee = 2.99;
        if (deliveryOption === 'express') {
            deliveryFee = 4.99;
        } else if (deliveryOption === 'pickup') {
            deliveryFee = 0;
        }

        const tax = subtotal * 0.08;
        const total = subtotal + deliveryFee + tax;

        document.querySelector('#reviewStep .subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.querySelector('#reviewStep .delivery-fee').textContent = `$${deliveryFee.toFixed(2)}`;
        document.querySelector('#reviewStep .tax').textContent = `$${tax.toFixed(2)}`;
        document.querySelector('#reviewStep .total').textContent = `$${total.toFixed(2)}`;
    }

    function navigateCheckoutStep(step) {
        checkoutSteps.forEach(s => s.classList.remove('active'));
        document.getElementById(`${step}Step`).classList.add('active');

        // Update step indicators
        document.querySelectorAll('.checkout-steps .step').forEach(s => {
            s.classList.remove('active');
            if (parseInt(s.dataset.step) <= parseInt(step)) {
                s.classList.add('active');
            }
        });
    }

    function confirmOrder() {
        closeModal(checkoutModal);
        openModal(confirmationModal);

        // Clear cart
        cart = [];
        updateCart();
    }

    function startVoiceRecognition() {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new webkitSpeechRecognition();
            recognition.lang = 'en-US';
            recognition.interimResults = false;

            recognition.onstart = function () {
                voiceSearch.innerHTML = '<i class="fas fa-microphone-slash"></i>';
                searchInput.placeholder = 'Listening...';
            };

            recognition.onresult = function (event) {
                const transcript = event.results[0][0].transcript;
                searchInput.value = transcript;
                searchInput.focus();
                filterMenuBySearch(transcript);
            };

            recognition.onerror = function (event) {
                console.error('Voice recognition error', event.error);
                voiceSearch.innerHTML = '<i class="fas fa-microphone"></i>';
                searchInput.placeholder = 'Search for dishes or restaurants...';
            };

            recognition.onend = function () {
                voiceSearch.innerHTML = '<i class="fas fa-microphone"></i>';
                searchInput.placeholder = 'Search for dishes or restaurants...';
            };

            recognition.start();
        } else {
            alert('Voice recognition is not supported in your browser.');
        }
    }

    function filterMenuBySearch(query) {
        const searchTerm = query.toLowerCase();
        const menuItems = document.querySelectorAll('.menu-item');

        menuItems.forEach(item => {
            const name = item.querySelector('h4').textContent.toLowerCase();
            const desc = item.querySelector('.menu-item-desc').textContent.toLowerCase();

            if (name.includes(searchTerm) || desc.includes(searchTerm)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // Search functionality
    searchInput.addEventListener('input', function () {
        filterMenuBySearch(this.value);
    });
});