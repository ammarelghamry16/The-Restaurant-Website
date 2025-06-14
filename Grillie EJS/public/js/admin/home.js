// Utility Functions
function showErrorMessage(message) {
    const notification = document.createElement('div');
    notification.className = 'notification error';
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

function showSuccessMessage(message) {
    const notification = document.createElement('div');
    notification.className = 'notification success';
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// State Management
let slides = []; // Global slides array

function updateSlidesState(updatedSlides) {
    // Update the working array
    slides = updatedSlides;

    // Update the persistent storage
    const initialSlidesData = document.getElementById('initialSlidesData');
    if (initialSlidesData) {
        initialSlidesData.dataset.slides = JSON.stringify(slides);
    }

    // Update the UI
    updateSlidersList(slides);

    // Log the current state of slides after update
    console.log('Current slides state after update:', {
        slidesArray: slides,
        slidesCount: slides.length,
        slidesIds: slides.map(slide => slide._id)
    });
}

// UI Updates
function updateSlidersList(slides) {
    const slidersList = document.getElementById('slidersList');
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
                <p>${slide.description}</p>
            </div>
        </div>
    `).join('');
}

// Slide Operations
window.editSlider = async function (index) {
    try {
        // Get the slide data from our working array
        const slide = slides[index];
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

window.deleteSlider = async function (index) {
    try {
        const slide = slides[index];
        if (!slide) {
            console.error('Slide not found');
            return;
        }

        if (confirm('Are you sure you want to delete this slide?')) {
            const response = await axios.delete(`/admin/home/slider/${slide._id}`, {
                headers: {
                    'Content-Type': 'application/json'
                },
                data: JSON.stringify({
                    imagePath: slide.imagePath
                })
            });

            if (response.data.success) {
                // Remove the slide from our working array
                slides.splice(index, 1);
                updateSlidesState(slides);
                showSuccessMessage('Slide deleted successfully!');
            }
        }
    } catch (error) {
        console.error('Error deleting slide:', error);
        showErrorMessage('Failed to delete slide. Please try again.');
    }
};

// Initialize the page
document.addEventListener('DOMContentLoaded', function () {
    // DOM Elements
    const addSliderForm = document.getElementById('addSliderForm');
    const imageInput = document.getElementById('imagePath');
    const imagePreview = document.getElementById('imagePreview');
    const resetFormBtn = document.getElementById('resetForm');
    const slidersList = document.getElementById('slidersList');

    // Initialize slides from data attribute
    const initialSlidesData = document.getElementById('initialSlidesData');
    if (initialSlidesData) {
        slides = JSON.parse(initialSlidesData.dataset.slides || '[]');
        console.log('Initial slides loaded:', slides);
    }

    // Initial UI update for slides
    if (slidersList) {
        updateSlidersList(slides);
    }

    // Form handling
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
                        // Update the slide in our working array
                        const slideIndex = slides.findIndex(slide => slide._id === slideId);
                        if (slideIndex !== -1) {
                            slides[slideIndex] = response.data.data;
                            updateSlidesState(slides);
                        }
                    } else {
                        // Add the new slide to our working array
                        slides.unshift(response.data.data);
                        updateSlidesState(slides);
                    }

                    // Reset form
                    addSliderForm.reset();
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

    // Reset form button
    if (resetFormBtn) {
        resetFormBtn.addEventListener('click', () => {
            addSliderForm.reset();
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
        });
    }
});