// State Management
const state = {
    menuItems: [],
    categories: [],
    cart: [],
    currentCategory: 'offers',
    user: null,
    language: 'en'
};

// DOM Elements
const elements = {
    // Header
    header: document.querySelector('.main-header'),
    navLinks: document.querySelectorAll('.nav-links a'),
    langBtn: document.querySelector('.lang-btn'),
    cartBtn: document.querySelector('.cart-btn'),
    loginBtn: document.querySelector('.login-btn'),
    cartCount: document.querySelector('.cart-count'),

    // Menu Categories
    categoryBtns: document.querySelectorAll('.category-btn'),
    menuContainer: document.querySelector('.menu-container'),

    // Cart
    cartSidebar: document.querySelector('.cart-sidebar'),
    closeCartBtn: document.querySelector('.close-cart'),
    cartItems: document.querySelector('.cart-items'),
    cartSummary: document.querySelector('.cart-summary'),

    // Modals
    itemModal: document.querySelector('.item-modal'),
    loginModal: document.querySelector('.login-modal'),
    closeModalBtns: document.querySelectorAll('.close-modal'),
    loginForm: document.querySelector('.login-form')
};

// Menu Data
const menuData = {
    offers: [
        {
            id: 'real-tasty-offer',
            name: 'Real Tasty Offer',
            price: 139.00,
            image: 'images/real-tasty-offer.jpg',
            description: 'Our signature burger with special sauce and premium ingredients',
            category: 'offers',
            isNew: false
        },
        {
            id: 'super-140g',
            name: 'Super 140g',
            price: 119.00,
            image: 'images/super-140g.jpg',
            description: '140g beef patty with cheese and special sauce',
            category: 'offers',
            isNew: false
        },
        // Add more offers...
    ],
    'burger-meals': [
        {
            id: 'black-truffle-meal',
            name: 'Black Truffle Meal',
            price: 258.00,
            image: 'images/black-truffle-meal.jpg',
            description: 'Premium black truffle burger with fries and drink',
            category: 'burger-meals',
            isNew: true,
            variants: [
                { name: 'Regular', price: 258.00 },
                { name: 'Large', price: 298.00 }
            ]
        },
        // Add more burger meals...
    ],
    // Add more categories...
};

// Initialize
function initialize() {
    loadMenuData();
    setupEventListeners();
    updateCartCount();
}

// Load Menu Data
function loadMenuData() {
    // In a real application, this would be an API call
    state.menuItems = Object.values(menuData).flat();
    state.categories = Object.keys(menuData);
    renderMenuItems(state.currentCategory);
}

// Event Listeners
function setupEventListeners() {
    // Category Buttons
    elements.categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            setActiveCategory(category);
            renderMenuItems(category);
        });
    });

    // Cart Button
    elements.cartBtn.addEventListener('click', toggleCart);
    elements.closeCartBtn.addEventListener('click', toggleCart);

    // Login Button
    elements.loginBtn.addEventListener('click', showLoginModal);

    // Close Modal Buttons
    elements.closeModalBtns.forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    // Login Form
    elements.loginForm.addEventListener('submit', handleLogin);

    // Language Button
    elements.langBtn.addEventListener('click', toggleLanguage);
}

// Menu Rendering
function renderMenuItems(category) {
    const items = state.menuItems.filter(item => item.category === category);
    elements.menuContainer.innerHTML = items.map(item => `
        <div class="menu-item" data-id="${item.id}">
            ${item.isNew ? '<span class="new-badge">New</span>' : ''}
            <img src="${item.image}" alt="${item.name}" class="menu-item-image">
            <div class="menu-item-content">
                <h3 class="menu-item-title">${item.name}</h3>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-price">${item.price.toFixed(2)} EGP</div>
                <button class="add-to-cart-btn" onclick="showItemDetails('${item.id}')">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Category Management
function setActiveCategory(category) {
    state.currentCategory = category;
    elements.categoryBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });
}

// Cart Management
function toggleCart() {
    elements.cartSidebar.classList.toggle('active');
}

function updateCart() {
    renderCartItems();
    updateCartCount();
    updateCartSummary();
}

function renderCartItems() {
    elements.cartItems.innerHTML = state.cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>${item.variant || ''}</p>
                <div class="cart-item-price">${item.price.toFixed(2)} EGP</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" onclick="updateItemQuantity('${item.id}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn increase" onclick="updateItemQuantity('${item.id}', 1)">+</button>
                </div>
            </div>
            <button class="remove-item" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function updateCartCount() {
    const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    elements.cartCount.textContent = count;
}

function updateCartSummary() {
    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal > 0 ? 15.00 : 0;
    const total = subtotal + deliveryFee;

    elements.cartSummary.innerHTML = `
        <div class="subtotal">
            <span>Subtotal:</span>
            <span class="amount">${subtotal.toFixed(2)} EGP</span>
        </div>
        <div class="delivery-fee">
            <span>Delivery Fee:</span>
            <span class="amount">${deliveryFee.toFixed(2)} EGP</span>
        </div>
        <div class="total">
            <span>Total:</span>
            <span class="amount">${total.toFixed(2)} EGP</span>
        </div>
        <button class="checkout-btn" ${state.cart.length === 0 ? 'disabled' : ''}>
            Complete Your Order & Gain XP
        </button>
    `;
}

// Item Details Modal
function showItemDetails(itemId) {
    const item = state.menuItems.find(item => item.id === itemId);
    if (!item) return;

    const modal = elements.itemModal;
    modal.querySelector('.item-image img').src = item.image;
    modal.querySelector('.item-name').textContent = item.name;
    modal.querySelector('.item-description').textContent = item.description;
    modal.querySelector('.item-price').textContent = `${item.price.toFixed(2)} EGP`;

    // Render variants if available
    const variantsContainer = modal.querySelector('.options-grid');
    if (item.variants) {
        variantsContainer.innerHTML = item.variants.map(variant => `
            <label class="variant-option">
                <input type="radio" name="variant" value="${variant.name}" 
                    ${variant.name === 'Regular' ? 'checked' : ''}>
                <span class="variant-name">${variant.name}</span>
                <span class="variant-price">${variant.price.toFixed(2)} EGP</span>
            </label>
        `).join('');
    } else {
        variantsContainer.innerHTML = '';
    }

    // Add event listeners for quantity and add-ons
    setupItemModalListeners(item);
    modal.classList.add('active');
}

function setupItemModalListeners(item) {
    const modal = elements.itemModal;
    const quantityInput = modal.querySelector('.quantity-input');
    const decreaseBtn = modal.querySelector('.quantity-btn.decrease');
    const increaseBtn = modal.querySelector('.quantity-btn.increase');
    const addToCartBtn = modal.querySelector('.add-to-cart-btn');

    decreaseBtn.onclick = () => {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue > 1) {
            quantityInput.value = currentValue - 1;
            updateModalTotal();
        }
    };

    increaseBtn.onclick = () => {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue < 10) {
            quantityInput.value = currentValue + 1;
            updateModalTotal();
        }
    };

    quantityInput.onchange = updateModalTotal;

    addToCartBtn.onclick = () => {
        addToCart(item, modal);
    };
}

function updateModalTotal() {
    const modal = elements.itemModal;
    const quantity = parseInt(modal.querySelector('.quantity-input').value);
    const selectedVariant = modal.querySelector('input[name="variant"]:checked');
    const basePrice = selectedVariant ?
        parseFloat(selectedVariant.closest('.variant-option').querySelector('.variant-price').textContent) :
        parseFloat(modal.querySelector('.item-price').textContent);

    const total = basePrice * quantity;
    modal.querySelector('.total-amount').textContent = `${total.toFixed(2)} EGP`;
}

function addToCart(item, modal) {
    const quantity = parseInt(modal.querySelector('.quantity-input').value);
    const selectedVariant = modal.querySelector('input[name="variant"]:checked');
    const variant = selectedVariant ? selectedVariant.value : null;
    const price = selectedVariant ?
        parseFloat(selectedVariant.closest('.variant-option').querySelector('.variant-price').textContent) :
        item.price;

    const cartItem = {
        id: `${item.id}-${Date.now()}`,
        name: item.name,
        variant: variant,
        price: price,
        quantity: quantity,
        image: item.image
    };

    state.cart.push(cartItem);
    updateCart();
    closeModals();
    showToast('Item added to cart');
}

// Cart Item Management
function updateItemQuantity(itemId, change) {
    const item = state.cart.find(item => item.id === itemId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        updateCart();
    }
}

function removeFromCart(itemId) {
    state.cart = state.cart.filter(item => item.id !== itemId);
    updateCart();
    showToast('Item removed from cart');
}

// Modal Management
function closeModals() {
    elements.itemModal.classList.remove('active');
    elements.loginModal.classList.remove('active');
}

function showLoginModal() {
    elements.loginModal.classList.add('active');
}

// Login Management
function handleLogin(e) {
    e.preventDefault();
    const username = e.target.querySelector('#username').value;
    const password = e.target.querySelector('#password').value;

    // In a real application, this would be an API call
    console.log('Login attempt:', { username, password });
    closeModals();
    showToast('Login successful');
}

// Language Management
function toggleLanguage() {
    state.language = state.language === 'en' ? 'ar' : 'en';
    elements.langBtn.textContent = state.language.toUpperCase();
    // In a real application, this would trigger a language change
}

// Utility Functions
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', initialize); 