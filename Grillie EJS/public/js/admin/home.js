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
    const initialSlides = initialSlidesData ? JSON.parse(initialSlidesData.dataset.slides) : [];
    console.log('Initial slides:', initialSlides); // Debug log
    updateSlidersList(initialSlides);

    // ==================== FORM HANDLING ====================
    // Add/Edit Slider Form Submission
    if (addSliderForm) {
        addSliderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(addSliderForm);

            try {
                const response = await axios.post('/admin/home/slider', formData);
                if (response.data.success) {
                    // Use the slides from the response
                    updateSlidersList(response.data.slides);
                    addSliderForm.reset();
                    imagePreview.src = '';
                    imagePreview.style.display = 'none';
                    showSuccessMessage('Slide added successfully!');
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
            imagePreview.style.display = 'none';
            addSliderForm.querySelector('button[type="submit"]').textContent = 'Add Slider';
            addSliderForm.dataset.editIndex = '';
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

    // Make functions available globally
    window.editSlider = async function (index) {
        try {
            const response = await axios.get(`/admin/home/slider/${index}`);
            const slide = response.data;

            // Populate form
            document.getElementById('subtitle').value = slide.subtitle;
            document.getElementById('title').value = slide.title;
            document.getElementById('description').value = slide.description;

            // Set image preview
            imagePreview.src = slide.imagePath;
            imagePreview.style.display = 'block';

            // Update form state
            addSliderForm.querySelector('button[type="submit"]').textContent = 'Update Slider';
            addSliderForm.dataset.editIndex = index;
        } catch (error) {
            console.error('Error fetching slider:', error);
            alert('Error fetching slider details. Please try again.');
        }
    };

    window.deleteSlider = async function (index) {
        if (!confirm('Are you sure you want to delete this slider?')) return;

        try {
            // Get the slide ID from the data attribute
            const sliderCard = document.querySelector(`.slider-card[data-slide-index="${index}"]`);
            const slideId = sliderCard.dataset.id;

            const response = await axios.delete(`/admin/home/slider/${slideId}`);

            if (response.data.success) {
                // Get the updated list of slides
                const slidesResponse = await axios.get('/admin/home/sliders');
                if (slidesResponse.data.success) {
                    // Update the UI with the new list of slides
                    updateSlidersList(slidesResponse.data.data);
                    showSuccessMessage('Slide deleted successfully!');
                }
            }
        } catch (error) {
            console.error('Error deleting slider:', error);
            showErrorMessage('Failed to delete slider. Please try again.');
        }
    };
}); 