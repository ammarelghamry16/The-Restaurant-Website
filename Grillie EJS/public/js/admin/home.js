// AdminHome.js - UI Component for Hero Slider Management

// ==================== GLOBAL FUNCTIONS ====================
// Notification functions
function showSuccessMessage(message) {
    const notification = document.createElement('div');
    notification.className = 'notification success';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showErrorMessage(message) {
    const notification = document.createElement('div');
    notification.className = 'notification error';
    notification.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Handle image upload and preview
window.handleImageUpload = function (event) {
    const file = event.target.files[0];
    const imagePreview = document.getElementById('imagePreview');

    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            imagePreview.src = e.target.result;
            imagePreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
};

document.addEventListener('DOMContentLoaded', function () {
    // ==================== DOM ELEMENTS ====================
    const addSliderForm = document.getElementById('addSliderForm');
    const imageInput = document.getElementById('imagePath');
    const imagePreview = document.getElementById('imagePreview');
    const resetFormBtn = document.getElementById('resetForm');
    const slidersList = document.getElementById('slidersList');

    // ==================== INITIALIZATION ====================
    // Get initial slides from the data attribute
    const initialSlidesData = document.getElementById('initialSlidesData');
    let initialSlides = initialSlidesData ? JSON.parse(initialSlidesData.dataset.slides) : [];
    console.log('Initial slides:', initialSlides); // Debug log
    updateSlidersList(initialSlides);

    // Function to update initialSlidesData element
    function updateInitialSlidesData() {
        if (initialSlidesData) {
            initialSlidesData.dataset.slides = JSON.stringify(initialSlides);
        }
    }

    // ==================== FORM HANDLING ====================
    // Make functions available globally
    window.editSlider = async function (index) {
        try {
            // Get the slide data from initialSlides array
            const slide = initialSlides[index];
            if (!slide) {
                console.error('Slide not found');
                return;
            }

            // Populate form
            document.getElementById('subtitle').value = slide.subtitle;
            document.getElementById('title').value = slide.title;
            document.getElementById('description').value = slide.description;

            // Set image preview
            const imagePreview = document.getElementById('imagePreview');
            if (imagePreview) {
                imagePreview.src = slide.imagePath;
                imagePreview.style.display = 'block';
            }

            // Update form state
            const submitButton = addSliderForm.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.textContent = 'Update Slider';
            }
            addSliderForm.dataset.editId = slide._id;
            addSliderForm.dataset.editMode = 'true';

            // Scroll to form
            addSliderForm.scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            console.error('Error preparing edit:', error);
            showErrorMessage('Error preparing edit. Please try again.');
        }
    };

    // Add/Edit Slider Form Submission
    if (addSliderForm) {
        addSliderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(addSliderForm);
            const isEditMode = addSliderForm.dataset.editMode === 'true';
            const slideId = addSliderForm.dataset.editId;

            // Validate form based on mode
            const subtitle = formData.get('subtitle');
            const title = formData.get('title');
            const description = formData.get('description');
            const imageFile = formData.get('imagePath');

            if (!subtitle || !title || !description) {
                showErrorMessage('Please fill in all text fields');
                return;
            }

            if (!isEditMode && !imageFile.size) {
                showErrorMessage('Please select an image for the new slide');
                return;
            }

            try {
                let response;
                if (isEditMode) {
                    // Update existing slide
                    response = await axios.put(`/admin/home/slider/${slideId}`, formData);
                } else {
                    // Add new slide
                    response = await axios.post('/admin/home/slider', formData);
                }

                if (response.data.success) {
                    if (isEditMode) {
                        // Update the existing slide in the UI and initialSlides
                        const sliderCard = document.querySelector(`.slider-card[data-id="${slideId}"]`);
                        if (sliderCard) {
                            // Update the card's data attributes
                            sliderCard.dataset.subtitle = subtitle;
                            sliderCard.dataset.title = title;
                            sliderCard.dataset.description = description;

                            // Update the card's content
                            const previewImg = sliderCard.querySelector('.slider-preview');
                            if (response.data.data.imagePath) {
                                previewImg.src = response.data.data.imagePath;
                            }

                            sliderCard.querySelector('h3').textContent = title;
                            sliderCard.querySelector('.subtitle').textContent = subtitle;
                            sliderCard.querySelector('.description').textContent = description;

                            // Update initialSlides array
                            const slideIndex = initialSlides.findIndex(slide => slide._id === slideId);
                            if (slideIndex !== -1) {
                                initialSlides[slideIndex] = response.data.data;
                                updateInitialSlidesData();
                            }
                        }
                    } else {
                        // Add the new slide to the UI and initialSlides
                        const newSlide = response.data.data;
                        initialSlides.unshift(newSlide); // Add to beginning of array
                        updateInitialSlidesData();
                        updateSlidersList(initialSlides);
                    }

                    // Reset form
                    addSliderForm.reset();
                    const imagePreview = document.getElementById('imagePreview');
                    if (imagePreview) {
                        imagePreview.src = '';
                        imagePreview.style.display = 'none';
                    }
                    const submitButton = addSliderForm.querySelector('button[type="submit"]');
                    if (submitButton) {
                        submitButton.textContent = 'Add Slider';
                    }
                    addSliderForm.dataset.editId = '';
                    addSliderForm.dataset.editMode = 'false';
                    showSuccessMessage(isEditMode ? 'Slide updated successfully!' : 'Slide added successfully!');
                }
            } catch (error) {
                console.error('Error saving slider:', error);
                showErrorMessage('Failed to save slider. Please try again.');
            }
        });
    }

    // Reset Form
    if (resetFormBtn) {
        resetFormBtn.addEventListener('click', () => {
            addSliderForm.reset();
            imagePreview.src = '';
            imagePreview.style.display = 'none';
            addSliderForm.querySelector('button[type="submit"]').textContent = 'Add Slider';
            addSliderForm.dataset.editId = '';
            addSliderForm.dataset.editMode = 'false';
        });
    }

    // ==================== UI UPDATES ====================
    function updateSlidersList(slides) {
        if (!slidersList) return;

        if (!slides || slides.length === 0) {
            slidersList.innerHTML = `
                <div class="no-sliders">
                    <i class="fas fa-images"></i>
                    <p>No sliders found. Add your first slider using the form above.</p>
                </div>
            `;
            return;
        }

        slidersList.innerHTML = slides.map((slide, index) => `
            <div class="slider-card" data-slide-index="${index}" 
                data-id="${slide._id}"
                data-subtitle="${slide.subtitle}"
                data-title="${slide.title}" 
                data-description="${slide.description}">
                <div class="slider-preview-container">
                    <img src="${slide.imagePath}" alt="Slider ${index + 1}" class="slider-preview">
                    <div class="slider-overlay">
                        <button onclick="editSlider(${index})" class="btn-edit">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button onclick="deleteSlider(${index})" class="btn-delete">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
                <div class="slider-info">
                    <h3>${slide.title}</h3>
                    <p class="subtitle">${slide.subtitle}</p>
                    <p class="description">${slide.description}</p>
                </div>
            </div>
        `).join('');
    }

    window.deleteSlider = async function (index) {
        if (!confirm('Are you sure you want to delete this slider?')) return;

        try {
            // Get the slide data from initialSlides array
            const slide = initialSlides[index];
            if (!slide) {
                showErrorMessage('Slide not found');
                return;
            }

            const response = await axios.delete(`/admin/home/slider/${slide._id}`, {
                data: { imagePath: slide.imagePath }
            });

            if (response.data.success) {
                // Remove the slide from initialSlides array
                initialSlides = initialSlides.filter(s => s._id !== slide._id);
                updateInitialSlidesData();

                // Update the UI
                updateSlidersList(initialSlides);

                showSuccessMessage('Slide deleted successfully!');
            }
        } catch (error) {
            console.error('Error deleting slider:', error);
            showErrorMessage('Failed to delete slider. Please try again.');
        }
    };
});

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
    console.error('Error initializing page:', error);
    showNotification('Error initializing page', 'error');
}

// Make functions globally available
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