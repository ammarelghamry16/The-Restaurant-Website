/**
 * Restaurant Admin Panel JavaScript
 * This file contains all the interactive functionality for the admin panel
 */

// ===== Section Navigation =====
/**
 * Shows the selected section and hides others
 * Updates the navigation active state and page title
 * @param {string} sectionId - The ID of the section to show
 */
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });

    // Show selected section
    document.getElementById(sectionId).style.display = 'block';

    // Update active state in navigation
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
    });

    // Find the clicked link and make it active
    const links = document.querySelectorAll('.nav-links a');
    for (let link of links) {
        if (link.getAttribute('onclick').includes(sectionId)) {
            link.parentElement.classList.add('active');
            break;
        }
    }

    // Update page title
    const sectionTitle = document.querySelector(`#${sectionId} h2`)?.textContent || 'Dashboard';
    document.title = `${sectionTitle} | Restaurant Admin`;
}

/**
 * Switches between tabs within a section
 * Updates active states and content visibility
 * @param {string} tabId - The ID of the tab to show
 */
function switchTab(tabId) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Deactivate all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });

    // Activate selected tab
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

// ===== Menu Management Functions =====
/**
 * Opens the Add New Item modal
 * Initializes clickable cards after modal opens
 */
function addNewItem() {
    const modal = document.getElementById('add-item-modal');
    modal.style.display = 'flex';
    // Initialize clickable cards after adding new item
    setTimeout(initializeClickableCards, 100);
}

/**
 * Opens the Add New Section modal
 * @param {string} categoryId - The ID of the category to add
 */
function addNewSection() {
    showModal('add-section-modal');
}

/**
 * Opens the Edit Category modal
 * @param {string} categoryId - The ID of the category to edit
 */
function editCategory(categoryId) {
    alert(`Editing category ${categoryId} functionality would go here`);
}

/**
 * Generic function to show any modal
 * @param {string} modalId - The ID of the modal to show
 */
function showModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

/**
 * Generic function to close any modal
 * @param {string} modalId - The ID of the modal to close
 */
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.body.style.overflow = 'auto';
}

/**
 * Opens the Edit Item modal for a specific item
 * @param {number} itemId - The ID of the item to edit
 */
function editItem(itemId) {
    const modal = document.getElementById('edit-item-modal');
    modal.style.display = 'flex';
    // Initialize clickable cards after editing
    setTimeout(initializeClickableCards, 100);
}

/**
 * Deletes a menu item with confirmation
 * Includes animation and success notification
 * @param {number} itemId - The ID of the item to delete
 */
function deleteItem(itemId) {
    if (confirm('Are you sure you want to delete this menu item? This action cannot be undone.')) {
        // In a real app, we would make an API call to delete the item
        const item = document.getElementById(`item-${itemId}`);
        item.style.transform = 'scale(0.9)';
        item.style.opacity = '0';

        setTimeout(() => {
            item.remove();
            showToast('Menu item deleted successfully', 'success');
        }, 300);
    }
}

/**
 * Toggles the availability status of a menu item
 * Updates the toggle button appearance and shows notification
 * @param {number} itemId - The ID of the item to toggle
 */
function toggleAvailability(itemId) {
    const item = document.getElementById(`item-${itemId}`);
    const toggleBtn = item.querySelector('.fa-toggle-on');

    if (toggleBtn.classList.contains('fa-toggle-on')) {
        toggleBtn.classList.remove('fa-toggle-on');
        toggleBtn.classList.add('fa-toggle-off');
        toggleBtn.style.color = 'var(--danger)';
        showToast('Item marked as unavailable', 'warning');
    } else {
        toggleBtn.classList.remove('fa-toggle-off');
        toggleBtn.classList.add('fa-toggle-on');
        toggleBtn.style.color = '';
        showToast('Item marked as available', 'success');
    }
}

/**
 * Applies a discount to a menu item
 * Updates price display and adds discount badge
 * @param {number} itemId - The ID of the item to discount
 */
function applyDiscount(itemId) {
    const discount = prompt('Enter discount percentage (1-99):');

    if (discount && !isNaN(discount) && discount > 0 && discount < 100) {
        const item = document.getElementById(`item-${itemId}`);
        const priceElement = item.querySelector('.menu-item-price');
        const originalPrice = parseFloat(priceElement.textContent.replace('$', ''));
        const discountPrice = originalPrice * (1 - discount / 100);

        // Add or update discount badge
        let badge = item.querySelector('.menu-item-badge.discount');
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'menu-item-badge discount';
            item.insertBefore(badge, item.firstChild);
        }
        badge.textContent = `${discount}% Off`;

        // Update price display
        priceElement.classList.add('discounted');

        // Remove existing discount price if it exists
        const existingDiscount = item.querySelector('.menu-item-discount-price');
        if (existingDiscount) existingDiscount.remove();

        const discountPriceElement = document.createElement('span');
        discountPriceElement.className = 'menu-item-discount-price';
        discountPriceElement.textContent = `$${discountPrice.toFixed(2)}`;
        priceElement.parentNode.insertBefore(discountPriceElement, priceElement.nextSibling);

        showToast(`Discount of ${discount}% applied successfully`, 'success');
    } else if (discount !== null) {
        alert('Please enter a valid discount percentage between 1 and 99');
    }
}

/**
 * Shows a toast notification message
 * @param {string} message - The message to display
 * @param {string} type - The type of notification (success, warning, error)
 */
function showToast(message, type) {
    // In a real app, we would implement a proper toast notification system
    console.log(`${type}: ${message}`);
}

// ===== Form Event Listeners =====
/**
 * Handles the Add Item form submission
 * Prevents default form submission and shows success message
 */
document.getElementById('add-item-form').addEventListener('submit', function (e) {
    e.preventDefault();
    closeModal('add-item-modal');
    showToast('Menu item added successfully', 'success');
    // In a real app, we would submit the form data to the server
});

/**
 * Handles the Add Section form submission
 * Prevents default form submission and shows success message
 */
document.getElementById('add-section-form').addEventListener('submit', function (e) {
    e.preventDefault();
    closeModal('add-section-modal');
    showToast('Menu section created successfully', 'success');
    // In a real app, we would submit the form data to the server
});

/**
 * Handles the Edit Item form submission
 * Prevents default form submission and shows success message
 */
document.getElementById('edit-item-form').addEventListener('submit', function (e) {
    e.preventDefault();
    closeModal('edit-item-modal');
    showToast('Menu item updated successfully', 'success');
    // In a real app, we would submit the form data to the server
});

// ===== Modal Click Outside Handler =====
/**
 * Closes modals when clicking outside the modal content
 * Restores body scroll when modal is closed
 */
window.onclick = function (event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// ===== Page Initialization =====
/**
 * Initializes the dashboard section when the page loads
 */
document.addEventListener('DOMContentLoaded', function () {
    showSection('dashboard-section');
});

// ===== Tag Management =====
/**
 * Handles tag selection in forms
 * Shows/hides custom tag inputs based on selection
 * @param {HTMLElement} selectElement - The select element that triggered the change
 */
function handleTagSelection(selectElement) {
    const customTagInput = selectElement.nextElementSibling;
    const customTagText = customTagInput.querySelector('.custom-tag-text');
    const customTagDiscount = customTagInput.querySelector('.custom-tag-discount');

    if (selectElement.value === 'custom') {
        customTagInput.style.display = 'flex';
        customTagText.focus();
    } else if (selectElement.value === 'discount') {
        customTagInput.style.display = 'flex';
        customTagDiscount.style.display = 'block';
        customTagText.value = 'Discount';
        customTagDiscount.focus();
    } else {
        customTagInput.style.display = 'none';
        customTagDiscount.style.display = 'none';
    }
}

/**
 * Initializes tag select handlers for all tag select elements
 * Sets up event listeners for tag selection changes
 */
document.addEventListener('DOMContentLoaded', function () {
    const tagSelects = document.querySelectorAll('.tag-select');
    tagSelects.forEach(select => {
        select.addEventListener('change', function () {
            handleTagSelection(this);
        });
    });
});

// ===== Card Interaction =====
/**
 * Makes all menu item cards clickable
 * Adds click handlers and ensures proper event propagation
 * Initializes on page load and after content changes
 */
function initializeClickableCards() {
    const menuItemCards = document.querySelectorAll('.menu-item-card');
    menuItemCards.forEach(card => {
        // Add click handler if not already present
        if (!card.hasAttribute('onclick')) {
            const itemId = card.id.split('-')[1];
            card.setAttribute('onclick', `editItem(${itemId})`);
            card.style.cursor = 'pointer';
        }

        // Add stopPropagation to all action buttons
        const actionButtons = card.querySelectorAll('.action-button');
        actionButtons.forEach(button => {
            const currentOnClick = button.getAttribute('onclick');
            if (currentOnClick && !currentOnClick.includes('stopPropagation')) {
                button.setAttribute('onclick', `event.stopPropagation(); ${currentOnClick}`);
            }
        });
    });
}

/**
 * Initializes clickable cards when the page loads
 */
document.addEventListener('DOMContentLoaded', function () {
    initializeClickableCards();
});