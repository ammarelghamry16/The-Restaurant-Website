document.addEventListener('DOMContentLoaded', function () {
    // Add scroll handling for categories navigation
    let lastScrollTop = 0;
    const categoriesNav = document.querySelector('.categories');

    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > lastScrollTop) {
            // Scrolling down
            categoriesNav.style.transform = 'translateY(-100%)';
        } else {
            // Scrolling up
            categoriesNav.style.transform = 'translateY(0)';
        }

        lastScrollTop = scrollTop;
    });

    // DOM Elements
    const categoryBtns = document.querySelectorAll('.category-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    const cartToggle = document.getElementById('cartToggle');
    const cartContainer = document.getElementById('cartContainer');
    const closeCart = document.getElementById('closeCart');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const previewModal = document.getElementById('previewModal');
    const closePreview = document.getElementById('closePreview');
    const previewImage = previewModal.querySelector('.preview-image img');
    const previewTitle = previewModal.querySelector('.preview-title');
    const previewDescription = previewModal.querySelector('.preview-description');
    const comboItemsContainer = document.getElementById('comboItemsContainer');
    const regularOptions = document.getElementById('regularOptions');
    const regularExtras = document.getElementById('regularExtras');
    const sizeOptions = document.getElementById('sizeOptions');
    const extraOptions = document.getElementById('extraOptions');
    const previewPrice = document.getElementById('previewPrice');
    const addToCartPreview = document.getElementById('addToCartPreview');

    // Cart state
    let cart = [];

    // Current item being previewed
    let currentItem = null;
    let currentBasePrice = 0;
    let currentSize = null;
    let currentExtras = [];
    let currentCombo = false;
    let currentDrink = 'Cola';

    // Helper function to round to nearest "x9", reduce by 200, and ensure max price
    function calculatePrice(usdPrice) {
        const egpPrice = Math.round(usdPrice * 49.67);
        // Reduce by 200 EGP
        const reducedPrice = Math.max(egpPrice - 200, 0);
        // Round to nearest "x9"
        const roundedPrice = Math.floor(reducedPrice / 10) * 10 - 1;
        // Ensure price doesn't exceed 400
        return Math.min(roundedPrice, 399);
    }

    function calculateDiscountedPrice(originalPrice, discountPercent) {
        const discount = (originalPrice * discountPercent) / 100;
        return Math.round(originalPrice - discount);
    }

    // Item data with sizes and extras
    const menuItemData = {
        '1': {
            name: 'Bruschetta',
            description: 'Toasted bread topped with tomatoes, garlic, and fresh basil',
            basePrice: 249,
            specialOffer: {
                discount: 20, // 20% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.5,
                count: 128,
                stars: '⭐⭐⭐⭐½'
            },
            badges: ['new'],
            tags: ['Italian', 'Vegetarian', 'Gluten-Free Option'],
            dietary: ['vegetarian', 'nut-free'],
            ingredients: ['Fresh tomatoes', 'basil', 'garlic', 'olive oil', 'balsamic glaze'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 50 }
            ],
            extras: [
                { name: 'Extra Cheese', price: 20 },
                { name: 'Add Olives', price: 15 },
                { name: 'Add Prosciutto', price: 30 }
            ]
        },
        '2': {
            name: 'Caesar Salad',
            description: 'Romaine lettuce, croutons, parmesan cheese with Caesar dressing',
            basePrice: 299,
            specialOffer: {
                discount: 30, // 30% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.3,
                count: 95,
                stars: '⭐⭐⭐⭐'
            },
            badges: ['popular'],
            tags: ['Classic', 'Healthy', 'Gluten-Free Option'],
            dietary: ['vegetarian', 'gluten-free'],
            ingredients: ['Romaine lettuce', 'parmesan', 'croutons', 'Caesar dressing'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 40 }
            ],
            extras: [
                { name: 'Grilled Chicken', price: 30 },
                { name: 'Shrimp', price: 40 },
                { name: 'Extra Dressing', price: 10 }
            ]
        },
        '3': {
            name: 'Spaghetti Carbonara',
            description: 'Classic Italian pasta with eggs, cheese, pancetta, and black pepper',
            basePrice: 299,
            specialOffer: {
                discount: 40, // 40% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.7,
                count: 156,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['special', 'popular'],
            tags: ['Italian', 'Creamy', 'Signature'],
            dietary: ['contains-dairy', 'contains-eggs'],
            ingredients: ['Spaghetti', 'pancetta', 'eggs', 'parmesan', 'black pepper'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 40 }
            ],
            extras: [
                { name: 'Extra Cheese', price: 15 },
                { name: 'Add Mushrooms', price: 20 },
                { name: 'Add Bacon', price: 25 }
            ]
        },
        '4': {
            name: 'Grilled Salmon',
            description: 'Fresh Atlantic salmon with lemon butter sauce and seasonal vegetables',
            basePrice: 349,
            specialOffer: {
                discount: 50, // 50% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.8,
                count: 203,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['special', 'healthy'],
            tags: ['Seafood', 'Healthy', 'Omega-3'],
            dietary: ['gluten-free', 'dairy-free'],
            ingredients: ['Atlantic salmon', 'lemon butter sauce', 'seasonal vegetables'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 50 }
            ],
            extras: [
                { name: 'Extra Vegetables', price: 20 },
                { name: 'Add Asparagus', price: 25 },
                { name: 'Double Sauce', price: 15 }
            ]
        },
        '5': {
            name: 'Beef Burger',
            description: 'Juicy beef patty with cheese, lettuce, tomato, and special sauce',
            basePrice: 199,
            specialOffer: {
                discount: 30, // 30% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.6,
                count: 312,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['popular', 'spicy'],
            tags: ['American', 'Juicy', 'Signature'],
            dietary: ['contains-dairy'],
            ingredients: ['Angus beef', 'cheddar cheese', 'special sauce', 'fresh vegetables'],
            sizes: [
                { name: 'Single', price: 0 },
                { name: 'Double', price: 40 }
            ],
            extras: [
                { name: 'Bacon', price: 25 },
                { name: 'Avocado', price: 20 },
                { name: 'Fried Egg', price: 15 },
                { name: 'Extra Cheese', price: 15 }
            ]
        },
        '6': {
            name: 'Tiramisu',
            description: 'Classic Italian dessert with layers of coffee-soaked ladyfingers and mascarpone cream',
            basePrice: 149,
            specialOffer: {
                discount: 20, // 20% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.4,
                count: 178,
                stars: '⭐⭐⭐⭐'
            },
            badges: ['special'],
            tags: ['Italian', 'Dessert', 'Signature'],
            dietary: ['contains-dairy', 'contains-eggs'],
            ingredients: ['Ladyfingers', 'mascarpone', 'coffee', 'cocoa powder'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 30 }
            ],
            extras: [
                { name: 'Extra Cream', price: 15 },
                { name: 'Chocolate Sauce', price: 10 }
            ]
        },
        '7': {
            name: 'Chocolate Lava Cake',
            description: 'Warm chocolate cake with a molten center, served with vanilla ice cream',
            basePrice: 149,
            specialOffer: {
                discount: 40, // 40% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.9,
                count: 245,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['popular', 'special'],
            tags: ['Dessert', 'Chocolate', 'Signature'],
            dietary: ['contains-dairy', 'contains-eggs'],
            ingredients: ['Dark chocolate', 'butter', 'eggs', 'vanilla ice cream'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 30 }
            ],
            extras: [
                { name: 'Extra Ice Cream', price: 20 },
                { name: 'Caramel Sauce', price: 10 },
                { name: 'Whipped Cream', price: 10 }
            ]
        },
        '8': {
            name: 'Fresh Lemonade',
            description: 'Homemade lemonade with fresh lemons and a hint of mint',
            basePrice: 49,
            specialOffer: {
                discount: 30, // 30% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.2,
                count: 89,
                stars: '⭐⭐⭐⭐'
            },
            badges: ['new'],
            tags: ['Drinks', 'Refreshing', 'Homemade'],
            dietary: ['vegan', 'gluten-free'],
            ingredients: ['Fresh lemons', 'mint', 'honey', 'sparkling water'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 20 }
            ],
            extras: [
                { name: 'Extra Mint', price: 10 },
                { name: 'Add Strawberries', price: 15 }
            ]
        },
        '9': {
            name: 'Iced Coffee',
            description: 'Cold brew coffee with milk and your choice of syrup',
            basePrice: 49,
            specialOffer: {
                discount: 20, // 20% off
                validUntil: '2024-12-31'
            },
            rating: {
                average: 4.1,
                count: 76,
                stars: '⭐⭐⭐⭐'
            },
            badges: ['popular'],
            tags: ['Drinks', 'Coffee', 'Refreshing'],
            dietary: ['contains-dairy'],
            ingredients: ['Cold brew coffee', 'milk', 'choice of syrup'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 20 }
            ],
            extras: [
                { name: 'Vanilla Syrup', price: 10 },
                { name: 'Caramel Syrup', price: 10 },
                { name: 'Extra Shot', price: 15 }
            ]
        },
        '10': {
            name: 'Family Feast',
            description: 'Perfect for 4 people: 2 Large Pizzas, 1 Family Caesar Salad, 4 Drinks, and 1 Large Tiramisu',
            basePrice: 399,
            rating: {
                average: 4.8,
                count: 156,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['special', 'popular'],
            tags: ['Combo', 'Family', 'Value'],
            dietary: ['contains-dairy'],
            ingredients: ['Various ingredients based on selection'],
            comboItems: [
                {
                    name: 'Large Pizza',
                    quantity: 2,
                    extras: [
                        { name: 'Extra Cheese', price: 20 },
                        { name: 'Extra Toppings', price: 30 },
                        { name: 'Stuffed Crust', price: 40 }
                    ]
                },
                {
                    name: 'Family Caesar Salad',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Dressing', price: 10 },
                        { name: 'Add Grilled Chicken', price: 30 },
                        { name: 'Add Shrimp', price: 40 }
                    ]
                },
                {
                    name: 'Drinks',
                    quantity: 4,
                    extras: [
                        { name: 'Upgrade to Premium', price: 15 },
                        { name: 'Add Ice', price: 0 },
                        { name: 'Extra Refill', price: 10 }
                    ]
                },
                {
                    name: 'Large Tiramisu',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Cream', price: 15 },
                        { name: 'Chocolate Sauce', price: 10 }
                    ]
                }
            ]
        },
        '11': {
            name: 'Burger Combo',
            description: 'Double Beef Burger with Fries, Drink, and Chocolate Lava Cake',
            basePrice: 199,
            rating: {
                average: 4.7,
                count: 189,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['popular', 'special'],
            tags: ['Combo', 'American', 'Value'],
            dietary: ['contains-dairy'],
            ingredients: ['Angus beef', 'fries', 'drink', 'chocolate cake'],
            comboItems: [
                {
                    name: 'Double Beef Burger',
                    quantity: 1,
                    extras: [
                        { name: 'Bacon', price: 25 },
                        { name: 'Avocado', price: 20 },
                        { name: 'Extra Cheese', price: 15 },
                        { name: 'Fried Egg', price: 15 }
                    ]
                },
                {
                    name: 'Fries',
                    quantity: 1,
                    extras: [
                        { name: 'Cheese Fries', price: 20 },
                        { name: 'Spicy Fries', price: 15 },
                        { name: 'Extra Large', price: 20 }
                    ]
                },
                {
                    name: 'Drink',
                    quantity: 1,
                    extras: [
                        { name: 'Upgrade to Large', price: 15 },
                        { name: 'Add Ice', price: 0 },
                        { name: 'Extra Refill', price: 10 }
                    ]
                },
                {
                    name: 'Chocolate Lava Cake',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Ice Cream', price: 20 },
                        { name: 'Caramel Sauce', price: 10 },
                        { name: 'Whipped Cream', price: 10 }
                    ]
                }
            ]
        },
        '12': {
            name: 'Pasta Feast',
            description: 'Large Spaghetti Carbonara, Caesar Salad, Garlic Bread, and 2 Drinks',
            basePrice: 249,
            rating: {
                average: 4.6,
                count: 134,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['special'],
            tags: ['Combo', 'Italian', 'Value'],
            dietary: ['contains-dairy', 'contains-eggs'],
            ingredients: ['Spaghetti', 'salad ingredients', 'garlic bread'],
            comboItems: [
                {
                    name: 'Large Spaghetti Carbonara',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Cheese', price: 15 },
                        { name: 'Add Mushrooms', price: 20 },
                        { name: 'Add Bacon', price: 25 }
                    ]
                },
                {
                    name: 'Caesar Salad',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Dressing', price: 10 },
                        { name: 'Add Grilled Chicken', price: 30 },
                        { name: 'Add Shrimp', price: 40 }
                    ]
                },
                {
                    name: 'Garlic Bread',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Garlic', price: 10 },
                        { name: 'Add Cheese', price: 15 },
                        { name: 'Extra Butter', price: 10 }
                    ]
                },
                {
                    name: 'Drinks',
                    quantity: 2,
                    extras: [
                        { name: 'Upgrade to Premium', price: 15 },
                        { name: 'Add Ice', price: 0 },
                        { name: 'Extra Refill', price: 10 }
                    ]
                }
            ]
        },
        '13': {
            name: 'Seafood Special',
            description: 'Grilled Salmon, Shrimp Caesar Salad, 2 Drinks, and Tiramisu',
            basePrice: 349,
            rating: {
                average: 4.9,
                count: 167,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['special', 'popular'],
            tags: ['Combo', 'Seafood', 'Premium'],
            dietary: ['contains-dairy'],
            ingredients: ['Salmon', 'shrimp', 'salad ingredients', 'tiramisu'],
            comboItems: [
                {
                    name: 'Grilled Salmon',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Vegetables', price: 20 },
                        { name: 'Double Sauce', price: 15 },
                        { name: 'Add Shrimp', price: 40 }
                    ]
                },
                {
                    name: 'Shrimp Caesar Salad',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Dressing', price: 10 },
                        { name: 'Extra Shrimp', price: 30 },
                        { name: 'Add Avocado', price: 20 }
                    ]
                },
                {
                    name: 'Drinks',
                    quantity: 2,
                    extras: [
                        { name: 'Upgrade to Premium', price: 15 },
                        { name: 'Add Ice', price: 0 },
                        { name: 'Extra Refill', price: 10 }
                    ]
                },
                {
                    name: 'Tiramisu',
                    quantity: 1,
                    extras: [
                        { name: 'Extra Cream', price: 15 },
                        { name: 'Chocolate Sauce', price: 10 }
                    ]
                }
            ]
        },
        '14': {
            name: 'Signature Grilled Salmon',
            description: 'Our award-winning salmon with lemon butter sauce, served with seasonal vegetables and truffle mashed potatoes',
            basePrice: 349,
            rating: {
                average: 4.8,
                count: 203,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['special', 'popular'],
            tags: ['Seafood', 'Signature', 'Premium'],
            dietary: ['gluten-free'],
            ingredients: ['Atlantic salmon', 'lemon butter sauce', 'truffle mashed potatoes', 'seasonal vegetables'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 50 }
            ],
            extras: [
                { name: 'Extra Vegetables', price: 20 },
                { name: 'Double Sauce', price: 15 },
                { name: 'Add Shrimp', price: 40 }
            ]
        },
        '15': {
            name: 'Truffle Carbonara',
            description: 'Elevated classic carbonara with black truffle, pancetta, and aged parmesan',
            basePrice: 299,
            rating: {
                average: 4.7,
                count: 156,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['special', 'new'],
            tags: ['Italian', 'Premium', 'Signature'],
            dietary: ['contains-dairy', 'contains-eggs'],
            ingredients: ['Spaghetti', 'black truffle', 'pancetta', 'aged parmesan'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 40 }
            ],
            extras: [
                { name: 'Extra Truffle', price: 30 },
                { name: 'Add Mushrooms', price: 20 },
                { name: 'Extra Parmesan', price: 15 }
            ]
        },
        '16': {
            name: 'Chocolate Lava Cake',
            description: 'Warm chocolate cake with a molten center, served with vanilla ice cream and fresh berries',
            basePrice: 149,
            rating: {
                average: 4.9,
                count: 245,
                stars: '⭐⭐⭐⭐⭐'
            },
            badges: ['popular', 'special'],
            tags: ['Dessert', 'Chocolate', 'Signature'],
            dietary: ['contains-dairy', 'contains-eggs'],
            ingredients: ['Dark chocolate', 'butter', 'eggs', 'vanilla ice cream', 'fresh berries'],
            sizes: [
                { name: 'Regular', price: 0 },
                { name: 'Large', price: 30 }
            ],
            extras: [
                { name: 'Extra Ice Cream', price: 20 },
                { name: 'Caramel Sauce', price: 10 },
                { name: 'Whipped Cream', price: 10 }
            ]
        }
    };

    // Update price display format
    function formatPrice(price) {
        return `${price.toLocaleString()} EGP`;
    }

    // Update the menu items HTML
    menuItems.forEach(item => {
        const id = item.dataset.id;
        const menuData = menuItemData[id];
        const priceElement = item.querySelector('.item-price');
        if (menuData) {
            if (menuData.specialOffer) {
                const discountedPrice = calculateDiscountedPrice(menuData.basePrice, menuData.specialOffer.discount);
                priceElement.innerHTML = `
                    <div class="price-container">
                        <span class="original-price">${formatPrice(menuData.basePrice)}</span>
                        <span class="discounted-price">${formatPrice(discountedPrice)}</span>
                        <span class="special-offer">${menuData.specialOffer.discount}% OFF</span>
                    </div>
                `;
            } else {
                priceElement.textContent = formatPrice(menuData.basePrice);
            }
        }
    });

    // Add click event listeners to menu items
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.id;
            console.log('Menu item clicked:', id); // Debug log
            openItemPreview(id);
        });
    });

    // Filter menu items by category
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active category button
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;
            console.log('Category selected:', category); // Debug log

            // Show/hide menu items based on category
            menuItems.forEach(item => {
                if (category === 'all' || item.dataset.category === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // Cart toggle functionality
    cartToggle.addEventListener('click', () => {
        console.log('Cart toggle clicked'); // Debug log
        cartContainer.classList.add('open');
        // Add a slight delay to ensure smooth animation
        setTimeout(() => {
            cartContainer.style.transform = 'translateY(0)';
        }, 10);
    });

    closeCart.addEventListener('click', () => {
        console.log('Close cart clicked'); // Debug log
        cartContainer.style.transform = 'translateY(100%)';
        setTimeout(() => {
            cartContainer.classList.remove('open');
        }, 300);
    });

    // Close preview modal
    closePreview.addEventListener('click', () => {
        console.log('Closing preview modal'); // Debug log
        previewModal.classList.remove('open');
        setTimeout(() => {
            previewModal.style.display = 'none';
        }, 300);
    });

    // Close modal when clicking outside
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) {
            console.log('Clicking outside modal'); // Debug log
            previewModal.classList.remove('open');
            setTimeout(() => {
                previewModal.style.display = 'none';
            }, 300);
        }
    });

    // Update the openItemPreview function
    function openItemPreview(id) {
        console.log('Opening preview for item:', id); // Debug log
        currentItem = menuItemData[id];
        if (!currentItem) {
            console.error('Item not found:', id);
            return;
        }

        // Show modal first
        previewModal.style.display = 'flex';
        // Force a reflow
        previewModal.offsetHeight;
        // Add open class for animation
        previewModal.classList.add('open');

        currentBasePrice = currentItem.basePrice;
        currentSize = currentItem.sizes ? currentItem.sizes[0] : null;
        currentExtras = [];
        currentCombo = false;
        currentDrink = 'Cola';

        // Set modal content
        previewTitle.textContent = currentItem.name;
        previewDescription.textContent = currentItem.ingredients.join(', ');
        const itemImage = document.querySelector(`[data-id="${id}"] .item-image img`);
        if (itemImage) {
            previewImage.src = itemImage.src;
            previewImage.alt = currentItem.name;
        }

        // Handle combo items
        if (currentItem.comboItems) {
            // Show combo items container and hide regular options
            comboItemsContainer.style.display = 'block';
            regularOptions.style.display = 'none';
            regularExtras.style.display = 'none';

            // Clear previous combo items
            comboItemsContainer.innerHTML = '';

            // Add each combo item
            currentItem.comboItems.forEach((item, index) => {
                const itemSection = document.createElement('div');
                itemSection.className = 'combo-item-section';
                itemSection.innerHTML = `
                    <div class="combo-item-header">
                        <div class="combo-item-name">${item.name}</div>
                        <div class="combo-item-quantity">Quantity: ${item.quantity}</div>
                    </div>
                    <div class="combo-item-extras">
                        ${item.extras.map(extra => `
                            <div class="combo-extra-option" data-price="${extra.price}">
                                ${extra.name} (+${formatPrice(extra.price)})
                            </div>
                        `).join('')}
                    </div>
                `;

                // Add click handlers for extras
                itemSection.querySelectorAll('.combo-extra-option').forEach(option => {
                    option.addEventListener('click', () => {
                        option.classList.toggle('selected');
                        updatePreviewPrice();
                    });
                });

                comboItemsContainer.appendChild(itemSection);
            });
        } else {
            // Show regular options and hide combo items
            comboItemsContainer.style.display = 'none';
            regularOptions.style.display = 'block';
            regularExtras.style.display = 'block';

            // Create size options
            sizeOptions.innerHTML = '';
            currentItem.sizes.forEach((size, index) => {
                const sizeEl = document.createElement('div');
                sizeEl.className = `size-option ${index === 0 ? 'selected' : ''}`;
                sizeEl.textContent = `${size.name} ${size.price > 0 ? `(+${formatPrice(size.price)})` : ''}`;
                sizeEl.dataset.index = index;

                sizeEl.addEventListener('click', () => {
                    document.querySelectorAll('.size-option').forEach(opt => opt.classList.remove('selected'));
                    sizeEl.classList.add('selected');
                    currentSize = currentItem.sizes[sizeEl.dataset.index];
                    updatePreviewPrice();
                });

                sizeOptions.appendChild(sizeEl);
            });

            // Create extra options
            extraOptions.innerHTML = '';
            currentItem.extras.forEach((extra, index) => {
                const extraEl = document.createElement('div');
                extraEl.className = 'extra-option';
                extraEl.textContent = `${extra.name} (+${formatPrice(extra.price)})`;
                extraEl.dataset.index = index;

                extraEl.addEventListener('click', () => {
                    extraEl.classList.toggle('selected');
                    const extraIndex = currentExtras.indexOf(index);

                    if (extraIndex === -1) {
                        currentExtras.push(index);
                    } else {
                        currentExtras.splice(extraIndex, 1);
                    }

                    updatePreviewPrice();
                });

                extraOptions.appendChild(extraEl);
            });
        }

        // Initial price update
        updatePreviewPrice();
    }

    // Add to cart from preview
    addToCartPreview.addEventListener('click', () => {
        if (!currentItem) return;

        let total = currentBasePrice;
        let notes = [];

        if (currentItem.comboItems) {
            // Handle combo items
            const selectedExtras = [];
            document.querySelectorAll('.combo-item-section').forEach(section => {
                const itemName = section.querySelector('.combo-item-name').textContent;
                const selectedOptions = section.querySelectorAll('.combo-extra-option.selected');

                if (selectedOptions.length > 0) {
                    selectedOptions.forEach(option => {
                        total += parseInt(option.dataset.price);
                        selectedExtras.push(`${itemName}: ${option.textContent.trim()}`);
                    });
                }
            });
            notes = selectedExtras;
        } else {
            // Handle regular items
            if (currentSize && currentSize.price > 0) {
                total += currentSize.price;
                notes.push(currentSize.name);
            }

            currentExtras.forEach(extraIndex => {
                total += currentItem.extras[extraIndex].price;
                notes.push(currentItem.extras[extraIndex].name);
            });

            if (currentCombo) {
                total += calculatePrice(3.99);
                notes.push(`Combo with ${currentDrink}`);
            }
        }

        // Apply special offer discount if available
        if (currentItem.specialOffer) {
            total = calculateDiscountedPrice(total, currentItem.specialOffer.discount);
        }

        // Add to cart
        cart.push({
            id: currentItem.id,
            name: currentItem.name,
            price: total,
            quantity: 1,
            notes: notes.join(', ')
        });

        // Close modal and update cart
        previewModal.classList.remove('open');
        setTimeout(() => {
            previewModal.style.display = 'none';
        }, 300);

        // Update cart and open it
        updateCart();

        // Open cart with animation
        cartContainer.classList.add('open');
        setTimeout(() => {
            cartContainer.style.transform = 'translateY(0)';
        }, 10);
    });

    // Update price display based on selections
    function updatePreviewPrice() {
        let total = currentBasePrice;

        if (currentItem.specialOffer) {
            total = calculateDiscountedPrice(total, currentItem.specialOffer.discount);
        }

        if (currentItem.comboItems) {
            // Add prices for selected combo extras
            document.querySelectorAll('.combo-extra-option.selected').forEach(option => {
                total += parseInt(option.dataset.price);
            });
        } else {
            // Add size price
            if (currentSize) {
                total += currentSize.price;
            }

            // Add extras
            currentExtras.forEach(extraIndex => {
                total += currentItem.extras[extraIndex].price;
            });

            // Add combo
            if (currentCombo) {
                total += calculatePrice(3.99);
            }
        }

        if (currentItem.specialOffer) {
            previewPrice.innerHTML = `
                <div class="price-container">
                    <span class="original-price">${formatPrice(currentBasePrice)}</span>
                    <span class="discounted-price">${formatPrice(total)}</span>
                    <span class="special-offer">${currentItem.specialOffer.discount}% OFF</span>
                </div>
            `;
        } else {
            previewPrice.textContent = formatPrice(total);
        }
    }

    // Update cart UI
    function updateCart() {
        // Update cart count
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;

        // Update cart items list
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-message">Your cart is empty</div>';
            cartTotal.textContent = formatPrice(0);
            return;
        }

        cartItemsContainer.innerHTML = '';

        cart.forEach((item, index) => {
            const menuData = menuItemData[item.id];
            const cartItemEl = document.createElement('div');
            cartItemEl.className = 'cart-item';

            let displayPrice = item.price;
            let priceHtml = `<div class="cart-item-price">${formatPrice(displayPrice)}</div>`;

            if (menuData && menuData.specialOffer) {
                const originalPrice = menuData.basePrice;
                const discountedPrice = calculateDiscountedPrice(originalPrice, menuData.specialOffer.discount);
                priceHtml = `
                    <div class="price-container">
                        <span class="original-price">${formatPrice(originalPrice)}</span>
                        <span class="discounted-price">${formatPrice(discountedPrice)}</span>
                        <span class="special-offer">${menuData.specialOffer.discount}% OFF</span>
                    </div>
                `;
                displayPrice = discountedPrice;
            }

            cartItemEl.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    ${item.notes ? `<div class="cart-item-notes">${item.notes}</div>` : ''}
                    ${priceHtml}
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn minus" data-index="${index}">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn plus" data-index="${index}">+</button>
                </div>
            `;

            cartItemsContainer.appendChild(cartItemEl);
        });

        // Add event listeners to quantity buttons
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                if (cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                } else {
                    cart.splice(index, 1);
                }
                updateCart();
            });
        });

        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                cart[index].quantity += 1;
                updateCart();
            });
        });

        // Update total
        const total = cart.reduce((sum, item) => {
            const menuData = menuItemData[item.id];
            let itemPrice = item.price;
            if (menuData && menuData.specialOffer) {
                itemPrice = calculateDiscountedPrice(menuData.basePrice, menuData.specialOffer.discount);
            }
            return sum + (itemPrice * item.quantity);
        }, 0);
        cartTotal.textContent = formatPrice(total);
    }

    // Function to open profile modal
    function openProfileModal() {
        const loginModal = document.getElementById('loginModal');
        const profileModal = document.querySelector('.profile-modal');
        const loginForm = document.querySelector('.login-modal');
        const signupForm = document.querySelector('.signup-modal');

        if (loginModal && profileModal) {
            loginModal.classList.add('active');
            profileModal.classList.add('active');
            if (loginForm) loginForm.classList.remove('active');
            if (signupForm) signupForm.classList.remove('active');
            document.body.style.overflow = 'hidden';
            loadUserProfile();
        }
    }

    // Function to load user profile data
    async function loadUserProfile() {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) return;

            // Fill form with user data
            document.getElementById('profileFirstName').value = user.firstName || '';
            document.getElementById('profileLastName').value = user.lastName || '';
            document.getElementById('profileEmail').value = user.email || '';
            document.getElementById('profilePhone').value = user.phoneNumber || '';

            // Fill address fields if they exist
            if (user.address) {
                document.getElementById('profileStreet').value = user.address.street || '';
                document.getElementById('profileCity').value = user.address.city || '';
                document.getElementById('profileState').value = user.address.state || '';
                document.getElementById('profileZipCode').value = user.address.zipCode || '';
            }
        } catch (error) {
            console.error('Error loading profile:', error);
            showNotification('Error loading profile data', 'error');
        }
    }

    // Handle checkout button click
    checkoutBtn.addEventListener('click', async () => {
        if (cart.length === 0) {
            showNotification('Your cart is empty', 'error');
            return;
        }

        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData) {
            // Show login modal
            openLoginModal();
            showNotification('Please login to proceed with checkout', 'info');
            return;
        }

        // Check if user has required profile information for checkout
        let missingFields = [];

        // Check phone number
        if (!userData.phoneNumber || userData.phoneNumber.trim() === '') {
            missingFields.push('phone number');
        }

        // Check required address fields (street and city only)
        const address = userData.address || {};
        if (!address.street || address.street.trim() === '') {
            missingFields.push('street address');
        }
        if (!address.city || address.city.trim() === '') {
            missingFields.push('city');
        }

        // If any required fields are missing, show profile modal with specific message
        if (missingFields.length > 0) {
            openProfileModal();
            showNotification(`Please provide your ${missingFields.join(', ')} to proceed with checkout`, 'info');
            return;
        }

        try {
            // Create order with optional state and ZIP code
            const order = {
                items: cart,
                total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                status: 'pending',
                userId: userData.id,
                deliveryAddress: {
                    street: address.street,
                    city: address.city,
                    state: address.state || '',  // Optional
                    zipCode: address.zipCode || ''  // Optional
                },
                phoneNumber: userData.phoneNumber
            };

            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(order)
            });

            if (response.ok) {
                // Save order to past orders
                saveOrderToPast();

                // Clear cart
                cart = [];
                updateCart();

                // Show success message
                showNotification('Order placed successfully!', 'success');

                // Redirect to orders page
                window.location.href = '/orders';
            } else {
                throw new Error('Failed to place order');
            }
        } catch (error) {
            console.error('Error placing order:', error);
            showNotification('Failed to place order. Please try again.', 'error');
        }
    });

    // Function to create badges
    function createBadges(badges) {
        if (!badges) return '';
        const badgesHtml = badges.map(badge => {
            const badgeClass = `badge-${badge}`;
            const badgeText = badge.charAt(0).toUpperCase() + badge.slice(1);
            return `<span class="menu-badge ${badgeClass}">${badgeText}</span>`;
        }).join('');
        return `<div class="badge-container">${badgesHtml}</div>`;
    }

    // Function to create tags
    function createTags(tags) {
        if (!tags) return '';
        return `<div class="item-tags">${tags.map(tag => `<span class="item-tag">${tag}</span>`).join('')}</div>`;
    }

    // Function to create dietary info
    function createDietaryInfo(dietary) {
        return ''; // Return empty string to remove dietary icons
    }

    // Update menu items with enhanced information
    document.querySelectorAll('.menu-item').forEach(item => {
        const id = item.dataset.id;
        const menuData = menuItemData[id];
        if (menuData) {
            const itemDetails = item.querySelector('.item-details');

            // Remove existing special offer and preparation time elements
            const specialOffer = itemDetails.querySelector('.special-offer');
            const prepTime = itemDetails.querySelector('.preparation-time');
            if (specialOffer) specialOffer.remove();
            if (prepTime) prepTime.remove();

            // Add badges
            if (menuData.badges) {
                itemDetails.insertAdjacentHTML('afterbegin', createBadges(menuData.badges));
            }

            // Replace description with ingredients
            const descriptionElement = itemDetails.querySelector('.item-description');
            if (descriptionElement && menuData.ingredients) {
                descriptionElement.textContent = menuData.ingredients.join(', ');
            }

            // Add tags
            if (menuData.tags) {
                itemDetails.insertAdjacentHTML('beforeend', createTags(menuData.tags));
            }
        }
    });

    // Function to load and display past orders
    function loadPastOrders() {
        console.log('Loading past orders...'); // Debug log
        const pastOrdersSection = document.querySelector('.past-orders-section');
        const pastOrdersGrid = document.getElementById('pastOrdersGrid');

        if (!pastOrdersSection || !pastOrdersGrid) {
            console.error('Past orders elements not found:', {
                section: !!pastOrdersSection,
                grid: !!pastOrdersGrid
            });
            return;
        }

        // Demo past orders data
        const demoPastOrders = [
            {
                id: '1',
                date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
                items: [
                    { name: 'Signature Grilled Salmon', quantity: 1, price: 349 },
                    { name: 'Fresh Lemonade', quantity: 2, price: 49 }
                ],
                total: 447
            },
            {
                id: '2',
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
                items: [
                    { name: 'Family Feast', quantity: 1, price: 399 },
                    { name: 'Chocolate Lava Cake', quantity: 1, price: 149 }
                ],
                total: 548
            },
            {
                id: '3',
                date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
                items: [
                    { name: 'Truffle Carbonara', quantity: 2, price: 299 },
                    { name: 'Caesar Salad', quantity: 1, price: 299 },
                    { name: 'Iced Coffee', quantity: 2, price: 49 }
                ],
                total: 995
            }
        ];

        console.log('Demo orders:', demoPastOrders); // Debug log

        // Force use demo orders
        const pastOrders = demoPastOrders;
        console.log('Using past orders:', pastOrders); // Debug log

        // Always show the section for demo orders
        pastOrdersSection.style.display = 'block';
        console.log('Setting section display to block'); // Debug log

        // Sort orders by date (most recent first)
        pastOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Display only the last 5 orders
        const recentOrders = pastOrders.slice(0, 5);
        console.log('Recent orders to display:', recentOrders); // Debug log

        const ordersHTML = recentOrders.map(order => `
            <div class="past-order-card">
                <div class="past-order-header">
                    <div class="past-order-date">${new Date(order.date).toLocaleDateString()}</div>
                    <div class="past-order-total">${formatPrice(order.total)}</div>
                </div>
                <div class="past-order-items">
                    ${order.items.map(item => `
                        <div class="past-order-item">
                            <span class="past-order-item-name">${item.name}</span>
                            <span class="past-order-item-quantity">x${item.quantity}</span>
                            <span class="past-order-item-price">${formatPrice(item.price)}</span>
                        </div>
                    `).join('')}
                </div>
                <button class="reorder-btn" data-order-id="${order.id}">Reorder</button>
            </div>
        `).join('');

        console.log('Generated HTML:', ordersHTML); // Debug log
        pastOrdersGrid.innerHTML = ordersHTML;
        console.log('Updated pastOrdersGrid innerHTML'); // Debug log

        // Add click handlers for reorder buttons
        document.querySelectorAll('.reorder-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const orderId = btn.dataset.orderId;
                const order = pastOrders.find(o => o.id === orderId);
                if (order) {
                    reorderItems(order.items);
                }
            });
        });
    }

    // Function to reorder items
    function reorderItems(items) {
        // Clear current cart
        cart = [];

        // Add items from past order to cart
        items.forEach(item => {
            cart.push({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                notes: item.notes || ''
            });
        });

        // Update cart display
        updateCart();

        // Show cart
        cartContainer.classList.add('open');
        setTimeout(() => {
            cartContainer.style.transform = 'translateY(0)';
        }, 10);

        // Show notification
        showNotification('Items added to cart', 'success');
    }

    // Function to save order to past orders
    function saveOrderToPast() {
        const pastOrders = JSON.parse(localStorage.getItem('pastOrders') || '[]');
        const newOrder = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            items: cart.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                notes: item.notes
            })),
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        };
        pastOrders.push(newOrder);
        localStorage.setItem('pastOrders', JSON.stringify(pastOrders));
    }

    // Immediately invoke the initialization
    (function () {
        console.log('Script starting...'); // Debug log
        loadPastOrders();
    })();
});
