// State Management
const state = {
    menuItems: [],
    categories: [],
    basket: [],
    currentCategory: 'all',
    searchQuery: '',
    activeFilters: new Set(),
    orderType: 'dine-in', // 'dine-in', 'delivery', 'pickup'
    user: null,
    theme: 'light'
};

// DOM Elements
const elements = {
    // Navigation
    nav: document.querySelector('.main-nav'),
    navLinks: document.querySelectorAll('.nav-links a'),
    userMenuBtn: document.querySelector('.user-menu-btn'),
    userDropdown: document.querySelector('.dropdown-menu'),
    themeToggle: document.querySelector('.theme-toggle'),

    // Hero Section
    heroSection: document.querySelector('.hero-section'),
    heroActions: document.querySelector('.hero-actions'),

    // Search and Filter
    searchInput: document.querySelector('.search-box input'),
    filterButtons: document.querySelectorAll('.filter-btn'),
    categoryTabs: document.querySelectorAll('.category-tab'),

    // Menu Items
    menuItemsContainer: document.querySelector('.menu-items-container'),
    dietaryPreferences: document.querySelector('.preference-tags'),

    // Basket
    basketBtn: document.querySelector('.basket-btn'),
    basketSidebar: document.querySelector('.basket-sidebar'),
    basketItems: document.querySelector('.basket-items'),
    basketSummary: document.querySelector('.basket-summary'),
    orderTypeBtns: document.querySelectorAll('.order-type-btn'),

    // Modals
    modals: document.querySelectorAll('.modal'),
    closeModalBtns: document.querySelectorAll('.close-modal'),
    reservationForm: document.querySelector('#reservationForm'),
    itemDetailModal: document.querySelector('#itemDetailModal')
};

// Event Listeners
function initializeEventListeners() {
    // Navigation
    elements.navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    elements.userMenuBtn?.addEventListener('click', toggleUserMenu);
    elements.themeToggle?.addEventListener('click', toggleTheme);

    // Search and Filter
    elements.searchInput?.addEventListener('input', handleSearch);
    elements.filterButtons?.forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });
    elements.categoryTabs?.forEach(tab => {
        tab.addEventListener('click', handleCategoryChange);
    });

    // Basket
    elements.basketBtn?.addEventListener('click', toggleBasket);
    elements.orderTypeBtns?.forEach(btn => {
        btn.addEventListener('click', handleOrderTypeChange);
    });

    // Modals
    elements.closeModalBtns?.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    elements.reservationForm?.addEventListener('submit', handleReservation);
    elements.itemDetailModal?.addEventListener('click', handleItemDetail);

    // Close dropdowns when clicking outside
    document.addEventListener('click', handleOutsideClick);
}

// Navigation Handlers
function handleNavigation(e) {
    e.preventDefault();
    const target = e.target.getAttribute('href');

    // Update active state
    elements.navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === target) {
            link.classList.add('active');
        }
    });

    // Handle navigation logic
    switch (target) {
        case '#menu':
            showMenuSection();
            break;
        case '#reservations':
            showReservationModal();
            break;
        case '#orders':
            showOrdersSection();
            break;
        case '#account':
            showAccountSection();
            break;
    }
}

function toggleUserMenu() {
    elements.userDropdown?.classList.toggle('active');
}

function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('theme', state.theme);
}

// Search and Filter Handlers
function handleSearch(e) {
    state.searchQuery = e.target.value.toLowerCase();
    updateMenuDisplay();
}

function handleFilter(e) {
    const filter = e.target.dataset.filter;
    if (state.activeFilters.has(filter)) {
        state.activeFilters.delete(filter);
        e.target.classList.remove('active');
    } else {
        state.activeFilters.add(filter);
        e.target.classList.add('active');
    }
    updateMenuDisplay();
}

function handleCategoryChange(e) {
    const category = e.target.dataset.category;
    state.currentCategory = category;

    elements.categoryTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.category === category) {
            tab.classList.add('active');
        }
    });

    updateMenuDisplay();
}

// Menu Display
function updateMenuDisplay() {
    const filteredItems = state.menuItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(state.searchQuery);
        const matchesCategory = state.currentCategory === 'all' || item.category === state.currentCategory;
        const matchesFilters = state.activeFilters.size === 0 ||
            Array.from(state.activeFilters).every(filter => item.tags.includes(filter));

        return matchesSearch && matchesCategory && matchesFilters;
    });

    renderMenuItems(filteredItems);
}

function renderMenuItems(items) {
    if (!elements.menuItemsContainer) return;

    elements.menuItemsContainer.innerHTML = items.map(item => `
        <div class="menu-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="menu-item-image">
            <div class="menu-item-content">
                <h3 class="menu-item-title">${item.name}</h3>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-meta">
                    <span>${item.calories} cal</span>
                    <span>${item.prepTime} min</span>
                </div>
                <div class="menu-item-actions">
                    <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                    <button class="btn primary add-to-basket" data-id="${item.id}">
                        Add to Basket
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Add event listeners to new buttons
    document.querySelectorAll('.add-to-basket').forEach(btn => {
        btn.addEventListener('click', handleAddToBasket);
    });
}

// Basket Handlers
function handleAddToBasket(e) {
    const itemId = e.target.dataset.id;
    const item = state.menuItems.find(item => item.id === itemId);

    if (!item) return;

    const existingItem = state.basket.find(basketItem => basketItem.id === itemId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        state.basket.push({
            ...item,
            quantity: 1
        });
    }

    updateBasketDisplay();
    showToast('Item added to basket', 'success');
}

function updateBasketDisplay() {
    if (!elements.basketItems || !elements.basketSummary) return;

    // Update basket items
    elements.basketItems.innerHTML = state.basket.map(item => `
        <div class="basket-item">
            <img src="${item.image}" alt="${item.name}" class="basket-item-image">
            <div class="basket-item-details">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)}</p>
                <div class="basket-item-actions">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    <button class="remove-btn" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Update summary
    const subtotal = state.basket.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    elements.basketSummary.innerHTML = `
        <div class="summary-row">
            <span>Subtotal</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Tax</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="summary-row total">
            <span>Total</span>
            <span>$${total.toFixed(2)}</span>
        </div>
        <button class="btn primary checkout-btn" ${state.basket.length === 0 ? 'disabled' : ''}>
            Proceed to Checkout
        </button>
    `;

    // Update basket count
    const basketCount = state.basket.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.basket-count').textContent = basketCount;

    // Add event listeners
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', handleQuantityChange);
    });

    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', handleRemoveItem);
    });

    document.querySelector('.checkout-btn')?.addEventListener('click', handleCheckout);
}

function handleQuantityChange(e) {
    const itemId = e.target.dataset.id;
    const item = state.basket.find(item => item.id === itemId);

    if (!item) return;

    if (e.target.classList.contains('increase')) {
        item.quantity += 1;
    } else if (e.target.classList.contains('decrease')) {
        item.quantity -= 1;
        if (item.quantity === 0) {
            state.basket = state.basket.filter(i => i.id !== itemId);
        }
    }

    updateBasketDisplay();
}

function handleRemoveItem(e) {
    const itemId = e.target.dataset.id;
    state.basket = state.basket.filter(item => item.id !== itemId);
    updateBasketDisplay();
    showToast('Item removed from basket', 'success');
}

function handleOrderTypeChange(e) {
    const type = e.target.dataset.type;
    state.orderType = type;

    elements.orderTypeBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });
}

// Modal Handlers
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal() {
    elements.modals.forEach(modal => {
        modal.classList.remove('active');
    });
}

function handleReservation(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const reservationData = Object.fromEntries(formData.entries());

    // Handle reservation logic here
    console.log('Reservation data:', reservationData);

    showToast('Reservation submitted successfully', 'success');
    closeModal();
}

function handleItemDetail(e) {
    const itemId = e.target.closest('.menu-item')?.dataset.id;
    if (!itemId) return;

    const item = state.menuItems.find(item => item.id === itemId);
    if (!item) return;

    // Populate and show item detail modal
    const modal = document.getElementById('itemDetailModal');
    if (modal) {
        // Set basic item details
        modal.querySelector('.item-detail-image').src = item.image;
        modal.querySelector('.item-detail-title').textContent = item.name;
        modal.querySelector('.item-detail-description').textContent = item.description;
        modal.querySelector('.calories').textContent = `${item.calories} calories`;
        modal.querySelector('.prep-time').textContent = `${item.prepTime} min`;

        // Set size prices
        const sizePrices = {
            small: item.price * 0.8,
            medium: item.price,
            large: item.price * 1.2
        };

        modal.querySelectorAll('.size-option').forEach(option => {
            const size = option.querySelector('input').value;
            option.querySelector('.size-price').textContent = `$${sizePrices[size].toFixed(2)}`;
        });

        // Initialize quantity controls
        const quantityInput = modal.querySelector('.quantity-input');
        const decreaseBtn = modal.querySelector('.quantity-btn.decrease');
        const increaseBtn = modal.querySelector('.quantity-btn.increase');

        decreaseBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
                updateTotalPrice();
            }
        });

        increaseBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue < 10) {
                quantityInput.value = currentValue + 1;
                updateTotalPrice();
            }
        });

        quantityInput.addEventListener('change', updateTotalPrice);

        // Add event listeners for size selection
        modal.querySelectorAll('.size-option input').forEach(radio => {
            radio.addEventListener('change', updateTotalPrice);
        });

        // Add event listeners for combo options
        modal.querySelectorAll('.combo-item input').forEach(checkbox => {
            checkbox.addEventListener('change', updateTotalPrice);
        });

        // Add event listener for add to cart button
        const addToCartBtn = modal.querySelector('.add-to-cart-btn');
        addToCartBtn.addEventListener('click', () => {
            addItemToCart(item, modal);
        });

        // Initialize total price
        updateTotalPrice();

        showModal('itemDetailModal');
    }
}

function updateTotalPrice() {
    const modal = document.getElementById('itemDetailModal');
    if (!modal) return;

    const selectedSize = modal.querySelector('input[name="size"]:checked').value;
    const basePrice = parseFloat(modal.querySelector(`.size-option input[value="${selectedSize}"]`)
        .closest('.size-option')
        .querySelector('.size-price')
        .textContent.replace('$', ''));

    let totalPrice = basePrice;

    // Add combo items prices
    modal.querySelectorAll('.combo-item input:checked').forEach(checkbox => {
        const comboPrice = parseFloat(checkbox.closest('.combo-item')
            .querySelector('.combo-price')
            .textContent.replace('+$', ''));
        totalPrice += comboPrice;
    });

    // Multiply by quantity
    const quantity = parseInt(modal.querySelector('.quantity-input').value);
    totalPrice *= quantity;

    // Update total price display
    modal.querySelector('.total-price').textContent = `$${totalPrice.toFixed(2)}`;
}

function addItemToCart(item, modal) {
    const selectedSize = modal.querySelector('input[name="size"]:checked').value;
    const quantity = parseInt(modal.querySelector('.quantity-input').value);
    const specialInstructions = modal.querySelector('.special-instructions textarea').value;

    // Get selected combo items
    const comboItems = Array.from(modal.querySelectorAll('.combo-item input:checked'))
        .map(checkbox => ({
            name: checkbox.closest('.combo-item').querySelector('.combo-label').textContent,
            price: parseFloat(checkbox.closest('.combo-item')
                .querySelector('.combo-price')
                .textContent.replace('+$', ''))
        }));

    // Calculate total price
    const basePrice = parseFloat(modal.querySelector(`.size-option input[value="${selectedSize}"]`)
        .closest('.size-option')
        .querySelector('.size-price')
        .textContent.replace('$', ''));

    const comboTotal = comboItems.reduce((sum, combo) => sum + combo.price, 0);
    const totalPrice = (basePrice + comboTotal) * quantity;

    // Create cart item object
    const cartItem = {
        id: `${item.id}-${selectedSize}-${Date.now()}`,
        name: item.name,
        size: selectedSize,
        quantity: quantity,
        basePrice: basePrice,
        comboItems: comboItems,
        specialInstructions: specialInstructions,
        totalPrice: totalPrice,
        image: item.image
    };

    // Add to basket
    state.basket.push(cartItem);
    updateBasketDisplay();
    showToast('Item added to basket', 'success');
    closeModal();
}

// Utility Functions
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    document.querySelector('.toast-container').appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function handleOutsideClick(e) {
    // Close user dropdown
    if (!e.target.closest('.user-menu-btn') && !e.target.closest('.dropdown-menu')) {
        elements.userDropdown?.classList.remove('active');
    }

    // Close basket sidebar
    if (!e.target.closest('.basket-btn') && !e.target.closest('.basket-sidebar')) {
        elements.basketSidebar?.classList.remove('active');
    }
}

// Initialize
function initialize() {
    // Load theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        state.theme = savedTheme;
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    // Load menu data
    fetchMenuData().then(data => {
        state.menuItems = data;
        updateMenuDisplay();
    });

    // Initialize event listeners
    initializeEventListeners();
}

// Fetch menu data
async function fetchMenuData() {
    // This would typically be an API call
    // For now, return mock data
    return [
        {
            id: '1',
            name: 'Classic Burger',
            description: 'Juicy beef patty with fresh vegetables and special sauce',
            price: 12.99,
            category: 'main',
            image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',
            calories: 650,
            prepTime: 15,
            tags: ['beef', 'gluten-free']
        },
        // Add more menu items here
    ];
}

// Start the application
document.addEventListener('DOMContentLoaded', initialize);
