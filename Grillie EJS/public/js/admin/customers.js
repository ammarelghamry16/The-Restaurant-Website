/**
 * Customers Page JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    // Initialize search functionality
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const table = document.querySelector('.customers-table table');
            adminCommon.filterTable(table, e.target.value);
        });
    }

    // Initialize table sorting
    const table = document.querySelector('.customers-table table');
    if (table) {
        const headers = table.querySelectorAll('th');
        headers.forEach((header, index) => {
            header.addEventListener('click', () => {
                adminCommon.sortTable(table, index);
            });
        });
    }
});

function viewCustomerDetails(id) {
    // Implement customer details view
    adminCommon.showModal('customer-details-modal');
    // Load customer data
}

function editCustomer(id) {
    // Implement customer edit
    adminCommon.showModal('edit-customer-modal');
    // Load customer data
}

function deleteCustomer(id) {
    if (confirm('Are you sure you want to delete this customer?')) {
        // Implement customer deletion
        adminCommon.showToast('Customer deleted successfully', 'success');
    }
}

function addNewCustomer() {
    adminCommon.showModal('add-customer-modal');
}

// Customer form handling
function handleCustomerFormSubmit(event) {
    event.preventDefault();

    if (adminCommon.validateForm(event.target)) {
        // Implement customer form submission
        adminCommon.showToast('Customer saved successfully', 'success');
        adminCommon.closeModal('add-customer-modal');
    }
} 