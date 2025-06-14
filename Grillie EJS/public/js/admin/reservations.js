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

    // ==================== RESERVATIONS PAGE INITIALIZATION ====================
    try {
        const statusFilter = document.getElementById('statusFilter');

        if (statusFilter) {
            statusFilter.addEventListener('change', loadReservations);
        } else {
            console.error('Status filter element not found');
        }

        // Load initial reservations
        loadReservations();

        // Set up polling to refresh reservations every 3 seconds
        setInterval(loadReservations, 3000);
    } catch (error) {
        console.error('Error initializing reservations page:', error);
        showNotification('Error initializing reservations page', 'error');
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

window.updateReservationStatus = async function (id, status) {
    try {
        const response = await axios.put(`/admin/api/reservations/${id}/status`, { status });

        if (!response.data.success) {
            throw new Error(response.data.message || 'Failed to update reservation status');
        }

        showNotification('Reservation status updated successfully', 'success');
        await loadReservations(); // Refresh the list
    } catch (error) {
        console.error('Error updating reservation status:', error);
        showNotification(error.response?.data?.message || error.message || 'Failed to update reservation status', 'error');
    }
};

window.deleteReservation = async function (id) {
    if (!confirm('Are you sure you want to delete this reservation?')) {
        return;
    }

    try {
        const response = await axios.delete(`/admin/api/reservations/${id}`);

        if (!response.data.success) {
            throw new Error(response.data.message || 'Failed to delete reservation');
        }

        showNotification('Reservation deleted successfully', 'success');
        await loadReservations(); // Refresh the list
    } catch (error) {
        console.error('Error deleting reservation:', error);
        showNotification(error.response?.data?.message || error.message || 'Failed to delete reservation', 'error');
    }
};

window.viewReservation = function (id) {
    // Implement view functionality if needed
    console.log('Viewing reservation:', id);
};

// Function to load reservations
async function loadReservations() {
    try {
        const statusFilter = document.getElementById('statusFilter');

        if (!statusFilter) {
            console.error('Status filter element not found');
            return;
        }

        const status = statusFilter.value || 'all';

        const response = await axios.get(`/admin/api/reservations?status=${status}`);

        if (!response.data.success) {
            throw new Error(response.data.message || 'Failed to load reservations');
        }

        displayReservations(response.data.reservations || []);
    } catch (error) {
        console.error('Error loading reservations:', error);
        showNotification(error.response?.data?.message || error.message || 'Failed to load reservations', 'error');
    }
}

// Function to display reservations
function displayReservations(reservations) {
    const tbody = document.getElementById('reservationsTableBody');
    if (!tbody) {
        console.error('Reservations table body not found');
        return;
    }

    tbody.innerHTML = '';

    if (!reservations || reservations.length === 0) {
        tbody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center">No reservations found</td>
        </tr>
    `;
        return;
    }

    reservations.forEach(reservation => {
        if (!reservation || !reservation._id) {
            console.error('Invalid reservation data:', reservation);
            return;
        }

        const row = document.createElement('tr');
        row.innerHTML = `
        <td>${reservation._id}</td>
        <td>${reservation.tableNumber || 'N/A'}</td>
        <td>${reservation.name || 'N/A'}</td>
        <td>${reservation.phone || 'N/A'}</td>
        <td>${reservation.date ? new Date(reservation.date).toLocaleDateString() : 'N/A'}</td>
        <td>${reservation.time || 'N/A'}</td>
        <td>
            <span class="badge ${getStatusBadgeClass(reservation.status)}">
                ${reservation.status || 'N/A'}
            </span>
        </td>
        <td>
            <div class="btn-group">
                ${reservation.status === 'pending' ? `
                    <button class="btn btn-sm btn-success" onclick="updateReservationStatus('${reservation._id}', 'confirmed')">
                        <i class="fas fa-check"></i>
                    </button>
                ` : ''}
                <button class="btn btn-sm btn-danger" onclick="deleteReservation('${reservation._id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </td>
    `;
        tbody.appendChild(row);
    });

    // Update table status colors
    updateTableStatusColors();
}

// Function to get status badge class
function getStatusBadgeClass(status) {
    if (!status) return 'bg-secondary';

    switch (status.toLowerCase()) {
        case 'confirmed':
            return 'bg-success';
        case 'pending':
            return 'bg-warning';
        case 'cancelled':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}

// Function to update table status colors
function updateTableStatusColors() {
    const tables = document.querySelectorAll('.table-item');
    if (!tables || tables.length === 0) {
        console.log('No table elements found');
        return;
    }

    // Reset all tables to available
    tables.forEach(table => {
        if (!table) return;
        table.setAttribute('data-status', 'available');
        table.classList.remove('reserved', 'pending', 'available');
        table.classList.add('available');

        const indicators = table.querySelectorAll('.status-indicator');
        indicators.forEach(indicator => {
            indicator.className = indicator.className.replace(/ (reserved|pending|available)/g, '') + ' available';
        });

        const statusText = table.querySelector('.table-status');
        if (statusText) {
            statusText.textContent = 'Available';
        }

        const details = table.querySelector('.table-details');
        if (details) {
            details.innerHTML = '<p>No reservations</p>';
        }
    });

    // Get all reservations
    const reservations = Array.from(document.querySelectorAll('#reservationsTableBody tr')).map(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length < 8) return null;

        return {
            tableNumber: cells[1].textContent,
            status: cells[6].querySelector('.badge').textContent.toLowerCase(),
            name: cells[2].textContent,
            time: cells[5].textContent
        };
    }).filter(r => r !== null);

    // Update table statuses based on reservations
    reservations.forEach(reservation => {
        const tableNumber = reservation.tableNumber;
        const table = document.querySelector(`.table-item[data-table="${tableNumber}"]`);

        if (!table) return;

        const status = reservation.status.trim();
        const indicators = table.querySelectorAll('.status-indicator');
        const statusText = table.querySelector('.table-status');
        const details = table.querySelector('.table-details');

        // Update table status
        table.setAttribute('data-status', status);
        table.classList.remove('reserved', 'pending', 'available');
        table.classList.add(status);

        // Update indicators
        indicators.forEach(indicator => {
            const baseClass = indicator.className.split(' ')[0] + ' ' + indicator.className.split(' ')[1];
            indicator.className = baseClass + ' ' + status;
        });

        // Update status text
        if (statusText) {
            statusText.textContent = status.charAt(0).toUpperCase() + status.slice(1);
        }

        // Update details
        if (details) {
            details.innerHTML = `
            <p>Name: ${reservation.name}</p>
            <p>Time: ${reservation.time}</p>
        `;
        }
    });
}

// Function to show notifications
function showNotification(message, type = 'info') {
    if (!message) return;

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Function to view reservation details
window.viewReservationDetails = async function (reservationId) {
    try {
        const response = await fetch(`/api/reservations/${reservationId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch reservation details');
        }

        const data = await response.json();
        alert(`
        Reservation Details:
        ID: #${data._id.toString().slice(-6)}
        Table: ${data.tableNumber}
        Customer: ${data.name}
        Phone: ${data.phone}
        Date: ${new Date(data.date).toLocaleDateString()}
        Time: ${data.time}
        Status: ${data.status}
    `);
    } catch (error) {
        console.error('Error fetching reservation details:', error);
        showNotification('Error fetching reservation details', 'error');
    }
} 