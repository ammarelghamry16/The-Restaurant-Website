/**
 * Reservations Page JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    // Initialize date filter
    const dateFilter = document.getElementById('date-filter');
    if (dateFilter) {
        dateFilter.addEventListener('change', filterReservations);
    }

    // Initialize status filter
    const statusFilter = document.getElementById('status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterReservations);
    }

    // Initialize table sorting
    const table = document.querySelector('.reservations-table table');
    if (table) {
        const headers = table.querySelectorAll('th');
        headers.forEach((header, index) => {
            header.addEventListener('click', () => {
                adminCommon.sortTable(table, index);
            });
        });
    }
});

function filterReservations() {
    const dateFilter = document.getElementById('date-filter').value;
    const statusFilter = document.getElementById('status-filter').value;
    const table = document.querySelector('.reservations-table table');

    const rows = table.querySelectorAll('tbody tr');

    rows.forEach(row => {
        const rowDate = row.cells[2].textContent;
        const rowStatus = row.cells[5].textContent.toLowerCase();

        const dateMatch = !dateFilter || rowDate === dateFilter;
        const statusMatch = statusFilter === 'all' || rowStatus === statusFilter;

        row.style.display = dateMatch && statusMatch ? '' : 'none';
    });
}

function viewReservationDetails(id) {
    // Implement reservation details view
    adminCommon.showModal('reservation-details-modal');
    // Load reservation data
}

function editReservation(id) {
    // Implement reservation edit
    adminCommon.showModal('edit-reservation-modal');
    // Load reservation data
}

function deleteReservation(id) {
    if (confirm('Are you sure you want to delete this reservation?')) {
        // Implement reservation deletion
        adminCommon.showToast('Reservation deleted successfully', 'success');
    }
} 