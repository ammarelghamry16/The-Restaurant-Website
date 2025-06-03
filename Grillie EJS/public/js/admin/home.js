import homeService from '../sockets/client-socket.js'

// AdminHome.js - UI Component for Hero Slider Management
document.addEventListener('DOMContentLoaded', function () {

    const addSliderForm = document.getElementById('addSliderForm');
    const imageInput = document.getElementById('imagePath');
    const imagePreview = document.getElementById('imagePreview');
    const resetFormBtn = document.getElementById('resetForm');
    const slidersList = document.getElementById('slidersList');



    ////////////////////////// SENDING EMITS TO SERVER ////////////////////////////

    // GETTING ALL SLIDES INITIALLY
    homeService.getAllSlides();

    // Add/Edit Slider
    addSliderForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const formData = new FormData(this);
        const isEdit = this.dataset.editId !== undefined;

        // If it's an edit and no new image is selected, remove the image requirement
        if (isEdit && !imageInput.files[0]) {
            formData.delete('imagePath');
        }

        if (isEdit) {
            const slideId = this.dataset.editId;
            homeService.updateSlider(slideId, formData);
        } else {
            homeService.addSlider(formData);
        }
    });



    // EVENT LISTENERS FOR INCOMING EVENTS FROM SERVER
    window.addEventListener('slidersFetched', (event) => {
        console.log('Received updated slides:', event.detail);
        updateSlidersList(event.detail);
    });

    window.addEventListener('sliderAdded', (event) => {
        console.log('Slider added successfully:', event.detail);
        // Add the new slider to the existing list
        const newSlider = event.detail;
        const slidersList = document.getElementById('slidersList');

        // Create the new slider card
        const sliderCard = createSliderCard(newSlider, newSlider.index);

        // If there's a "no sliders" message, remove it
        const noSliders = slidersList.querySelector('.no-sliders');
        if (noSliders) {
            noSliders.remove();
        }

        // Append the new slider card
        slidersList.appendChild(sliderCard);

        showToast('Slider added successfully!', 'success');
        resetForm();
    });

    // Helper function to create a slider card
    function createSliderCard(slide, index) {
        const card = document.createElement('div');
        card.className = 'slider-card';
        card.dataset.slideIndex = index;
        card.dataset.id = slide._id;
        card.dataset.subtitle = slide.subtitle;
        card.dataset.title = slide.title;
        card.dataset.description = slide.description;

        card.innerHTML = `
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
        `;

        return card;
    }

    window.addEventListener('sliderUpdated', (event) => {
        console.log('Slider updated successfully:', event.detail);
        showToast('Slider updated successfully!', 'success');
        resetForm();
    });

    window.addEventListener('sliderDeleted', (event) => {
        console.log('Slider deleted successfully:', event.detail);
        showToast('Slider deleted successfully!', 'success');
    });

    window.addEventListener('error', (event) => {
        console.error('Error occurred:', event.detail);
        showToast(event.detail.message || 'An error occurred', 'error');
    });


    // Handle image upload and preview
    window.handleImageUpload = function (event) {
        const file = event.target.files[0];
        const imagePreview = document.getElementById('imagePreview');
        const uploadPlaceholder = document.querySelector('.upload-placeholder');

        if (file) {
            // Validate file type
            if (!file.type.match('image.*')) {
                alert('Please select an image file');
                event.target.value = '';
                return;
            }

            // Create preview
            const reader = new FileReader();
            reader.onload = function (e) {
                imagePreview.src = e.target.result;
                imagePreview.style.display = 'block';
                uploadPlaceholder.style.display = 'none';
            };
            reader.readAsDataURL(file);
        } else {
            // Reset preview if no file selected
            imagePreview.style.display = 'none';
            imagePreview.src = '';
            uploadPlaceholder.style.display = 'flex';
        }
    };



    // Reset form
    resetFormBtn.addEventListener('click', resetForm);

    function resetForm() {
        addSliderForm.reset();
        const imagePreview = document.getElementById('imagePreview');
        const uploadPlaceholder = document.querySelector('.upload-placeholder');

        imagePreview.style.display = 'none';
        imagePreview.src = '';
        uploadPlaceholder.style.display = 'flex';

        const submitBtn = addSliderForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Add Slider';
        delete addSliderForm.dataset.editId;
        imageInput.removeAttribute('required');
    }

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

    // Edit Slider
    window.editSlider = function (index) {
        const sliderCard = document.querySelector(`[data-slide-index="${index}"]`);
        const form = document.getElementById('addSliderForm');

        // Populate form with slider data
        form.querySelector('#subtitle').value = sliderCard.dataset.subtitle;
        form.querySelector('#title').value = sliderCard.dataset.title;
        form.querySelector('#description').value = sliderCard.dataset.description;

        // Show current image
        const currentImage = sliderCard.querySelector('.slider-preview').src;
        imagePreview.src = currentImage;
        imagePreview.style.display = 'block';

        // Update form for edit mode
        form.dataset.editId = sliderCard.dataset.id;
        form.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Update Slider';

        // Remove required attribute from image input during edit
        imageInput.removeAttribute('required');
    };

    // Delete Slider
    window.deleteSlider = function (index) {
        if (!confirm('Are you sure you want to delete this slider?')) {
            return;
        }
        const sliderCard = document.querySelector(`[data-slide-index="${index}"]`);
        homeService.deleteSlider(sliderCard.dataset.id);
    };

    // Update sliders list in the UI
    function updateSlidersList(slides) {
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
}); 