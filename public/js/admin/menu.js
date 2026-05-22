// Menu State Management
class MenuStateManager {
    constructor() {
        this.menuItems = [];
        this.categories = {};
        this.initializeState();
    }

    // Initialize state from the server data
    initializeState() {
        this.menuItems = []; // Clear existing items
        this.categories = {}; // Clear existing categories

        // Get all menu item cards from the DOM
        const menuCards = document.querySelectorAll('.menu-item-card');

        menuCards.forEach(card => {
            const item = {
                id: card.dataset.id,
                name: card.querySelector('.menu-item-name').textContent.trim(),
                description: card.querySelector('.menu-item-description').textContent.trim(),
                category: card.querySelector('.menu-item-category').textContent.trim(),
                basePrice: parseFloat(card.querySelector('.menu-item-price').textContent),
                image: card.querySelector('.menu-item-image img').src,
                isAvailable: card.querySelector('.menu-item-status').classList.contains('active'),
                badges: Array.from(card.querySelectorAll('.badge-admin')).map(badge => badge.textContent.trim()),
                extras: JSON.parse(card.dataset.extras || '[]'),
                sizes: JSON.parse(card.dataset.sizes || '[]'),
                ingredients: card.dataset.ingredients ? card.dataset.ingredients.split(',') : [],
                tags: card.dataset.tags ? card.dataset.tags.split(',') : [],
                isCombo: card.dataset.isCombo === 'true',
                comboItems: JSON.parse(card.dataset.comboItems || '[]')
            };

            this.menuItems.push(item);

            // Group by category
            if (!this.categories[item.category]) {
                this.categories[item.category] = [];
            }
            this.categories[item.category].push(item);
        });

        console.log('Menu state initialized:', this.menuItems);
        console.log('Categories:', this.categories);
    }

    // Get all menu items
    getAllItems() {
        return this.menuItems;
    }

    // Get items by category
    getItemsByCategory(category) {
        return this.categories[category] || [];
    }

    // Get a single item by ID
    getItemById(id) {
        return this.menuItems.find(item => item.id === id);
    }

    // Update an existing item
    updateItem(updatedItem) {
        const index = this.menuItems.findIndex(item => item.id === updatedItem._id);
        if (index !== -1) {
            // Update the item in the array
            this.menuItems[index] = {
                ...this.menuItems[index],
                ...updatedItem,
                id: updatedItem._id // Ensure ID is preserved
            };

            // Update the category grouping
            this.categories = {};
            this.menuItems.forEach(item => {
                if (!this.categories[item.category]) {
                    this.categories[item.category] = [];
                }
                this.categories[item.category].push(item);
            });

            console.log('Item updated in state:', this.menuItems[index]);
            return true;
        }
        return false;
    }

    // Add a new item
    addItem(newItem) {
        const item = {
            ...newItem,
            id: newItem._id
        };
        this.menuItems.push(item);

        // Update category grouping
        if (!this.categories[item.category]) {
            this.categories[item.category] = [];
        }
        this.categories[item.category].push(item);

        console.log('New item added to state:', item);
        return true;
    }

    // Remove an item from state
    removeItem(itemId) {
        // Find the item to get its category
        const item = this.menuItems.find(item => item.id === itemId);
        if (!item) return false;

        // Remove from menuItems array
        this.menuItems = this.menuItems.filter(item => item.id !== itemId);

        // Remove from categories
        if (this.categories[item.category]) {
            this.categories[item.category] = this.categories[item.category].filter(item => item.id !== itemId);

            // If category is now empty, remove it
            if (this.categories[item.category].length === 0) {
                delete this.categories[item.category];
            }
        }

        console.log('Item removed from state:', itemId);
        return true;
    }
}

// Initialize the menu state manager
const menuState = new MenuStateManager();

document.addEventListener('DOMContentLoaded', function () {
    // Tab functionality
    const tabs = document.querySelectorAll('.tab-admin');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and content
            document.querySelectorAll('.tab-admin').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content-admin').forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab and corresponding content
            tab.classList.add('active');
            const tabId = tab.dataset.tab;
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });

    // Show/hide form
    const addMenuItemBtn = document.getElementById('addMenuItemBtn');
    const menuItemForm = document.getElementById('menuItemForm');
    const cancelFormBtn = document.getElementById('cancelFormBtn');

    addMenuItemBtn.addEventListener('click', () => {
        // Clear all form fields
        document.getElementById('itemName').value = '';
        document.getElementById('itemDescription').value = '';
        document.getElementById('itemCategory').value = '';
        document.getElementById('itemPrice').value = '';
        document.getElementById('itemStatus').value = 'active';
        document.getElementById('itemIngredients').value = '';
        document.getElementById('itemTags').value = '';

        // Reset image preview
        const imagePreview = document.getElementById('imagePreview');
        imagePreview.querySelector('img').src = '';
        imagePreview.style.display = 'none';
        document.getElementById('imageUpload').style.display = 'block';

        // Reset sizes
        const sizeContainer = document.getElementById('sizeOptionsContainer');
        const existingSizes = sizeContainer.querySelectorAll('.form-row-admin');
        existingSizes.forEach((row, index) => {
            if (index > 0) row.remove();
        });
        const firstSizeRow = existingSizes[0];
        firstSizeRow.querySelector('.size-name').value = 'Regular';
        firstSizeRow.querySelector('.size-name').readOnly = true;
        firstSizeRow.querySelector('.size-price').value = '0';
        firstSizeRow.querySelector('.size-price').readOnly = true;
        firstSizeRow.querySelector('.remove-size').style.display = 'none';

        // Reset extras
        const extraContainer = document.getElementById('extraOptionsContainer');
        const existingExtras = extraContainer.querySelectorAll('.form-row-admin');
        existingExtras.forEach((row, index) => {
            if (index > 0) row.remove();
        });
        const firstExtraRow = existingExtras[0];
        firstExtraRow.querySelector('.extra-name').value = '';
        firstExtraRow.querySelector('.extra-price').value = '';

        // Reset combo section
        const isCombo = document.getElementById('isCombo');
        const comboItemsSection = document.getElementById('comboItemsSection');
        const comboComponents = document.getElementById('comboComponents');
        isCombo.checked = false;
        comboItemsSection.style.display = 'none';
        comboComponents.innerHTML = '';

        // Show form and set title
        menuItemForm.style.display = 'block';
        document.getElementById('formTitle').textContent = 'Add New Menu Item';

        // Scroll to form
        menuItemForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    cancelFormBtn.addEventListener('click', () => {
        menuItemForm.style.display = 'none';
    });

    // Function to handle edit functionality
    function handleEdit(itemId) {
        menuItemForm.style.display = 'block';
        document.getElementById('formTitle').textContent = 'Edit Menu Item';
        // Get item data from state
        const item = menuState.getItemById(itemId);
        if (item) {
            // Populate basic info
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemDescription').value = item.description;
            document.getElementById('itemCategory').value = item.category;
            document.getElementById('itemPrice').value = item.basePrice || item.price;
            document.getElementById('itemStatus').value = item.isAvailable ? 'active' : 'inactive';

            // Populate image preview if exists
            const imagePreview = document.getElementById('imagePreview');
            const imageUpload = document.getElementById('imageUpload');
            if (item.image) {
                imagePreview.querySelector('img').src = item.image;
                imagePreview.style.display = 'block';
                // Show both preview and upload button
                imageUpload.style.display = 'flex';
                // Add change image text
                imageUpload.querySelector('p').textContent = 'Click to change image';
            } else {
                imagePreview.style.display = 'none';
                imageUpload.style.display = 'flex';
                imageUpload.querySelector('p').textContent = 'Click to upload';
            }

            // Populate tags
            if (item.tags && item.tags.length > 0) {
                document.getElementById('itemTags').value = item.tags.join(', ');
            } else {
                document.getElementById('itemTags').value = '';
            }

            // Populate ingredients
            if (item.ingredients && item.ingredients.length > 0) {
                document.getElementById('itemIngredients').value = item.ingredients.join(', ');
            } else {
                document.getElementById('itemIngredients').value = '';
            }

            // Populate sizes
            const sizeContainer = document.getElementById('sizeOptionsContainer');
            // Clear existing sizes except the first one (Regular)
            const existingSizes = sizeContainer.querySelectorAll('.form-row-admin');
            existingSizes.forEach((row, index) => {
                if (index > 0) row.remove();
            });

            // Set Regular size
            const regularSizeRow = existingSizes[0];
            regularSizeRow.querySelector('.size-name').value = 'Regular';
            regularSizeRow.querySelector('.size-name').readOnly = true;
            regularSizeRow.querySelector('.size-price').value = '0';
            regularSizeRow.querySelector('.size-price').readOnly = true;
            regularSizeRow.querySelector('.remove-size').style.display = 'none';

            // Add additional sizes
            if (item.sizes && item.sizes.length > 0) {
                item.sizes.forEach(size => {
                    if (size.name.toLowerCase() !== 'regular') {
                        const newSizeRow = document.createElement('div');
                        newSizeRow.className = 'form-row-admin';
                        newSizeRow.innerHTML = `
                            <div class="form-col-admin">
                                <input type="text" placeholder="Size name (e.g. Large)" class="size-name" value="${size.name || ''}">
                            </div>
                            <div class="form-col-admin">
                                <input type="number" placeholder="Additional price" class="size-price" step="0.01" value="${size.price || ''}">
                            </div>
                            <a href="#" class="btn btn-secondary-admin remove-size">Remove</a>
                        `;
                        sizeContainer.insertBefore(newSizeRow, document.getElementById('addSizeBtn'));

                        // Add event listener to the new remove button
                        newSizeRow.querySelector('.remove-size').addEventListener('click', function (e) {
                            e.preventDefault();
                            newSizeRow.remove();
                        });
                    }
                });
            }

            // Populate extras
            if (item.extras && item.extras.length > 0) {
                const extraContainer = document.getElementById('extraOptionsContainer');
                // Clear existing extras except the first one
                const existingExtras = extraContainer.querySelectorAll('.form-row-admin');
                existingExtras.forEach((row, index) => {
                    if (index > 0) row.remove();
                });

                // Set first extra
                const firstExtraRow = existingExtras[0];
                firstExtraRow.querySelector('.extra-name').value = item.extras[0].name || '';
                firstExtraRow.querySelector('.extra-price').value = item.extras[0].price || '';

                // Add additional extras
                item.extras.slice(1).forEach(extra => {
                    const newExtraRow = document.createElement('div');
                    newExtraRow.className = 'form-row-admin';
                    newExtraRow.innerHTML = `
                        <div class="form-col-admin">
                            <input type="text" placeholder="Extra name (e.g. Extra Cheese)" class="extra-name" value="${extra.name || ''}">
                        </div>
                        <div class="form-col-admin">
                            <input type="number" placeholder="Additional price" class="extra-price" step="0.01" value="${extra.price || ''}">
                        </div>
                        <a href="#" class="btn btn-secondary-admin remove-extra">Remove</a>
                    `;
                    extraContainer.insertBefore(newExtraRow, document.getElementById('addExtraBtn'));

                    // Add event listener to the new remove button
                    newExtraRow.querySelector('.remove-extra').addEventListener('click', function (e) {
                        e.preventDefault();
                        newExtraRow.remove();
                    });
                });
            }

            // Handle combo items
            const isCombo = document.getElementById('isCombo');
            const comboItemsSection = document.getElementById('comboItemsSection');
            const comboComponents = document.getElementById('comboComponents');

            if (item.isCombo && item.comboItems) {
                isCombo.checked = true;
                comboItemsSection.style.display = 'block';

                // Clear existing components
                comboComponents.innerHTML = '';

                // Add combo components
                item.comboItems.forEach(comboItem => {
                    const newComponentRow = document.createElement('div');
                    newComponentRow.className = 'form-row-admin';
                    newComponentRow.innerHTML = `
                        <div class="form-col-admin">
                            <input type="text" placeholder="Component name" class="combo-component-name" value="${comboItem.name}" readonly>
                        </div>
                        <div class="form-col-admin">
                            <input type="number" placeholder="Quantity" class="combo-component-quantity" min="1" value="${comboItem.quantity}">
                        </div>
                        <a href="#" class="btn btn-secondary-admin remove-component">Remove</a>
                    `;
                    comboComponents.appendChild(newComponentRow);

                    // Add event listener to the new remove button
                    newComponentRow.querySelector('.remove-component').addEventListener('click', function (e) {
                        e.preventDefault();
                        newComponentRow.remove();
                    });
                });
            } else {
                isCombo.checked = false;
                comboItemsSection.style.display = 'none';
            }

            // Store the item ID for the update operation
            menuItemForm.dataset.editId = itemId;

            console.log('Edit item:', item);
        }
        // Scroll to form
        menuItemForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Make cards clickable
    document.querySelectorAll('.menu-item-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Don't trigger if clicking on action buttons
            if (e.target.closest('.menu-item-actions')) {
                return;
            }
            const itemId = card.dataset.id;
            handleEdit(itemId);
        });
    });

    // Edit buttons
    document.querySelectorAll('.action-btn-admin.edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click from triggering
            const itemId = btn.dataset.id;
            handleEdit(itemId);
        });
    });

    // Image upload preview
    const imageUpload = document.getElementById('imageUpload');
    const imagePreview = document.getElementById('imagePreview');
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.name = 'image'; // Add name attribute for multer
    fileInput.style.display = 'none';

    imageUpload.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                imagePreview.querySelector('img').src = event.target.result;
                imagePreview.style.display = 'block';
                // Keep the upload button visible with "change image" text
                imageUpload.style.display = 'flex';
                imageUpload.querySelector('p').textContent = 'Click to change image';
            };
            reader.readAsDataURL(file);
        }
    });

    // Add Size button
    const addSizeBtn = document.getElementById('addSizeBtn');
    addSizeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const sizeContainer = document.getElementById('sizeOptionsContainer');
        const newSizeRow = document.createElement('div');
        newSizeRow.className = 'form-row-admin';
        newSizeRow.innerHTML = `
            <div class="form-col-admin">
                <input type="text" placeholder="Size name (e.g. Large)" class="size-name">
            </div>
            <div class="form-col-admin">
                <input type="number" placeholder="Additional price" class="size-price" step="0.01">
            </div>
            <a href="#" class="btn btn-secondary-admin remove-size">Remove</a>
        `;

        // Insert before the "Add Size" button
        sizeContainer.insertBefore(newSizeRow, this);

        // Add event listener to the new remove button
        newSizeRow.querySelector('.remove-size').addEventListener('click', function (e) {
            e.preventDefault();
            newSizeRow.remove();
        });
    });

    // Add Extra button
    const addExtraBtn = document.getElementById('addExtraBtn');
    addExtraBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const extraContainer = document.getElementById('extraOptionsContainer');
        const newExtraRow = document.createElement('div');
        newExtraRow.className = 'form-row-admin';
        newExtraRow.innerHTML = `
            <div class="form-col-admin">
                <input type="text" placeholder="Extra name (e.g. Extra Cheese)" class="extra-name">
            </div>
            <div class="form-col-admin">
                <input type="number" placeholder="Additional price" class="extra-price" step="0.01">
            </div>
            <a href="#" class="btn btn-secondary-admin remove-extra">Remove</a>
        `;

        // Insert before the "Add Extra" button
        extraContainer.insertBefore(newExtraRow, this);

        // Add event listener to the new remove button
        newExtraRow.querySelector('.remove-extra').addEventListener('click', function (e) {
            e.preventDefault();
            newExtraRow.remove();
        });
    });

    // Combo items toggle
    const isCombo = document.getElementById('isCombo');
    const comboItemsSection = document.getElementById('comboItemsSection');

    isCombo.addEventListener('change', () => {
        comboItemsSection.style.display = isCombo.checked ? 'block' : 'none';
    });

    // Add Combo Component button
    const addComboComponentBtn = document.getElementById('addComboComponentBtn');
    addComboComponentBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const comboComponents = document.getElementById('comboComponents');
        const newComponentRow = document.createElement('div');
        newComponentRow.className = 'form-row-admin';
        newComponentRow.innerHTML = `
            <div class="form-col-admin">
                <input type="text" placeholder="Component name" class="combo-component-name">
            </div>
            <div class="form-col-admin">
                <input type="number" placeholder="Quantity" class="combo-component-quantity" min="1" value="1">
            </div>
            <a href="#" class="btn btn-secondary-admin remove-component">Remove</a>
        `;

        // Add the new component
        comboComponents.appendChild(newComponentRow);

        // Add event listener to the new remove button
        newComponentRow.querySelector('.remove-component').addEventListener('click', function (e) {
            e.preventDefault();
            newComponentRow.remove();
        });
    });

    // Function to show notification
    function showNotification(type, title, message) {
        // Remove any existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-icon">
                ${type === 'error' ? '⚠️' : '✓'}
            </div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
            </div>
            <div class="notification-close">×</div>
        `;

        // Add to document
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Add close button functionality
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    // Function to show field error
    function showFieldError(field, message) {
        const formGroup = field.closest('.form-group-admin');
        if (!formGroup) return;

        // Add error class to field
        field.classList.add('error');

        // Create or update error message
        let errorMessage = formGroup.querySelector('.error-message');
        if (!errorMessage) {
            errorMessage = document.createElement('div');
            errorMessage.className = 'error-message';
            formGroup.appendChild(errorMessage);
        }
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';

        // Add input event listener to remove error state
        const removeError = () => {
            field.classList.remove('error');
            errorMessage.style.display = 'none';
            field.removeEventListener('input', removeError);
        };
        field.addEventListener('input', removeError);
    }

    // Function to validate form data
    function validateFormData() {
        const errors = [];
        let hasErrors = false;

        // Clear all previous errors
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        document.querySelectorAll('.error-message').forEach(el => el.style.display = 'none');

        // Required fields validation
        const itemName = document.getElementById('itemName');
        const category = document.getElementById('itemCategory');
        const description = document.getElementById('itemDescription');
        const basePrice = document.getElementById('itemPrice');
        const ingredients = document.getElementById('itemIngredients');
        const tags = document.getElementById('itemTags');
        const imagePreview = document.getElementById('imagePreview');
        const hasImage = imagePreview.style.display !== 'none' && imagePreview.querySelector('img').src;

        if (!itemName.value.trim()) {
            showFieldError(itemName, 'Item name is required');
            errors.push('Item name is required');
            hasErrors = true;
        }
        if (!category.value) {
            showFieldError(category, 'Category must be selected');
            errors.push('Category must be selected');
            hasErrors = true;
        }
        if (!description.value.trim()) {
            showFieldError(description, 'Description is required');
            errors.push('Description is required');
            hasErrors = true;
        }
        if (!basePrice.value || isNaN(basePrice.value) || parseFloat(basePrice.value) <= 0) {
            showFieldError(basePrice, 'Valid base price is required');
            errors.push('Valid base price is required');
            hasErrors = true;
        }
        if (!ingredients.value.trim()) {
            showFieldError(ingredients, 'Ingredients are required');
            errors.push('Ingredients are required');
            hasErrors = true;
        }
        if (!tags.value.trim()) {
            showFieldError(tags, 'At least one tag is required');
            errors.push('At least one tag is required');
            hasErrors = true;
        }
        if (!hasImage) {
            showNotification('error', 'Image Required', 'Please upload an image for the menu item');
            errors.push('Item image is required');
            hasErrors = true;
        }

        // Validate extras
        const extraRows = document.querySelectorAll('#extraOptionsContainer .form-row-admin');
        extraRows.forEach((row, index) => {
            const extraName = row.querySelector('.extra-name');
            const extraPrice = row.querySelector('.extra-price');

            if (extraName.value.trim() && (!extraPrice.value || isNaN(extraPrice.value) || parseFloat(extraPrice.value) < 0)) {
                showFieldError(extraPrice, `Price is required for "${extraName.value.trim()}"`);
                errors.push(`Extra "${extraName.value.trim()}" must have a valid price`);
                hasErrors = true;
            }
            if (!extraName.value.trim() && extraPrice.value) {
                showFieldError(extraName, 'Name is required when price is set');
                errors.push(`Extra at row ${index + 1} must have a name`);
                hasErrors = true;
            }
        });

        // Validate sizes
        const sizeRows = document.querySelectorAll('#sizeOptionsContainer .form-row-admin');
        sizeRows.forEach((row, index) => {
            const sizeName = row.querySelector('.size-name');
            const sizePrice = row.querySelector('.size-price');

            if (sizeName.value.trim() && (!sizePrice.value || isNaN(sizePrice.value) || parseFloat(sizePrice.value) < 0)) {
                showFieldError(sizePrice, `Price is required for "${sizeName.value.trim()}"`);
                errors.push(`Size "${sizeName.value.trim()}" must have a valid price`);
                hasErrors = true;
            }
            if (!sizeName.value.trim() && sizePrice.value) {
                showFieldError(sizeName, 'Name is required when price is set');
                errors.push(`Size at row ${index + 1} must have a name`);
                hasErrors = true;
            }
        });

        // Validate combo items if it's a combo
        const isCombo = document.getElementById('isCombo').checked;
        if (isCombo) {
            const comboComponents = document.querySelectorAll('#comboComponents .form-row-admin');
            if (comboComponents.length === 0) {
                showNotification('error', 'Combo Error', 'Combo must have at least one component');
                errors.push('Combo must have at least one component');
                hasErrors = true;
            }
            comboComponents.forEach((row, index) => {
                const componentName = row.querySelector('.combo-component-name');
                const componentQuantity = row.querySelector('.combo-component-quantity');
                if (!componentName.value.trim()) {
                    showFieldError(componentName, 'Component name is required');
                    errors.push(`Combo component at row ${index + 1} must have a name`);
                    hasErrors = true;
                }
                if (!componentQuantity.value || isNaN(componentQuantity.value) || parseInt(componentQuantity.value) < 1) {
                    showFieldError(componentQuantity, 'Valid quantity is required');
                    errors.push(`Combo component "${componentName.value.trim()}" must have a valid quantity`);
                    hasErrors = true;
                }
            });
        }

        if (hasErrors) {
            showNotification('error', 'Validation Error', errors.join('\n'));
        }

        return {
            isValid: !hasErrors,
            errors
        };
    }

    // Function to collect form data
    function collectFormData() {
        const formData = {
            name: document.getElementById('itemName').value.trim(),
            category: document.getElementById('itemCategory').value,
            description: document.getElementById('itemDescription').value.trim(),
            basePrice: parseFloat(document.getElementById('itemPrice').value),
            isAvailable: document.getElementById('itemStatus').value === 'active',
            ingredients: document.getElementById('itemIngredients').value.trim().split(',').map(i => i.trim()),
            tags: document.getElementById('itemTags').value.trim().split(',').map(t => t.trim()),
            isCombo: document.getElementById('isCombo').checked,
            dietary: ['none'] // Default dietary value
        };

        // Handle image path
        const imagePreview = document.getElementById('imagePreview');
        const imageSrc = imagePreview.querySelector('img').src;
        if (imageSrc) {
            // If it's a data URL (new image), we'll handle it in the FormData
            if (imageSrc.startsWith('data:')) {
                formData.hasNewImage = true;
            } else {
                // If it's an existing image path, use it directly
                formData.image = imageSrc;
            }
        }

        // Collect extras as array of objects
        formData.extras = Array.from(document.querySelectorAll('#extraOptionsContainer .form-row-admin'))
            .map(row => {
                const name = row.querySelector('.extra-name').value.trim();
                const price = row.querySelector('.extra-price').value;
                if (name && price) {
                    return {
                        name,
                        price: parseFloat(price)
                    };
                }
                return null;
            })
            .filter(extra => extra !== null);

        // Collect sizes as array of objects
        formData.sizes = Array.from(document.querySelectorAll('#sizeOptionsContainer .form-row-admin'))
            .map(row => {
                const name = row.querySelector('.size-name').value.trim();
                const price = row.querySelector('.size-price').value;
                if (name) {
                    return {
                        name,
                        price: parseFloat(price) || 0
                    };
                }
                return null;
            })
            .filter(size => size !== null);

        // Ensure Regular size is always first
        const regularSize = formData.sizes.find(size => size.name.toLowerCase() === 'regular');
        if (regularSize) {
            formData.sizes = [
                regularSize,
                ...formData.sizes.filter(size => size.name.toLowerCase() !== 'regular')
            ];
        }

        // Collect combo items if it's a combo
        if (formData.isCombo) {
            formData.comboItems = Array.from(document.querySelectorAll('#comboComponents .form-row-admin'))
                .map(row => {
                    const name = row.querySelector('.combo-component-name').value.trim();
                    const quantity = row.querySelector('.combo-component-quantity').value;
                    if (name && quantity) {
                        return {
                            name,
                            quantity: parseInt(quantity),
                            extras: [] // Initialize empty extras array for combo items
                        };
                    }
                    return null;
                })
                .filter(item => item !== null);
        }

        return formData;
    }

    // Function to handle delete functionality
    async function handleDelete(itemId) {
        try {
            // Show confirmation dialog
            if (!confirm('Are you sure you want to delete this menu item?')) {
                return;
            }

            // Get the card and category section before making the request
            const card = document.querySelector(`.menu-item-card[data-id="${itemId}"]`);
            const categorySection = card?.closest('.menu-category-section');

            const response = await axios.delete(`/admin/menu/items/${itemId}`);

            if (response.data.success) {
                // Remove the card from the UI if it exists
                if (card) {
                    card.remove();

                    // Check if this was the last item in the category
                    if (categorySection) {
                        const remainingItems = categorySection.querySelectorAll('.menu-item-card');
                        if (remainingItems.length === 0) {
                            categorySection.remove();
                        }
                    }
                }

                // Update the menu state
                menuState.removeItem(itemId);

                showNotification('success', 'Success', 'Menu item deleted successfully!');
            } else {
                throw new Error(response.data.message || 'Failed to delete item');
            }
        } catch (error) {
            console.error('Error deleting item:', error);
            showNotification('error', 'Error', error.response?.data?.message || 'Failed to delete item. Please try again.');
        }
    }

    // Function to update menu item card
    function updateMenuItemCard(item) {
        const card = document.querySelector(`.menu-item-card[data-id="${item._id}"]`);
        if (card) {
            // Update existing card
            card.querySelector('.menu-item-name').textContent = item.name;
            card.querySelector('.menu-item-description').textContent = item.description;
            card.querySelector('.menu-item-category').textContent = item.category;
            card.querySelector('.menu-item-price').textContent = `${item.basePrice.toFixed(2)} EGP`;
            card.querySelector('.menu-item-status').className = `menu-item-status ${item.isAvailable ? 'active' : 'inactive'}`;
            card.querySelector('.menu-item-status').textContent = item.isAvailable ? 'Active' : 'Inactive';

            // Update image if changed
            if (item.image) {
                card.querySelector('.menu-item-image img').src = item.image;
            }

            // Update data attributes
            card.dataset.extras = JSON.stringify(item.extras || []);
            card.dataset.sizes = JSON.stringify(item.sizes || []);
            card.dataset.ingredients = item.ingredients ? item.ingredients.join(',') : '';
            card.dataset.tags = item.tags ? item.tags.join(',') : '';
            card.dataset.isCombo = item.isCombo ? 'true' : 'false';
            card.dataset.comboItems = JSON.stringify(item.comboItems || []);

            // Update the menu state
            menuState.updateItem(item);
        } else {
            // Create new card
            // Find the category section using a more compatible approach
            const categorySections = document.querySelectorAll('.menu-category-section');
            let categorySection = null;

            for (const section of categorySections) {
                const title = section.querySelector('.category-title');
                if (title && title.textContent.toLowerCase() === item.category.toLowerCase()) {
                    categorySection = section;
                    break;
                }
            }

            if (!categorySection) {
                // Create new category section if it doesn't exist
                categorySection = document.createElement('div');
                categorySection.className = 'menu-category-section';
                categorySection.innerHTML = `
                    <h2 class="category-title">${item.category.charAt(0).toUpperCase() + item.category.slice(1)}</h2>
                    <div class="category-items-grid"></div>
                `;
                document.querySelector('.menu-items-grid').appendChild(categorySection);
            }

            const newCard = document.createElement('div');
            newCard.className = 'menu-item-card';
            newCard.dataset.id = item._id;
            newCard.dataset.extras = JSON.stringify(item.extras || []);
            newCard.dataset.sizes = JSON.stringify(item.sizes || []);
            newCard.dataset.ingredients = item.ingredients ? item.ingredients.join(',') : '';
            newCard.dataset.tags = item.tags ? item.tags.join(',') : '';
            newCard.dataset.isCombo = item.isCombo ? 'true' : 'false';
            newCard.dataset.comboItems = JSON.stringify(item.comboItems || []);

            newCard.innerHTML = `
                <div class="menu-item-image">
                    <img src="${item.image || '/images/placeholder-food.jpg'}" alt="${item.name}">
                    <div class="menu-item-status ${item.isAvailable ? 'active' : 'inactive'}">
                        ${item.isAvailable ? 'Active' : 'Inactive'}
                    </div>
                </div>
                <div class="menu-item-content">
                    <h3 class="menu-item-name">${item.name}</h3>
                    <p class="menu-item-description">${item.description}</p>
                    <div class="menu-item-details">
                        <span class="menu-item-category">${item.category}</span>
                        <span class="menu-item-price">${item.basePrice.toFixed(2)} EGP</span>
                    </div>
                    <div class="menu-item-badges">
                        ${item.badges ? item.badges.map(badge =>
                `<span class="badge-admin ${badge.toLowerCase()}">${badge}</span>`
            ).join('') : ''}
                    </div>
                    <div class="menu-item-actions">
                        <button class="action-btn-admin edit" data-id="${item._id}" title="Edit">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <button class="action-btn-admin delete" data-id="${item._id}" title="Delete">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                </div>
            `;

            // Add event listeners to the new card
            newCard.addEventListener('click', (e) => {
                if (!e.target.closest('.menu-item-actions')) {
                    handleEdit(item._id);
                }
            });

            newCard.querySelector('.action-btn-admin.edit').addEventListener('click', (e) => {
                e.stopPropagation();
                handleEdit(item._id);
            });

            // Add delete event listener
            newCard.querySelector('.action-btn-admin.delete').addEventListener('click', (e) => {
                e.stopPropagation();
                handleDelete(item._id);
            });

            // Add the new card to the appropriate category section
            categorySection.querySelector('.category-items-grid').appendChild(newCard);

            // Add the new item to the menu state
            menuState.addItem(item);
        }
    }

    // Save item
    const saveItemBtn = document.getElementById('saveItemBtn');
    saveItemBtn.addEventListener('click', async () => {
        // Validate form data
        const validation = validateFormData();
        if (!validation.isValid) {
            return;
        }

        // Create FormData object for file upload
        const submitData = new FormData();

        // Get the form data
        const formData = collectFormData();

        // Add the image file if it's a new image
        if (formData.hasNewImage && fileInput.files[0]) {
            submitData.append('image', fileInput.files[0]);
        }

        // Add all form fields to FormData
        Object.keys(formData).forEach(key => {
            if (key === 'hasNewImage') return; // Skip the hasNewImage flag
            if (Array.isArray(formData[key])) {
                // Handle arrays (ingredients, tags, sizes, extras, comboItems)
                formData[key].forEach((item, index) => {
                    if (typeof item === 'object') {
                        // For objects (sizes, extras, comboItems), append each property
                        Object.keys(item).forEach(prop => {
                            submitData.append(`${key}[${index}][${prop}]`, item[prop]);
                        });
                    } else {
                        // For simple arrays (ingredients, tags)
                        submitData.append(`${key}[]`, item);
                    }
                });
            } else {
                // Handle non-array values
                submitData.append(key, formData[key]);
            }
        });

        try {
            // Determine if this is a new item or an edit
            const isEdit = document.getElementById('formTitle').textContent === 'Edit Menu Item';
            const itemId = isEdit ? menuItemForm.dataset.editId : null;

            let response;
            if (isEdit && itemId) {
                // Update existing item
                response = await axios.put(`/admin/menu/items/${itemId}`, submitData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
            } else {
                // Create new item
                response = await axios.post('/admin/menu/items', submitData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
            }

            if (response.data.success) {
                showNotification('success', 'Success', `Item ${isEdit ? 'updated' : 'created'} successfully!`);
                menuItemForm.style.display = 'none';

                // Update the UI with the new/updated item
                updateMenuItemCard(response.data.data);
            } else {
                throw new Error(response.data.message || 'Failed to save item');
            }
        } catch (error) {
            console.error('Error saving item:', error);
            showNotification('error', 'Error', error.response?.data?.message || 'Failed to save item. Please try again.');
        }
    });

    // Add event listeners for all anchor tags
    document.querySelectorAll('.form-container-admin a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
        });
    });

    // Cancel Form button
    document.getElementById('cancelFormBtn').addEventListener('click', function (e) {
        e.preventDefault();
        // ... existing cancel form code ...
    });

    // Save Item button
    document.getElementById('saveItemBtn').addEventListener('click', function (e) {
        e.preventDefault();
        // ... existing save item code ...
    });

    // Add delete button event listeners
    document.querySelectorAll('.action-btn-admin.delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card click from triggering
            const itemId = btn.dataset.id;
            handleDelete(itemId);
        });
    });
});