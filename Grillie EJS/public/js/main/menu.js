document.addEventListener('DOMContentLoaded', async function () {
    // ===================== DOM Elements =====================
    const categoryBtns = document.querySelectorAll('.category-btn');
    const menuItemsContainer = document.querySelector('.menu-items');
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

    // ===================== State Management =====================
    let cart = [];
    let currentItem = null;
    let currentBasePrice = 0;
    let currentSize = null;
    let currentExtras = [];
    let currentCombo = false;
    let currentDrink = 'Cola';
    let menuItemData = {}; // Store menu items data

    // ===================== Utility Functions =====================
    function formatPrice(price) {
        return `${price.toLocaleString()} EGP`;
    }

    function calculatePrice(usdPrice) {
        const egpPrice = Math.round(usdPrice * 49.67);
        const reducedPrice = Math.max(egpPrice - 200, 0);
        const roundedPrice = Math.floor(reducedPrice / 10) * 10 - 1;
        return Math.min(roundedPrice, 399);
    }

    function calculateDiscountedPrice(originalPrice, discountPercent) {
        const discount = (originalPrice * discountPercent) / 100;
        return Math.round(originalPrice - discount);
    }

    function createBadges(badges) {
        if (!badges) return '';
        const badgesHtml = badges.map(badge => {
            const badgeClass = `badge-${badge}`;
            const badgeText = badge.charAt(0).toUpperCase() + badge.slice(1);
            return `<span class="menu-badge ${badgeClass}">${badgeText}</span>`;
        }).join('');
        return `<div class="badge-container">${badgesHtml}</div>`;
    }

    function createTags(tags) {
        if (!tags) return '';
        return `<div class="item-tags">${tags.map(tag => `<span class="item-tag">${tag}</span>`).join('')}</div>`;
    }

    function closeItemPreview() {
        previewModal.classList.remove('open');
        setTimeout(() => {
            previewModal.style.display = 'none';
        }, 300);
    }

    // ===================== Menu Items Loading =====================
    async function loadMenuItems() {
        try {
            const response = await axios.get('/api/menu');
            if (response.data.success) {
                Object.values(response.data.menuItems).forEach(items => {
                    items.forEach(item => {
                        menuItemData[item._id] = {
                            ...item,
                            extras: item.extras || [],
                            sizes: item.sizes || [],
                            comboItems: item.comboItems || null,
                            specialOffer: item.specialOffer || null,
                            badges: item.badges || [],
                            ingredients: item.ingredients || []
                        };
                    });
                });
                console.log('Menu items loaded:', menuItemData);
            } else {
                console.error('Failed to load menu items:', response.data.message);
                showNotification('Failed to load menu items', 'error');
            }
        } catch (error) {
            console.error('Error loading menu items:', error);
            showNotification('Error loading menu items', 'error');
        }
    }

    // ===================== Cart Management =====================
    function updateCart() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;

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

            // Parse the notes to separate base item and extras
            const notes = item.notes.split('\n');
            const baseItem = notes[0];
            const extras = notes[1] ? notes[1].replace('Extras: ', '').split(', ') : [];

            cartItemEl.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${baseItem} [${item.size === 'Large' ? 'L' : 'R'}]</div>
                    ${extras.map(extra => {
                const [extraName, extraPrice] = extra.split(' +');
                return `<div class="extra-price">${extraName} +${extraPrice}</div>`;
            }).join('')}
                    <div class="item-total-price">${formatPrice(item.price)}</div>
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

        // Update total - use the actual price from the cart item which includes extras
        const total = cart.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);
        cartTotal.textContent = formatPrice(total);
    }

    // ===================== Menu Item Preview =====================
    function openItemPreview(id) {
        console.log('Opening preview for item:', id);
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
        currentSize = currentItem.sizes && currentItem.sizes.length > 0 ? currentItem.sizes[0] : null;
        currentExtras = [];
        currentCombo = false;
        currentDrink = 'Cola';

        // Set modal content
        previewTitle.textContent = currentItem.name;
        previewDescription.textContent = currentItem.ingredients ? currentItem.ingredients.join(', ') : currentItem.description;
        const itemImage = document.querySelector(`[data-id="${id}"] .item-image img`);
        if (itemImage) {
            previewImage.src = itemImage.src;
            previewImage.alt = currentItem.name;
        }

        // Handle combo items
        if (currentItem.comboItems && currentItem.comboItems.length > 0) {
            handleComboItems();
        } else {
            handleRegularItems();
        }

        // Initial price update
        updatePreviewPrice();
    }

    function handleComboItems() {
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
                    ${item.extras ? item.extras.map(extra => `
                        <div class="combo-extra-option" data-price="${extra.price}">
                            ${extra.name} (+${formatPrice(extra.price)})
                        </div>
                    `).join('') : ''}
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
    }

    function handleRegularItems() {
        // Show regular options and hide combo items
        comboItemsContainer.style.display = 'none';
        regularOptions.style.display = 'block';
        regularExtras.style.display = 'block';

        // Create size options if they exist
        sizeOptions.innerHTML = '';
        if (currentItem.sizes && currentItem.sizes.length > 0) {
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
        } else {
            regularOptions.style.display = 'none';
        }

        // Create extra options if they exist
        extraOptions.innerHTML = '';
        if (currentItem.extras && currentItem.extras.length > 0) {
            currentItem.extras.forEach((extra, index) => {
                const extraEl = document.createElement('div');
                extraEl.className = 'extra-option';
                extraEl.textContent = `${extra.name} (+${formatPrice(extra.price)})`;
                extraEl.dataset.index = index;
                extraEl.dataset.price = extra.price;
                extraEl.dataset.name = extra.name;

                extraEl.addEventListener('click', () => {
                    extraEl.classList.toggle('selected');
                    const extraIndex = currentExtras.findIndex(e => e.name === extra.name);

                    if (extraIndex === -1) {
                        currentExtras.push({
                            name: extra.name,
                            price: extra.price
                        });
                    } else {
                        currentExtras.splice(extraIndex, 1);
                    }

                    updatePreviewPrice();
                });

                extraOptions.appendChild(extraEl);
            });
        } else {
            regularExtras.style.display = 'none';
        }
    }

    function updatePreviewPrice() {
        // Start with base price
        let total = currentBasePrice;
        let extrasTotal = 0;

        // Calculate extras total first
        if (currentExtras.length > 0) {
            extrasTotal = currentExtras.reduce((sum, extra) => {
                return sum + (extra.price ? parseInt(extra.price) : 0);
            }, 0);
        }

        // Add size price if selected
        if (currentSize && currentSize.price > 0) {
            total += currentSize.price;
        }

        // Add extras total
        total += extrasTotal;

        // Add combo price if selected
        if (currentCombo) {
            total += calculatePrice(3.99);
        }

        // Apply special offer discount if exists
        if (currentItem.specialOffer) {
            total = calculateDiscountedPrice(total, currentItem.specialOffer.discount);
        }

        // Debug logging
        console.log('Price calculation:', {
            basePrice: currentBasePrice,
            sizePrice: currentSize ? currentSize.price : 0,
            extrasTotal: extrasTotal,
            finalTotal: total
        });

        // Update price display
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

    // ===================== Order Management =====================
    function reorderItems(items) {
        cart = [];
        items.forEach(item => {
            cart.push({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                notes: item.notes || '',
                size: item.size || 'Regular'
            });
        });

        updateCart();
        cartContainer.classList.add('open');
        setTimeout(() => {
            cartContainer.style.transform = 'translateY(0)';
        }, 10);

        showNotification('Items added to cart', 'success');
    }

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
                notes: item.notes,
                size: item.size
            })),
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        };
        pastOrders.push(newOrder);
        localStorage.setItem('pastOrders', JSON.stringify(pastOrders));
    }

    // ===================== Event Listeners =====================
    // Category filtering
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;
            menuItemsContainer.querySelectorAll('.menu-item').forEach(item => {
                if (category === 'all' || item.dataset.category === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // Menu item click
    menuItemsContainer.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.id;
            openItemPreview(id);
        });
    });

    // Cart toggle
    cartToggle.addEventListener('click', () => {
        cartContainer.classList.add('open');
        setTimeout(() => {
            cartContainer.style.transform = 'translateY(0)';
        }, 10);
    });

    closeCart.addEventListener('click', () => {
        cartContainer.style.transform = 'translateY(100%)';
        setTimeout(() => {
            cartContainer.classList.remove('open');
        }, 300);
    });

    // Preview modal
    closePreview.addEventListener('click', () => {
        previewModal.classList.remove('open');
        setTimeout(() => {
            previewModal.style.display = 'none';
        }, 300);
    });

    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) {
            previewModal.classList.remove('open');
            setTimeout(() => {
                previewModal.style.display = 'none';
            }, 300);
        }
    });

    addToCartPreview.addEventListener('click', () => {
        const selectedSize = document.querySelector('.size-option.selected');
        const selectedExtras = document.querySelectorAll('.extra-option.selected');

        // Start with base price
        let total = currentBasePrice;

        // Add size price if selected
        if (currentSize && currentSize.price > 0) {
            total += currentSize.price;
        }

        // Calculate extras total
        const extrasTotal = Array.from(selectedExtras).reduce((sum, extra) => {
            const extraPrice = parseInt(extra.dataset.price);
            return sum + extraPrice;
        }, 0);

        // Add extras total
        total += extrasTotal;

        // Apply special offer discount if exists
        if (currentItem.specialOffer) {
            total = calculateDiscountedPrice(total, currentItem.specialOffer.discount);
        }

        // Format extras for display
        const extras = Array.from(selectedExtras).map(extra => {
            const extraText = extra.textContent.split(' (+')[0]; // Remove price from display
            const extraPrice = extra.dataset.price;
            return `${extraText} +${extraPrice}`;
        });

        const newItem = {
            id: currentItem.id,
            name: currentItem.name,
            price: total,
            quantity: 1,
            notes: `${currentItem.name}${extras.length > 0 ? `\nExtras: ${extras.join(', ')}` : ''}`,
            image: currentItem.image,
            size: selectedSize ? selectedSize.textContent.split(' (+')[0] : 'Regular' // Store the size
        };

        console.log('Adding to cart:', {
            basePrice: currentBasePrice,
            sizePrice: currentSize ? currentSize.price : 0,
            extrasTotal: extrasTotal,
            finalPrice: total,
            item: newItem
        });

        const existingItemIndex = cart.findIndex(item =>
            item.id === newItem.id &&
            item.notes === newItem.notes &&
            item.size === newItem.size
        );

        if (existingItemIndex !== -1) {
            cart[existingItemIndex].quantity += 1;
        } else {
            cart.push(newItem);
        }

        updateCart();
        closeItemPreview();

        // Open cart automatically
        cartContainer.classList.add('open');
        setTimeout(() => {
            cartContainer.style.transform = 'translateY(0)';
        }, 10);
    });

    // Checkout
    checkoutBtn.addEventListener('click', async () => {
        if (cart.length === 0) {
            showNotification('Your cart is empty', 'error');
            return;
        }

        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData) {
            openLoginModal();
            showNotification('Please login to proceed with checkout', 'info');
            return;
        }

        let missingFields = [];

        if (!userData.phoneNumber || userData.phoneNumber.trim() === '') {
            missingFields.push('phone number');
        }

        const address = userData.address || {};
        if (!address.street || address.street.trim() === '') {
            missingFields.push('street address');
        }
        if (!address.city || address.city.trim() === '') {
            missingFields.push('city');
        }

        if (missingFields.length > 0) {
            openProfileModal();
            showNotification(`Please provide your ${missingFields.join(', ')} to proceed with checkout`, 'info');
            return;
        }

        try {
            const validCart = cart.every(item => item.name && item.price && item.quantity);
            if (!validCart) {
                throw new Error('Invalid cart items. Please try adding items again.');
            }

            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            if (total <= 0) {
                throw new Error('Invalid total amount. Please try again.');
            }

            const response = await axios.post('/checkout', {
                items: cart,
                total,
                deliveryAddress: {
                    street: address.street,
                    city: address.city,
                    state: address.state || '',
                    zipCode: address.zipCode || ''
                },
                phoneNumber: userData.phoneNumber
            }, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userData.accessToken}`
                }
            });

            if (response.data.success) {
                if (!response.data.publishableKey) {
                    throw new Error('Payment system is not properly configured');
                }

                const stripe = Stripe(response.data.publishableKey);
                const { error } = await stripe.redirectToCheckout({
                    sessionId: response.data.sessionId
                });

                if (error) {
                    throw new Error(error.message);
                }

                cart = [];
                updateCart();

                cartContainer.style.transform = 'translateY(100%)';
                setTimeout(() => {
                    cartContainer.classList.remove('open');
                }, 300);
            } else {
                throw new Error(response.data.message || 'Failed to initiate checkout');
            }
        } catch (error) {
            console.error('Error during checkout:', error);
            let errorMessage = 'Failed to process checkout. Please try again.';

            if (error.response) {
                errorMessage = error.response.data.message || errorMessage;
            } else if (error.request) {
                errorMessage = 'No response from server. Please check your internet connection.';
            }

            showNotification(errorMessage, 'error');
        }
    });

    // Add reorder button event listeners
    document.querySelectorAll('.reorder-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const orderId = btn.dataset.orderId;
            console.log('Reorder clicked for order:', orderId);
            console.log('Current pastOrders:', window.pastOrders);

            if (!window.pastOrders) {
                console.error('Past orders not initialized');
                return;
            }

            const order = window.pastOrders.find(o => o.id === orderId);
            if (order) {
                console.log('Found order:', order);
                reorderItems(order.items);
            } else {
                console.error('Order not found:', orderId);
            }
        });
    });

    // Initialize
    await loadMenuItems();
});