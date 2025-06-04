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
    // Make functions available globally
    window.editSlider = async function (index) {
        try {
            // Get the slide data from the card
            const sliderCard = document.querySelector(`.slider-card[data-slide-index="${index}"]`);
            if (!sliderCard) {
                console.error('Slider card not found');
                return;
            }

            const slideId = sliderCard.dataset.id;
            const subtitle = sliderCard.dataset.subtitle;
            const title = sliderCard.dataset.title;
            const description = sliderCard.dataset.description;

            // Get the image path from the preview image
            const previewImg = sliderCard.querySelector('.slider-preview');
            if (!previewImg) {
                console.error('Preview image not found');
                return;
            }
            const imagePath = previewImg.src;

            // Populate form
            document.getElementById('subtitle').value = subtitle;
            document.getElementById('title').value = title;
            document.getElementById('description').value = description;

            // Set image preview
            const imagePreview = document.getElementById('imagePreview');
            if (imagePreview) {
                imagePreview.src = imagePath;
                imagePreview.style.display = 'block';
            }

            // Update form state
            const submitButton = addSliderForm.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.textContent = 'Update Slider';
            }
            addSliderForm.dataset.editId = slideId;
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
                        // Update the existing slide in the UI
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
                        }
                    } else {
                        // Add the new slide to the UI
                        const newSlide = response.data.data;
                        const slidersList = document.getElementById('slidersList');

                        // Remove "no slides" message if it exists
                        const noSlides = slidersList.querySelector('.no-sliders');
                        if (noSlides) {
                            noSlides.remove();
                        }

                        // Create new slide card
                        const slideCard = document.createElement('div');
                        slideCard.className = 'slider-card';
                        slideCard.dataset.slideIndex = document.querySelectorAll('.slider-card').length;
                        slideCard.dataset.id = newSlide._id;
                        slideCard.dataset.subtitle = newSlide.subtitle;
                        slideCard.dataset.title = newSlide.title;
                        slideCard.dataset.description = newSlide.description;

                        slideCard.innerHTML = `
                            <div class="slider-preview-container">
                                <img src="${newSlide.imagePath}" alt="Slider" class="slider-preview">
                                <div class="slider-overlay">
                                    <button onclick="editSlider(${slideCard.dataset.slideIndex})" class="btn-edit">
                                        <i class="fas fa-edit"></i> Edit
                                    </button>
                                    <button onclick="deleteSlider(${slideCard.dataset.slideIndex})" class="btn-delete">
                                        <i class="fas fa-trash"></i> Delete
                                    </button>
                                </div>
                            </div>
                            <div class="slider-info">
                                <h3>${newSlide.title}</h3>
                                <p class="subtitle">${newSlide.subtitle}</p>
                                <p class="description">${newSlide.description}</p>
                            </div>
                        `;

                        // Add the new card to the list
                        slidersList.insertBefore(slideCard, slidersList.firstChild);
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
            // Get the slide ID from the data attribute
            const sliderCard = document.querySelector(`.slider-card[data-slide-index="${index}"]`);
            if (!sliderCard) {
                showErrorMessage('Slide not found');
                return;
            }
            const slideId = sliderCard.dataset.id;

            const response = await axios.delete(`/admin/home/slider/${slideId}`);

            if (response.data.success) {
                // Remove the slide from the UI
                sliderCard.remove();

                // If no slides left, show the "no slides" message
                const remainingSlides = document.querySelectorAll('.slider-card');
                if (remainingSlides.length === 0) {
                    const slidersList = document.getElementById('slidersList');
                    slidersList.innerHTML = `
                        <div class="no-sliders">
                            <i class="fas fa-images"></i>
                            <p>No sliders found. Add your first slider using the form above.</p>
                        </div>
                    `;
                } else {
                    // Update indices of remaining slides
                    remainingSlides.forEach((card, idx) => {
                        card.dataset.slideIndex = idx;
                        const editBtn = card.querySelector('.btn-edit');
                        const deleteBtn = card.querySelector('.btn-delete');
                        if (editBtn) editBtn.onclick = () => editSlider(idx);
                        if (deleteBtn) deleteBtn.onclick = () => deleteSlider(idx);
                    });
                }

                showSuccessMessage('Slide deleted successfully!');
            }
        } catch (error) {
            console.error('Error deleting slider:', error);
            showErrorMessage('Failed to delete slider. Please try again.');
        }
    };
}); 