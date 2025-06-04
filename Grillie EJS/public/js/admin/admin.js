/**
 * Restaurant Admin Panel JavaScript
 * This file contains all the interactive functionality for the admin panel
 * including common utilities and shared functions
 */

// ==================== COMMON UTILITIES ====================

// Generic Modal Functions
function showModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Toast Notification System
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Form Validation
function validateForm(formElement) {
    const requiredFields = formElement.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.classList.add('error');
        } else {
            field.classList.remove('error');
        }
    });

    return isValid;
}

// Table Operations
function sortTable(table, column, type = 'string') {
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));

    rows.sort((a, b) => {
        const aValue = a.cells[column].textContent;
        const bValue = b.cells[column].textContent;

        if (type === 'number') {
            return parseFloat(aValue) - parseFloat(bValue);
        }
        return aValue.localeCompare(bValue);
    });

    rows.forEach(row => tbody.appendChild(row));
}

function filterTable(table, searchTerm) {
    const rows = table.querySelectorAll('tbody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm.toLowerCase()) ? '' : 'none';
    });
}

// Date Formatting
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// ==================== TAB MANAGEMENT ====================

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

// ==================== MENU MANAGEMENT ====================

function addNewItem() {
    const modal = document.getElementById('add-item-modal');
    modal.style.display = 'flex';
    setTimeout(initializeClickableCards, 100);
}

function addNewSection() {
    showModal('add-section-modal');
}

function editCategory(categoryId) {
    alert(`Editing category ${categoryId} functionality would go here`);
}

function editItem(itemId) {
    const modal = document.getElementById('edit-item-modal');
    modal.style.display = 'flex';
    setTimeout(initializeClickableCards, 100);
}

function deleteItem(itemId) {
    if (confirm('Are you sure you want to delete this menu item? This action cannot be undone.')) {
        const item = document.getElementById(`item-${itemId}`);
        item.style.transform = 'scale(0.9)';
        item.style.opacity = '0';

        setTimeout(() => {
            item.remove();
            showToast('Menu item deleted successfully', 'success');
        }, 300);
    }
}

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

function applyDiscount(itemId) {
    const discount = prompt('Enter discount percentage (1-99):');

    if (discount && !isNaN(discount) && discount > 0 && discount < 100) {
        const item = document.getElementById(`item-${itemId}`);
        const priceElement = item.querySelector('.menu-item-price');
        const originalPrice = parseFloat(priceElement.textContent.replace('$', ''));
        const discountPrice = originalPrice * (1 - discount / 100);

        let badge = item.querySelector('.menu-item-badge.discount');
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'menu-item-badge discount';
            item.insertBefore(badge, item.firstChild);
        }
        badge.textContent = `${discount}% Off`;

        priceElement.classList.add('discounted');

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

// ==================== TAG MANAGEMENT ====================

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

// ==================== CARD INTERACTION ====================

function initializeClickableCards() {
    const menuItemCards = document.querySelectorAll('.menu-item-card');
    menuItemCards.forEach(card => {
        if (!card.hasAttribute('onclick')) {
            const itemId = card.id.split('-')[1];
            card.setAttribute('onclick', `editItem(${itemId})`);
            card.style.cursor = 'pointer';
        }

        const actionButtons = card.querySelectorAll('.action-button');
        actionButtons.forEach(button => {
            const currentOnClick = button.getAttribute('onclick');
            if (currentOnClick && !currentOnClick.includes('stopPropagation')) {
                button.setAttribute('onclick', `event.stopPropagation(); ${currentOnClick}`);
            }
        });
    });
}

// ==================== EVENT LISTENERS ====================

document.addEventListener('DOMContentLoaded', function () {
    // Initialize tab-based navigation
    const defaultTab = document.querySelector('.tab.active');
    if (defaultTab) {
        const tabId = defaultTab.getAttribute('data-tab');
        switchTab(tabId);
    }

    // Initialize tag select handlers
    const tagSelects = document.querySelectorAll('.tag-select');
    tagSelects.forEach(select => {
        select.addEventListener('change', function () {
            handleTagSelection(this);
        });
    });

    // Initialize clickable cards
    initializeClickableCards();

    // Form submissions
    const addItemForm = document.getElementById('add-item-form');
    if (addItemForm) {
        addItemForm.addEventListener('submit', function (e) {
            e.preventDefault();
            closeModal('add-item-modal');
            showToast('Menu item added successfully', 'success');
        });
    }

    const addSectionForm = document.getElementById('add-section-form');
    if (addSectionForm) {
        addSectionForm.addEventListener('submit', function (e) {
            e.preventDefault();
            closeModal('add-section-modal');
            showToast('Menu section created successfully', 'success');
        });
    }

    const editItemForm = document.getElementById('edit-item-form');
    if (editItemForm) {
        editItemForm.addEventListener('submit', function (e) {
            e.preventDefault();
            closeModal('edit-item-modal');
            showToast('Menu item updated successfully', 'success');
        });
    }
});

// Modal click outside handler
window.onclick = function (event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Export all functions to window object for global access
window.adminPanel = {
    // Common utilities
    showModal,
    closeModal,
    showToast,
    validateForm,
    sortTable,
    filterTable,
    formatDate,

    // Tab management
    switchTab,

    // Menu management
    addNewItem,
    addNewSection,
    editCategory,
    editItem,
    deleteItem,
    toggleAvailability,
    applyDiscount,

    // Tag management
    handleTagSelection,

    // Card interaction
    initializeClickableCards
};